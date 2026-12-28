import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { IMAGE_SIZES, edgeLabel } from '../../photographer-dashboard/gallery/access'
import { persistedFamily, readJSON } from '../../lib/persisted'
import { productById } from '../../data/catalog'
import { useCatalogVersion } from '../../data/storeConfig'
import { useGalleryId } from '../../data/galleries'
import { usePurchases } from '../../data/purchases'
import { registerPhoto } from '../../data/gallery'
import { defaultOrientation, defaultVariant } from '../../lib/pricing'
import { DEFAULT_CROP } from '../../lib/crop'
import { usePersistedIds } from './actions'
import { useVisitor } from './visitor'

// Download rules for the client gallery, read from the photographer's Settings → Downloads
// (photographer-dashboard/gallery/access.js), plus a per-visitor ledger of what's been downloaded.
//
// The audience is the signed-in visitor's (lib/visitor.js): the whole gallery ("anyone"), or with
// role-based access their role. An OPEN visitor (settings never saved, or the dashboard preview) keeps
// downloads open (both sizes, no PIN, no limit), so an unconfigured gallery isn't locked by the defaults.

const HINTS = {
  web: 'Long edge 2048px. Good for phones, screens and sharing.',
  high: 'Full resolution, as delivered. Best for printing.',
}
export const SIZES = IMAGE_SIZES.map((z) => ({ ...z, hint: HINTS[z.id] }))

/** The store products that sell High res files (src/data/catalog.js). Quick buy lists them while the gallery's catalog shows them. */
export const DIGITAL = { photo: 'digital-download', gallery: 'digital-gallery' }
const offered = (id) => {
  const p = productById[id]
  return p && !p.hidden ? p : null
}

/**
 * `{ on, pin, sizes, limit, personalUse, sellsFiles }` for this visitor. Downloads are always free:
 * `sizes` are Web size and High res, each at the resolution the photographer picked (Settings →
 * Downloads: Web size 1,200 / 1,600 / 2,048px long edge, optionally watermarked; High res 3,200 /
 * 4,000px long edge or the original file). `pin` is the 4-digit code or null; `limit` a number or null.
 * `personalUse`: the visitor agrees to personal, non-commercial use before their first download.
 * `sellsFiles`: the gallery's store shows Digital Download, so Quick buy lists files (a store purchase,
 * separate from downloads). An OPEN visitor (settings never saved, or the dashboard preview) gets both
 * sizes at their defaults, no PIN and no limit, so an unconfigured gallery isn't locked by the defaults.
 */
export function useDownloadRules() {
  const d = useVisitor()?.visitor.d
  const catalog = useCatalogVersion() // the gallery's catalog can hide the Digital Download product
  return useMemo(() => {
    const image = d?.downloads.image
    const web = image?.web ?? { edge: 2048, watermark: false }
    const high = image?.high ?? { edge: 0 }
    const sizeOf = {
      web: { ...SIZES[0], edge: web.edge, hint: `${edgeLabel(web.edge)}${web.watermark ? ', watermarked' : ''}. Good for phones, screens and sharing.` },
      high: { ...SIZES[1], edge: high.edge, hint: high.edge ? `${edgeLabel(high.edge)}. Sharp enough to print.` : 'Full resolution, as delivered. Best for printing.' },
    }
    const offers = d ? image.sizes : { web: true, high: true }
    const sizes = IMAGE_SIZES.filter((z) => offers[z.id]).map((z) => sizeOf[z.id])
    const sellsFiles = !!offered(DIGITAL.photo)
    if (!d) return { on: true, pin: null, sizes, limit: null, personalUse: false, sellsFiles }
    const dl = d.downloads
    const limit = Number(image.limit)
    return {
      on: dl.on && image.on && sizes.length > 0,
      pin: dl.pin.on && /^\d{4}$/.test(dl.pin.code) ? dl.pin.code : null,
      sizes,
      limit: limit > 0 ? limit : null,
      personalUse: !!dl.personalUse,
      sellsFiles,
    }
  }, [d, catalog]) // eslint-disable-line react-hooks/exhaustive-deps
}

/**
 * Rules + the visitor's allowance and purchases. The limit counts distinct photos (saved per gallery under
 * `gallery-downloads:<clientKey>`), so downloading a photo again never uses the allowance twice.
 * The PIN, once entered, holds for the visit. `owns` / `ownsGallery` / `ownsAll` are the files bought in
 * the store (src/data/purchases.js), for Quick buy.
 */
export function useDownloads(clientKey) {
  const rules = useDownloadRules()
  const [done, , , setMany] = usePersistedIds(`gallery-downloads:${clientKey}`)
  const purchases = usePurchases(useGalleryId())
  const [unlocked, setUnlocked] = useState(false)
  const left = rules.limit == null ? Infinity : Math.max(0, rules.limit - done.size)

  const isNew = useCallback((p) => !done.has(p.id), [done])
  const record = useCallback((photos) => setMany(photos.map((p) => p.id), true), [setMany])
  const unlock = useCallback((code) => {
    const ok = code === rules.pin
    if (ok) setUnlocked(true)
    return ok
  }, [rules.pin])

  // What the visitor bought in the store (Quick buy reads it to mark files as theirs).
  const { owns, ownsGallery, all: ownsAll } = purchases

  return {
    rules, used: done.size, left, isNew, record, locked: !!rules.pin && !unlocked, unlock,
    owns, ownsAll, ownsGallery,
  }
}

/**
 * Puts a High res file order (`{ whole, photos, version }`, from Quick buy) in the store cart: the Whole
 * Gallery Download in that version, or one Digital Download line per photo in that version (skipping photos
 * already in the cart in it, so a photo is never in it twice in the same version).
 * Returns false when there's nothing new to add.
 */
export function addOrderToCart({ lines, dispatch }, order) {
  if (order.whole) {
    const product = productById[DIGITAL.gallery]
    const variant = { ...defaultVariant(product), ...(order.version && product.options[0].values.some((v) => v.id === order.version) ? { size: order.version } : {}) }
    if (lines.some((l) => l.productId === DIGITAL.gallery && l.variant.size === variant.size)) return false
    dispatch({ type: 'add', line: { kind: 'product', productId: product.id, variant, photos: [] } })
    return true
  }
  const product = productById[DIGITAL.photo]
  const entries = order.photos.map((p) => {
    registerPhoto(p)
    return { photoId: p.id, crop: DEFAULT_CROP, orientation: defaultOrientation(product, p) }
  })
  const variant = { ...defaultVariant(product), ...(order.version ? { size: order.version } : {}) }
  // Each photo is its own cart line; skip the ones already in the cart in this version.
  const inCart = new Set(lines.filter((l) => l.kind === 'product' && l.productId === product.id && l.variant.size === variant.size).flatMap((l) => l.photos.map((x) => x.photoId)))
  const fresh = entries.filter((e, i) => !inCart.has(e.photoId) && entries.findIndex((x) => x.photoId === e.photoId) === i)
  if (!fresh.length) return false
  dispatch({ type: 'add', line: { kind: 'product', productId: product.id, variant, photos: fresh } })
  return true
}

/**
 * The size this visitor wants single photos in, saved per gallery under `gallery-download-size:<clientKey>`
 * ('web' | 'high', or null to be asked each time). `[size, setSize]`; `size` is null when the saved size
 * isn't one the photographer offers any more, so the visitor is asked again.
 */
const sizePref = persistedFamily(
  (clientKey) => `gallery-download-size:${clientKey}`,
  (key) => {
    const v = readJSON(key)
    return SIZES.some((z) => z.id === v) ? v : null
  }
)
export function useSizePref(clientKey, sizes) {
  const [saved, setSaved] = sizePref(clientKey).use()
  return [sizes.some((z) => z.id === saved) ? saved : null, setSaved]
}

/**
 * Whether this visitor has agreed to use the gallery's photos for personal, non-commercial use only,
 * saved per gallery under `gallery-download-terms:<clientKey>` (true once agreed). Only asked when the
 * photographer turns it on (`rules.personalUse`); until agreed the "Download photo" prompt always opens
 * and its Download button waits for the tick. `[agreed, setAgreed]`.
 */
const termsAgreed = persistedFamily(
  (clientKey) => `gallery-download-terms:${clientKey}`,
  (key) => readJSON(key) === true
)
export const useTermsAgreed = (clientKey) => termsAgreed(clientKey).use()

/**
 * What can be downloaded from `photos` within the allowance: everything already downloaded, plus new
 * photos in order until the allowance runs out. `{ take, fresh, cut }` — `cut` is how many new ones don't fit.
 */
export function fitAllowance(photos, isNew, left) {
  const fresh = photos.filter(isNew).length
  if (fresh <= left) return { take: photos, fresh, cut: 0 }
  let room = left
  const take = photos.filter((p) => !isNew(p) || room-- > 0)
  return { take, fresh, cut: fresh - left }
}

// Photo tiles and the lightbox read this to show (or leave out) their download button and to route a
// one-photo download through the rules. Without a provider they download straight away.
export const DownloadContext = createContext(null)
export const useDownloadAction = () => useContext(DownloadContext)
