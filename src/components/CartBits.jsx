import { productById, packageById } from '../data/catalog'
import { getPhoto } from '../data/gallery'
import { cellAspect, linePerImage, lineQty, variantLabel, sizeOf } from '../lib/pricing'
import { plural } from '../lib/utils'
import { sizeLabel, sizeUnitPref } from '../lib/units'
import CroppedImage from './CroppedImage'
import ProductMockup from './ProductMockup'

/** Flattened sub-lines for a cart line (one for products, one per slot for packages). */
export const lineParts = (line) =>
  line.kind === 'package'
    ? line.slots.map((s) => ({ product: productById[s.productId], variant: s.variant, photos: s.photos }))
    : [{ product: productById[line.productId], variant: line.variant, photos: line.photos }]

export const lineTitle = (line) =>
  line.kind === 'package' ? `${packageById[line.packageId].name} Package` : productById[line.productId].name

export function LineThumb({ line, className }) {
  const part = lineParts(line)[0]
  return (
    <div className={className}>
      <ProductMockup product={part.product} variant={part.variant} items={part.photos} className="aspect-square rounded-xl" />
    </div>
  )
}

/** What a line lets the client change: digital files have no crop, and the whole gallery nothing at all. */
export const lineEditable = (line) => lineParts(line).some((p) => p.product.mode !== 'gallery')
export const lineEditLabel = (line) => (lineParts(line).every((p) => p.product.digital) ? 'Edit photos' : 'Edit crops & options')
/** A file can't be bought twice, so digital lines have no Duplicate; a one-image line has its quantity stepper instead. */
export const lineDuplicable = (line) => !lineParts(line).every((p) => p.product.digital) && !linePerImage(line)

export function PartSummary({ part }) {
  const qty = lineQty(part.product, part.photos.length)
  const size = sizeOf(part.product, part.variant)
  // Print sizes read in the client's chosen unit (in / cm); file versions keep their label.
  const [unit] = sizeUnitPref.use()
  if (part.product.mode === 'gallery') return <span>Every photo in your gallery · {size.label}</span>
  if (part.product.digital) return <span>{plural(qty, 'high-res file')} · {size.label}</span>
  return (
    <span>
      {qty} × {part.product.name} {sizeLabel(size, unit)}
      {part.product.mode === 'book' && ` · ${plural(part.photos.length, 'photo')}`}
    </span>
  )
}

export function PhotoStrip({ part, max = 8, size = 'h-9' }) {
  const shown = part.photos.slice(0, max)
  const more = part.photos.length - shown.length
  return (
    <div className="flex flex-wrap items-center gap-1">
      {shown.map((p, i) => part.product.digital ? (
        // Files aren't cropped: the photo as it is.
        <img key={i} src={getPhoto(p.photoId).thumb} alt="" className={`${size} w-auto rounded-[3px] object-cover ring-1 ring-scrim-5`} />
      ) : (
        <CroppedImage
          key={i}
          photo={getPhoto(p.photoId)}
          crop={p.crop}
          aspect={cellAspect(part.product, part.variant, p.orientation)}
          className={`${size} rounded-[3px] ring-1 ring-scrim-5`}
        />
      ))}
      {more > 0 && <span className="ml-1 text-12-r text-type-2">+{more}</span>}
    </div>
  )
}

export const partVariantText = (part, unit = 'in') => variantLabel(part.product, part.variant, { skipSize: true, unit })
