import { useCallback, useLayoutEffect, useMemo, useSyncExternalStore } from 'react'
import { persisted, readJSON } from '../lib/persisted'
import { useDraft } from '../lib/useDraft'
import { categories, fileValue, galleryValue, packageById, packages, productById, products } from './catalog'
import { isChoiceLook, isOptionLook, optionLook } from '../lib/looks'
import { DEFAULT_CATALOG, getActiveGalleryId, getGallery, subscribeActiveGallery, subscribeGalleries } from './galleries'
import { MARKUP, RETAIL_MARKUP, labById, labCost, marked, retailMarked } from './labs'
import { allVariants, fromPrice, variantCount } from '../lib/pricing'

// Store settings: the photographer's catalogs, made in the dashboard's Store section.
//
// catalog.js stays the "as delivered" catalog. A catalog is a set of edits on top of it — which
// products and packages are offered, in what order, at what prices — plus packages the photographer
// built themselves. Each gallery sells from one catalog (gallery.catalogId).
//
//   { catalogs: [{ id, name, created,
//       fulfilment   — { by: 'self' | 'lab', lab: labId | null, markup, priceMarkup }: who prints and ships orders (data/labs.js).
//                      With a `lab`, the catalog offers that lab's products (and the digital ones) instead of
//                      every delivered product, each size and add-on priced at the lab's cost + `markup` (a
//                      fraction; 1 = 100%) until the photographer sets a price. `by: 'lab'`: the lab fulfils
//                      every order, so its products can't take added sizes or options and there are no own
//                      products. `by: 'self'` with a lab: the lab's sheet is only a starting point.
//                      `priceMarkup` (self-fulfilled with no lab only; a fraction, 0 = none): every printed
//                      product's sizes and add-ons start at the store's suggested price + this markup.
//       blank?       — true for a catalog started from a blank sheet: it offers none of the delivered products
//                      or packages (they're left out of its lists, not just hidden), only the photographer's own
//       products     — { [productId]: { hidden, name, tagline, badge, description, details: [string] (null = the
//                          delivered list), care, shipping (empty text = the delivered text; ignored on a
//                          lab-fulfilled catalog, whose page content is the lab's), showCare, showShipping (false = the
//                          page leaves that section out; missing = shown; ignored on a lab-fulfilled catalog), prices: { [optionId]: { [valueId]: number } }, off: { [optionId]: [valueId] },
//                          added? — { [optionId]: [value] }: choices the photographer added to one of the product's
//                                   options (a size: { id, w, h, price }; a choice: { id, label, delta, hex?, note? }),
//                                   after the delivered ones. Ids start with `x`. Not on digital products.
//                          extra? — [{ id, label, type: 'segmented' | 'card' | 'swatch', look?, values: [{ id, label, delta,
//                                   hex?, note?, look? }] }]: options the photographer added, after the delivered ones (ids `xo1`…).
//                                   `look` says what the option changes in the mockup (lib/looks.js); added choices
//                                   on a delivered option carry `look` too when that option has one.
//                          pricing? — 'options' (default: size price + add-ons) | 'variants': each combination of
//                                   choices can have its own price (lib/pricing.js). Printed products with at least
//                                   one option and up to LIMITS.variants combinations; otherwise priced by option.
//                          variantPrices? — { [variantKey]: number }: the combinations the photographer priced
//                                   (`variantKey` in lib/pricing.js, e.g. "frame:walnut|paper:matte|size:10x10").
//                                   Kept while pricing by option, so switching back restores them.
//                          files? — Digital Download only: [{ id, edge: px | null (original), watermark, price,
//                                   gallery: { on, price, discount } }], replacing its file versions. The Whole
//                                   Gallery Download sells the versions whose `gallery.on` is set } }
//       order        — product ids in shop order (null = catalog order)
//       categoryOrder — category ids in the order the store lists them (null = catalog order)
//       packages     — { [packageId]: { hidden, name, tagline, discount, price, popular } }; `price` (dollars)
//                      is a fixed package price that replaces the discount
//       packageOrder — package ids in order (null = catalog order)
//       custom       — packages made in the dashboard: [{ id, name, tagline, discount, hero, slots, custom: true }]
//       customProducts — products made in the dashboard (see `blankProduct`): [{ id, custom: true, hidden,
//                        name, category, tagline, description, details: [string], care, shipping, showCare, showShipping, badge, style, mode, setSize,
//                        book: { min, max, perExtra }, allowOrientation, images: [{ src, w, h }], options,
//                        pricing, variantPrices (as on catalog products) }]
//       quickBuy     — the gallery's Buy panel: [{ category, products: [productId] }], up to LIMITS.quickBuy
//                      categories in panel order (null = QUICK_BUY_DEFAULT). Only single-photo products
//                      (`quickBuyEligible`) are listed; products show in the catalog's product order.
//       quickBuyOff  — true: Quick buy is off. The Buy panel ignores `quickBuy` and lists every single-photo
//                      product on sale, in every category, in store order (no LIMITS.quickBuy cap). `quickBuy`
//                      is kept, so switching it back on restores the photographer's pick. Missing = false.
//       homePage     — true: the store has a home page, and `/store` (where every Buy prints / Shop prints CTA
//                      goes) shows it. Missing or false (the default): `/store` sends the client to `/shop`
//                      (Shop all) and the store has no home page. `copy` is kept either way.
//       copy         — the store home page's words (null = STORE_COPY): { hero: { badge, title, body, primary,
//                      secondary, showSecondary, priceCard, images: [slot | null] × 3 }, sections: { [categories|bestsellers|packages|faq]:
//                      { show, eyebrow, title } }, order: [sectionId] | null (below the hero; null = COPY_SECTIONS),
//                      faq: [{ id, q, a }] | null }. Every key is optional; empty text
//                      falls back to STORE_COPY (see `resolveCopy`). A hero image slot (null = HERO_IMAGES) is
//                      { kind: 'photo' | 'product', photo: photoId | null, upload: { src, w, h } | null (a JPEG data
//                      URL, photo slots only), product: productId | null } (see `heroImage`).
//   }] }
//
// A custom product has the same shape as a catalog product, so the store pages, the builder, the cart
// and lib/pricing.js treat it like any other. Its edits are written straight into its definition (there
// is no "original" to reset to); `products[id]` is only used for catalog products.
//
// The *active* catalog is applied in place to the same objects every store page and lib/pricing.js
// already read, so nothing else needs to change. Which one is active, first match wins:
//   1. the dashboard, while it edits a catalog (`useStoreConfig(id)`)
//   2. `?catalog=<id>` on a store URL (the dashboard's "Preview"), for the rest of that browser tab
//   3. the catalog of the gallery the client came from
//   4. the default catalog
//
// Hidden products and packages leave the shop lists but stay in `productById` / `packageById`, so
// cart lines and packages that already use them still resolve and price correctly. Every catalog's
// custom packages are registered in `packageById` for the same reason.

const KEY = 'store-v3:store'

export const LIMITS = {
  name: 32, tagline: 80, badge: 16, catalog: 40, qty: 50, slots: 6,
  // Custom products, and sizes / choices / options added to catalog products
  description: 400, detail: 60, details: 6, care: 300, shipping: 300, images: 6, sizes: 10, options: 4, choices: 8, optionLabel: 20, choiceLabel: 24, note: 40,
  inches: 60, setSize: 10, bookPhotos: 200,
  // Variant pricing: the most combinations a product can price one by one
  variants: 200,
  // Digital Download file versions
  files: 8,
  // Quick buy: categories in the gallery's Buy panel
  quickBuy: 5,
  // The store home page's words (copy)
  headline: 60, intro: 200, cta: 24, eyebrow: 24, heading: 60, faq: 8, question: 100, answer: 400,
}

/**
 * The store home page's words as delivered. A catalog's `copy` changes any of them; empty text falls
 * back to these. `{photographer}` in the hero intro shows the photographer's name as a link to their
 * portfolio, and `{save}` in the packages heading is the biggest package saving in percent.
 */
export const STORE_COPY = {
  hero: {
    badge: true,
    title: 'Your favourite moments, made to hold.',
    body: 'Archival prints, hand-bound albums and wall art — curated by {photographer} and made from the photos in your gallery.',
    primary: 'Shop the collection',
    secondary: 'View packages',
    showSecondary: true,
    priceCard: true,
    images: [null, null, null],
  },
  sections: {
    categories: { show: true, eyebrow: 'Shop by category', title: 'Something for every wall, shelf and story.' },
    bestsellers: { show: true, eyebrow: 'Client favourites', title: 'Most ordered this season' },
    packages: { show: true, eyebrow: '', title: 'Bundle your favourites and save up to {save}%.' },
    faq: { show: true, eyebrow: 'FAQ', title: 'Good to know' },
  },
  faq: [
    { id: 'f1', q: 'What happens if I select several photos for one product?', a: 'For single-photo products like framed prints, each photo you select becomes its own item in the same size and finish — so choosing 4 photos gives you 4 framed prints. Albums and books hold all selected photos in one item.' },
    { id: 'f2', q: 'Can I adjust how my photos are cropped?', a: 'Yes. After choosing photos you can drag, zoom and rotate the orientation of each one. We also flag photos that may print at a lower resolution.' },
    { id: 'f3', q: 'How do packages work?', a: 'Packages bundle several products at a lower price. You pick the photos for each item in the package, crop them, and the discount is applied automatically in your cart.' },
    { id: 'f4', q: 'When will my order arrive?', a: 'Most prints ship in 5–7 business days. Albums are hand-bound and take 3–4 weeks. Express shipping is available at checkout.' },
    { id: 'f5', q: 'Do you print the photos exactly as they appear in the gallery?', a: 'Your photographer colour-corrects every image for print and reviews your crops before sending them to the lab.' },
  ],
}
export const COPY_SECTIONS = ['categories', 'bestsellers', 'packages', 'faq']

/** A section order with every known section once: unknown ids dropped, missing ones added at the end. */
const readOrder = (list) => {
  const known = Array.isArray(list) ? [...new Set(list.filter((k) => COPY_SECTIONS.includes(k)))] : []
  return [...known, ...COPY_SECTIONS.filter((k) => !known.includes(k))]
}

/**
 * The hero's three pictures as delivered: a big photo on the left, then two product mockups (the
 * catalog's 1st and 5th products on sale). `photo` is what a slot shows when switched to a photo.
 */
export const HERO_IMAGES = [
  { label: 'Left', kind: 'photo', photo: 'p1027', pick: 0 },
  { label: 'Top right', kind: 'product', photo: 'p1011', pick: 0 },
  { label: 'Bottom right', kind: 'product', photo: 'p64', pick: 4 },
]

/**
 * Hero image `i` as the store shows it, from its stored slot (or null) and the products on sale
 * (`list`). A product that isn't on sale falls back to the default one; with no product at all the
 * slot shows its photo. Returns `{ kind, photo, upload, product, custom }`: `photo` is a photo id (in a
 * product slot, null means the product's own sample photo) and `product` the product object.
 */
export const heroImage = (i, slot, list) => {
  const d = HERO_IMAGES[i]
  const s = slot ?? {}
  const product = list.find((p) => p.id === s.product) ?? list[d.pick] ?? list[0] ?? null
  const kind = (s.kind ?? d.kind) === 'product' && product ? 'product' : 'photo'
  return {
    kind,
    photo: kind === 'photo' ? s.photo ?? d.photo : s.photo ?? null,
    upload: kind === 'photo' ? s.upload ?? null : null,
    product: kind === 'product' ? product : null,
    custom: !!slot,
  }
}

const readSlot = (v) => {
  if (!v || typeof v !== 'object') return null
  const u = v.upload
  return {
    kind: v.kind === 'product' ? 'product' : 'photo',
    photo: typeof v.photo === 'string' ? v.photo : null,
    upload: u && typeof u.src === 'string' && u.src.startsWith('data:image/') ? { src: u.src, w: num(u.w, 1, 1), h: num(u.h, 1, 1) } : null,
    product: typeof v.product === 'string' ? v.product : null,
  }
}

/** Sanitises a stored `copy`: known keys only, text cut to its limit, booleans kept. Null when there's nothing. */
const readCopy = (c) => {
  if (!c || typeof c !== 'object') return null
  const text = (v, limit) => (typeof v === 'string' ? v.slice(0, limit) : undefined)
  const bool = (v) => (typeof v === 'boolean' ? v : undefined)
  const pick = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined))
  const h = obj(c.hero)
  const hero = pick({
    badge: bool(h.badge), title: text(h.title, LIMITS.headline), body: text(h.body, LIMITS.intro),
    primary: text(h.primary, LIMITS.cta), secondary: text(h.secondary, LIMITS.cta),
    showSecondary: bool(h.showSecondary), priceCard: bool(h.priceCard),
    images: Array.isArray(h.images) ? HERO_IMAGES.map((_, i) => readSlot(h.images[i])) : undefined,
  })
  const sec = obj(c.sections)
  const sections = Object.fromEntries(COPY_SECTIONS.map((k) => {
    const o = obj(sec[k])
    return [k, pick({ show: bool(o.show), eyebrow: text(o.eyebrow, LIMITS.eyebrow), title: text(o.title, LIMITS.heading) })]
  }))
  const faq = Array.isArray(c.faq)
    ? c.faq.filter((f) => f && typeof f.id === 'string').slice(0, LIMITS.faq).map((f) => ({ id: f.id, q: text(f.q, LIMITS.question) ?? '', a: text(f.a, LIMITS.answer) ?? '' }))
    : null
  return { hero, sections, order: Array.isArray(c.order) ? readOrder(c.order) : null, faq }
}

/**
 * A catalog's `copy` as the store shows it: every key filled in from STORE_COPY, empty text replaced
 * by the delivered words, and FAQ entries without a question left out.
 */
export const resolveCopy = (copy) => {
  const words = (v, fallback) => (typeof v === 'string' && v.trim() ? v.trim() : fallback)
  const h = copy?.hero ?? {}
  const D = STORE_COPY
  return {
    hero: {
      badge: h.badge ?? D.hero.badge,
      title: words(h.title, D.hero.title),
      body: words(h.body, D.hero.body),
      primary: words(h.primary, D.hero.primary),
      secondary: words(h.secondary, D.hero.secondary),
      showSecondary: h.showSecondary ?? D.hero.showSecondary,
      priceCard: h.priceCard ?? D.hero.priceCard,
      images: h.images ?? D.hero.images,
    },
    sections: Object.fromEntries(COPY_SECTIONS.map((k) => {
      const o = copy?.sections?.[k] ?? {}
      const d = D.sections[k]
      // An eyebrow can be cleared on purpose: only a missing one uses the delivered words.
      return [k, { show: o.show ?? d.show, eyebrow: typeof o.eyebrow === 'string' ? o.eyebrow.trim() : d.eyebrow, title: words(o.title, d.title) }]
    })),
    order: readOrder(copy?.order),
    faq: (copy?.faq ?? D.faq).filter((f) => f.q.trim()).map((f) => ({ id: f.id, q: f.q.trim(), a: f.a.trim() })),
  }
}

/**
 * Quick buy (the gallery's Buy panel) sells one photo at a time, so only products made from one photo
 * qualify: not photo sets, albums and books, or the Whole Gallery Download.
 */
export const quickBuyEligible = (p) => p?.mode === 'unit'
/** What a catalog's Buy panel lists until the photographer picks their own. */
export const QUICK_BUY_DEFAULT = [
  { category: 'wall-art', products: ['framed-print', 'canvas', 'metal'] },
  { category: 'prints', products: ['fine-art-print'] },
  { category: 'digital', products: ['digital-download'] },
]
/** Sanitises a stored quick-buy list: known categories, each once, up to LIMITS.quickBuy. */
const readQuickBuy = (v) => {
  if (!Array.isArray(v)) return null
  const seen = new Set()
  return v
    .filter((e) => e && categories.some((c) => c.id === e.category) && !seen.has(e.category) && seen.add(e.category))
    .slice(0, LIMITS.quickBuy)
    .map((e) => ({ category: e.category, products: Array.isArray(e.products) ? [...new Set(e.products.filter((id) => typeof id === 'string'))] : [] }))
}
/** Long edges (px) a Digital Download file version can be, besides the original resolution. */
export const FILE_EDGES = [6000, 5000, 4000, 3600, 3000, 2800, 2400, 2048, 1600, 1200]
/** Preview looks a custom product can borrow for the "your photo in it" mockup (ProductMockup styles). */
export const LOOKS = [
  { id: 'print', label: 'Loose print' },
  { id: 'frame', label: 'Framed' },
  { id: 'canvas', label: 'Canvas' },
  { id: 'metal', label: 'Metal / flat panel' },
  { id: 'acrylic', label: 'Acrylic block' },
  { id: 'photobook', label: 'Book cover' },
  { id: 'plain', label: 'Photo only' },
]
/** How a custom product uses the client's photos (catalog.js `mode`). */
export const MODES = [
  { id: 'unit', label: 'One photo per item' },
  { id: 'set', label: 'A set of photos per item' },
  { id: 'book', label: 'Album or book' },
]
/** Package discount range, as a fraction. */
export const DISCOUNT = { min: 0, max: 0.4, step: 0.01 }
export { DEFAULT_CATALOG }

const clone = (v) => JSON.parse(JSON.stringify(v))
const obj = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {})

/** The catalog as delivered — what "Reset" goes back to, and what the dashboard compares against. */
export const original = {
  products: products.map(clone),
  packages: packages.map(clone),
  productById: Object.fromEntries(products.map((p) => [p.id, clone(p)])),
  packageById: Object.fromEntries(packages.map((p) => [p.id, clone(p)])),
  categories: categories.map(clone),
}

const SELF = { by: 'self', lab: null, markup: MARKUP.default, priceMarkup: RETAIL_MARKUP.default }
const blank = (id, name) => ({ id, name, created: Date.now(), fulfilment: SELF, blank: false, products: {}, order: null, categoryOrder: null, packages: {}, packageOrder: null, custom: [], customProducts: [], quickBuy: null, quickBuyOff: false, homePage: false, copy: null })

const num = (v, fallback, min = 0, max = Infinity) => (typeof v === 'number' && Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : fallback)
export const sizeLabel = (w, h) => `${w} × ${h}"`

/** A new custom product: one size, no options, hidden until the photographer switches it on. */
export const blankProduct = (id, category) => ({
  id,
  custom: true,
  hidden: true,
  name: 'New product',
  category,
  tagline: '',
  description: '',
  details: [],
  care: '',
  shipping: '',
  badge: '',
  style: 'print',
  mode: 'unit',
  setSize: 3,
  book: { min: 20, max: 60, perExtra: 3 },
  allowOrientation: true,
  images: [],
  options: [{ id: 'size', label: 'Size', type: 'size', values: [{ id: 'z1', label: sizeLabel(8, 10), w: 8, h: 10, price: 50 }] }],
})

/** Sanitises a stored custom product so the store can always render and price it. */
const readCustomProduct = (p) => {
  const base = blankProduct(String(p.id), categories.some((c) => c.id === p.category) ? p.category : categories[0].id)
  const opts = Array.isArray(p.options) ? p.options.filter((o) => o?.id && Array.isArray(o.values)) : []
  const size = opts.find((o) => o.id === 'size')
  const sizes = (size?.values ?? []).filter((v) => v?.id).map((v) => {
    const w = num(v.w, 8, 1, LIMITS.inches)
    const h = num(v.h, 10, 1, LIMITS.inches)
    return { id: String(v.id), label: sizeLabel(w, h), w, h, price: num(v.price, 0) }
  })
  const extras = opts.filter((o) => o.id !== 'size').map((o) => {
    const type = ['segmented', 'card', 'swatch'].includes(o.type) ? o.type : 'segmented'
    const look = readOptionLook(o, type)
    return {
      id: String(o.id),
      label: typeof o.label === 'string' ? o.label : 'Option',
      type,
      ...(look ? { look } : {}),
      values: o.values.filter((v) => v?.id).map((v) => ({
        id: String(v.id),
        label: typeof v.label === 'string' ? v.label : '',
        delta: num(v.delta, 0),
        ...(isChoiceLook(look, v.look) ? { look: v.look } : {}),
        ...(o.type === 'swatch' ? { hex: typeof v.hex === 'string' ? v.hex : '#1d1d1d' } : {}),
        ...(o.type === 'card' ? { note: typeof v.note === 'string' ? v.note : '' } : {}),
      })),
    }
  })
  return {
    ...base,
    hidden: p.hidden !== false,
    name: typeof p.name === 'string' ? p.name : base.name,
    tagline: typeof p.tagline === 'string' ? p.tagline : '',
    description: typeof p.description === 'string' ? p.description : '',
    details: Array.isArray(p.details) ? p.details.filter((d) => typeof d === 'string').slice(0, LIMITS.details) : [],
    care: typeof p.care === 'string' ? p.care.slice(0, LIMITS.care) : '',
    shipping: typeof p.shipping === 'string' ? p.shipping.slice(0, LIMITS.shipping) : '',
    showCare: p.showCare !== false,
    showShipping: p.showShipping !== false,
    badge: typeof p.badge === 'string' ? p.badge : '',
    style: LOOKS.some((l) => l.id === p.style) ? p.style : base.style,
    mode: MODES.some((m) => m.id === p.mode) ? p.mode : 'unit',
    setSize: num(p.setSize, 3, 2, LIMITS.setSize),
    book: { min: num(p.book?.min, 20, 1, LIMITS.bookPhotos), max: num(p.book?.max, 60, 1, LIMITS.bookPhotos), perExtra: num(p.book?.perExtra, 0) },
    allowOrientation: p.allowOrientation !== false,
    images: Array.isArray(p.images) ? p.images.filter((i) => typeof i?.src === 'string').slice(0, LIMITS.images) : [],
    options: [{ id: 'size', label: 'Size', type: 'size', values: sizes.length ? sizes : base.options[0].values }, ...extras],
    variantPrices: obj(p.variantPrices),
  }
}

/** True when a product is priced per combination: every printed product with few enough combinations (a size-only product's combinations are its sizes). */
export const canPriceVariants = (product) => !product.digital && variantCount(product) <= LIMITS.variants

/**
 * Sets a resolved product's `pricing` and `variantPrices` from `src` (its edits, or an own product's
 * definition). Printed products are always priced by variant (a stored `pricing` is ignored); a
 * combination without its own price costs its starting price (size + add-ons). Only combinations the
 * product offers keep a price. Over `LIMITS.variants` combinations it falls back to the starting prices.
 */
const applyPricing = (next, src) => {
  delete next.pricing
  delete next.variantPrices
  if (!canPriceVariants(next)) return
  const keys = new Set(allVariants(next).map((v) => v.key))
  next.pricing = 'variants'
  next.variantPrices = Object.fromEntries(Object.entries(obj(src.variantPrices))
    .filter(([k, v]) => keys.has(k) && typeof v === 'number' && Number.isFinite(v) && v >= 0))
}

/** Sanitises a stored fulfilment: a known lab (or none), and only a lab can fulfil. Missing = self-fulfilled. */
const readFulfilment = (f) => {
  const lab = labById[f?.lab] ? f.lab : null
  return {
    by: f?.by === 'lab' && lab ? 'lab' : 'self',
    lab,
    markup: num(f?.markup, MARKUP.default, MARKUP.min, MARKUP.max),
    priceMarkup: num(f?.priceMarkup, RETAIL_MARKUP.default, RETAIL_MARKUP.min, RETAIL_MARKUP.max),
  }
}

const readCatalog = (c) => {
  const customProducts = Array.isArray(c.customProducts) ? c.customProducts.filter((p) => p?.id).map(readCustomProduct) : []
  const known = new Set([...products.map((p) => p.id), ...customProducts.map((p) => p.id)])
  const validSlot = (s) => s && known.has(s.productId) && Number.isFinite(s.qty) && s.qty > 0
  return {
    id: String(c.id),
    name: typeof c.name === 'string' && c.name.trim() ? c.name : 'Untitled catalog',
    created: c.created ?? 0,
    fulfilment: readFulfilment(c.fulfilment),
    blank: c.blank === true,
    products: obj(c.products),
    order: Array.isArray(c.order) ? c.order : null,
    categoryOrder: Array.isArray(c.categoryOrder) ? c.categoryOrder.filter((id) => categories.some((x) => x.id === id)) : null,
    packages: obj(c.packages),
    packageOrder: Array.isArray(c.packageOrder) ? c.packageOrder : null,
    custom: Array.isArray(c.custom)
      ? c.custom.filter((p) => p?.id && Array.isArray(p.slots)).map((p) => ({ ...p, custom: true, slots: p.slots.filter(validSlot) }))
      : [],
    customProducts,
    quickBuy: readQuickBuy(c.quickBuy),
    quickBuyOff: c.quickBuyOff === true,
    homePage: c.homePage === true,
    copy: readCopy(c.copy),
  }
}

const load = (key) => {
  const s = readJSON(key, {})
  let list = Array.isArray(s.catalogs) ? s.catalogs.filter((c) => c?.id).map(readCatalog) : null
  // Before catalogs, the store held one set of edits: that becomes the main catalog.
  if (!list) list = [readCatalog({ ...s, id: DEFAULT_CATALOG, name: 'Main catalog' })]
  if (!list.some((c) => c.id === DEFAULT_CATALOG)) list.unshift(blank(DEFAULT_CATALOG, 'Main catalog'))
  return { catalogs: list }
}

const byOrder = (list, order) => {
  if (!order) return list
  const rank = (id) => { const k = order.indexOf(id); return k === -1 ? Infinity : k }
  return [...list].sort((a, b) => rank(a.id) - rank(b.id))
}

const str = (v) => (typeof v === 'string' ? v : '')
const OPTION_TYPES = ['segmented', 'card', 'swatch']

/** What an option the photographer built changes in the mockup (`lib/looks.js`); colours need swatches. */
const readOptionLook = (o, type) => (isOptionLook(o.look) && o.look !== 'none' && (o.look !== 'color' || type === 'swatch') ? o.look : undefined)

/** One choice of an extra option (or one added to a delivered option), as the store sees it; null without a label. */
const readChoice = (type, v, look) => {
  const label = str(v?.label).trim()
  if (!v?.id || !label) return null
  return {
    id: String(v.id),
    label,
    delta: num(v.delta, 0),
    ...(isChoiceLook(look, v.look) ? { look: v.look } : {}),
    ...(type === 'swatch' ? { hex: str(v.hex) || '#1d1d1d' } : {}),
    ...(type === 'card' ? { note: str(v.note).trim() } : {}),
  }
}

/** A size added to a delivered product. A set's label says how many pieces ("3 × 8 × 10\""), like the delivered ones. */
const readAddedSize = (orig, v) => {
  if (!v?.id) return null
  const w = num(v.w, 8, 1, LIMITS.inches)
  const h = num(v.h, 10, 1, LIMITS.inches)
  return { id: String(v.id), label: `${orig.mode === 'set' ? `${orig.setSize} × ` : ''}${sizeLabel(w, h)}`, w, h, price: num(v.price, 0) }
}

const resolveProduct = (orig, edit = {}) => {
  const next = clone(orig)
  const canAdd = !orig.digital
  if (edit.name?.trim()) next.name = edit.name.trim()
  if (edit.tagline?.trim()) next.tagline = edit.tagline.trim()
  if (typeof edit.badge === 'string') next.badge = edit.badge.trim() || undefined
  // Page content: empty text keeps the delivered words; a details list replaces the delivered one.
  for (const k of ['description', 'care', 'shipping']) if (typeof edit[k] === 'string' && edit[k].trim()) next[k] = edit[k].trim().slice(0, LIMITS[k])
  // Care and Shipping switched off: the page leaves the section out.
  if (edit.showCare === false) next.care = undefined
  if (edit.showShipping === false) next.shipping = undefined
  if (Array.isArray(edit.details)) next.details = edit.details.filter((d) => typeof d === 'string').map((d) => d.trim().slice(0, LIMITS.detail)).filter(Boolean).slice(0, LIMITS.details)
  next.hidden = !!edit.hidden
  next.options = next.options.map((opt) => {
    const prices = edit.prices?.[opt.id] ?? {}
    const off = new Set(edit.off?.[opt.id] ?? [])
    const added = canAdd && Array.isArray(edit.added?.[opt.id])
      ? edit.added[opt.id].map((v) => (opt.id === 'size' ? readAddedSize(orig, v) : readChoice(opt.type, v, optionLook(opt)))).filter(Boolean)
      : []
    let values = [...opt.values, ...added].map((v) => {
      const p = prices[v.id]
      if (typeof p !== 'number' || !Number.isFinite(p)) return v
      return opt.id === 'size' ? { ...v, price: p } : { ...v, delta: p }
    })
    const on = values.filter((v) => !off.has(v.id))
    values = on.length ? on : values.slice(0, 1) // an option always keeps at least one value
    return { ...opt, values }
  })
  // Options the photographer added: unnamed choices are left out, and so is an option with none.
  if (canAdd && Array.isArray(edit.extra)) {
    edit.extra.forEach((o) => {
      if (!o?.id || !Array.isArray(o.values)) return
      const type = OPTION_TYPES.includes(o.type) ? o.type : 'segmented'
      const look = readOptionLook(o, type)
      const values = o.values.map((v) => readChoice(type, v, look)).filter(Boolean)
      if (values.length) next.options.push({ id: String(o.id), label: str(o.label).trim() || 'Option', type, ...(look ? { look } : {}), values })
    })
  }
  // Digital Download: the photographer's own list of file versions replaces the delivered one.
  if (orig.digital && orig.mode === 'unit' && Array.isArray(edit.files)) {
    const files = readFiles(edit.files)
    if (files.length) next.options = next.options.map((o) => (o.id === 'size' ? { ...o, values: files.map(fileValue) } : o))
  }
  applyPricing(next, edit)
  return next
}

/** Sanitises stored file versions: known edges (or null), a price, unique ids, up to LIMITS.files. */
export const readFiles = (list) => {
  const seen = new Set()
  return list
    .filter((f) => f && typeof f.id === 'string' && !seen.has(f.id) && seen.add(f.id))
    .slice(0, LIMITS.files)
    .map((f) => ({ ...f, gallery: f.gallery ?? (f.edge == null ? { on: true, price: 199, discount: 0 } : undefined) })) // files saved before whole-gallery offers keep the old $199 one
    .map((f) => ({
      id: f.id,
      edge: FILE_EDGES.includes(f.edge) ? f.edge : null,
      watermark: f.watermark === true,
      price: num(f.price, 0),
      gallery: {
        on: f.gallery?.on === true,
        price: num(f.gallery?.price, 0),
        discount: num(f.gallery?.discount, 0, DISCOUNT.min, DISCOUNT.max),
      },
    }))
}

/**
 * A custom product as the store sees it: empty text falls back, choices without a label and options
 * without choices are left out, and a book's maximum is never below its minimum.
 */
const resolveCustom = (def) => {
  const next = clone(def)
  next.name = def.name.trim() || 'Untitled product'
  next.tagline = def.tagline.trim()
  next.badge = def.badge.trim() || undefined
  next.details = def.details.map((d) => d.trim()).filter(Boolean)
  next.care = (def.showCare !== false && def.care.trim()) || undefined
  next.shipping = (def.showShipping !== false && def.shipping.trim()) || undefined
  next.hidden = !!def.hidden
  next.setSize = Math.round(def.setSize)
  next.book = { ...def.book, max: Math.max(def.book.min, def.book.max) }
  next.options = next.options
    .map((o) => (o.id === 'size' ? o : { ...o, label: o.label.trim() || 'Option', values: o.values.filter((v) => v.label.trim()).map((v) => ({ ...v, label: v.label.trim() })) }))
    .filter((o) => o.values.length)
  applyPricing(next, def)
  return next
}

/**
 * The delivered products a catalog starts from: every one, or with a lab, the lab's products priced at
 * its cost + the markup (each size value and add-on choice also carries the lab's `cost`), then the
 * digital ones. Cached per lab and markup, so the same objects come back while neither changes.
 */
const sheets = new Map()
const labSheet = (labId, markup) => {
  const key = `${labId}:${markup}`
  if (sheets.has(key)) return sheets.get(key)
  const lab = labById[labId]
  const list = original.products.filter((p) => p.digital || lab.products.includes(p.id)).map((p) => {
    if (p.digital) return p
    const next = clone(p)
    next.options = next.options.map((o) => ({
      ...o,
      values: o.values.map((v) => {
        const cost = labCost(lab, o.id === 'size' ? v.price : v.delta ?? 0)
        return o.id === 'size' ? { ...v, cost, price: marked(cost, markup) } : { ...v, cost, delta: marked(cost, markup) }
      }),
    }))
    return next
  })
  const sheet = { products: list, byId: Object.fromEntries(list.map((p) => [p.id, p])) }
  sheets.set(key, sheet)
  return sheet
}
const baseSheet = { products: original.products, byId: original.productById }
/**
 * A self-fulfilled catalog with no lab: the delivered products, each printed product's sizes and add-ons
 * at the suggested price + `markup` (each also carries its `suggested` price). Digital products keep
 * their prices. Cached per markup; no markup is the delivered sheet itself.
 */
const retailSheet = (markup) => {
  if (!markup) return baseSheet
  const key = `retail:${markup}`
  if (sheets.has(key)) return sheets.get(key)
  const list = original.products.map((p) => {
    if (p.digital) return p
    const next = clone(p)
    next.options = next.options.map((o) => ({
      ...o,
      values: o.values.map((v) => (o.id === 'size'
        ? { ...v, suggested: v.price, price: retailMarked(v.price, markup) }
        : { ...v, suggested: v.delta ?? 0, delta: retailMarked(v.delta ?? 0, markup) })),
    }))
    return next
  })
  const sheet = { products: list, byId: Object.fromEntries(list.map((p) => [p.id, p])) }
  sheets.set(key, sheet)
  return sheet
}
const sheetOf = (cat) => (cat.blank ? { products: [], byId: {} } : cat.fulfilment?.lab ? labSheet(cat.fulfilment.lab, cat.fulfilment.markup) : retailSheet(cat.fulfilment?.priceMarkup))
/** Product edits a lab-fulfilled catalog ignores: the lab decides what it makes and what its page says. */
const LAB_LOCKED = { added: undefined, extra: undefined, description: undefined, details: undefined, care: undefined, shipping: undefined, showCare: undefined, showShipping: undefined }
/** A lab-fulfilled product's Shipping & production text. */
export const labShipping = (lab) => `Printed by a professional lab and shipped tracked and insured. ${lab.turnaround}.`
/** True when a lab prints and ships the catalog's orders. */
const labFulfilled = (cat) => cat.fulfilment?.by === 'lab' && !!cat.fulfilment.lab

/** Every product a catalog can offer: the delivered ones it starts from (none on a blank catalog), then its own. */
const productDefs = (cat) => [...sheetOf(cat).products, ...cat.customProducts]
const resolveDef = (cat, def) => {
  if (def.custom) return resolveCustom(def)
  const edit = cat.products[def.id]
  // A lab only makes what's on its sheet: no added sizes, choices or options. Its product page content
  // (details, care, shipping) is the lab's too, with shipping from its turnaround.
  const lab = labFulfilled(cat) && labById[cat.fulfilment.lab]
  const next = resolveProduct(def, lab && edit ? { ...edit, ...LAB_LOCKED } : edit)
  if (lab && !def.digital) next.shipping = labShipping(lab)
  // The Whole Gallery Download sells its source product's versions that have a whole-gallery offer;
  // with none, it isn't offered.
  if (def.galleryOf) {
    const src = original.productById[def.galleryOf]
    const values = src ? resolveProduct(src, cat.products[src.id]).options.find((o) => o.id === 'size').values.filter((v) => v.gallery?.on).map(galleryValue) : []
    if (values.length) next.options = next.options.map((o) => (o.id === 'size' ? { ...o, values } : o))
    else next.hidden = true
  }
  return next
}

const resolvePackage = (orig, edit = {}) => {
  const next = clone(orig)
  if (edit.name?.trim()) next.name = edit.name.trim()
  if (edit.tagline?.trim()) next.tagline = edit.tagline.trim()
  if (typeof edit.discount === 'number') next.discount = Math.min(DISCOUNT.max, Math.max(DISCOUNT.min, edit.discount))
  // A price the photographer set replaces the discount.
  if (typeof edit.price === 'number' && Number.isFinite(edit.price) && edit.price >= 0) next.price = Math.round(edit.price * 100) / 100
  if (typeof edit.popular === 'boolean') next.popular = edit.popular || undefined
  next.hidden = !!edit.hidden || !next.slots.length
  return next
}

/** Every package a catalog can offer: the delivered ones made only of products it starts from, then its own. */
const packageDefs = (cat) => {
  const { byId } = sheetOf(cat)
  return [...original.packages.filter((p) => p.slots.every((s) => byId[s.productId])), ...cat.custom]
}

/** A catalog's categories, in its order (the store's own order when it has none). */
const categoriesOf = (cat) => byOrder(original.categories, cat.categoryOrder)

/** Writes catalog `cat` onto the live catalog objects (in place). */
function apply(cat, all) {
  // The store's nav, Shop tabs and Home read `categories` directly, so its order is the catalog's.
  categories.splice(0, categories.length, ...categoriesOf(cat).map((c) => categories.find((x) => x.id === c.id) ?? c))
  // Other catalogs' own products stay resolvable (a cart or package may hold one) but are never listed.
  all.forEach((c) => c.id !== cat.id && c.customProducts.forEach((p) => { productById[p.id] = { ...resolveCustom(p), hidden: true } }))
  // Delivered products the catalog doesn't start from (a blank catalog, or not on its lab's sheet) stay
  // resolvable for old carts, but hidden.
  const offered = sheetOf(cat).byId
  original.products.forEach((def) => { if (!offered[def.id]) productById[def.id] = { ...clone(def), hidden: true } })
  productDefs(cat).forEach((def) => {
    const next = resolveDef(cat, def)
    const live = productById[def.id]
    if (!live) { productById[def.id] = next; return }
    Object.keys(live).forEach((k) => delete live[k])
    Object.assign(live, next)
  })
  const shown = byOrder(productDefs(cat).map((p) => productById[p.id]), cat.order).filter((p) => !p.hidden)
  products.splice(0, products.length, ...shown)

  // Other catalogs' own packages stay resolvable (a cart may hold one) but are never listed.
  all.forEach((c) => c.id !== cat.id && c.custom.forEach((p) => { packageById[p.id] = resolvePackage(p, { ...c.packages[p.id], hidden: true }) }))
  const pkgDefs = packageDefs(cat)
  original.packages.forEach((p) => { if (!pkgDefs.includes(p)) packageById[p.id] = resolvePackage(p, { hidden: true }) })
  packageDefs(cat).forEach((orig) => {
    const next = resolvePackage(orig, cat.packages[orig.id])
    const live = packageById[orig.id]
    if (!live) { packageById[orig.id] = next; return }
    Object.keys(live).forEach((k) => delete live[k])
    Object.assign(live, next)
  })
  const shownPkgs = byOrder(packageDefs(cat).map((p) => packageById[p.id]), cat.packageOrder).filter((p) => !p.hidden)
  packages.splice(0, packages.length, ...shownPkgs)
}

const store = persisted(KEY, load)

// ── Which catalog is live in this document ─────────────────────────────────

let override = null // set by the dashboard while it edits a catalog
let fromUrl = (() => {
  if (typeof window === 'undefined') return null
  try {
    const q = new URLSearchParams(window.location.search).get('catalog')
    if (q) sessionStorage.setItem('store-v3:preview-catalog', q)
    return q ?? sessionStorage.getItem('store-v3:preview-catalog')
  } catch { return null }
})()

const findCatalog = (id) => store.get().catalogs.find((c) => c.id === id)
const activeId = () => {
  for (const id of [override, fromUrl, getGallery(getActiveGalleryId())?.catalogId]) if (id && findCatalog(id)) return id
  return DEFAULT_CATALOG
}

let version = 0
const versionSubs = new Set()
const refresh = () => {
  apply(findCatalog(activeId()) ?? store.get().catalogs[0], store.get().catalogs)
  version++
  versionSubs.forEach((fn) => fn())
}
refresh()
// Edits from here or another document (the dashboard) re-apply before anyone re-renders.
store.subscribe(refresh)
subscribeGalleries(refresh)
subscribeActiveGallery(() => {
  // Arriving from a gallery ends a catalog preview.
  fromUrl = null
  try { sessionStorage.removeItem('store-v3:preview-catalog') } catch { /* ignore */ }
  refresh()
})

const setOverride = (id) => { if (override !== id) { override = id; refresh() } }

/** One product as a catalog offers it (its prices and `hidden`), or null. Doesn't change the live catalog. */
export const catalogProduct = (catalogId, productId) => {
  const c = findCatalog(catalogId) ?? findCatalog(DEFAULT_CATALOG)
  const def = c && productDefs(c).find((p) => p.id === productId)
  return def ? resolveDef(c, def) : null
}

/**
 * The live catalog's Buy panel, for the gallery: its quick-buy categories in the store's category order, each with the
 * products it lists that are on sale and single-photo, in store order. Categories left with no product
 * are dropped. Digital products are in the list; the panel leaves them out when the gallery doesn't sell files.
 */
export const quickBuyMenu = () => {
  const cat = findCatalog(activeId()) ?? store.get().catalogs[0]
  // `categories` is already in this catalog's order (apply()), so the panel follows the store's category order.
  const at = (cid) => categories.findIndex((x) => x.id === cid)
  // Quick buy off: every category, with every single-photo product on sale in it.
  if (cat.quickBuyOff) {
    return categories.map((c) => {
      const list = products.filter((p) => p.category === c.id && quickBuyEligible(p))
      return list.length ? { id: c.id, name: c.name, products: list } : null
    }).filter(Boolean)
  }
  return [...(cat.quickBuy ?? QUICK_BUY_DEFAULT)].sort((a, b) => at(a.category) - at(b.category)).map((e) => {
    const c = categories.find((x) => x.id === e.category)
    const list = products.filter((p) => p.category === e.category && e.products.includes(p.id) && quickBuyEligible(p))
    return c && list.length ? { id: c.id, name: c.name, products: list } : null
  }).filter(Boolean)
}

/** The live catalog's home page words (`resolveCopy`), for the store's Home. */
export function useStoreCopy() {
  useCatalogVersion()
  const cat = findCatalog(activeId()) ?? store.get().catalogs[0]
  return useMemo(() => resolveCopy(cat.copy), [cat.copy])
}

/** Whether the live catalog has a store home page (`homePage`). Off: `/store` goes to Shop all. */
export function useStoreHomeOn() {
  useCatalogVersion()
  return !!(findCatalog(activeId()) ?? store.get().catalogs[0]).homePage
}

/** Changes whenever the live catalog does. The store layout keys its pages on it so they re-read the catalog. */
export const useCatalogVersion = () => useSyncExternalStore((fn) => { versionSubs.add(fn); return () => versionSubs.delete(fn) }, () => version)

// ── Dashboard API ──────────────────────────────────────────────────────────

const uid = (p) => `${p}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`

/** All catalogs plus actions to create, rename, duplicate and delete them. */
export function useCatalogs() {
  const [state, setState] = store.use()
  const { catalogs } = state

  /**
   * `from`: 'all' (every product offered), 'none' (everything hidden, to switch on), 'blank' (no delivered
   * products or packages at all, for the photographer to build their own) or a catalog id to copy (its
   * fulfilment too). `fulfilment` (not for a copy or a blank sheet): `{ by, lab, markup, priceMarkup }`, e.g. WHCC
   * fulfilling every order at 100% markup is `{ by: 'lab', lab: 'whcc', markup: 1 }`; self-fulfilled at
   * the suggested prices + 20% is `{ by: 'self', lab: null, priceMarkup: 0.2 }`.
   */
  const create = useCallback((name, from = 'all', fulfilment = SELF) => {
    const c = blank(uid('cat'), name.trim().slice(0, LIMITS.catalog) || 'Untitled catalog')
    c.fulfilment = readFulfilment(from === 'blank' ? SELF : fulfilment)
    const src = store.get().catalogs.find((x) => x.id === from)
    if (src) Object.assign(c, clone({ products: src.products, order: src.order, categoryOrder: src.categoryOrder ?? null, packages: src.packages, packageOrder: src.packageOrder }), {
      // Copies get their own packages (new ids), so editing one catalog never changes another.
      custom: src.custom.map((p) => ({ ...clone(p), id: uid('pkg') })),
      blank: src.blank,
      fulfilment: clone(src.fulfilment),
      copy: src.copy ? clone(src.copy) : null,
    })
    if (src) {
      const ids = Object.fromEntries(src.custom.map((p, k) => [p.id, c.custom[k].id]))
      c.packages = Object.fromEntries(Object.entries(c.packages).map(([k, v]) => [ids[k] ?? k, v]))
      c.packageOrder = c.packageOrder?.map((k) => ids[k] ?? k) ?? null
      // …and their own products, with the copied packages and product order pointing at the copies.
      const pids = Object.fromEntries(src.customProducts.map((p) => [p.id, uid('prod')]))
      c.customProducts = src.customProducts.map((p) => ({ ...clone(p), id: pids[p.id] }))
      c.order = c.order?.map((k) => pids[k] ?? k) ?? null
      c.custom = c.custom.map((p) => ({ ...p, slots: p.slots.map((s) => ({ ...s, productId: pids[s.productId] ?? s.productId })) }))
      c.quickBuy = src.quickBuy?.map((e) => ({ category: e.category, products: e.products.map((k) => pids[k] ?? k) })) ?? null
      c.quickBuyOff = src.quickBuyOff
      c.homePage = src.homePage
    }
    if (from === 'blank') c.blank = true
    if (from === 'none') {
      c.products = Object.fromEntries(sheetOf(c).products.map((p) => [p.id, { hidden: true }]))
      c.packages = Object.fromEntries(packageDefs(c).map((p) => [p.id, { hidden: true }]))
    }
    setState((s) => ({ catalogs: [...s.catalogs, c] }))
    return c
  }, [setState])

  const rename = useCallback((id, name) => setState((s) => ({
    catalogs: s.catalogs.map((c) => (c.id === id ? { ...c, name: name.slice(0, LIMITS.catalog) } : c)),
  })), [setState])

  /** Deletes a catalog (not the main one). Galleries using it should move to the main catalog first. */
  const remove = useCallback((id) => {
    if (id === DEFAULT_CATALOG) return false
    setState((s) => ({ catalogs: s.catalogs.filter((c) => c.id !== id) }))
    return true
  }, [setState])

  /** What a catalog offers, for lists: visible product and package counts, and its lowest price. */
  const summary = useCallback((c) => {
    const visible = productDefs(c).map((p) => resolveDef(c, p)).filter((p) => !p.hidden)
    const pkgs = packageDefs(c).filter((p) => !c.packages[p.id]?.hidden && p.slots.length)
    const prices = visible.map(fromPrice)
    return {
      products: visible.length,
      packages: pkgs.length,
      from: prices.length ? Math.min(...prices) : null,
      edits: Object.keys(c.products).length + Object.keys(c.packages).length + c.custom.length + c.customProducts.length,
      thumbs: byOrder(visible, c.order).slice(0, 4).map((p) => p.id),
    }
  }, [])

  return { catalogs, create, rename, remove, summary }
}

/**
 * One catalog's settings plus setters, for the dashboard. While mounted, this catalog is the live
 * one in this document, so `productById`, `packageById` and lib/pricing.js reflect it. Product and
 * package lists here include hidden ones, in the photographer's order.
 */
export function useStoreConfig(catalogId = DEFAULT_CATALOG) {
  const [state, setState] = store.use()
  const cfg = state.catalogs.find((c) => c.id === catalogId) ?? null

  useLayoutEffect(() => {
    setOverride(catalogId)
    return () => setOverride(null)
  }, [catalogId])
  // Re-render after the override applies, so lists read the right catalog.
  useCatalogVersion()

  const setCfg = useCallback((fn) => setState((s) => ({
    catalogs: s.catalogs.map((c) => (c.id === catalogId ? { ...c, ...fn(c) } : c)),
  })), [setState, catalogId])
  return useCatalogApi(cfg, setCfg, true)
}

/**
 * One catalog's product editor, as a draft: the same API as `useStoreConfig`, but edits stay in
 * memory until `save()` writes them to the catalog (`dismiss()` drops them). `dirty` is true while the
 * draft differs from what's saved. The draft itself is `useDraft` (src/lib/useDraft.js): while nothing is
 * unsaved it follows the saved catalog (another tab), and while dirty it warns before the tab closes.
 * Deleting a product or package is never a draft: it saves straight away.
 */
export function useStoreDraft(catalogId = DEFAULT_CATALOG) {
  const liveApi = useStoreConfig(catalogId)
  const [, setState] = store.use()
  const saved = liveApi.catalog
  const { draft, setDraft, dirty, reset: dismiss } = useDraft(saved)
  const setCfg = useCallback((fn) => setDraft((d) => (d ? { ...d, ...fn(d) } : d)), [])
  const api = useCatalogApi(draft, setCfg, false)
  const save = useCallback(() => {
    setState((s) => ({ catalogs: s.catalogs.map((c) => (c.id === catalogId ? draft : c)) }))
  }, [setState, catalogId, draft])
  return { ...api, dirty, save, dismiss, deleteProduct: liveApi.deleteProduct, deletePackage: liveApi.deletePackage }
}

/**
 * The setters and lists shared by `useStoreConfig` (live: writes the saved catalog, reads the applied
 * live catalog) and `useStoreDraft` (writes a draft, resolves every product from it).
 */
function useCatalogApi(cfg, setCfg, live) {

  // Catalog products store edits on top of the original; the photographer's own products are edited in place.
  const editProduct = useCallback((id, patch) => setCfg((c) => (c.customProducts.some((p) => p.id === id)
    ? { customProducts: c.customProducts.map((p) => (p.id === id ? { ...p, ...patch } : p)) }
    : { products: { ...c.products, [id]: { ...c.products[id], ...patch } } })), [setCfg])
  const setPrice = useCallback((id, optId, valId, value) => setCfg((c) => {
    const e = c.products[id] ?? {}
    const prices = { ...e.prices, [optId]: { ...e.prices?.[optId] } }
    if (value == null) delete prices[optId][valId]
    else prices[optId][valId] = value
    return { products: { ...c.products, [id]: { ...e, prices } } }
  }), [setCfg])
  /** One combination's own price (`key` from `variantKey`); null goes back to its price by option. */
  const setVariantPrice = useCallback((id, key, value) => setCfg((c) => {
    const write = (e) => {
      const variantPrices = { ...e.variantPrices }
      if (value == null) delete variantPrices[key]
      else variantPrices[key] = value
      return { ...e, variantPrices }
    }
    return c.customProducts.some((p) => p.id === id)
      ? { customProducts: c.customProducts.map((p) => (p.id === id ? write(p) : p)) }
      : { products: { ...c.products, [id]: write(c.products[id] ?? {}) } }
  }), [setCfg])
  const toggleValue = useCallback((id, optId, valId) => setCfg((c) => {
    const e = c.products[id] ?? {}
    const list = e.off?.[optId] ?? []
    const off = { ...e.off, [optId]: list.includes(valId) ? list.filter((v) => v !== valId) : [...list, valId] }
    return { products: { ...c.products, [id]: { ...e, off } } }
  }), [setCfg])
  const resetProduct = useCallback((id) => setCfg((c) => {
    const { [id]: _, ...rest } = c.products
    return { products: rest }
  }), [setCfg])
  const setOrder = useCallback((ids) => setCfg(() => ({ order: ids })), [setCfg])

  // A key patched to undefined is dropped (e.g. `price: undefined` goes back to the discount).
  const editPackage = useCallback((id, patch) => setCfg((c) => {
    const next = { ...c.packages[id], ...patch }
    Object.keys(next).forEach((k) => next[k] === undefined && delete next[k])
    return { packages: { ...c.packages, [id]: next } }
  }), [setCfg])
  const resetPackage = useCallback((id) => setCfg((c) => {
    const { [id]: _, ...rest } = c.packages
    return { packages: rest }
  }), [setCfg])
  const setPackageOrder = useCallback((ids) => setCfg(() => ({ packageOrder: ids })), [setCfg])
  /** Category ids in the order the store lists them (its nav, Shop tabs, Home and the dashboard's chips). */
  const setCategoryOrder = useCallback((ids) => setCfg(() => ({ categoryOrder: ids })), [setCfg])

  // Products the photographer builds.
  const createProduct = useCallback((category = categories[0].id) => {
    const p = blankProduct(uid('prod'), category)
    setCfg((c) => ({ customProducts: [...c.customProducts, p], order: c.order ? [...c.order, p.id] : null }))
    return p
  }, [setCfg])
  /** `patch`: fields to merge, or a function of the current definition returning them. */
  const editOwnProduct = useCallback((id, patch) => setCfg((c) => ({
    customProducts: c.customProducts.map((p) => (p.id === id ? { ...p, ...(typeof patch === 'function' ? patch(p) : patch) } : p)),
  })), [setCfg])
  /** Deletes one of the photographer's products and takes it out of their packages. */
  const deleteProduct = useCallback((id) => setCfg((c) => ({
    customProducts: c.customProducts.filter((p) => p.id !== id),
    order: c.order?.filter((k) => k !== id) ?? null,
    custom: c.custom.map((p) => ({ ...p, slots: p.slots.filter((s) => s.productId !== id) })),
    quickBuy: c.quickBuy?.map((e) => ({ ...e, products: e.products.filter((k) => k !== id) })) ?? null,
  })), [setCfg])

  /** The Buy panel's categories and products: a list (see `quickBuy` above), or null for the default. */
  const setQuickBuy = useCallback((list) => setCfg(() => ({ quickBuy: list && list.slice(0, LIMITS.quickBuy) })), [setCfg])
  /** Quick buy off: the Buy panel lists every single-photo product (see `quickBuyOff` above). */
  const setQuickBuyOff = useCallback((off) => setCfg(() => ({ quickBuyOff: !!off })), [setCfg])
  /** The store home page on or off (see `homePage` above). */
  const setHomePage = useCallback((on) => setCfg(() => ({ homePage: !!on })), [setCfg])

  // Packages the photographer builds.
  const createPackage = useCallback((name) => {
    const defs = productDefs(cfg ?? { customProducts: [] })
    // A blank catalog may have no products yet: the package then starts empty (and hidden).
    const first = defs.find((p) => !(p.custom ? p.hidden : cfg?.products[p.id]?.hidden)) ?? defs[0]
    const pkg = {
      id: uid('pkg'),
      name: name.trim().slice(0, LIMITS.name) || 'New package',
      tagline: '',
      discount: 0.15,
      hero: 'p1011',
      custom: true,
      slots: first ? [{ id: 's1', productId: first.id, qty: 1, variant: { size: first.options.find((o) => o.id === 'size').values[0].id } }] : [],
    }
    setCfg((c) => ({ custom: [...c.custom, pkg], packageOrder: c.packageOrder ? [...c.packageOrder, pkg.id] : null }))
    return pkg
  }, [setCfg, cfg])
  const editCustom = useCallback((id, patch) => setCfg((c) => ({ custom: c.custom.map((p) => (p.id === id ? { ...p, ...patch } : p)) })), [setCfg])
  const deletePackage = useCallback((id) => setCfg((c) => {
    const { [id]: _, ...rest } = c.packages
    return { custom: c.custom.filter((p) => p.id !== id), packages: rest, packageOrder: c.packageOrder?.filter((k) => k !== id) ?? null }
  }), [setCfg])
  const addSlot = useCallback((pkgId) => setCfg((c) => ({
    custom: c.custom.map((p) => {
      if (p.id !== pkgId || p.slots.length >= LIMITS.slots) return p
      const prod = productDefs(c).find((x) => !(x.custom ? x.hidden : c.products[x.id]?.hidden)) ?? productDefs(c)[0]
      if (!prod) return p
      const n = Math.max(0, ...p.slots.map((s) => Number(s.id.slice(1)) || 0)) + 1
      return { ...p, slots: [...p.slots, { id: `s${n}`, productId: prod.id, qty: 1, variant: { size: prod.options.find((o) => o.id === 'size').values[0].id } }] }
    }),
  })), [setCfg])
  const editSlot = useCallback((pkgId, slotId, patch) => setCfg((c) => ({
    custom: c.custom.map((p) => (p.id !== pkgId ? p : {
      ...p,
      slots: p.slots.map((s) => {
        if (s.id !== slotId) return s
        const next = { ...s, ...patch }
        // A new product starts at its first size.
        if (patch.productId && patch.productId !== s.productId) {
          const def = productDefs(c).find((x) => x.id === patch.productId)
          next.variant = { size: def.options.find((o) => o.id === 'size').values[0].id }
        }
        return next
      }),
    })),
  })), [setCfg])
  const removeSlot = useCallback((pkgId, slotId) => setCfg((c) => ({
    custom: c.custom.map((p) => (p.id === pkgId ? { ...p, slots: p.slots.filter((s) => s.id !== slotId) } : p)),
  })), [setCfg])

  const reset = useCallback(() => setCfg(() => ({ products: {}, order: null, categoryOrder: null, packages: {}, packageOrder: null })), [setCfg])
  /** The home page's words: `fn(copy)` returns the next stored copy (see `copy` above). */
  const setCopy = useCallback((fn) => setCfg((c) => ({ copy: fn(c.copy ?? { hero: {}, sections: {}, faq: null }) })), [setCfg])
  const resetCopy = useCallback(() => setCfg(() => ({ copy: null })), [setCfg])

  /**
   * The catalog's markup (a fraction): on the lab's cost with a lab sheet, otherwise on the store's
   * suggested prices. Sizes and add-ons the photographer priced keep their price.
   */
  const setMarkup = useCallback((markup) => setCfg((c) => ({
    fulfilment: readFulfilment(c.fulfilment?.lab ? { ...c.fulfilment, markup } : { ...c.fulfilment, priceMarkup: markup }),
  })), [setCfg])

  const empty = { fulfilment: SELF, blank: false, products: {}, packages: {}, custom: [], customProducts: [], order: null, categoryOrder: null, packageOrder: null, quickBuy: null, quickBuyOff: false, homePage: false, copy: null }
  const c = cfg ?? empty
  const allProducts = useMemo(() => byOrder(productDefs(c).map((p) => (live && productById[p.id]) || resolveDef(c, p)), c.order), [c, live, version]) // eslint-disable-line react-hooks/exhaustive-deps
  const allPackages = useMemo(() => byOrder(packageDefs(c).map((p) => (live && packageById[p.id]) || resolvePackage(p, c.packages[p.id])), c.packageOrder), [c, live, version]) // eslint-disable-line react-hooks/exhaustive-deps

  const catList = useMemo(() => categoriesOf(c), [c.categoryOrder]) // eslint-disable-line react-hooks/exhaustive-deps
  const isEdited = (id) => !!c.products[id] && Object.keys(c.products[id]).length > 0
  const isPackageEdited = (id) => !!c.packages[id] && Object.keys(c.packages[id]).length > 0
  const isCustom = (id) => c.custom.some((p) => p.id === id)
  const isOwnProduct = (id) => c.customProducts.some((p) => p.id === id)
  /** A product's definition before edits: as the catalog starts from it (lab prices too), or the photographer's own. */
  const productDef = (id) => sheetOf(c).byId[id] ?? c.customProducts.find((p) => p.id === id)
  const fulfilment = c.fulfilment ?? SELF

  // Quick buy, per product. The categories that count: known, with a product made from one photo (as the
  // Buy panel lists them). A product is on when it's in its category's entry.
  const qbList = c.quickBuy ?? QUICK_BUY_DEFAULT
  const qbEligibleIn = (cid) => allProducts.filter((p) => p.category === cid && quickBuyEligible(p))
  // In the store's category order (Reorder categories), which the Buy panel follows too.
  const catIndex = (cid) => catList.findIndex((x) => x.id === cid)
  const quickBuyOn = qbList.filter((e) => catIndex(e.category) >= 0 && qbEligibleIn(e.category).length)
    .sort((a, b) => catIndex(a.category) - catIndex(b.category))
  const quickBuyOff = !!c.quickBuyOff
  // While Quick buy is off no product is picked for it: the Buy panel lists them all.
  const inQuickBuy = (p) => !quickBuyOff && quickBuyEligible(p) && quickBuyOn.some((e) => e.category === p.category && e.products.includes(p.id))
  /** Why a product can't be switched on: 'ineligible' (needs more than one photo), 'full' (LIMITS.quickBuy other categories on), or null. */
  const quickBuyBlock = (p) => (!quickBuyEligible(p) ? 'ineligible'
    : !quickBuyOn.some((e) => e.category === p.category) && quickBuyOn.length >= LIMITS.quickBuy ? 'full' : null)
  /**
   * Lists a product in the Buy panel or takes it out. On adds it to its category's entry (the category joins
   * at the end when it isn't on); off removes it, and a category left with none of its products goes too.
   * The first change copies the default list. Returns false when the product can't be switched on.
   */
  const setProductQuickBuy = (p, on) => {
    if (on && quickBuyBlock(p)) return false
    const has = quickBuyOn.some((e) => e.category === p.category)
    const next = on
      ? (has
        ? quickBuyOn.map((e) => (e.category === p.category ? { ...e, products: [...new Set([...e.products, p.id])] } : e))
        : [...quickBuyOn, { category: p.category, products: [p.id] }])
      : quickBuyOn
        .map((e) => (e.category === p.category ? { ...e, products: e.products.filter((k) => k !== p.id) } : e))
        .filter((e) => e.category !== p.category || e.products.some((k) => qbEligibleIn(e.category).some((x) => x.id === k)))
    setQuickBuy(next)
    return true
  }

  return {
    cfg: c, catalog: cfg, categories: catList, allProducts, allPackages, productDef,
    editProduct, setPrice, setVariantPrice, toggleValue, resetProduct, setOrder,
    createProduct, editOwnProduct, deleteProduct, isOwnProduct,
    editPackage, resetPackage, setPackageOrder, setCategoryOrder, reset,
    createPackage, editCustom, deletePackage, addSlot, editSlot, removeSlot,
    isEdited, isPackageEdited, isCustom,
    quickBuy: qbList, quickBuyCustom: c.quickBuy != null, setQuickBuy,
    quickBuyOn, inQuickBuy, quickBuyBlock, setProductQuickBuy, quickBuyOff, setQuickBuyOff,
    fulfilment, lab: labById[fulfilment.lab] ?? null, labFulfilled: labFulfilled(c), setMarkup,
    /** The markup in force: on the lab's cost, or (no lab) on the suggested prices. */
    markup: fulfilment.lab ? fulfilment.markup : fulfilment.priceMarkup ?? 0,
    copy: c.copy, setCopy, resetCopy, homePage: !!c.homePage, setHomePage,
    edited: c.order != null || c.categoryOrder != null || c.packageOrder != null || Object.keys(c.products).length > 0 || Object.keys(c.packages).length > 0,
  }
}

/** Roughly how many characters the store settings take in localStorage (custom product images live there). */
export const storeSize = () => JSON.stringify(store.get()).length
/** Leave room for galleries, covers and the cart in the ~5MB localStorage quota. */
export const STORE_BUDGET = 3_500_000
