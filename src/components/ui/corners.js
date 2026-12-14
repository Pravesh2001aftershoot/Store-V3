// One corner style for every control: Button, IconButton, Field, Select, Chip, Tag, Badge, CountBadge.
// `rounded` is the Button spec's Corner Radius: 4px, or 6px on controls 44px and taller, so the corner
// keeps its proportion (4px reads almost square at 44–48px). Spec: DesignSystem.md › Radius.
export const CORNERS = { pill: 'rounded-full', rounded: 'rounded-[4px]', sharp: 'rounded-none' }
export const CORNER_NAMES = Object.keys(CORNERS)

/** The radius class for a `corner`. `large`: the control is 44px or taller (6px when rounded). */
export function cornerClass(corner, large = false) {
  if (corner === 'rounded' && large) return 'rounded-[6px]'
  return CORNERS[corner] ?? CORNERS.pill
}
