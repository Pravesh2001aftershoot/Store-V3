import { cn } from '../../lib/utils'

// A person or account in a circle: initials, a photo, or a face cropped from a photo. Reads the L1 avatar
// tokens (--ui--{surface|text|border}-avatar-*, src/index.css). Spec: design-system/components/primitives/Avatar.md

// Diameter, initials type and ring width per size. `fill` takes its container's width (face grids).
const SIZES = {
  xs: { box: 'h-6 w-6', text: 'text-11-sb', ring: 'ring-2' },
  sm: { box: 'h-8 w-8', text: 'text-12-sb', ring: 'ring-2' },
  md: { box: 'h-9 w-9', text: 'text-12-sb', ring: 'ring-2' },
  lg: { box: 'h-12 w-12', text: 'text-16-m', ring: 'ring-2' },
  xl: { box: 'h-14 w-14', text: 'text-16-m', ring: 'ring-2' },
  '2xl': { box: 'h-24 w-24', text: 'text-16-m', ring: 'ring-4' },
  '3xl': { box: 'h-32 w-32', text: 'text-16-m', ring: 'ring-4' },
  fill: { box: 'aspect-square w-full', text: 'text-16-m', ring: 'ring-2' },
}
export const AVATAR_SIZES = Object.keys(SIZES)
export const AVATAR_TONES = ['muted', 'dark']

const TONES = {
  muted: 'bg-(--ui--surface-avatar) text-(--ui--text-avatar)',
  dark: 'bg-(--ui--surface-avatar-dark) text-(--ui--text-avatar-dark)',
}

/** "Sam & Alex Rivera" → "SA". */
export const initialsOf = (name = '') => name.split(/[\s&]+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase()

/**
 * The face inside `photo` ({ thumb, w, h }) at `box` ([x, y, w, h] as fractions): a square around the face with
 * room for hair and chin, positioned in percentages so it scales with the circle.
 */
function FaceCrop({ photo, box }) {
  const W = photo.w || 3
  const H = photo.h || 2
  const [x, y, w, h] = box
  const side = Math.max(w * W, h * H) * 1.7 // the visible square, in photo pixels
  const cx = (x + w / 2) * W
  const cy = (y + h / 2) * H - h * H * 0.05 // nudge up a touch: hair reads better than neck
  return (
    <img
      src={photo.thumb}
      alt=""
      draggable={false}
      loading="lazy"
      className="absolute max-w-none select-none"
      style={{
        width: `${(W / side) * 100}%`,
        height: `${(H / side) * 100}%`,
        left: `${-((cx - side / 2) / side) * 100}%`,
        top: `${-((cy - side / 2) / side) * 100}%`,
      }}
    />
  )
}

/**
 * One avatar. What shows, first that's given: `face` ({ photo, box }, a person found in the gallery's photos),
 * `src` (an image), else `initials` (or the initials of `name`).
 * `size`: xs 24 · sm 32 · md 36 (default) · lg 48 · xl 56 · 2xl 96 · 3xl 128 · fill (its container's width).
 * `tone` (initials): `muted` (default, grey) or `dark`. `ring`: a surface-coloured ring that separates it from
 * what's behind (stacks, avatars over a photo). Decorative by default; pass `label` to name it.
 */
export function Avatar({ face, src, initials, name, size = 'md', tone = 'muted', ring = false, label, className }) {
  const s = SIZES[size] ?? SIZES.md
  return (
    <span
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={cn(
        'relative grid shrink-0 place-items-center overflow-hidden rounded-full',
        s.box,
        s.text,
        TONES[tone] ?? TONES.muted,
        ring && cn(s.ring, 'ring-(color:--ui--border-avatar-ring)'),
        className
      )}
    >
      {face ? <FaceCrop photo={face.photo} box={face.box} /> : src ? <img src={src} alt="" className="absolute inset-0 h-full w-full object-cover" /> : (initials ?? initialsOf(name))}
    </span>
  )
}

/**
 * Overlapping avatars (up to `max`, default 3), each with a ring: the people filter in the gallery nav.
 * `items`: the props for each `Avatar` (with a `key` or `id`). `size` as Avatar (`xs` default).
 */
export function AvatarStack({ items, max = 3, size = 'xs', className }) {
  return (
    <span className={cn('flex shrink-0 -space-x-2', className)}>
      {items.slice(0, max).map((a, i) => (
        <Avatar key={a.key ?? a.id ?? i} {...a} size={size} ring />
      ))}
    </span>
  )
}
