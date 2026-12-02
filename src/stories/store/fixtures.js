/**
 * Shared fixtures for the Store stories. Everything is built from the real catalog, gallery photos
 * and pricing helpers, in the same shapes the app's pages put in the cart (see Builder.jsx, QuickBuy.jsx).
 */
import { productById, packageById, products, packages } from '../../data/catalog'
import { photos, getPhoto } from '../../data/gallery'
import { defaultVariant, defaultOrientation } from '../../lib/pricing'
import { DEFAULT_CROP } from '../../lib/crop'
import { blankProduct } from '../../data/storeConfig'

export { productById, packageById, products, packages, photos, getPhoto }

/** Gallery photo ids, in gallery order. */
export const photoIds = photos.map((p) => p.id)
export const portraitIds = photos.filter((p) => p.h > p.w).map((p) => p.id)
export const landscapeIds = photos.filter((p) => p.w > p.h).map((p) => p.id)

/** One photo entry as the Builder makes it: `{ photoId, crop, orientation }`. */
export const entry = (product, id, crop = DEFAULT_CROP) => ({ photoId: id, crop, orientation: defaultOrientation(product, getPhoto(id)) })

/** `n` photo entries for a product, taken from the gallery starting at `from`. */
export const entries = (product, n, from = 0) =>
  Array.from({ length: n }, (_, i) => entry(product, photoIds[(from + i) % photoIds.length]))

/** A product cart line. Digital lines carry plain `{ photoId }` entries (no crop). */
export const productLine = (productId, overrides = {}, n = 1, from = 0) => {
  const product = productById[productId]
  const list = product.digital
    ? Array.from({ length: product.mode === 'gallery' ? 0 : n }, (_, i) => ({ photoId: photoIds[(from + i) % photoIds.length] }))
    : entries(product, n, from)
  return { kind: 'product', productId, variant: defaultVariant(product, overrides), photos: list }
}

/** A package cart line, each slot filled with as many photos as it needs (books get their minimum). */
export const packageLine = (packageId, from = 0) => {
  const pkg = packageById[packageId]
  let at = from
  return {
    kind: 'package',
    packageId,
    slots: pkg.slots.map((s) => {
      const product = productById[s.productId]
      const n = product.mode === 'book' ? product.book.min : product.mode === 'set' ? s.qty * product.setSize : s.qty
      const list = entries(product, n, at)
      at += n
      return { slotId: s.id, productId: s.productId, variant: defaultVariant(product, s.variant), photos: list }
    }),
  }
}

/** Cart lines used across the stories. */
export const LINES = {
  framed: productLine('framed-print', { size: '11x14', frame: 'natural-oak', mat: 'white' }, 1, 7),
  prints: productLine('fine-art-print', { size: '5x7', border: 'white' }, 12, 0),
  canvas: productLine('canvas', { size: '16x20', edge: 'black' }, 1, 3),
  album: productLine('heirloom-album', { size: '10x10', cover: 'sand-linen' }, 24, 2),
  triptych: productLine('triptych', { size: '11x14' }, 3, 1),
  files: productLine('digital-download', { size: 'px3600' }, 3, 4),
  wholeGallery: productLine('digital-gallery', { size: 'original' }),
  heirloomPackage: packageLine('the-heirloom', 0),
  keepsakePackage: packageLine('the-keepsake', 5),
}

/** Cart contents for the cart, checkout and totals stories. */
export const CARTS = {
  mixed: [LINES.framed, LINES.prints, LINES.files],
  withPackage: [LINES.heirloomPackage, LINES.framed],
  filesOnly: [LINES.files, LINES.wholeGallery],
  long: [LINES.heirloomPackage, LINES.framed, LINES.prints, LINES.canvas, LINES.album, LINES.triptych, LINES.files],
}

/** A part as `lineParts(line)` returns it. */
export const partOf = (line, slot = 0) =>
  line.kind === 'package'
    ? { product: productById[line.slots[slot].productId], variant: line.slots[slot].variant, photos: line.slots[slot].photos }
    : { product: productById[line.productId], variant: line.variant, photos: line.photos }

/**
 * A photographer's own products, in the shape the dashboard saves (`blankProduct` + options read by
 * `readCustomProduct`): one drawn as the photo alone, one with a photo-tone option, one with an uploaded image.
 */
export const customPlain = { ...blankProduct('story-photo-only', 'prints'), name: 'Photo only', style: 'plain', hidden: false }
export const customToned = {
  ...blankProduct('story-toned', 'prints'),
  name: 'Toned print',
  style: 'print',
  hidden: false,
  options: [
    ...blankProduct('story-toned', 'prints').options,
    {
      id: 'tone',
      label: 'Tone',
      type: 'segmented',
      look: 'tone',
      values: [
        { id: 'colour', label: 'Colour', delta: 0, look: 'colour' },
        { id: 'bw', label: 'Black & white', delta: 0, look: 'bw' },
        { id: 'sepia', label: 'Sepia', delta: 0, look: 'sepia' },
        { id: 'warm', label: 'Warm', delta: 0, look: 'warm' },
        { id: 'cool', label: 'Cool', delta: 0, look: 'cool' },
      ],
    },
  ],
}
const uploaded = getPhoto(landscapeIds[0] ?? photoIds[0])
export const customWithImage = {
  ...productById.canvas,
  id: 'story-uploaded',
  custom: true,
  name: 'Gallery Canvas',
  images: [{ src: uploaded.src, w: uploaded.w, h: uploaded.h }],
}
