import { Check } from '@phosphor-icons/react'
import { cn } from '../../lib/utils'

// A photo you pick from a grid (the cover and footer editors' photo pickers). Spec:
// design-system/components/primitives/PhotoTile.md

/**
 * One pickable photo: `src` fills a square (`aspect-square`; pass another size in `className`, e.g. `h-14 w-20`)
 * on `surface-2`, `object-cover`. While `selected` it gets a 2px `edge-0` ring 2px out and a ✓ badge top right;
 * otherwise it fades to 85% on hover. `badge` (a short node, e.g. a spot number) shows in a dark circle top right
 * when it isn't selected. Without `src`, `children` is centred text on the grey tile (the footer's "Cover photo"
 * choice), which darkens on hover. `label` is its name ("Use {photo}"); `aria-pressed` follows `selected`.
 * `focus` ({ x, y } in %) sets the image's object-position. className is for layout only.
 */
export function PhotoTile({ src, label, selected = false, onClick, badge, focus, className, children, ...props }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      aria-label={label}
      className={cn(
        'relative grid aspect-square place-items-center overflow-hidden rounded-lg bg-surface-2 outline-none transition focus-visible:ring-2 focus-visible:ring-edge-focus focus-visible:ring-offset-2',
        selected ? 'ring-2 ring-edge-0 ring-offset-2' : src ? 'hover:opacity-85' : 'hover:bg-surface-3',
        className
      )}
      {...props}
    >
      {src ? (
        <img
          src={src}
          alt=""
          loading="lazy"
          draggable={false}
          className="absolute inset-0 h-full w-full object-cover"
          style={focus ? { objectPosition: `${focus.x}% ${focus.y}%` } : undefined}
        />
      ) : (
        <span className="px-1 text-center text-11-m text-type-1">{children}</span>
      )}
      {selected ? (
        <span aria-hidden className="absolute right-1.5 top-1.5 grid h-5 w-5 place-items-center rounded-full bg-static-white text-static-black shadow">
          <Check size={12} weight="bold" />
        </span>
      ) : badge != null && (
        <span aria-hidden className="absolute right-1.5 top-1.5 grid h-5 w-5 place-items-center rounded-full bg-scrim-60 text-11-sb text-static-white">{badge}</span>
      )}
    </button>
  )
}
