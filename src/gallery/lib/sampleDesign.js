import { galleryKey } from '../../data/galleries'
import { sampleGalleryById } from '../../data/sampleGalleries'
import { readJSON } from '../../lib/persisted'
import { ALL_TEMPLATES as COVER_TEMPLATES } from '../templates/cover/config'
import { TEMPLATES as FOOTER_TEMPLATES } from '../templates/footer/config'
import { DEFAULTS as GRID_DEFAULTS } from './settings'

// The design a sample gallery shows (cover, grid, footer), and copying it onto a new gallery for the
// sample banner's "Use this as a template".

const write = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)) } catch { /* storage full: skip */ } }

/**
 * Gives a built-in genre sample its own design the first time it opens: its preset cover template,
 * grid and footer template (`design` in data/sampleGalleries.js) are saved under its keys, unless
 * something is saved there already. Call it before the gallery's settings are first read.
 */
export function seedSampleDesign(id) {
  const design = sampleGalleryById[id]?.design
  if (!design) return
  const seed = (name, value) => { const key = galleryKey(id, name); if (value && localStorage.getItem(key) == null) write(key, value) }
  try {
    const cover = COVER_TEMPLATES.find((t) => t.id === design.cover)
    seed('cover', cover && { layout: cover.layout, show: cover.show, content: {} })
    seed('grid', design.grid && { ...GRID_DEFAULTS, ...design.grid })
    const footer = FOOTER_TEMPLATES.find((t) => t.id === design.footer)
    seed('footer', footer && { layout: footer.layout, show: footer.show, content: {}, socials: null })
  } catch { /* storage blocked: the sample shows the default design */ }
}

/**
 * Copies one gallery's look onto another (a new, empty gallery): the cover's layout and which pieces
 * show, the grid defaults, and the footer's layout, pieces and socials. Text the photographer typed
 * (cover title, footer tagline…) and photo choices (cover photo, the footer card's photo) aren't
 * copied, so the new gallery uses its own words and photos. Settings never saved on the source are
 * left unsaved on the target too (both then use the defaults).
 */
export function copyDesign(fromId, toId) {
  seedSampleDesign(fromId)
  const cover = readJSON(galleryKey(fromId, 'cover'))
  if (cover?.layout) write(galleryKey(toId, 'cover'), { layout: cover.layout, show: cover.show, content: {} })
  const grid = readJSON(galleryKey(fromId, 'grid'))
  if (grid) write(galleryKey(toId, 'grid'), grid)
  const footer = readJSON(galleryKey(fromId, 'footer'))
  if (footer?.layout) {
    const { photoId: _photo, ...layout } = footer.layout
    write(galleryKey(toId, 'footer'), { layout, show: footer.show, content: {}, socials: footer.socials ?? null })
  }
}
