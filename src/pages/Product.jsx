import { useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Check, Info, ImagesSquare, Package as PackageIcon, ArrowRight, Truck, ArrowsOut, Image as ImageIcon, FrameCorners, DownloadSimple, Handbag } from '@phosphor-icons/react'
import { categories, packages, productById, products } from '../data/catalog'
import { getPhoto } from '../data/gallery'
import { choicePrices, defaultVariant, sizeOf, unitPrice, packageSavePct } from '../lib/pricing'
import { Accordion, AnimatedNumber, Badge, Button } from '../components/ui'
import ProductMockup from '../components/ProductMockup'
import ProductCard from '../components/ProductCard'
import OptionGroup from '../components/OptionGroup'
import { cn, money } from '../lib/utils'
import { useStore } from '../state/store'
import { getActiveGalleryId } from '../data/galleries'
import { usePurchases } from '../data/purchases'

const ease = [0.22, 1, 0.36, 1]

function HowManyNote({ product, variant }) {
  const size = sizeOf(product, variant)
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
        {size.label} — e.g. 3 photos = <b className="font-medium text-type-0">3 × {product.name}</b>.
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
      <Info size={18} className="mt-0.5 shrink-0 text-type-2" />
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
export function ProductView({ product, preview = false, focus }) {
  const [params, setParams] = useSearchParams()
  const [view, setView] = useState('wall')
  // A photographer's own product can carry images: null shows the mockup, a number shows that image.
  const [shot, setShot] = useState(null)
  const nav = useNavigate()
  const { lines, dispatch, setDrawer } = useStore()
  const purchases = usePurchases(getActiveGalleryId())

  const images = product.images ?? []
  const image = shot != null ? images[shot] ?? null : null

  // Only choices the product still offers (a size switched off in the dashboard falls back).
  const chosen = Object.fromEntries([...params].filter(([k, v]) => product.options.find((o) => o.id === k)?.values.some((x) => x.id === v)))
  const variant = defaultVariant(product, chosen)
  const setOpt = (id, val) => { setShot(null); setParams({ ...variant, [id]: val }, { replace: true, preventScrollReset: true }) }
  const price = unitPrice(product, variant, product.mode === 'book' ? product.book.min : 0)
  const cat = categories.find((c) => c.id === product.category)
  const inPackages = packages.filter((p) => p.slots.some((s) => s.productId === product.id))
  const related = products.filter((p) => p.id !== product.id && p.category === product.category).concat(products.filter((p) => p.category !== product.category)).slice(0, 3)

  const views = [
    { id: 'wall', label: 'In room', icon: FrameCorners },
    { id: 'detail', label: 'Detail', icon: ArrowsOut },
    { id: 'photo', label: 'Photo', icon: ImageIcon },
  ]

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
  // A file has one fixed "size" (Original resolution): nothing to choose.
  const choices = product.options.filter((o) => !(digital && o.values.length < 2))

  return (
    <div className="mx-auto max-w-[1360px] px-4 pt-6 md:px-8 md:pt-10">
      <nav className="text-13-r text-type-3">
        <Link to="/store" className="hover:text-type-0">Store</Link> <span className="mx-1.5">/</span>
        <Link to={`/shop/${cat.id}`} className="hover:text-type-0">{cat.name}</Link> <span className="mx-1.5">/</span>
        <span className="text-type-1">{product.name}</span>
      </nav>

      <div className="mt-6 grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-14">
        {/* Preview */}
        <div className="lg:sticky lg:top-28 lg:self-start">
          <div className="relative overflow-hidden rounded-2xl">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={image ? `shot-${shot}` : view} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }}>
                {image ? (
                  <div className="relative aspect-[4/5] bg-surface-2 md:aspect-[5/5]">
                    <img src={image.src} alt={`${product.name}, image ${shot + 1}`} className="absolute inset-0 h-full w-full object-cover" />
                  </div>
                ) : view === 'photo' ? (
                  <div className="grid aspect-[4/5] place-items-center bg-surface-2 p-10 md:aspect-[5/5]">
                    <img src={getPhoto('p1043').src} alt="" className="max-h-full rounded-lg object-contain shadow-lg" />
                  </div>
                ) : (
                  <ProductMockup product={product} variant={variant} zoom={view === 'detail' ? 2.1 : 1} className="md:aspect-[5/5]" />
                )}
              </motion.div>
            </AnimatePresence>
            {product.badge && <Badge className="absolute left-4 top-4">{product.badge}</Badge>}
            {!image && !digital && <div className="absolute bottom-4 left-1/2 flex w-max max-w-[calc(100%-1rem)] -translate-x-1/2 gap-1 rounded-full bg-surface-1/85 p-1 shadow-sm ring-1 ring-border backdrop-blur">
              {views.map((v) => (
                <button
                  key={v.id}
                  onClick={() => setView(v.id)}
                  className={cn('relative flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-12-r transition', view === v.id ? 'text-white' : 'text-type-1 hover:text-type-0')}
                >
                  {view === v.id && <motion.span layoutId="view-pill" className="absolute inset-0 rounded-full bg-type-0" transition={{ duration: 0.4, ease }} />}
                  <v.icon size={14} className="relative" />
                  <span className="relative">{v.label}</span>
                </button>
              ))}
            </div>}
          </div>
          {images.length > 0 && (
            <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto">
              <button
                onClick={() => setShot(null)}
                aria-label="Preview with your photo"
                aria-pressed={shot == null}
                className={cn('h-16 w-16 shrink-0 overflow-hidden rounded-xl transition', shot == null ? 'ring-2 ring-type-0 ring-offset-2' : 'opacity-70 ring-1 ring-border hover:opacity-100')}
              >
                <ProductMockup product={product} variant={variant} className="h-full w-full" />
              </button>
              {images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setShot(i)}
                  aria-label={`Image ${i + 1}`}
                  aria-pressed={shot === i}
                  className={cn('h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-surface-2 transition', shot === i ? 'ring-2 ring-type-0 ring-offset-2' : 'opacity-70 ring-1 ring-border hover:opacity-100')}
                >
                  <img src={img.src} alt="" className="h-full w-full object-cover" />
                </button>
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

          <div id="preview-options" className={cn('mt-8 space-y-7 border-t border-border pt-7', !choices.length && 'hidden')}>
            {choices.map((o) => (
              <OptionGroup key={o.id} option={o} value={variant[o.id]} onChange={(v) => setOpt(o.id, v)} prices={choicePrices(product, variant, o.id)} />
            ))}
          </div>

          <div className="mt-8 space-y-3">
            <HowManyNote product={product} variant={variant} />
            <Button size="lg" className="h-14 w-full" onClick={start} disabled={owned} arrow={!owned}>
              {owned ? (
                <><Check size={18} /> You own the whole gallery in this file</>
              ) : wholeGallery ? (
                <><Handbag size={18} /> {inCart ? 'In your cart' : 'Add to cart'}</>
              ) : (
                <><ImagesSquare size={18} /> Choose photos from gallery</>
              )}
            </Button>
            <p className="flex items-center justify-center gap-1.5 text-12-r text-type-3">
              {digital ? (
                <><DownloadSimple size={14} /> Download instantly after payment, from your gallery</>
              ) : (
                <><Truck size={14} /> Ships in 5–7 business days · Free returns on damaged items</>
              )}
            </p>
          </div>

          {inPackages.length > 0 && (
            <div className="mt-8 rounded-2xl border border-border bg-surface-1 p-4">
              <p className="flex items-center gap-2 text-13-sb">
                <PackageIcon size={16} /> Save more in a package
              </p>
              <div className="mt-3 space-y-1">
                {inPackages.map((p) => (
                  <Link key={p.id} to={`/packages/${p.id}`} className="group flex items-center justify-between rounded-lg px-2 py-2 text-14-r transition hover:bg-surface-2">
                    <span>{p.name}</span>
                    <span className="flex items-center gap-2 text-type-2">
                      {packageSavePct(p) > 0 && <Badge tone="success">Save {packageSavePct(p)}%</Badge>}
                      <ArrowRight size={14} className="transition group-hover:translate-x-1" />
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          )}

          <div id="preview-details" />
          <Accordion
            className="mt-8"
            defaultOpen={0}
            expanded={focus === 'details'}
            items={[
              {
                q: 'Details',
                a: (
                  <>
                    {product.description && <p className="whitespace-pre-line">{product.description}</p>}
                    <ul className={cn('space-y-1.5', product.description && 'mt-3')}>
                      {product.details.map((d) => (
                        <li key={d} className="flex items-center gap-2">
                          <Check size={13} weight="bold" /> {d}
                        </li>
                      ))}
                    </ul>
                  </>
                ),
              },
              ...(digital
                ? [
                    { q: 'Delivery', a: 'Nothing is shipped. As soon as you pay, the files unlock in your gallery: download them in High res from a photo, a selection or the whole gallery, as often as you like.' },
                    { q: 'Licence', a: 'For personal use: print them anywhere, share them with family and friends and post them online with credit. Ask your photographer about commercial use.' },
                  ]
                : [
                    ...(product.shipping ? [{ q: 'Shipping & production', a: <p className="whitespace-pre-line">{product.shipping}</p> }] : []),
                    ...(product.care ? [{ q: 'Care', a: <p className="whitespace-pre-line">{product.care}</p> }] : []),
                  ]),
            ]}
          />
        </div>
      </div>

      <section className="mt-5 md:mt-28">
        <h2 className="mb-8 text-30-m">You may also like</h2>
        <div className="grid gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {related.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>
    </div>
  )
}
