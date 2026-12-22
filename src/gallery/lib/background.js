import { useCallback } from 'react'
import { forGallery, useGalleryId } from '../../data/galleries'
import { SURFACES as FOOTER_SURFACES, footerStore } from '../templates/footer/config'
import { coverStore } from '../templates/cover/config'

// The gallery's global background: one colour for the nav bar, the photo grid and the collection
// headings, and the default for the cover and the footer. Set in the dashboard (Design › Gallery info ›
// Background). The cover and the footer have their own Background setting; picking a colour there
// overrides this one, and picking "Gallery" there follows it again.
//
//   store-v3:gallery:<id>:background   { surface: 'default' | 'white' | 'page' | 'grey' | 'dark' }
//
// `default` keeps every part's own default look (page for the nav and grid, paper for the cover, white for the footer).

/** The id a cover or footer uses to follow the gallery background. */
export const FOLLOW = 'gallery'

const DEFAULT_SURFACE = 'default'
const DEFAULT = { surface: DEFAULT_SURFACE }

/** The choices in the Gallery info editor: Default, then the footer's four surfaces. */
export const BACKGROUNDS = [
  { id: DEFAULT_SURFACE, label: 'Default', bg: 'linear-gradient(135deg, var(--surface-0) 50%, var(--surface-2) 50%)' },
  ...FOOTER_SURFACES,
]

/** The cover's and the footer's own Background swatches start with this "follow the gallery" choice. */
export const FOLLOW_OPTION = { id: FOLLOW, label: 'Gallery', bg: 'linear-gradient(135deg, var(--surface-0) 50%, var(--surface-2) 50%)' }

/**
 * The Dark background re-maps the L1 colour tokens inside the part that uses it to other L0 greys,
 * so templates never branch on it.
 */
export const DARK_TOKENS = {
  '--surface-0': 'var(--grey-900)',
  '--surface-1': 'var(--grey-900)',
  '--surface-2': 'var(--grey-800)',
  '--type-0': 'var(--grey-50)',
  '--type-1': 'var(--grey-150)',
  '--type-2': 'var(--grey-450)',
  '--type-3': 'var(--grey-550)',
  '--border': 'var(--grey-800)',
  '--input': 'var(--grey-700)',
  '--primary': 'var(--grey-50)',
  '--primary-foreground': 'var(--grey-900)',
  '--primary-hover': 'var(--grey-150)',
  '--type-inverse': 'var(--grey-900)',
  '--ring': 'var(--grey-50)',
  '--edge-0': 'var(--grey-50)',
  '--edge-1': 'var(--grey-150)',
  '--edge-2': 'var(--grey-450)',
  '--edge-3': 'var(--grey-550)',
  '--edge-4': 'var(--grey-800)',
  '--edge-focus': 'var(--grey-50)',
}

// What the nav bar, grid and headings read as their page colour (`surface-0`) inside the grid area.
const AREA_TOKENS = {
  white: { '--surface-0': 'var(--surface-1)' },
  grey: { '--surface-0': 'var(--surface-2)', '--surface-2': 'var(--surface-3)' },
  dark: DARK_TOKENS,
}

/** Style for the wrapper around the nav bar and grid; undefined for Default and Page (the page's own colour). */
export const areaStyle = (surface) => AREA_TOKENS[surface]

/**
 * The backdrop a composed cover draws: `{ bg, ink, dark, style? }`. Its own (cover/config.js SURFACES), or, when it
 * follows the gallery, the very colour the nav bar and grid use (`surface-0` / `type-0` under `areaStyle`), so the
 * cover and the page below it match exactly. Following a Default gallery background keeps the cover's Paper.
 */
export function coverSurface(own, bg, surfaces) {
  if (own === FOLLOW && bg !== DEFAULT_SURFACE && BACKGROUNDS.some((b) => b.id === bg)) {
    return { id: FOLLOW, bg: 'var(--surface-0)', ink: 'var(--type-0)', dark: bg === 'dark', style: areaStyle(bg) }
  }
  return surfaces.find((s) => s.id === (own === FOLLOW ? 'paper' : own)) ?? surfaces[0]
}
/** The footer surface id to draw: the footer's own, or the gallery background (white when it is Default). */
export const footerSurfaceId = (own, bg) => (own === FOLLOW ? (FOOTER_SURFACES.some((s) => s.id === bg) ? bg : 'white') : own)

function load(key) {
  try {
    const saved = JSON.parse(localStorage.getItem(key))
    return { surface: BACKGROUNDS.some((b) => b.id === saved?.surface) ? saved.surface : DEFAULT_SURFACE }
  } catch {
    return DEFAULT
  }
}

const family = forGallery('background', load)
/** The saved gallery background per gallery (Brand kits and galleries copy and delete it with the rest). */
export const backgroundStore = family

const follow = (s) => (s?.layout ? { ...s, layout: { ...s.layout, surface: FOLLOW } } : s)

/**
 * The gallery's global background: `[surface, setSurface]`. Setting it also sets the cover's and the footer's own
 * Background back to Gallery (a template or an earlier pick may have given them a colour of their own), so the
 * choice shows everywhere at once; either can then be overridden again in its own editor.
 */
export function useGalleryBackground(id) {
  const own = useGalleryId()
  const scope = id ?? own
  const [state, setState] = family(scope).use()
  const set = useCallback((surface) => {
    setState({ surface })
    coverStore(scope).set(follow)
    footerStore(scope).set(follow)
  }, [setState, scope])
  return [state.surface, set]
}
