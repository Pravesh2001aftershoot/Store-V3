import { useReducer, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ArrowCounterClockwise,
  ArrowRight,
  CheckCircle,
  Hand,
  MagnifyingGlassMinus,
  MagnifyingGlassPlus,
  Rectangle,
  Storefront,
  Check,
  DownloadSimple,
} from '@phosphor-icons/react'
import { packages, productById } from '../../data/catalog'
import { quickBuyMenu } from '../../data/storeConfig'
import { gallery } from '../../data/gallery'
import { cellAspect, defaultOrientation, defaultVariant, frameInches, fromPrice, packagePrice, packageSavePct, packageValue, SHOW_PACKAGE_SAVE_BADGE, sizeOf, unitPrice } from '../../lib/pricing'
import { DEFAULT_CROP, printDpi, quality } from '../../lib/crop'
import { useStore } from '../../state/store'
import { Alert, AnimatedNumber, Badge, Button, ChoiceCard, Dialog, DialogClose, DialogBody, DialogHeader, Slider, StepProgress, Stepper, Tabs, useIsPhone } from '../../components/ui'
import ProductMockup from '../../components/ProductMockup'
import { PackageCollage } from '../../components/PackageCard'
import OptionGroup from '../../components/OptionGroup'
import CropEditor from '../../components/CropEditor'
import PhotographerLink from '../../components/PhotographerLink'
import { sizeLabel, sizeUnitPref } from '../../lib/units'
import { cn, money } from '../../lib/utils'
import { addOrderToCart } from '../lib/downloads'

// What the panel lists is the photographer's pick per catalog (Store → catalog → Quick buy): up to 5
// categories of single-photo products. With the catalog's Quick buy off it lists every single-photo
// product in every category instead. Either way it's one photo: sets, albums and packages live in the store.
// The second step is named after the product's own option groups (optionsLabel), "Options" until one is picked.
const STEPS = ['Product', 'Options', 'Crop', 'Added to cart']
// Files have nothing to size or crop: Product → Details → Added to cart.
const FILE_STEPS = ['Product', 'Details', null, 'Added to cart']
const MAX_QTY = 20

// The options step's label from the product's option group names, short enough for a step bar (83px
// at 390, about 14 characters of text-11-m): two groups → "Size & frame", one → "Size", three or more,
// or two that don't fit → "Size & more", then the first name alone; no groups → "Options".
const STEP_LABEL_MAX = 14
function optionsLabel(product) {
  const names = (product?.options ?? []).map((o) => o.label).filter(Boolean)
  if (!names.length) return 'Options'
  const [first, second] = names
  const tries = [names.length === 1 && first, names.length === 2 && `${first} & ${second.toLowerCase()}`, `${first} & more`, first]
  return tries.find((t) => t && t.length <= STEP_LABEL_MAX) ?? first
}
const ease = [0.22, 1, 0.36, 1]

/**
 * Quick buy: a side panel that turns one gallery photo into a print, or a high-res file, without leaving
 * the gallery. Same flow as the store (product → options → crop → cart) with fewer products, and the photo
 * already chosen. The first step lists the catalog's quick-buy categories as chips (`quickBuyMenu`). Files (Digital Download, Whole Gallery Download) skip size and crop.
 * `photo` must already be registered with the store (see `registerPhoto`); null closes the panel.
 * `startProduct`: a product id to open on (skipping the list), and `startVariant` its choices (e.g. the
 * Digital Download version picked in Download photo). `digital`: `{ owns(photo), ownsAll }` when
 * the gallery's store shows Digital Download (lib/downloads.js → rules.sellsFiles), else null: no files listed.
 */
export default function QuickBuy({ photo, onClose, startProduct, startVariant, digital }) {
  // Keep the last photo so the panel can animate out after `photo` goes null.
  const last = useRef(photo)
  if (photo) last.current = photo
  const open = !!photo

  return (
    <Dialog open={open} onClose={onClose} variant="panel" size="lg" initialFocus touch>
      {last.current && <Flow key={`${last.current.id}:${startProduct ?? ''}:${startVariant?.size ?? ''}`} photo={last.current} start={startProduct} startVariant={startVariant} digital={digital} onClose={onClose} />}
    </Dialog>
  )
}

// ---------------------------------------------------------------------------
// Flow state machine
//
//   PRODUCT ──pick──▶ OPTIONS ──next──▶ CROP ──added──▶ ADDED
//      ▲                 │  ◀──back──     │                │
//      └──────back───────┘                │                │
//      └───────────────────restart────────────────────────┘
//
// `product`, `variant` and `entry` are set together by `pick`, the only way out of PRODUCT,
// so every later step can rely on them. Events that don't apply to the current step are ignored.

const QB ={ PRODUCT: 0, OPTIONS: 1, CROP: 2, ADDED: 3 }
const FLOW_START = { step: QB.PRODUCT, dir: 1, product: null, variant: null, qty: 1, entry: null }
const resolve = (next, prev) => (typeof next === 'function' ? next(prev) : next)

function flowReducer(s, a) {
  switch (a.type) {
    case 'pick':
      if (s.step !== QB.PRODUCT) return s
      return {
        step: QB.OPTIONS,
        dir: 1,
        product: a.product,
        variant: { ...defaultVariant(a.product), ...validChoices(a.product, a.variant) },
        qty: 1,
        entry: { photoId: a.photo.id, crop: DEFAULT_CROP, orientation: defaultOrientation(a.product, a.photo) },
      }
    case 'next':
      return s.step === QB.OPTIONS ? { ...s, step: QB.CROP, dir: 1 } : s
    case 'back':
      return s.step === QB.OPTIONS || s.step === QB.CROP ? { ...s, step: s.step - 1, dir: -1 } : s
    case 'added':
      return s.step === QB.CROP || (s.step === QB.OPTIONS && s.product.digital) ? { ...s, step: QB.ADDED, dir: 1 } : s
    case 'restart':
      return s.step === QB.ADDED ? { ...FLOW_START, dir: -1 } : s
    case 'option':
      return { ...s, variant: { ...s.variant, [a.id]: a.value } }
    case 'qty':
      return { ...s, qty: resolve(a.qty, s.qty) }
    case 'entry':
      return { ...s, entry: resolve(a.entry, s.entry) }
    default:
      return s
  }
}

/** The parts of `variant` that are real choices of `product` (unknown ones are dropped). */
const validChoices = (product, variant) => Object.fromEntries(
  Object.entries(variant ?? {}).filter(([k, v]) => product.options.some((o) => o.id === k && o.values.some((x) => x.id === v)))
)

function Flow({ photo, start, startVariant, digital, onClose }) {
  const { lines, dispatch, totals } = useStore()
  const nav = useNavigate()
  const phone = useIsPhone()
  const bodyRef = useRef(null)
  const [flow, send] = useReducer(flowReducer, FLOW_START, (s) =>
    start && productById[start] ? flowReducer(s, { type: 'pick', product: productById[start], photo, variant: startVariant }) : s
  )
  const { step, dir, product, variant, qty, entry } = flow

  const pick = (p) => send({ type: 'pick', product: p, photo })
  const setQty = (q) => send({ type: 'qty', qty: q })
  const setEntry = (e) => send({ type: 'entry', entry: e })

  const addToCart = () => {
    if (product.digital) {
      addOrderToCart({ lines, dispatch }, product.mode === 'gallery' ? { whole: true, version: variant.size } : { whole: false, photos: [photo], version: variant.size })
      send({ type: 'added' })
      return
    }
    dispatch({
      type: 'add',
      line: { kind: 'product', productId: product.id, variant, photos: Array.from({ length: qty }, () => ({ ...entry })) },
    })
    send({ type: 'added' })
  }

  const leave = (to) => {
    onClose()
    nav(to)
  }

  const file = !!product?.digital
  const total = product ? unitPrice(product, variant) * (file ? 1 : qty) : 0
  const size = product && sizeOf(product, variant)
  // The catalog's quick-buy categories; digital products only when the gallery sells files.
  const [menu] = useState(() => quickBuyMenu()
    .map((c) => ({ ...c, products: c.products.filter((p) => !p.digital || digital) }))
    .filter((c) => c.products.length))
  // The chosen category outlives the product step, so Back returns to it.
  const [cat, setCat] = useState(() => (menu.find((c) => c.products.some((p) => p.id === start)) ?? menu[0])?.id)
  // A file already bought, or already in the cart, isn't added again.
  // Per file version: owning the original covers every version; the cart is checked for this one.
  const owned = file && (product.mode === 'gallery' ? digital?.ownsGallery(variant.size) : digital?.owns(photo, variant.size))
  const inCart = file && lines.some((l) => l.productId === product.id && l.variant.size === variant.size && (product.mode === 'gallery' || l.photos.some((e) => e.photoId === photo.id)))
  const steps = (file ? FILE_STEPS : STEPS)
    .map((label, i) => [i, !file && i === QB.OPTIONS && step !== QB.PRODUCT ? optionsLabel(product) : label])
    .filter(([, label]) => label)

  return (
    <>
      {/* header */}
      <DialogHeader
        title={step === QB.ADDED ? 'Added to cart' : step === QB.PRODUCT ? 'Buy' : product.name}
        onBack={step === QB.OPTIONS || step === QB.CROP ? () => send({ type: 'back' }) : undefined}
        actions={step === QB.PRODUCT && (
          <Button variant="outline" size={phone ? 'xl' : 'md'} icon={Storefront} onClick={() => leave('/store')}>
            Full store
          </Button>
        )}
      >
        <StepProgress steps={steps.map(([, label]) => label)} current={steps.findIndex(([i]) => i === step)} className="mt-3" />
      </DialogHeader>

      {/* body */}
      <DialogBody ref={bodyRef} padded={false} className="relative overflow-x-hidden">
        {/* each step starts at the top, once the previous one has animated out */}
        <AnimatePresence mode="wait" initial={false} custom={dir} onExitComplete={() => bodyRef.current?.scrollTo(0, 0)}>
          <motion.div
            key={step}
            custom={dir}
            variants={{
              enter: (d) => ({ opacity: 0, x: d * 24 }),
              center: { opacity: 1, x: 0 },
              exit: (d) => ({ opacity: 0, x: d * -24 }),
            }}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.3, ease }}
            className="p-5"
          >
            {step === QB.PRODUCT && <ProductStep photo={photo} menu={menu} cat={cat} onCat={setCat} digital={digital} onPick={pick} onStore={() => leave('/store')} onPackages={() => leave('/packages')} onOpenPackage={leave} />}
            {step === QB.OPTIONS && file && <FileStep product={product} variant={variant} entry={entry} owned={owned} inCart={inCart} onOption={(id, value) => send({ type: 'option', id, value })} />}
            {step === QB.OPTIONS && !file && (
              <OptionsStep
                product={product}
                variant={variant}
                entry={entry}
                qty={qty}
                setQty={setQty}
                onOption={(id, value) => send({ type: 'option', id, value })}
              />
            )}
            {step === QB.CROP && <CropStep photo={photo} product={product} variant={variant} entry={entry} setEntry={setEntry} />}
            {step === QB.ADDED && (
              <AddedStep
                product={product}
                variant={variant}
                entry={entry}
                qty={qty}
                total={total}
                itemCount={totals.itemCount}
                onCheckout={() => leave('/checkout')}
                onCart={() => leave('/cart')}
                onAnother={() => send({ type: 'restart' })}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </DialogBody>

      {/* Added to cart, phones: Checkout and View cart pinned to the bottom of the sheet (primary on top). */}
      {step === QB.ADDED && phone && (
        <div className={cn('flex flex-col-reverse gap-2 border-t-(length:--stroke) border-(color:--ui--border-bottom-cta) bg-(--ui--surface-bottom-cta) px-4 pt-3', 'pb-[max(12px,env(safe-area-inset-bottom))] [&>*]:h-12 [&>*]:w-full')}>
          <Button variant="outline" size="2xl" onClick={() => leave('/cart')}>View cart ({totals.itemCount})</Button>
          <Button size="2xl" onClick={() => leave('/checkout')} icon={ArrowRight} iconPosition="right" interaction="slide">Checkout</Button>
        </div>
      )}

      {/* action bar */}
      {(step === QB.OPTIONS || step === QB.CROP) && (
        <div className="flex items-center gap-3 border-t border-border px-5 py-4">
          <div className="min-w-0 flex-1">
            <p className="truncate text-12-r text-type-2">
              {file ? `${product.name} · ${size.label}` : `${qty} × ${product.name} · ${size.label}`}
            </p>
            <p className="text-16-sb">
              {owned ? 'Yours' : <AnimatedNumber value={total} format={money} />}
            </p>
          </div>
          {file ? (
            owned ? (
              <Button size="2xl" variant="outline" onClick={onClose}>Close</Button>
            ) : inCart ? (
              <Button size="2xl" onClick={() => leave('/cart')} icon={ArrowRight} iconPosition="right">View cart</Button>
            ) : (
              <Button size="2xl" onClick={addToCart} icon={ArrowRight} iconPosition="right">Add to cart</Button>
            )
          ) : step === QB.OPTIONS ? (
            <Button size="2xl" onClick={() => send({ type: 'next' })} icon={ArrowRight} iconPosition="right">
              Continue<span className="max-sm:hidden"> to crop</span>
            </Button>
          ) : (
            <Button size="2xl" onClick={addToCart} icon={ArrowRight} iconPosition="right">
              Add to cart
            </Button>
          )}
        </div>
      )}
    </>
  )
}

// ---------------------------------------------------------------------------

function ProductStep({ photo, menu, cat, onCat, digital, onPick, onStore, onPackages, onOpenPackage }) {
  const current = menu.find((c) => c.id === cat) ?? menu[0]
  return (
    <div>
      <div className="flex items-center gap-3 rounded-xl bg-surface-2 p-2.5">
        <img src={photo.thumb} alt="" className="h-14 w-14 shrink-0 rounded-lg object-cover" />
        <div className="min-w-0">
          <p className="text-13-m text-type-0">Your photo</p>
          <p className="truncate text-12-r text-type-2">{photo.name}</p>
        </div>
      </div>

      {current ? (
        <>
          <p className="mb-3 mt-6 text-13-m text-type-0">What would you like to make?</p>
          {menu.length > 1 && (
            // Underlined tabs on a hairline, bleeding to the panel edges so the row scrolls edge to edge.
            <div className="-mx-5 mb-3 border-b border-border px-5">
              <Tabs
                size="sm"
                label="Categories"
                items={menu.map((c) => ({ id: c.id, label: c.name }))}
                value={current.id}
                onChange={onCat}
                className="-mb-px"
              />
            </div>
          )}
          <motion.div
            key={current.id}
            role="tabpanel"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, ease }}
            className="space-y-2"
          >
            {current.products.map((p) => (p.digital
              ? <FileRow key={p.id} p={p} photo={photo} mine={digital.owns(photo)} onPick={onPick} />
              : <PrintRow key={p.id} p={p} photo={photo} onPick={onPick} />))}
          </motion.div>
        </>
      ) : (
        <p className="mt-6 text-13-r text-type-2">Nothing to make from one photo here yet. Prints, albums and packages are in the full store.</p>
      )}

      <PackagesRow onAll={onPackages} onOpen={onOpenPackage} />

      <ChoiceCard
        control="action"
        size="lg"
        icon={Storefront}
        title="Shop the full print store"
        description="Albums, photo sets, packages and every option"
        onClick={onStore}
        className="mt-6"
      />
    </div>
  )
}

/**
 * The store's packages, as rows like the products above (most loved first, then biggest saving; up to 3). A row
 * opens the package's page in the store, closing the panel first; "See all" opens /packages. Hidden with none.
 */
function PackagesRow({ onAll, onOpen }) {
  const phone = useIsPhone()
  const list = [...packages].sort((a, b) => (b.popular ? 1 : 0) - (a.popular ? 1 : 0) || packageSavePct(b) - packageSavePct(a)).slice(0, 3)
  if (!list.length) return null
  return (
    <section aria-labelledby="qb-packages" className="mt-7 border-t border-border pt-6">
      <div className="mb-3 flex items-center justify-between gap-3">
        <p id="qb-packages" className="text-13-m text-type-0">Save with a package</p>
        <Button variant="ghost" size={phone ? 'xl' : 'sm'} icon={ArrowRight} iconPosition="right" onClick={onAll} className="-mr-2 shrink-0">
          See all
        </Button>
      </div>
      <div className="space-y-2">
        {list.map((p) => <PackageRow key={p.id} pkg={p} onOpen={onOpen} />)}
      </div>
    </section>
  )
}

/** A package row: its collage, name (+ saving), what's in it and its price; a tap opens its page in the store. */
function PackageRow({ pkg, onOpen }) {
  const value = packageValue(pkg)
  const price = packagePrice(pkg)
  const pct = packageSavePct(pkg)
  return (
    <ChoiceCard
      control="action"
      titleSize="lg"
      onClick={() => onOpen(`/packages/${pkg.id}`)}
      media={<PackageCollage pkg={pkg} counts={false} className="aspect-square w-[84px] shrink-0 gap-0.5 overflow-hidden rounded-lg" />}
      title={<>{pkg.name}{SHOW_PACKAGE_SAVE_BADGE && pct > 0 && <Badge tone="success">Save {pct}%</Badge>}</>}
      description={<span className="line-clamp-2">{pkg.slots.map((x) => `${x.qty > 1 ? `${x.qty} × ` : ''}${productById[x.productId]?.name}`).join(' · ')}</span>}
    >
      <p className="mt-1 flex items-baseline gap-1.5 text-16-sb text-type-0">
        {money(price)}
        {value > price && <span className="text-13-r text-type-3 line-through">{money(value)}</span>}
      </p>
    </ChoiceCard>
  )
}

/** Product badges (`p.badge`) are hidden on the product rows for now. Set to true to show them. */
const SHOW_PRODUCT_BADGE = false

/** A product row: its mockup on this photo, name and price; a tap opens it. */
function ProductRow({ p, mockup, price, onPick }) {
  return (
    <ChoiceCard
      control="action"
      titleTone="soft"
      onClick={() => onPick(p)}
      media={mockup}
      title={<>{p.name}{SHOW_PRODUCT_BADGE && p.badge && <Badge tone="muted">{p.badge}</Badge>}</>}
    >
      {price}
    </ChoiceCard>
  )
}

function PrintRow({ p, photo, onPick }) {
  const items = [{ photoId: photo.id, crop: DEFAULT_CROP, orientation: defaultOrientation(p, photo) }]
  return (
    <ProductRow
      p={p}
      onPick={onPick}
      mockup={<ProductMockup product={p} items={items} className="aspect-square w-[84px] shrink-0 rounded-lg" />}
      price={<p className="mt-1 text-16-sb text-type-0">From {money(fromPrice(p))}</p>}
    />
  )
}

/** A file for this photo (Digital Download): "Yours" once bought. */
function FileRow({ p, photo, mine, onPick }) {
  return (
    <ProductRow
      p={p}
      onPick={onPick}
      mockup={<ProductMockup product={p} items={[{ photoId: photo.id }]} scene={false} className="aspect-square w-[84px] shrink-0 rounded-lg bg-surface-2" />}
      price={
        <p className={cn('mt-1', mine ? 'text-13-m text-type-success' : 'text-16-sb text-type-0')}>
          {mine ? 'Yours: download it from the photo' : `${p.options[0].values.length > 1 ? 'From ' : ''}${money(fromPrice(p))} this photo`}
        </p>
      }
    />
  )
}

/** A file's details: the preview, what you get, and whether it's already yours or in the cart. */
function FileStep({ product, variant, entry, owned, inCart, onOption }) {
  const whole = product.mode === 'gallery'
  const versions = product.options.find((o) => o.id === 'size')
  return (
    <div>
      <ProductMockup product={product} variant={variant} items={whole ? undefined : [entry]} className="aspect-[5/4] rounded-xl" />
      <div className="mt-4 flex items-baseline justify-between gap-3">
        <p className="text-13-r text-type-2">{product.tagline}</p>
        <p className="shrink-0 text-14-m">
          {money(unitPrice(product, variant))}
          <span className="text-12-r text-type-2">{whole ? ' all photos' : ' this photo'}</span>
        </p>
      </div>
      {versions.values.length > 1 && (
        <div className="mt-5 border-t border-border pt-5">
          <OptionGroup option={versions} value={variant.size} onChange={(v) => onOption('size', v)} compact showPrices={false} />
        </div>
      )}
      <ul className="mt-5 space-y-2 border-t border-border pt-5 text-13-r text-type-1">
        {product.details.map((d) => (
          <li key={d} className="flex items-center gap-2">
            <Check size={12} weight="bold" className="shrink-0" /> {d}
          </li>
        ))}
      </ul>
      <Alert tone={owned ? 'success' : 'neutral'} icon={owned ? CheckCircle : DownloadSimple} className="mt-5">
        {owned
          ? whole ? `You already own every photo in this gallery in ${sizeOf(product, variant).label.toLowerCase()}.` : `You already own this photo in ${sizeOf(product, variant).label.toLowerCase()}. Download it from the photo.`
          : inCart ? 'Already in your cart. Pay at checkout and it unlocks here.'
          : 'Nothing to ship or crop. Pay at checkout and the download unlocks in this gallery.'}
      </Alert>
    </div>
  )
}

function OptionsStep({ product, variant, entry, qty, setQty, onOption }) {
  const phone = useIsPhone()
  return (
    <div>
      <ProductMockup product={product} variant={variant} items={[entry]} className="aspect-[5/4] rounded-xl" />
      <div className="mt-4 flex items-baseline justify-between gap-3">
        <p className="text-13-r text-type-2">{product.tagline}</p>
        <p className="shrink-0 text-14-m">
          <AnimatedNumber value={unitPrice(product, variant)} format={money} />
          <span className="text-12-r text-type-2"> each</span>
        </p>
      </div>

      <div className="mt-5 space-y-6 border-t border-border pt-5">
        {product.options.map((o) => (
          <OptionGroup key={o.id} option={o} value={variant[o.id]} onChange={(v) => onOption(o.id, v)} compact showPrices={false} />
        ))}

        <div className="flex items-center justify-between">
          <div>
            <p className="text-13-m text-type-0">Quantity</p>
            <p className="text-12-r text-type-2">Copies of this photo</p>
          </div>
          <Stepper size={phone ? 'xl' : 'md'} value={qty} onChange={setQty} min={1} max={MAX_QTY} label="Quantity" />
        </div>
      </div>
    </div>
  )
}

/** `Rectangle` stood upright, for the portrait orientation tab. */
const PortraitIcon = (props) => <Rectangle {...props} className={cn(props.className, 'rotate-90')} />

function CropStep({ photo, product, variant, entry, setEntry }) {
  // Phones: 40px orientation options, zoom buttons and Reset; a 40px tall zoom slider.
  const phone = useIsPhone()
  const crop = entry.crop || DEFAULT_CROP
  const aspect = cellAspect(product, variant, entry.orientation)
  const inches = frameInches(product, variant, entry.orientation)
  const dpi = printDpi(photo, crop, aspect, inches.w)
  const q = quality(dpi)
  const update = (patch) => setEntry((e) => ({ ...e, ...patch }))
  const setZoom = (z) => update({ crop: { ...crop, zoom: Math.min(3, Math.max(1, z)) } })

  return (
    <div className="space-y-5">
      <div className="relative overflow-hidden rounded-xl bg-surface-3">
        <CropEditor photo={photo} crop={crop} aspect={aspect} onChange={(c) => update({ crop: c })} className="h-[clamp(160px,45svh,340px)]" />
        <div className="pointer-events-none absolute left-3 top-3 flex items-center gap-1.5 rounded-full bg-static-white-90 px-2.5 py-1 text-11-r text-type-1 backdrop-blur">
          <Hand size={12} /> Drag to reposition · scroll or pinch to zoom
        </div>
        <div className="pointer-events-none absolute bottom-3 right-3 rounded-full bg-static-white-90 px-2.5 py-1 text-11-m tabular-nums text-type-1 backdrop-blur">
          {inches.w} × {inches.h}"
        </div>
      </div>

      {product.allowOrientation && (
        <div>
          <p className="mb-2 text-13-m">Orientation</p>
          <Tabs
            variant="fill"
            size={phone ? 'lg' : 'md'}
            role="radiogroup"
            label="Orientation"
            items={[{ id: 'portrait', label: 'Portrait', icon: PortraitIcon }, { id: 'landscape', label: 'Landscape', icon: Rectangle }]}
            value={entry.orientation}
            onChange={(o) => update({ orientation: o, crop: DEFAULT_CROP })}
          />
        </div>
      )}

      <Slider
        size={phone ? 'xl' : 'md'}
        label="Zoom"
        min={1}
        max={3}
        step={0.01}
        nudge={0.1}
        value={crop.zoom}
        onChange={setZoom}
        format={(z) => `${Math.round(z * 100)}%`}
        startIcon={MagnifyingGlassMinus}
        startLabel="Zoom out"
        endIcon={MagnifyingGlassPlus}
        endLabel="Zoom in"
      />

      <Alert
        tone={{ good: 'success', ok: 'neutral', low: 'warning' }[q.tone]}
        icon={q.tone === 'low' ? undefined : CheckCircle}
        title={q.label}
        action={
          <Button variant="ghost" size={phone ? 'xl' : 'md'} onClick={() => update({ crop: DEFAULT_CROP })} icon={ArrowCounterClockwise}>
            Reset
          </Button>
        }
      >
        {q.tone === 'low' ? 'Zoom out or choose a smaller size for a sharper print.' : `Prints at ~${dpi} DPI at this size.`}
      </Alert>

      <p className="text-12-r-p text-type-3"><PhotographerLink className="hover:text-type-0" /> reviews every crop before your order goes to print.</p>
    </div>
  )
}

function AddedStep({ product, variant, entry, qty, total, itemCount, onCheckout, onCart, onAnother }) {
  const [unit] = sizeUnitPref.use()
  const phone = useIsPhone()
  return (
    <div className="flex flex-col items-center pt-2 text-center">
      <div className="relative w-full">
        <ProductMockup product={product} variant={variant} items={product.mode === 'gallery' ? undefined : [entry]} className="aspect-[5/4] rounded-xl" />
        <motion.div
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.15, duration: 0.4, ease }}
          className="absolute left-3 top-3 flex items-center gap-1.5 rounded-full bg-success-bg px-3 py-1.5 text-12-m text-type-success shadow-sm"
        >
          <CheckCircle size={16} weight="fill" /> In your cart
        </motion.div>
      </div>
      <p className="mt-5 text-16-sb">
        {product.digital ? product.name : `${qty} × ${product.name}`}
      </p>
      <p className="mt-0.5 text-13-r text-type-2">
        {sizeLabel(sizeOf(product, variant), unit)} · {money(total)}
      </p>
      {product.digital && <p className="mt-2 max-w-[320px] text-13-r text-type-2">Pay at checkout and it unlocks in this gallery straight away.</p>}

      <div className="mt-6 grid w-full gap-2">
        {!phone && (
          <>
            <Button size="2xl" onClick={onCheckout} icon={ArrowRight} iconPosition="right" interaction="slide">
              Checkout
            </Button>
            <Button variant="outline" size="2xl" onClick={onCart}>
              View cart ({itemCount})
            </Button>
          </>
        )}
        <Button size="xl" variant="ghost" onClick={onAnother}>
          {product.digital ? 'Buy something else with this photo' : 'Make something else with this photo'}
        </Button>
      </div>
      <DialogClose asChild>
        <Button variant="ghost" size="xl" className="mt-2">Keep browsing the gallery</Button>
      </DialogClose>
    </div>
  )
}
