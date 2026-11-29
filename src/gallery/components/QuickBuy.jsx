import { useReducer, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import * as Dialog from '@radix-ui/react-dialog'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ArrowCounterClockwise,
  ArrowLeft,
  ArrowRight,
  CaretRight,
  CheckCircle,
  Hand,
  MagnifyingGlassMinus,
  MagnifyingGlassPlus,
  Minus,
  Plus,
  Rectangle,
  Storefront,
  Warning,
  X,
  Check,
  DownloadSimple,
} from '@phosphor-icons/react'
import { productById } from '../../data/catalog'
import { quickBuyMenu } from '../../data/storeConfig'
import { gallery } from '../../data/gallery'
import { cellAspect, defaultOrientation, defaultVariant, frameInches, fromPrice, sizeOf, unitPrice } from '../../lib/pricing'
import { DEFAULT_CROP, printDpi, quality } from '../../lib/crop'
import { useStore } from '../../state/store'
import { AnimatedNumber, Badge, Button } from '../../components/ui'
import ProductMockup from '../../components/ProductMockup'
import OptionGroup from '../../components/OptionGroup'
import CropEditor from '../../components/CropEditor'
import PhotographerLink from '../../components/PhotographerLink'
import { cn, money } from '../../lib/utils'
import { addOrderToCart } from '../lib/downloads'

// What the panel lists is the photographer's pick per catalog (Store → catalog → Quick buy): up to 5
// categories of single-photo products. The full range (sets, albums, packages) lives in the store.
const STEPS = ['Product', 'Size & finish', 'Crop', 'Added to cart']
// Files have nothing to size or crop: Product → Details → Added to cart.
const FILE_STEPS = ['Product', 'Details', null, 'Added to cart']
const MAX_QTY = 20
const ease = [0.22, 1, 0.36, 1]

/**
 * Quick buy: a side panel that turns one gallery photo into a print, or a high-res file, without leaving
 * the gallery. Same flow as the store (product → options → crop → cart) with fewer products, and the photo
 * already chosen. The first step lists the catalog's quick-buy categories as chips (`quickBuyMenu`). Files (Digital Download, Whole Gallery Download) skip size and crop.
 * `photo` must already be registered with the store (see `registerPhoto`); null closes the panel.
 * `startProduct`: a product id to open on (skipping the list), and `startVariant` its choices (e.g. the
 * Digital Download version picked in Download photo). `digital`: `{ owns(photo), ownsAll }` when
 * the gallery sells High res through the store (lib/downloads.js → rules.paid), else null: no files listed.
 */
export default function QuickBuy({ photo, onClose, startProduct, startVariant, digital }) {
  // Keep the last photo so the panel can animate out after `photo` goes null.
  const last = useRef(photo)
  if (photo) last.current = photo
  const open = !!photo

  return (
    <Dialog.Root open={open} onOpenChange={(o) => !o && onClose()}>
      <AnimatePresence>
        {open && (
          <Dialog.Portal forceMount>
            <Dialog.Overlay asChild>
              <motion.div
                className="fixed inset-0 z-50 bg-black/30 backdrop-blur-[2px]"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              />
            </Dialog.Overlay>
            <Dialog.Content asChild aria-describedby={undefined}>
              <motion.div
                initial={{ x: '100%' }}
                animate={{ x: 0 }}
                exit={{ x: '100%' }}
                transition={{ duration: 0.55, ease }}
                className="fixed inset-y-0 right-0 z-50 flex w-full max-w-[460px] flex-col bg-surface-1 shadow-2xl sm:inset-y-2 sm:right-2 sm:rounded-2xl"
              >
                <Flow key={`${last.current.id}:${startProduct ?? ''}:${startVariant?.size ?? ''}`} photo={last.current} start={startProduct} startVariant={startVariant} digital={digital} onClose={onClose} />
              </motion.div>
            </Dialog.Content>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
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
  const steps = (file ? FILE_STEPS : STEPS).map((label, i) => [i, label]).filter(([, label]) => label)

  return (
    <>
      {/* header */}
      <div className="border-b border-border px-5 pb-3 pt-4">
        <div className="flex items-center gap-2">
          {step === QB.OPTIONS || step === QB.CROP ? (
            <button
              onClick={() => send({ type: 'back' })}
              aria-label="Back"
              className="-ml-1.5 grid h-9 w-9 place-items-center rounded-full transition hover:bg-surface-2"
            >
              <ArrowLeft size={16} />
            </button>
          ) : null}
          <Dialog.Title className="min-w-0 flex-1 truncate text-16-sb">
            {step === QB.ADDED ? 'Added to cart' : step === QB.PRODUCT ? 'Buy' : product.name}
          </Dialog.Title>
          <Dialog.Close className="grid h-9 w-9 place-items-center rounded-full bg-surface-2 transition hover:bg-[#ececec]" aria-label="Close">
            <X size={16} />
          </Dialog.Close>
        </div>
        <div
          className={cn('mt-3 grid gap-1.5', steps.length === 3 ? 'grid-cols-3' : 'grid-cols-4')}
          aria-label={`Step ${steps.findIndex(([i]) => i === step) + 1} of ${steps.length}: ${steps.find(([i]) => i === step)?.[1]}`}
        >
          {steps.map(([i, s]) => (
            <div key={s} className="min-w-0">
              <div className="h-1 overflow-hidden rounded-full bg-surface-2">
                <motion.div
                  className="h-full rounded-full bg-type-0"
                  initial={false}
                  animate={{ width: i <= step ? '100%' : '0%' }}
                  transition={{ duration: 0.45, ease }}
                />
              </div>
              {/* labels drop on short screens (phone landscape) to leave room for the step itself */}
              <p className={cn('mt-1.5 truncate text-11-m [@media(max-height:480px)]:hidden', i === step ? 'text-type-0' : 'text-type-3')}>{s}</p>
            </div>
          ))}
        </div>
      </div>

      {/* body */}
      <div ref={bodyRef} className="relative flex-1 overflow-y-auto overflow-x-hidden">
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
            {step === QB.PRODUCT && <ProductStep photo={photo} menu={menu} cat={cat} onCat={setCat} digital={digital} onPick={pick} onStore={() => leave('/store')} />}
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
      </div>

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
              <Button size="lg" variant="outline" onClick={onClose}>Close</Button>
            ) : inCart ? (
              <Button size="lg" onClick={() => leave('/cart')}>View cart <ArrowRight size={16} /></Button>
            ) : (
              <Button size="lg" onClick={addToCart}>Add to cart <ArrowRight size={16} /></Button>
            )
          ) : step === QB.OPTIONS ? (
            <Button size="lg" onClick={() => send({ type: 'next' })}>
              Continue<span className="max-sm:hidden"> to crop</span> <ArrowRight size={16} />
            </Button>
          ) : (
            <Button size="lg" onClick={addToCart}>
              Add to cart <ArrowRight size={16} />
            </Button>
          )}
        </div>
      )}
    </>
  )
}

// ---------------------------------------------------------------------------

function ProductStep({ photo, menu, cat, onCat, digital, onPick, onStore }) {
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
            <div role="tablist" aria-label="Categories" className="no-scrollbar -mx-5 mb-3 flex gap-1.5 overflow-x-auto px-5">
              {menu.map((c) => (
                <button
                  key={c.id}
                  role="tab"
                  aria-selected={c.id === current.id}
                  onClick={() => onCat(c.id)}
                  className={cn(
                    'flex h-9 shrink-0 items-center rounded-full px-3.5 text-13-m transition',
                    c.id === current.id ? 'bg-primary text-primary-foreground' : 'bg-surface-2 text-type-1 hover:text-type-0'
                  )}
                >
                  {c.name}
                </button>
              ))}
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

      <button
        onClick={onStore}
        className="mt-5 flex w-full items-center justify-between rounded-xl px-3 py-3 text-13-r text-type-1 transition hover:bg-surface-2 hover:text-type-0"
      >
        <span className="flex items-center gap-2">
          <Storefront size={16} /> Albums, sets and packages are in the full store
        </span>
        <ArrowRight size={14} />
      </button>
    </div>
  )
}

const ROW = 'group flex w-full items-center gap-3.5 rounded-xl border border-border bg-surface-1 p-2 pr-3 text-left transition hover:border-type-3'

function PrintRow({ p, photo, onPick }) {
  const items = [{ photoId: photo.id, crop: DEFAULT_CROP, orientation: defaultOrientation(p, photo) }]
  return (
    <button onClick={() => onPick(p)} className={ROW}>
      <ProductMockup product={p} items={items} className="aspect-square w-[84px] shrink-0 rounded-lg" />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <p className="text-14-sb text-type-0">{p.name}</p>
          {p.badge && <Badge tone="muted">{p.badge}</Badge>}
        </div>
        <p className="mt-0.5 line-clamp-2 text-12-r text-type-2">{p.tagline}</p>
        <p className="mt-1 text-13-m text-type-0">From {money(fromPrice(p))}</p>
      </div>
      <CaretRight size={16} className="shrink-0 text-type-3 transition group-hover:translate-x-0.5 group-hover:text-type-0" />
    </button>
  )
}

/** A file for this photo (Digital Download): "Yours" once bought. */
function FileRow({ p, photo, mine, onPick }) {
  return (
    <button onClick={() => onPick(p)} className={ROW}>
      <ProductMockup product={p} items={[{ photoId: photo.id }]} scene={false} className="aspect-square w-[84px] shrink-0 rounded-lg bg-surface-2" />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <p className="text-14-sb text-type-0">{p.name}</p>
          {p.badge && <Badge tone="muted">{p.badge}</Badge>}
        </div>
        <p className="mt-0.5 line-clamp-2 text-12-r text-type-2">{p.tagline}</p>
        <p className={cn('mt-1 text-13-m', mine ? 'text-success' : 'text-type-0')}>
          {mine ? 'Yours: download it from the photo' : `${p.options[0].values.length > 1 ? 'From ' : ''}${money(fromPrice(p))} this photo`}
        </p>
      </div>
      <CaretRight size={16} className="shrink-0 text-type-3 transition group-hover:translate-x-0.5 group-hover:text-type-0" />
    </button>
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
          <OptionGroup option={versions} value={variant.size} onChange={(v) => onOption('size', v)} compact />
        </div>
      )}
      <ul className="mt-5 space-y-2 border-t border-border pt-5 text-13-r text-type-1">
        {product.details.map((d) => (
          <li key={d} className="flex items-center gap-2">
            <Check size={13} weight="bold" className="shrink-0" /> {d}
          </li>
        ))}
      </ul>
      <p
        className={cn(
          'mt-5 flex items-start gap-2.5 rounded-xl p-3 text-13-r',
          owned ? 'bg-success-bg text-success' : 'bg-surface-2 text-type-1'
        )}
      >
        {owned ? <CheckCircle size={17} className="mt-px shrink-0" /> : <DownloadSimple size={17} className="mt-px shrink-0" />}
        {owned
          ? whole ? `You already own every photo in this gallery in ${sizeOf(product, variant).label.toLowerCase()}.` : `You already own this photo in ${sizeOf(product, variant).label.toLowerCase()}. Download it from the photo.`
          : inCart ? 'Already in your cart. Pay at checkout and it unlocks here.'
          : 'Nothing to ship or crop. Pay at checkout and the download unlocks in this gallery.'}
      </p>
    </div>
  )
}

function OptionsStep({ product, variant, entry, qty, setQty, onOption }) {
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
          <OptionGroup key={o.id} option={o} value={variant[o.id]} onChange={(v) => onOption(o.id, v)} compact />
        ))}

        <div className="flex items-center justify-between">
          <div>
            <p className="text-13-m text-type-0">Quantity</p>
            <p className="text-12-r text-type-2">Copies of this photo</p>
          </div>
          <div className="flex items-center gap-1 rounded-full border border-border p-1">
            <button
              onClick={() => setQty((q) => Math.max(1, q - 1))}
              disabled={qty <= 1}
              aria-label="Fewer"
              className="grid h-8 w-8 place-items-center rounded-full transition hover:bg-surface-2 disabled:opacity-40"
            >
              <Minus size={14} />
            </button>
            <span className="w-7 text-center text-14-m tabular-nums" aria-live="polite">{qty}</span>
            <button
              onClick={() => setQty((q) => Math.min(MAX_QTY, q + 1))}
              disabled={qty >= MAX_QTY}
              aria-label="More"
              className="grid h-8 w-8 place-items-center rounded-full transition hover:bg-surface-2 disabled:opacity-40"
            >
              <Plus size={14} />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

function CropStep({ photo, product, variant, entry, setEntry }) {
  const crop = entry.crop || DEFAULT_CROP
  const aspect = cellAspect(product, variant, entry.orientation)
  const inches = frameInches(product, variant, entry.orientation)
  const dpi = printDpi(photo, crop, aspect, inches.w)
  const q = quality(dpi)
  const update = (patch) => setEntry((e) => ({ ...e, ...patch }))
  const setZoom = (z) => update({ crop: { ...crop, zoom: Math.min(3, Math.max(1, z)) } })

  return (
    <div className="space-y-5">
      <div className="relative overflow-hidden rounded-xl bg-[#ececec]">
        <CropEditor photo={photo} crop={crop} aspect={aspect} onChange={(c) => update({ crop: c })} className="h-[clamp(160px,45svh,340px)]" />
        <div className="pointer-events-none absolute left-3 top-3 flex items-center gap-1.5 rounded-full bg-white/85 px-2.5 py-1 text-11-r text-type-1 backdrop-blur">
          <Hand size={13} /> Drag to reposition · scroll or pinch to zoom
        </div>
        <div className="pointer-events-none absolute bottom-3 right-3 rounded-full bg-white/85 px-2.5 py-1 text-11-m tabular-nums text-type-1 backdrop-blur">
          {inches.w} × {inches.h}"
        </div>
      </div>

      {product.allowOrientation && (
        <div>
          <p className="mb-2 text-13-m">Orientation</p>
          <div className="grid grid-cols-2 gap-1 rounded-xl bg-surface-2 p-1">
            {['portrait', 'landscape'].map((o) => (
              <button
                key={o}
                onClick={() => update({ orientation: o, crop: DEFAULT_CROP })}
                className={cn('relative flex items-center justify-center gap-2 rounded-lg py-2 text-13-r capitalize transition', entry.orientation === o ? 'text-type-0' : 'text-type-2')}
              >
                {entry.orientation === o && <motion.span layoutId="qb-orient" className="absolute inset-0 rounded-lg bg-surface-1 shadow-sm" transition={{ duration: 0.35, ease }} />}
                <Rectangle size={16} className={cn('relative', o === 'portrait' && 'rotate-90')} />
                <span className="relative">{o}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      <div>
        <div className="mb-2 flex items-center justify-between">
          <p className="text-13-m">Zoom</p>
          <span className="text-12-r tabular-nums text-type-2">{Math.round(crop.zoom * 100)}%</span>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={() => setZoom(crop.zoom - 0.1)} aria-label="Zoom out" className="text-type-2 hover:text-type-0">
            <MagnifyingGlassMinus size={18} />
          </button>
          <input
            type="range"
            min={1}
            max={3}
            step={0.01}
            value={crop.zoom}
            onChange={(e) => setZoom(+e.target.value)}
            aria-label="Zoom"
            className="range flex-1"
            style={{ '--p': `${((crop.zoom - 1) / 2) * 100}%` }}
          />
          <button onClick={() => setZoom(crop.zoom + 0.1)} aria-label="Zoom in" className="text-type-2 hover:text-type-0">
            <MagnifyingGlassPlus size={18} />
          </button>
        </div>
      </div>

      <div
        className={cn(
          'flex items-start gap-2.5 rounded-xl p-3 text-13-r',
          q.tone === 'good' && 'bg-success-bg text-success',
          q.tone === 'ok' && 'bg-surface-2 text-type-1',
          q.tone === 'low' && 'bg-amber-50 text-amber-800'
        )}
      >
        {q.tone === 'low' ? <Warning size={17} className="mt-px shrink-0" /> : <CheckCircle size={17} className="mt-px shrink-0" />}
        <div className="flex-1">
          <p className="text-13-m">{q.label}</p>
          <p className="opacity-80">{q.tone === 'low' ? 'Zoom out or choose a smaller size for a sharper print.' : `Prints at ~${dpi} DPI at this size.`}</p>
        </div>
        <Button variant="ghost" size="sm" className="-my-1 -mr-1.5" onClick={() => update({ crop: DEFAULT_CROP })}>
          <ArrowCounterClockwise size={14} /> Reset
        </Button>
      </div>

      <p className="text-12-r-p text-type-3"><PhotographerLink className="hover:text-type-0" /> reviews every crop before your order goes to print.</p>
    </div>
  )
}

function AddedStep({ product, variant, entry, qty, total, itemCount, onCheckout, onCart, onAnother }) {
  return (
    <div className="flex flex-col items-center pt-2 text-center">
      <div className="relative w-full">
        <ProductMockup product={product} variant={variant} items={product.mode === 'gallery' ? undefined : [entry]} className="aspect-[5/4] rounded-xl" />
        <motion.div
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.15, duration: 0.4, ease }}
          className="absolute left-3 top-3 flex items-center gap-1.5 rounded-full bg-success-bg px-3 py-1.5 text-12-m text-success shadow-sm"
        >
          <CheckCircle size={15} weight="fill" /> In your cart
        </motion.div>
      </div>
      <p className="mt-5 text-16-sb">
        {product.digital ? product.name : `${qty} × ${product.name}`}
      </p>
      <p className="mt-0.5 text-13-r text-type-2">
        {sizeOf(product, variant).label} · {money(total)}
      </p>
      {product.digital && <p className="mt-2 max-w-[320px] text-13-r text-type-2">Pay at checkout and it unlocks in this gallery straight away.</p>}

      <div className="mt-6 grid w-full gap-2">
        <Button size="lg" onClick={onCheckout} arrow>
          Checkout
        </Button>
        <Button variant="outline" size="lg" onClick={onCart}>
          View cart ({itemCount})
        </Button>
        <Button variant="ghost" onClick={onAnother}>
          {product.digital ? 'Buy something else with this photo' : 'Make something else with this photo'}
        </Button>
      </div>
      <Dialog.Close asChild>
        <button className="mt-2 text-13-r text-type-2 underline-offset-4 transition hover:text-type-0 hover:underline">Keep browsing the gallery</button>
      </Dialog.Close>
    </div>
  )
}
