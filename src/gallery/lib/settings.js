import { useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'
import { readJSON } from '../../lib/persisted'
import { forGallery, useGalleryId } from '../../data/galleries'
import { REVEALS } from '../../components/ui/interactions'

// Grid options. Names match the Live Canvas gallery editor (spacing / thumbSize / orientation).
export const SPACING = [
  { id: 'airy', label: 'Airy' },
  { id: 'thin', label: 'Thin' },
  { id: 'none', label: 'None' },
]

export const ORIENTATION = [
  { id: 'vertical', label: 'Vertical', hint: 'Masonry columns' },
  { id: 'horizontal', label: 'Horizontal', hint: 'Justified rows' },
]

export const SIZE = [
  { id: 'small', label: 'Small', hint: '4 per row' },
  { id: 'medium', label: 'Medium', hint: '3 per row' },
  { id: 'large', label: 'Large', hint: '2 per row' },
]

/** Photo corners: square (the default) or rounded (`rounded-lg`, 12px). */
export const CORNERS = [
  { id: 'edgy', label: 'Edgy' },
  { id: 'rounded', label: 'Rounded' },
]

/**
 * How photos arrive as the grid loads and as they scroll into view: the interaction library's reveals
 * (`REVEALS` in `components/ui/interactions.jsx`), in the order the Grid editor lists them. `fade` is left
 * out: it's the website's section entrance, not a photo one.
 */
export const REVEAL = ['none', 'blur', 'color', 'pop', 'align', 'zoom', 'parallax', 'unveil'].map((id) => ({ id, label: REVEALS[id].label }))

// `hover`: whether a photo zooms slightly and darkens at the bottom under the pointer (its action buttons show either way).
export const DEFAULTS = { spacing: 'thin', orientation: 'vertical', size: 'medium', hover: true, corners: 'edgy', reveal: 'none' }

/** Items per row/column, by breakpoint. Desktop matches the spec; smaller screens step down. */
export const COLUMNS = {
  small: { mobile: 2, tablet: 3, desktop: 4 },
  medium: { mobile: 2, tablet: 3, desktop: 3 },
  large: { mobile: 1, tablet: 2, desktop: 2 },
}

/** Gap between photos, and page-edge margin, in px, by breakpoint. */
export const GAP = {
  none: { mobile: 0, tablet: 0, desktop: 0 },
  thin: { mobile: 4, tablet: 4, desktop: 4 },
  airy: { mobile: 16, tablet: 32, desktop: 48 },
}
export const MARGIN = {
  none: { mobile: 0, tablet: 0, desktop: 0 },
  thin: { mobile: 4, tablet: 16, desktop: 16 },
  airy: { mobile: 16, tablet: 32, desktop: 48 },
}

const valid = (list, v, d) => (list.some((o) => o.id === v) ? v : d)

// The photographer's default grid, set in the dashboard. Clients can still change their own view
// (Layout menu), which goes in the URL; the URL only carries values that differ from these defaults.
const loadDefaults = (key) => {
  const saved = readJSON(key, {})
  return {
    spacing: valid(SPACING, saved.spacing, DEFAULTS.spacing),
    orientation: valid(ORIENTATION, saved.orientation, DEFAULTS.orientation),
    size: valid(SIZE, saved.size, DEFAULTS.size),
    hover: typeof saved.hover === 'boolean' ? saved.hover : DEFAULTS.hover,
    corners: valid(CORNERS, saved.corners, DEFAULTS.corners),
    reveal: valid(REVEAL, saved.reveal, DEFAULTS.reveal),
  }
}
const gridDefaults = forGallery('grid', loadDefaults)
/** The saved default grid per gallery (Brand kits copy a kit's template between these). */
export const gridStore = gridDefaults

/** The photographer's default grid: `[defaults, set(key, value), reset()]`. */
export function useGridDefaults() {
  const [defaults, setDefaults] = gridDefaults(useGalleryId()).use()
  const set = useCallback((key, value) => setDefaults((d) => ({ ...d, [key]: value })), [setDefaults])
  const reset = useCallback(() => setDefaults({ ...DEFAULTS }), [setDefaults])
  return [defaults, set, reset]
}

/**
 * Grid settings the client sees: the photographer's defaults, overridden by the URL
 * (?spacing=airy&orientation=horizontal&size=large), so a layout can still be shared by link.
 * `hover`, `corners` and `reveal` are the photographer's look, so they always come from the defaults.
 */
export function useGridSettings() {
  const [params, setParams] = useSearchParams()
  const defaults = gridDefaults(useGalleryId())
  const [base] = defaults.use()
  const settings = {
    spacing: valid(SPACING, params.get('spacing'), base.spacing),
    orientation: valid(ORIENTATION, params.get('orientation'), base.orientation),
    size: valid(SIZE, params.get('size'), base.size),
    hover: base.hover,
    corners: base.corners,
    reveal: base.reveal,
  }
  const set = useCallback(
    (key, value) =>
      setParams(
        (p) => {
          const next = new URLSearchParams(p)
          if (value === defaults.get()[key]) next.delete(key)
          else next.set(key, value)
          return next
        },
        { replace: true, preventScrollReset: true }
      ),
    [setParams, defaults]
  )
  return [settings, set]
}
