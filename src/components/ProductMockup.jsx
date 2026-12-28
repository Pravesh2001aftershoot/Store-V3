import { motion } from 'framer-motion'
import CroppedImage from './CroppedImage'
import ProductScene from './ProductScene'
import { vendorScenes } from '../data/vendorScenes'
import { getPhoto, gallery } from '../data/gallery'
import { cellAspect, defaultOrientation, defaultVariant, getOption, getValue } from '../lib/pricing'
import { cn } from '../lib/utils'
import { MAT_HEX, SHEEN, TONE_FILTER, isSolid, looksOf } from '../lib/looks'

const DEFAULT_PHOTOS = {
  'framed-print': ['p1043', 'p91'],
  canvas: ['p1011'],
  metal: ['p1036'],
  triptych: ['p1027', 'p1005', 'p64'],
  'heirloom-album': ['p1027'],
  'layflat-book': ['p1044'],
  'fine-art-print': ['p1043', 'p91'],
  'acrylic-block': ['p64'],
  'desk-frame': ['p338'],
  'digital-download': ['p1015'],
  'digital-gallery': ['p1011', 'p1027', 'p1043'],
}

const TABLE_STYLES = ['album', 'photobook', 'acrylic', 'print']
const ease = [0.22, 1, 0.36, 1]

/**
 * Product preview that reacts to the variant and to the client's own photos and crops.
 * A product with lab photos (data/vendorScenes.js, e.g. Framed Print → WHCC Wooden Frames) shows the
 * lab's shot for the chosen value of its scene option, with the photos painted in (ProductScene); `shot`
 * picks one of its extra shots instead ('pair', 'corner', 'back', or 'size': the print in a hand at the chosen size). Otherwise, and with `scene` off, it's
 * drawn in CSS. What each option changes comes from `looksOf` (lib/looks.js): the frame / edge / cover
 * colour, a mat or border, the photo's tone and its sheen. Options a photographer adds say which, so
 * they show too.
 */
export default function ProductMockup({ product, variant: v, items, className, scene = true, zoom = 1, shot }) {
  const variant = v || defaultVariant(product)
  const list =
    items && items.length
      ? items
      : (DEFAULT_PHOTOS[product.id] || ['p1043']).map((id) => ({ photoId: id }))
  const first = list[0]
  const photo = getPhoto(first.photoId)
  const orientation = first.orientation || defaultOrientation(product, photo)
  const A = cellAspect(product, variant, orientation)

  // scale the piece slightly with physical size
  const sizes = getOption(product, 'size').values
  const idx = sizes.findIndex((s) => s.id === variant.size)
  const scale = 0.82 + (0.18 * Math.max(0, idx)) / Math.max(1, sizes.length - 1)
  const baseW = A > 1.05 ? 70 : A < 0.95 ? 50 : 58
  const width = `${baseW * scale}%`

  const table = TABLE_STYLES.includes(product.style) || product.category === 'desk-gifts'

  const looks = product.digital ? {} : looksOf(product, variant)
  const mat = looks.mat && looks.mat !== 'none' ? MAT_HEX[looks.mat] : null
  // Metal draws its own sheen (gloss unless an option says otherwise); other styles only when an option sets one.
  const sheen = product.style === 'metal' ? SHEEN[looks.finish ?? 'gloss'] : looks.finish ? SHEEN[looks.finish] : 0
  const photoVars = {
    ...(looks.tone && TONE_FILTER[looks.tone] ? { '--photo-filter': TONE_FILTER[looks.tone] } : {}),
    ...(sheen && product.style !== 'metal'
      ? { '--photo-sheen': `linear-gradient(118deg, rgba(255,255,255,${sheen}) 0%, rgba(255,255,255,0) 38%, rgba(255,255,255,0) 70%, rgba(255,255,255,${sheen / 3}) 100%)` }
      : {}),
  }
  const photoFx = cn(
    looks.tone && '[filter:var(--photo-filter)]',
    sheen && product.style !== 'metal' && "after:pointer-events-none after:absolute after:inset-0 after:content-[''] after:[background:var(--photo-sheen)]"
  )

  // A lab's product photo with the client's photos in it.
  const vendor = scene ? vendorScenes(product, variant) : null
  if (vendor) {
    const shotScene = (shot === 'size' ? vendor.size : shot && vendor.more.find((x) => x.id === shot)) || vendor.main
    return (
      <div className={cn('relative aspect-[4/5] w-full overflow-hidden bg-surface-2', className)}>
        <motion.div className="absolute inset-0" animate={{ scale: zoom }} transition={{ duration: 0.8, ease }} style={{ transformOrigin: '30% 30%' }}>
          <ProductScene
            scene={shotScene}
            photos={list}
            aspect={A}
            mat={looks.mat !== 'none'}
            filter={looks.tone ? TONE_FILTER[looks.tone] : undefined}
          />
        </motion.div>
      </div>
    )
  }

  const img = (item, aspect, extra) => (
    <CroppedImage photo={getPhoto(item.photoId)} crop={item.crop} aspect={aspect} hi className={cn(photoFx, extra)} />
  )
  /** The photo inside a mat or border when an option adds one (styles without a mat of their own). */
  const matted = (node, pad = '7%') => (mat ? <div style={{ padding: pad, background: mat }}>{node}</div> : node)

  // Digital files show the photos uncropped, as files: one, or a fanned stack of up to three.
  if (product.digital) {
    const stack = (product.mode === 'gallery' && !(items && items.length) ? list : list.slice(0, 3)).slice(0, 3)
    return (
      <div className={cn('@container relative aspect-[4/5] w-full overflow-hidden', scene && 'bg-surface-2', className)}>
        <div className="absolute inset-0 flex items-center justify-center">
          {stack.map((it, i) => {
            const ph = getPhoto(it.photoId)
            const n = stack.length
            const turn = n === 1 ? 0 : (i - (n - 1) / 2) * 7
            return (
              <motion.div
                key={`${it.photoId}-${i}`}
                initial={false}
                animate={{ rotate: turn, x: `${(i - (n - 1) / 2) * 14}%` }}
                transition={{ duration: 0.5, ease }}
                className="absolute overflow-hidden rounded-[4px] bg-white p-[2.5%] shadow-[0_24px_40px_-16px_rgba(0,0,0,.4),0_1px_2px_rgba(0,0,0,.12)]"
                style={{ width: ph.w >= ph.h ? '62%' : '44%', zIndex: i }}
              >
                <img src={ph.thumb || ph.src} alt="" draggable={false} className="block w-full rounded-[2px]" style={{ aspectRatio: `${ph.w || 3} / ${ph.h || 2}`, objectFit: 'cover' }} />
              </motion.div>
            )
          })}
        </div>
        {scene && (
          // Only where there's room for it (not on cart thumbnails).
          <span className="absolute bottom-[6%] left-1/2 hidden -translate-x-1/2 whitespace-nowrap @[180px]:block rounded-full bg-surface-1/90 px-2.5 py-1 text-11-sb uppercase text-type-1 shadow-sm backdrop-blur">
            {(() => {
              const file = getOption(product, 'size').values.find((x) => x.id === variant.size)
              const res = file?.edge ? `${file.edge.toLocaleString('en-US')}px` : 'Original'
              return product.mode === 'gallery' ? `Whole gallery · ${res}` : `${res} · JPG${file?.watermark ? ' · Watermarked' : ''}`
            })()}
          </span>
        )}
      </div>
    )
  }

  let piece
  switch (product.style) {
    case 'frame': {
      // Products with no frame colour option get a black frame.
      const frame = looks.color ?? '#1d1d1d'
      piece = (
        <div
          style={{ width, background: frame, padding: product.category === 'desk-gifts' ? '6%' : '4.2%' }}
          className="shadow-[0_30px_50px_-18px_rgba(0,0,0,.45),0_2px_4px_rgba(0,0,0,.12),inset_0_0_0_1px_rgba(255,255,255,.12)]"
        >
          <div
            style={{ padding: mat ? '11%' : 0, background: mat ?? 'transparent' }}
            className="shadow-[inset_1px_2px_4px_rgba(0,0,0,.25)]"
          >
            {img(first, A, mat ? 'shadow-[inset_0_0_0_1px_rgba(0,0,0,.06)]' : '')}
          </div>
        </div>
      )
      break
    }
    case 'canvas': {
      // Mirror wrap is a gradient swatch: it shows as the photo's average tone.
      // A colour from an option added later wins over the delivered edge.
      const delivered = { mirror: '#8a847c', white: '#ededeb', black: '#232323' }[variant.edge]
      const own = getValue(product, 'edge', variant.edge)?.hex
      const edge = isSolid(looks.color) && (looks.color !== own || !delivered) ? looks.color : delivered ?? '#8a847c'
      const d = variant.depth === 'thick' ? 9 : 5
      piece = (
        <div style={{ width, boxShadow: `${d}px ${d}px 0 ${edge}, 0 34px 50px -16px rgba(0,0,0,.4)` }}>
          {matted(img(first, A))}
        </div>
      )
      break
    }
    case 'metal': {
      const gloss = sheen
      piece = (
        <div style={{ width }} className="relative rounded-[2px] shadow-[0_40px_60px_-20px_rgba(0,0,0,.45),0_0_0_1px_rgba(255,255,255,.4)]">
          {matted(img(first, A, 'rounded-[2px]'))}
          <div
            className="pointer-events-none absolute inset-0 rounded-[2px]"
            style={{ background: `linear-gradient(118deg, rgba(255,255,255,${gloss}) 0%, rgba(255,255,255,0) 38%, rgba(255,255,255,0) 70%, rgba(255,255,255,${gloss / 3}) 100%)` }}
          />
        </div>
      )
      break
    }
    case 'triptych': {
      const frame = looks.color ?? '#1d1d1d'
      const three = [0, 1, 2].map((i) => list[i] || { photoId: DEFAULT_PHOTOS.triptych[i] })
      const a = cellAspect(product, variant, 'portrait')
      piece = (
        <div className="flex w-[84%] items-center justify-center gap-[3%]">
          {three.map((it, i) => (
            <div
              key={i}
              style={{ background: frame, padding: '5%' }}
              className="w-[28%] shadow-[0_24px_40px_-16px_rgba(0,0,0,.45)]"
            >
              <div className="shadow-[inset_1px_2px_4px_rgba(0,0,0,.25)]" style={{ padding: mat ? '9%' : 0, background: mat ?? 'transparent' }}>{img(it, a)}</div>
            </div>
          ))}
        </div>
      )
      break
    }
    case 'album':
    case 'photobook': {
      const photoWrap = product.style === 'photobook' && variant.cover !== 'linen'
      const hex = photoWrap ? '#ddd' : (isSolid(looks.color) ? looks.color : '#d6ccbb')
      const dark = ['#3b3b3b', '#151515'].includes(hex)
      piece = (
        <div
          style={{
            width: `${60 * scale}%`,
            aspectRatio: 1,
            background: hex,
            boxShadow:
              '2px 2px 0 #fbfbfa, 3px 3px 0 #dcdad6, 5px 5px 0 #fbfbfa, 6px 6px 0 #d6d4cf, 8px 8px 0 #f7f6f3, 9px 9px 0 #cfcdc8, 0 40px 50px -18px rgba(0,0,0,.45)',
          }}
          className="@container relative overflow-hidden rounded-r-[3px]"
        >
          {photoWrap ? (
            img(first, 1, 'absolute inset-0 h-full w-full')
          ) : (
            <>
              <div
                className="absolute inset-0 opacity-40"
                style={{ backgroundImage: 'repeating-linear-gradient(0deg, rgba(0,0,0,.05) 0 1px, transparent 1px 3px), repeating-linear-gradient(90deg, rgba(255,255,255,.05) 0 1px, transparent 1px 3px)' }}
              />
              <div className="absolute left-1/2 top-[18%] w-[46%] -translate-x-1/2 bg-white/90 p-[2%] shadow-[inset_0_1px_3px_rgba(0,0,0,.3)]">
                {img(first, 1)}
              </div>
              <p
                className={cn('absolute inset-x-0 bottom-[11%] text-center text-[4.2cqw] font-medium uppercase tracking-[0.3em]', dark ? 'text-white/50' : 'text-black/35')}
              >
                {gallery.client}
              </p>
            </>
          )}
          <div className="pointer-events-none absolute inset-y-0 left-0 w-[7%] bg-gradient-to-r from-black/30 via-black/5 to-transparent" />
        </div>
      )
      break
    }
    case 'print': {
      const border = !!mat
      const paper = mat ?? '#ffffff'
      const second = list[1] || { photoId: DEFAULT_PHOTOS['fine-art-print'][1] }
      piece = (
        <div className="relative" style={{ width }}>
          <div
            className="absolute inset-0 translate-x-[14%] translate-y-[-6%] rotate-[7deg] shadow-[0_14px_30px_-12px_rgba(0,0,0,.35)]"
            style={{ padding: border ? '5%' : 0, background: paper }}
          >
            {img(second, A)}
          </div>
          <div className="relative -rotate-2 shadow-[0_20px_36px_-12px_rgba(0,0,0,.4)]" style={{ padding: border ? '5%' : 0, background: paper }}>
            {img(first, A)}
          </div>
        </div>
      )
      break
    }
    case 'acrylic': {
      const thick = variant.thickness === '1'
      piece = (
        <div
          style={{ width, padding: thick ? '7%' : '5%' }}
          className="relative rounded-[6px] border border-white bg-gradient-to-br from-white/80 via-white/30 to-white/60 shadow-[0_30px_40px_-18px_rgba(0,0,0,.4),inset_0_0_0_1px_rgba(255,255,255,.9),inset_0_-6px_12px_rgba(0,0,0,.06)] backdrop-blur"
        >
          {matted(img(first, A, 'rounded-[2px]'))}
          <div className="pointer-events-none absolute inset-0 rounded-[6px] bg-[linear-gradient(120deg,rgba(255,255,255,.55)_0%,rgba(255,255,255,0)_35%)]" />
        </div>
      )
      break
    }
    default:
      piece = <div style={{ width }}>{matted(img(first, A))}</div>
  }

  return (
    <div className={cn('relative aspect-[4/5] w-full overflow-hidden', scene && 'wall', className)} style={photoVars}>
      {scene && table && (
        <div className="absolute inset-x-0 bottom-0 h-[30%] bg-gradient-to-b from-[#e8e6e2] to-[#e1dfda] shadow-[inset_0_1px_0_rgba(255,255,255,.8)]" />
      )}
      <motion.div
        className={cn('absolute inset-0 flex items-center justify-center', table && 'pb-[8%]')}
        animate={{ scale: zoom }}
        transition={{ duration: 0.8, ease }}
        style={{ transformOrigin: '30% 30%' }}
      >
        <motion.div layout transition={{ duration: 0.6, ease }} className="flex w-full items-center justify-center">
          {piece}
        </motion.div>
      </motion.div>
    </div>
  )
}

/**
 * A product's cover for cards and thumbnails: the first image the photographer uploaded for one of
 * their own products, otherwise the CSS mockup.
 */
export function ProductImage({ product, className }) {
  const image = product.images?.[0]
  if (!image) return <ProductMockup product={product} className={className} />
  return (
    <div className={cn('relative aspect-[4/5] w-full overflow-hidden bg-surface-2', className)}>
      <img src={image.src} alt="" draggable={false} className="absolute inset-0 h-full w-full object-cover" />
    </div>
  )
}
