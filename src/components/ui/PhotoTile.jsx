import { Check } from '@phosphor-icons/react'
import { cn } from '../../lib/utils'

// A photo you pick from a grid (the cover and footer editors' photo pickers). Colours come from its own component
// tokens, --ui--{surface|text|border|ring}-photo-tile[-{part}][-{state}] (src/index.css), each pointing at L1. Spec:
// design-system/components/primitives/PhotoTile.md

/**
 * One pickable photo: `src` fills a square (`aspect-square`; pass another size in `className`, e.g. `h-14 w-20`)
 * on its tile colour, `object-cover`. While `selected` it gets a 2px ring 2px out and a ✓ badge top right;
 * otherwise it brightens (`brightness-110`) on hover. `badge` (a short node, e.g. a spot number) shows in a dark circle top right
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
        'relative grid aspect-square w-full place-items-center overflow-hidden rounded-lg bg-(--ui--surface-photo-tile) outline-none transition ring-offset-(color:--ui--ring-photo-tile-offset) focus-visible:ring-2 focus-visible:ring-(--ui--border-photo-tile-focus) focus-visible:ring-offset-2',
        selected ? 'ring-2 ring-(--ui--border-photo-tile-selected) ring-offset-2' : src ? 'hover:brightness-110' : 'hover:bg-(--ui--surface-photo-tile-hover)',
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
        <span className="px-1 text-center text-11-m text-(--ui--text-photo-tile)">{children}</span>
      )}
      {selected ? (
        <span aria-hidden className="absolute right-1.5 top-1.5 grid h-5 w-5 place-items-center rounded-full bg-(--ui--surface-photo-tile-check) text-(--ui--text-photo-tile-check) shadow">
          <Check size={12} weight="bold" />
        </span>
      ) : badge != null && (
        <span aria-hidden className="absolute right-1.5 top-1.5 grid h-5 w-5 place-items-center rounded-full bg-(--ui--surface-photo-tile-badge) text-11-sb text-(--ui--text-photo-tile-badge)">{badge}</span>
      )}
    </button>
  )
}
