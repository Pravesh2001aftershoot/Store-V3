import { useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Check, Info, ImagesSquare, Package as PackageIcon, ArrowRight, Handbag } from '@phosphor-icons/react'
import { categories, packages, productById, products } from '../data/catalog'
import { getPhoto } from '../data/gallery'
import { defaultVariant, sizeOf, unitPrice, packageSavePct, SHOW_PACKAGE_SAVE_BADGE } from '../lib/pricing'
import { Accordion, AnimatedNumber, Badge, BottomCTA, Button, Carousel, PhotoTile, useIsPhone } from '../components/ui'
import ProductMockup from '../components/ProductMockup'
import { vendorScenes } from '../data/vendorScenes'
import ProductCard from '../components/ProductCard'
import OptionGroup from '../components/OptionGroup'
import { cn, money } from '../lib/utils'
import { sizeLabel, sizeUnitPref } from '../lib/units'
import { useStore } from '../state/store'
import { getActiveGalleryId } from '../data/galleries'
import { usePurchases } from '../data/purchases'

const ease = [0.22, 1, 0.36, 1]

function HowManyNote({ product, variant }) {
  const size = sizeOf(product, variant)
  const [unit] = sizeUnitPref.use()
  let text
  if (product.mode === 'gallery')
    text = (
      <>
        <b className="font-medium text-type-0">Every photo in your gallery</b>, including any your photographer adds later. No photos to pick: it’s ready to download as soon as you pay.
      </>
    )
  else if (product.digital)
    text = (
      <>
        You can select <b className="font-medium text-type-0">multiple photos</b> next. Each photo is one high-res file, e.g. 3 photos = <b className="font-medium text-type-0">3 downloads</b>. They unlock in your gallery as soon as you pay.
      </>
    )
  else if (product.mode === 'unit')
    text = (
      <>
        You can select <b className="font-medium text-type-0">multiple photos</b> next. Each photo becomes its own {product.name.toLowerCase()} in{' '}
        {sizeLabel(size, unit)} — e.g. 3 photos = <b className="font-medium text-type-0">3 × {product.name}</b>.
      </>
    )
  else if (product.mode === 'set')
    text = (
      <>
        Every <b className="font-medium text-type-0">{product.setSize} photos</b> make one {product.name.toLowerCase()}. Choose {product.setSize * 2} photos and you’ll receive 2 sets.
      </>
    )
  else
    text = (
      <>
        Includes <b className="font-medium text-type-0">{product.book.min} photos</b>. Add up to {product.book.max} for {money(product.book.perExtra)} per extra photo.
      </>
    )
  return (
    <div className="flex gap-3 rounded-xl bg-surface-2 p-3.5 text-13-r-p text-type-1">
      <Info size={20} className="mt-0.5 shrink-0 text-type-2" />
      <p>{text}</p>
    </div>
  )
}

export default function Product() {
  const { productId } = useParams()
  const product = productById[productId]
  if (!product) return <p className="p-20 text-center">Product not found.</p>
  return <ProductView product={product} />
}

/**
 * The product page for `product`. `preview` (the dashboard's live preview, with an unsaved draft):
 * the primary button does nothing, and a choice in the URL that the draft no longer offers falls back
 * to the first one. Sections carry `preview-options` / `preview-details` ids so the preview can scroll;
 * `focus` is the part the preview shows, and `details` opens every section of the accordion under it.
 */
/** Hides the Details, Shipping & production and Care accordion sections on the product page for now. */
const HIDE_INFO_SECTIONS = true

export function ProductView({ product, preview = false, focus }) {
  const [params, setParams] = useSearchParams()
  // A photographer's own product can carry images: null shows the mockup, a number shows that image.
  const [shot, setShot] = useState(null)
  // The preview carousel's slide: an option change goes back to the first, where it shows.
  const [slide, setSlide] = useState(0)
  const nav = useNavigate()
  const { lines, dispatch, setDrawer } = useStore()
  const phone = useIsPhone()
  const [unit] = sizeUnitPref.use()
  const purchases = usePurchases(getActiveGalleryId())

  const images = product.images ?? []
  const image = shot != null ? images[shot] ?? null : null

  // Only choices the product still offers (a size switched off in the dashboard falls back).
  const chosen = Object.fromEntries([...params].filter(([k, v]) => product.options.find((o) => o.id === k)?.values.some((x) => x.id === v)))
  const variant = defaultVariant(product, chosen)
  // Lab product photos (WHCC) for this variant, or null for the CSS mockup.
  const scenes = vendorScenes(product, variant)
  // A size change goes to the print-in-a-hand slide (slide 2) when that size has one; any other change to slide 1.
  const setOpt = (id, val) => {
    setShot(null)
    setSlide(id === 'size' && vendorScenes(product, { ...variant, size: val })?.size ? 1 : 0)
    setParams({ ...variant, [id]: val }, { replace: true, preventScrollReset: true })
  }
  const price = unitPrice(product, variant, product.mode === 'book' ? product.book.min : 0)
  const cat = categories.find((c) => c.id === product.category)
  const inPackages = packages.filter((p) => p.slots.some((s) => s.productId === product.id))
  // "You may also like": every other product in this category; none when the category holds only this one.
  const related = products.filter((p) => p.id !== product.id && p.category === product.category)


  const digital = !!product.digital
  const wholeGallery = product.mode === 'gallery'
  // Per file version: the whole gallery in 3,600px is a different item from the originals.
  const inCart = wholeGallery && lines.some((l) => l.productId === product.id && l.variant.size === variant.size)
  const owned = wholeGallery && purchases.ownsGallery(variant.size)
  // Whole Gallery Download has no photos to pick: it goes straight into the cart.
  const start = () => {
    if (preview) return
    if (!wholeGallery) return nav(`/build/product/${product.id}?${new URLSearchParams(variant)}`)
    if (!inCart) dispatch({ type: 'add', line: { kind: 'product', productId: product.id, variant, photos: [] } })
    setDrawer(true)
  }
  const cta = (
    <Button size="2xl" className="h-14 w-full" onClick={start} disabled={owned} icon={ArrowRight} iconPosition={owned ? 'none' : 'right'} interaction="slide">
      {owned ? <><Check /> You own the whole gallery in this file</> : wholeGallery ? <><Handbag /> {inCart ? 'In your cart' : 'Add to cart'}</> : <><ImagesSquare /> Choose photos from gallery</>}
    </Button>
  )
  // A file has one fixed "size" (Original resolution): nothing to choose.
  const choices = product.options.filter((o) => !(digital && o.values.length < 2))

  return (
    <div className="mx-auto max-w-[1360px] px-4 pt-6 md:px-8 md:pt-10">
      {/* The header tabs cover the store's sections, so the trail starts at this product's tab. */}
      <nav aria-label="Breadcrumb" className="text-13-r text-type-3">
        <Link to={`/shop/${cat.id}`} className="inline-flex items-center justify-center hover:text-type-0 max-sm:min-h-10 max-sm:min-w-10">{cat.name}</Link> <span className="mx-1.5">/</span>
        <span className="text-type-1">{product.name}</span>
      </nav>

      <div className="mt-6 grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-14">
        {/* Preview */}
        <div className="lg:sticky lg:top-28 lg:self-start">
          <div className="relative">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={image ? `shot-${shot}` : 'views'} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }}>
                {image ? (
                  <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-surface-2 md:aspect-[5/5]">
                    <img src={image.src} alt={`${product.name}, image ${shot + 1}`} className="absolute inset-0 h-full w-full object-cover" />
                  </div>
                ) : digital ? (
                  <div className="overflow-hidden rounded-2xl">
                    <ProductMockup product={product} variant={variant} className="md:aspect-[5/5]" />
                  </div>
                ) : scenes ? (
                  // The lab's photos with the client's photo in them: the chosen frame first, then the print in a
                  // hand at the chosen size (to scale), then the extra shots (both frames, the corners, the back).
                  // A carousel, no autoplay.
                  <Carousel
                    label="Product preview"
                    interval={0}
                    index={slide}
                    onIndexChange={setSlide}
                    items={[null, scenes.size && 'size', ...scenes.more.map((x) => x.id)].filter((id) => id !== false).map((id) => (
                      <div key={id ?? 'main'} className="relative overflow-hidden rounded-2xl">
                        <ProductMockup product={product} variant={variant} shot={id} className="md:aspect-[5/5]" />
                        {id === 'size' && (
                          <Badge tone="overlay" size="lg" className="absolute bottom-4 left-4">
                            {sizeLabel(sizeOf(product, variant), unit)} print, to scale
                          </Badge>
                        )}
                      </div>
                    ))}
                  />
                ) : (
                  // The mockup in a room, up close, and the photo on its own: a carousel (no autoplay).
                  <Carousel
                    label="Product preview"
                    interval={0}
                    items={[
                      <div key="wall" className="overflow-hidden rounded-2xl">
                        <ProductMockup product={product} variant={variant} className="md:aspect-[5/5]" />
                      </div>,
                      <div key="detail" className="overflow-hidden rounded-2xl">
                        <ProductMockup product={product} variant={variant} zoom={2.1} className="md:aspect-[5/5]" />
                      </div>,
                      <div key="photo" className="grid aspect-[4/5] place-items-center overflow-hidden rounded-2xl bg-surface-2 p-10 md:aspect-[5/5]">
                        <img src={getPhoto('p1043').src} alt="" className="max-h-full rounded-lg object-contain shadow-lg" />
                      </div>,
                    ]}
                  />
                )}
              </motion.div>
            </AnimatePresence>
            {product.badge && <Badge tone="overlay" className="absolute left-4 top-4">{product.badge}</Badge>}
          </div>
          {images.length > 0 && (
            <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto p-1">
              <PhotoTile label="Preview with your photo" selected={shot == null} onClick={() => setShot(null)} className="h-16 w-16 shrink-0">
                <ProductMockup product={product} variant={variant} className="absolute inset-0 h-full w-full" />
              </PhotoTile>
              {images.map((img, i) => (
                <PhotoTile key={i} src={img.src} label={`Image ${i + 1}`} selected={shot === i} onClick={() => setShot(i)} className="h-16 w-16 shrink-0" />
              ))}
            </div>
          )}
          <p className="mt-3 text-center text-12-r text-type-3">
            {wholeGallery ? 'Every photo in your gallery, in the file you choose.' : digital ? 'A preview with sample photos. You’ll pick your own next.' : 'Preview updates as you change options. You’ll pick your own photos next.'}
          </p>
        </div>

        {/* Configurator */}
        <div>
          <h1 className="text-36-sb md:text-48-sb">{product.name}</h1>
          {product.tagline && <p className="mt-2 text-16-r text-type-2">{product.tagline}</p>}
          <div className="mt-5 flex items-baseline gap-2">
            <span className="text-30-m">
              <AnimatedNumber value={price} format={money} />
            </span>
            {sizeOf(product, variant).compareAt && (
              <s className="text-16-r tabular-nums text-type-3">{money(sizeOf(product, variant).compareAt)}</s>
            )}
            <span className="text-14-r text-type-2">{wholeGallery ? 'whole gallery' : digital ? 'per photo' : product.mode === 'unit' ? 'per piece' : product.mode === 'set' ? `per set of ${product.setSize}` : `incl. ${product.book.min} photos`}</span>
          </div>
          {/* Options carry no prices: this one price follows the whole combination. Delivery is added at checkout. */}
          {!digital && (
            <p className="mt-1 text-13-r text-type-3">
              Starting price for {product.mode === 'set' ? `one set of ${product.setSize}` : product.mode === 'book' ? `one book with ${product.book.min} photos` : 'one piece'} with the options below. The final cost is worked out at checkout, once you choose a delivery method.
            </p>
          )}

          <div id="preview-options" className={cn('mt-8 space-y-7 border-t border-border pt-7', !choices.length && 'hidden')}>
            {choices.map((o) => (
              <OptionGroup key={o.id} option={o} value={variant[o.id]} onChange={(v) => setOpt(o.id, v)} showPrices={false} />
            ))}
          </div>

          <div className="mt-8 space-y-3">
            <HowManyNote product={product} variant={variant} />
            {!phone && cta}
          </div>

          {/* Phones: the next step stays in reach at the bottom of the screen. */}
          <BottomCTA portal>{cta}</BottomCTA>

          {inPackages.length > 0 && (
            <div className="mt-8 rounded-2xl border border-border bg-surface-1 p-4">
              <p className="flex items-center gap-2 text-13-sb">
                <PackageIcon size={16} /> Save more in a package
              </p>
              <div className="mt-3 space-y-1">
                {inPackages.map((p) => (
                  <Link key={p.id} to={`/packages/${p.id}`} className="group flex min-h-10 items-center justify-between rounded-lg px-2 py-2 text-14-r transition hover:bg-surface-2">
                    <span>{p.name}</span>
                    <span className="flex items-center gap-2 text-type-2">
                      {SHOW_PACKAGE_SAVE_BADGE && packageSavePct(p) > 0 && <Badge tone="success">Save {packageSavePct(p)}%</Badge>}
                      <ArrowRight size={16} className="transition group-hover:translate-x-1" />
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          )}

          <div id="preview-details" />
          {/* Details, Shipping & production and Care are hidden for now (HIDE_INFO_SECTIONS); digital products keep Delivery and Licence. */}
          {(digital || !HIDE_INFO_SECTIONS) && <Accordion
            className="mt-8"
            defaultOpen={0}
            expanded={focus === 'details'}
            items={[
              ...(HIDE_INFO_SECTIONS ? [] : [{
                q: 'Details',
                a: (
                  <>
                    {product.description && <p className="whitespace-pre-line">{product.description}</p>}
                    <ul className={cn('space-y-1.5', product.description && 'mt-3')}>
                      {product.details.map((d) => (
                        <li key={d} className="flex items-center gap-2">
                          <Check size={12} weight="bold" /> {d}
                        </li>
                      ))}
                    </ul>
                  </>
                ),
              }]),
              ...(digital
                ? [
                    { q: 'Delivery', a: 'Nothing is shipped. As soon as you pay, the files unlock in your gallery: download them in High res from a photo, a selection or the whole gallery, as often as you like.' },
                    { q: 'Licence', a: 'For personal use: print them anywhere, share them with family and friends and post them online with credit. Ask your photographer about commercial use.' },
                  ]
                : HIDE_INFO_SECTIONS ? [] : [
                    ...(product.shipping ? [{ q: 'Shipping & production', a: <p className="whitespace-pre-line">{product.shipping}</p> }] : []),
                    ...(product.care ? [{ q: 'Care', a: <p className="whitespace-pre-line">{product.care}</p> }] : []),
                  ]),
            ]}
          />}
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-5 md:mt-28">
          <h2 className="mb-8 text-30-m">You may also like</h2>
          <div className="grid gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
