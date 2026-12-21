import { useBrandKit } from '../data/brandKits'
import { gallery as sample } from '../data/gallery'
import { cn } from '../lib/utils'

const ALIGN = {
  top: 'items-start', middle: 'items-center', bottom: 'items-end',
  left: 'justify-start', center: 'justify-center', right: 'justify-end',
}

/** One mark: the kit's image, or its text sized so it spans about `size`% of the photo's width. */
function Mark({ w, studio, style, className }) {
  if (w.kind === 'image' && w.image) {
    return <img src={w.image} alt="" draggable={false} className={cn('block h-auto max-w-none select-none', className)} style={{ width: `${w.size}%`, ...style }} />
  }
  const text = w.text.trim() || studio
  const fs = w.size / Math.max(4, text.length * 0.55)
  return (
    <span
      className={cn('block select-none whitespace-nowrap font-medium leading-none', w.color === 'black' ? 'text-static-black' : 'text-static-white drop-shadow-[0_1px_2px_rgba(0,0,0,.35)]', className)}
      style={{ fontSize: `${fs.toFixed(2)}cqw`, ...style }}
    >
      {text}
    </span>
  )
}

/**
 * The brand kit's watermark over a photo. Fill the photo's box with it (`absolute inset-0` is added):
 * the parent must be `relative`. `where` is `grid` or `view` (the full-size view); it draws only where
 * the kit says so. Position, size, opacity, rotation and flips all come from the kit; Sizes are in container units, so it scales with the photo.
 */
export default function Watermark({ where, studio = sample.studio, className, style }) {
  const { watermark: w } = useBrandKit()
  if (!w.on || !w[where]) return null
  if (w.kind === 'image' ? !w.image : false) return null

  const flip = `scale(${w.flipH ? -1 : 1}, ${w.flipV ? -1 : 1})`
  const frame = cn('pointer-events-none absolute inset-0 overflow-hidden [container-type:inline-size]', className)

  const [v, h] = w.position.split('-')
  return (
    <div aria-hidden className={cn(frame, 'flex', ALIGN[v], ALIGN[h])} style={{ padding: `${w.margin}%`, ...style }}>
      <Mark w={w} studio={studio} style={{ opacity: w.opacity / 100, transform: `rotate(${w.rotation}deg) ${flip}` }} />
    </div>
  )
}
