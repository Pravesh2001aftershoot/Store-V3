import { productById, packageById } from '../data/catalog'
import { plural } from './utils'
import { choiceLabel } from './units'

export const getOption = (product, optId) => product.options.find((o) => o.id === optId)

export const getValue = (product, optId, valId) => {
  const opt = getOption(product, optId)
  return opt?.values.find((v) => v.id === valId) || opt?.values[0]
}

export const defaultVariant = (product, overrides = {}) =>
  Object.fromEntries(product.options.map((o) => [o.id, overrides[o.id] || o.values[0].id]))

export const sizeOf = (product, variant) => getValue(product, 'size', variant.size)

/** "8 × 10" · Black Oak · No mat". `unit` ('in' | 'cm', the client's `sizeUnitPref`) converts sizes and inch measurements; the dashboard leaves it as inches. */
export const variantLabel = (product, variant, { skipSize = false, unit = 'in' } = {}) =>
  product.options
    .filter((o) => !(skipSize && o.id === 'size'))
    .map((o) => choiceLabel(o, getValue(product, o.id, variant[o.id]), unit))
    .filter(Boolean)
    .join(' · ')

// ---- Variant pricing ------------------------------------------------------
//
// Printed products are priced by variant (`product.pricing === 'variants'`, set by storeConfig's
// applyPricing): every combination of choices (one per option, e.g. Matte + 10 × 10 + Walnut) can have
// its own price in `product.variantPrices[variantKey]`. A combination without one costs its starting
// price: the size's price plus each chosen add-on's `delta`. Digital products, and printed ones with
// more than LIMITS.variants combinations, have no `pricing` and cost the starting price.

/** The key of one combination: `optionId:valueId` for every option, sorted by option id, joined by `|`. */
export const variantKey = (product, variant) =>
  product.options.map((o) => o.id).sort().map((id) => `${id}:${getValue(product, id, variant[id])?.id}`).join('|')

/** How many combinations a product's offered choices make. */
export const variantCount = (product) => product.options.reduce((n, o) => n * Math.max(1, o.values.length), 1)

/** True when the product charges per combination rather than per option. */
export const variantPriced = (product) => product.pricing === 'variants'

/** Every combination of the offered choices, sizes first: [{ key, variant }]. Use `variantCount` to check the size first. */
export const allVariants = (product) =>
  product.options.reduce((list, o) => list.flatMap((v) => o.values.map((x) => ({ ...v, [o.id]: x.id }))), [{}])
    .map((variant) => ({ key: variantKey(product, variant), variant }))

/** What a combination costs by option: the size's price plus each add-on. */
export const optionsPrice = (product, variant) => {
  let price = sizeOf(product, variant).price
  for (const o of product.options) {
    if (o.id === 'size') continue
    price += getValue(product, o.id, variant[o.id])?.delta || 0
  }
  return price
}

/** What a combination costs before book extras: its own price when variant-priced and set, else by option. */
export const variantPrice = (product, variant) => {
  if (variantPriced(product)) {
    const own = product.variantPrices?.[variantKey(product, variant)]
    if (typeof own === 'number') return own
  }
  return optionsPrice(product, variant)
}

/**
 * For a variant-priced product, what each choice of `optId` would show next to it given the client's
 * other choices: a size its full price, any other choice the difference from the current one. Null
 * when priced by option (the choices show their own price and add-on).
 */
export const choicePrices = (product, variant, optId) => {
  if (!variantPriced(product)) return null
  const opt = getOption(product, optId)
  if (!opt) return null
  const now = variantPrice(product, variant)
  return Object.fromEntries(opt.values.map((v) => {
    const p = variantPrice(product, { ...variant, [optId]: v.id })
    return [v.id, optId === 'size' ? p : p - now]
  }))
}

/** Price of a single item of this variant (books include extra photos beyond the minimum). */
export const unitPrice = (product, variant, photoCount = 0) => {
  let price = variantPrice(product, variant)
  if (product.mode === 'book') price += bookExtras(product, photoCount)
  return price
}

export const bookExtras = (product, photoCount) =>
  product.mode === 'book' ? Math.max(0, photoCount - product.book.min) * product.book.perExtra : 0

export const fromPrice = (product) => {
  if (variantPriced(product)) return Math.min(...allVariants(product).map(({ variant }) => variantPrice(product, variant)))
  return Math.min(...getOption(product, 'size').values.map((v) => v.price))
}

/** How many items a set of photos produces. */
export const lineQty = (product, photoCount) => {
  if (product.mode === 'gallery') return 1
  if (product.mode === 'set') return Math.floor(photoCount / product.setSize)
  if (product.mode === 'book') return photoCount > 0 ? 1 : 0
  return photoCount
}

export const lineTotal = (product, variant, photoCount) => {
  if (product.mode === 'gallery') return unitPrice(product, variant)
  if (product.mode === 'book') return photoCount ? unitPrice(product, variant, photoCount) : 0
  return unitPrice(product, variant) * lineQty(product, photoCount)
}

/**
 * Photo requirements for a product (or a package slot with fixed qty).
 * Returns { min, max, step }.
 */
export const requirement = (product, slotQty) => {
  if (product.mode === 'gallery') return { min: 0, max: 0, step: 1 }
  if (product.mode === 'book') return { min: product.book.min, max: product.book.max, step: 1 }
  const per = product.mode === 'set' ? product.setSize : 1
  if (slotQty) return { min: slotQty * per, max: slotQty * per, step: per }
  return { min: per, max: 100, step: per }
}

export const validate = (product, count, slotQty) => {
  const { min, max, step } = requirement(product, slotQty)
  if (count === 0) return { ok: false, message: `Select ${min === max ? min : `at least ${min}`} ${min === 1 ? 'photo' : 'photos'}` }
  if (count < min) return { ok: false, message: `Select ${min - count} more ${min - count === 1 ? 'photo' : 'photos'}` }
  if (count > max) return { ok: false, message: `Remove ${count - max} ${count - max === 1 ? 'photo' : 'photos'}` }
  if (count % step) return { ok: false, message: `Select photos in multiples of ${step} (${step - (count % step)} more)` }
  return { ok: true, message: '' }
}

export const requirementText = (product, slotQty) => {
  const { min, max } = requirement(product, slotQty)
  if (product.mode === 'book') return `${min}–${max} photos · ${min} included`
  if (min === max) return `Choose ${plural(min, 'photo')}`
  if (product.mode === 'set') return `Choose photos in multiples of ${product.setSize}`
  if (product.digital) return 'Each photo is one high-res file'
  return 'Each photo becomes one print'
}

/** Frame aspect ratio (w/h) for a cropped cell. */
export const cellAspect = (product, variant, orientation = 'portrait') => {
  const s = sizeOf(product, variant)
  const lo = Math.min(s.w, s.h)
  const hi = Math.max(s.w, s.h)
  if (lo === hi) return 1
  return orientation === 'landscape' ? hi / lo : lo / hi
}

export const frameInches = (product, variant, orientation) => {
  const s = sizeOf(product, variant)
  const lo = Math.min(s.w, s.h)
  const hi = Math.max(s.w, s.h)
  return orientation === 'landscape' ? { w: hi, h: lo } : { w: lo, h: hi }
}

export const defaultOrientation = (product, photo) =>
  product.allowOrientation && photo.w > photo.h ? 'landscape' : 'portrait'

// ---- Packages -------------------------------------------------------------

export const slotValue = (slot) => {
  const product = productById[slot.productId]
  const variant = defaultVariant(product, slot.variant)
  const count = product.mode === 'book' ? product.book.min : slot.qty
  return product.mode === 'book' ? unitPrice(product, variant, count) : unitPrice(product, variant) * slot.qty
}

export const packageValue = (pkg) => pkg.slots.reduce((s, slot) => s + slotValue(slot), 0)
/**
 * What the client pays for a package: the photographer's own price when they set one (never more
 * than buying each piece separately), otherwise the separate price less the discount, rounded to $5.
 */
export const packagePrice = (pkg) => {
  const value = packageValue(pkg)
  if (typeof pkg.price === 'number') return Math.min(pkg.price, value)
  return Math.round((value * (1 - pkg.discount)) / 5) * 5
}
/** The "Save N%" badge on packages (package cards, the product page's package list, Quick buy's package rows) is hidden for now. Set to true to show it. */
export const SHOW_PACKAGE_SAVE_BADGE = false

/** Whole-percent saving against buying separately (0 when there's none). */
export const packageSavePct = (pkg) => {
  const value = packageValue(pkg)
  return value > 0 ? Math.max(0, Math.round((1 - packagePrice(pkg) / value) * 100)) : 0
}
export const packageItemCount = (pkg) => pkg.slots.reduce((s, x) => s + x.qty, 0)

// ---- Cart lines -----------------------------------------------------------

export const lineSubtotal = (line) => {
  if (line.kind === 'package') {
    const pkg = packageById[line.packageId]
    const extras = line.slots.reduce((s, slot) => s + bookExtras(productById[slot.productId], slot.photos.length), 0)
    return packagePrice(pkg) + extras
  }
  return lineTotal(productById[line.productId], line.variant, line.photos.length)
}

export const lineCompareAt = (line) => {
  if (line.kind !== 'package') return null
  const pkg = packageById[line.packageId]
  if (packageValue(pkg) <= packagePrice(pkg)) return null
  const extras = line.slots.reduce((s, slot) => s + bookExtras(productById[slot.productId], slot.photos.length), 0)
  return packageValue(pkg) + extras
}

export const lineItemCount = (line) =>
  line.kind === 'package'
    ? line.slots.reduce((s, slot) => s + lineQty(productById[slot.productId], slot.photos.length), 0)
    : lineQty(productById[line.productId], line.photos.length)

// ---- Digital --------------------------------------------------------------

/** The products a line holds (one, or one per package slot). */
const lineProducts = (line) =>
  line.kind === 'package' ? line.slots.map((s) => productById[s.productId]) : [productById[line.productId]]

/** True when a line is a file (Digital Download, Whole Gallery Download): no crop, no shipping. */
export const lineIsDigital = (line) => lineProducts(line).every((p) => p?.digital)
/** True when anything in the cart has to be printed and shipped. */
export const needsShipping = (lines) => lines.some((l) => !lineIsDigital(l))

// ---- One entry per image -------------------------------------------------
//
// A per-photo product (`mode: 'unit'`: prints, canvases, Digital Download …) sits in the cart as one line per
// image. Its quantity is how many copies of that image the line holds (`photos` repeats the same entry), so
// pricing and item counts above work unchanged. Sets, books, packages and the Whole Gallery Download stay
// one line however many photos they hold.

/** Most copies of one image a cart line takes (same cap as Quick buy's quantity). */
export const MAX_LINE_QTY = 20

/** True when a line is one image of a per-photo product. */
export const linePerImage = (line) => line?.kind === 'product' && productById[line.productId]?.mode === 'unit'

/** True when the client can change a line's quantity in the cart: a printed per-photo line (a file is bought once). */
export const lineQtyEditable = (line) => linePerImage(line) && !productById[line.productId].digital && line.photos.length > 0

/** What makes two photo entries the same image: the photo, and for prints its crop and orientation too. */
export const imageKey = (product, entry) =>
  product.digital ? entry.photoId : `${entry.photoId}|${entry.orientation ?? ''}|${JSON.stringify(entry.crop ?? null)}`

/** Splits a per-photo line into one line per image (copies of one image stay together; a file is kept once). */
export const splitLine = (line) => {
  if (!linePerImage(line) || line.photos.length < 2) return [line]
  const product = productById[line.productId]
  const groups = new Map()
  for (const p of line.photos) {
    const k = imageKey(product, p)
    if (!groups.has(k)) groups.set(k, [])
    if (!product.digital || !groups.get(k).length) groups.get(k).push(p)
  }
  return [...groups.values()].map((photos) => ({ ...line, photos: photos.slice(0, MAX_LINE_QTY) }))
}

/** True when two per-photo lines are the same product, choices and image (adding one tops up the other). */
export const sameEntry = (a, b) => {
  if (!linePerImage(a) || !linePerImage(b) || a.productId !== b.productId || !a.photos.length || !b.photos.length) return false
  const product = productById[a.productId]
  return variantKey(product, a.variant) === variantKey(product, b.variant) && imageKey(product, a.photos[0]) === imageKey(product, b.photos[0])
}
