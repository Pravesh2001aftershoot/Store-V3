import { createContext, useContext } from 'react'

// One corner style for every control: Button, IconButton, Field, Select, Stepper, Chip, Tab / Tabs, Tag, Badge,
// CountBadge. `rounded` is the Button spec's Corner Radius: 4px, or 6px on controls 44px and taller, so the corner
// keeps its proportion (4px reads almost square at 44–48px). Spec: DesignSystem.md › Radius.
export const CORNERS = { pill: 'rounded-full', rounded: 'rounded-[4px]', sharp: 'rounded-none' }
export const CORNER_NAMES = Object.keys(CORNERS)

/** The radius class for a `corner`. `large`: the control is 44px or taller (6px when rounded). */
export function cornerClass(corner, large = false) {
  if (corner === 'rounded' && large) return 'rounded-[6px]'
  return CORNERS[corner] ?? CORNERS.pill
}

/**
 * A product area's corner style. Every control above that isn't given a `corner` prop takes it from the
 * nearest `CornerProvider`, then falls back to its own default. The photographer dashboard wraps its routes in
 * `<CornerProvider value="pill">`; the client side sets none, so its controls keep their own defaults.
 */
const CornerContext = createContext(null)
export const CornerProvider = CornerContext.Provider

/** The corner a control draws: its own `corner` prop, else the area's (`CornerProvider`), else `fallback`. */
export function useCorner(corner, fallback = 'pill') {
  const area = useContext(CornerContext)
  return corner ?? area ?? fallback
}
