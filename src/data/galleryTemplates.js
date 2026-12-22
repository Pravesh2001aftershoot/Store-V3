import { useCallback } from 'react'
import { persisted, readJSON } from '../lib/persisted'
import { galleryKey, getGalleries } from './galleries'
import { coverStore, ALL_TEMPLATES as COVERS } from '../gallery/templates/cover/config'
import { footerStore, TEMPLATES as FOOTERS } from '../gallery/templates/footer/config'
import { gridStore } from '../gallery/lib/settings'
import { sectionStore } from '../gallery/templates/set-header/config'

// Gallery templates: a whole look for a gallery, made once and picked when a gallery is set up
// (Design › Gallery info › Template).
//
//   store-v3:gallery-templates       { custom: [{ id, name, created, from }], owned: [premiumId], favourites: [templateId] }
//   store-v3:gallery-template-links  { [galleryId]: templateId } — the template a gallery was last set to
//
// A template is a Cover + Grid style + Collection headings + Footer. Colour is the cover's and the footer's
// background (`cover.layout.surface`, `footer.layout.surface`) and fonts are the headings' type
// (`sections.type`), so those live inside the four parts.
//
//   data = { cover: { layout, show }, grid, sections: { layout, show, type }, footer: { layout, show } }
//
// Three kinds: `prebuilt` (free, ships with the app, `PREBUILT`), `premium` (shown to everyone, usable once bought:
// `owned`) and `custom` (the photographer's own). A prebuilt or premium template's `data` is in the list below.
// A custom template's data is kept in a scope of its own (`tpl--<id>`) under the same per-gallery keys the
// gallery editors use (`store-v3:gallery:tpl--<id>:cover | grid | sections | footer`), so the dashboard can
// edit it with the gallery's own editors. Using a template copies its data into the gallery; the gallery's own
// words (titles, tagline, socials) and photos stay.

export const LIMITS = { name: 40 }

export const KINDS = { prebuilt: 'Prebuilt', premium: 'Premium', custom: 'Custom' }

// ── The scope a custom template is edited in ───────────────────────────────

/** The gallery id a custom template is edited under. A double dash can't occur in a gallery id (see `slug`). */
export const templateScope = (id) => `tpl--${id}`
export const isTemplateScope = (id) => typeof id === 'string' && id.startsWith('tpl--')
const KEYS = ['cover', 'footer', 'grid', 'sections']

// ── Prebuilt and premium ───────────────────────────────────────────────────

const coverOf = (id, surface) => {
  const t = COVERS.find((x) => x.id === id)
  return { layout: { ...t.layout, ...(surface && { surface }) }, show: t.show }
}
const footerOf = (id, surface) => {
  const t = FOOTERS.find((x) => x.id === id)
  return { layout: { ...t.layout, surface }, show: t.show }
}
const headingsOf = (template, font, { weight = 600, case: letters = 'none', ...layout } = {}) => ({
  layout: { template, align: template === 'centered' ? 'center' : 'left', size: 'm', spacing: 'regular', flip: false, ...layout },
  show: { eyebrow: true, description: true, divider: template === 'centered' },
  type: { matchCover: false, font, weight, case: letters, eyebrow: { font, weight: 600, size: 's' }, note: { font, weight: 400, size: 'm' } },
})
const grid = (spacing, orientation, size, corners = 'edgy', reveal = 'none') => ({ spacing, orientation, size, hover: true, corners, reveal })

const make = (id, name, description, tags, data, premium) => ({ id, name, description, tags, data, kind: premium ? 'premium' : 'prebuilt', ...(premium && { price: premium }) })

export const PREBUILT = [
  make('classic-studio', 'Classic studio', 'A full-bleed cover over a tidy, even grid. Works for anything.', ['Wedding', 'Portrait'], {
    cover: coverOf('full-bleed'), grid: grid('thin', 'vertical', 'medium'), sections: headingsOf('classic', 'sans'), footer: footerOf('simple', 'white'),
  }),
  make('light-airy', 'Light & airy', 'Bright banner cover, generous space, soft serif headings.', ['Wedding', 'Family'], {
    cover: coverOf('banner', 'white'), grid: grid('airy', 'vertical', 'medium', 'rounded'), sections: headingsOf('centered', 'serif', { weight: 400 }), footer: footerOf('talk', 'page'),
  }),
  make('editorial', 'Editorial', 'A split cover and justified rows, set like a magazine.', ['Fashion', 'Editorial'], {
    cover: coverOf('split', 'paper'), grid: grid('thin', 'horizontal', 'medium'), sections: headingsOf('split', 'serif', { weight: 600 }), footer: footerOf('statement', 'grey'),
  }),
  make('minimal-mono', 'Minimal mono', 'A framed print, no gaps between photos, monospaced type.', ['Portfolio', 'Street'], {
    cover: coverOf('framed', 'white'), grid: grid('none', 'vertical', 'small'), sections: headingsOf('inline', 'mono', { weight: 400 }), footer: footerOf('grid', 'white'),
  }),
  make('warm-linen', 'Warm linen', 'A centred print on linen, with numbered chapters.', ['Wedding', 'Newborn'], {
    cover: coverOf('stacked', 'linen'), grid: grid('airy', 'vertical', 'large', 'rounded'), sections: headingsOf('numbered', 'garamond', { weight: 400 }), footer: footerOf('card', 'grey'),
  }),
  make('midnight-gala', 'Midnight gala', 'A dark side-title cover and a wordmark footer for evening events.', ['Event', 'Wedding'], {
    cover: coverOf('strip', 'ink'), grid: grid('thin', 'horizontal', 'medium'), sections: headingsOf('centered', 'garamond', { weight: 400, case: 'uppercase' }), footer: footerOf('wordmark', 'dark'),
  }, 24),
  make('gallery-wall', 'Gallery wall', 'Three prints across the cover, an airy hung-on-the-wall grid.', ['Fine art', 'Portfolio'], {
    cover: coverOf('triptych', 'white'), grid: grid('airy', 'horizontal', 'small'), sections: headingsOf('numbered', 'serif', { weight: 400 }), footer: footerOf('statement', 'dark'),
  }, 19),
  make('fine-art-print', 'Fine art print', 'A small corner print under an oversized title, large rounded photos.', ['Fine art', 'Travel'], {
    cover: coverOf('corner-print', 'linen'), grid: grid('airy', 'vertical', 'large', 'rounded'), sections: headingsOf('split', 'garamond', { weight: 300 }), footer: footerOf('talk', 'dark'),
  }, 29),
]

// ── The photographer's templates, favourites and purchases ─────────────────

const load = (key) => {
  const saved = readJSON(key, null)
  const ids = (v) => (Array.isArray(v) ? v.filter((x) => typeof x === 'string') : [])
  return {
    custom: Array.isArray(saved?.custom) ? saved.custom.filter((t) => t?.id && t.name) : [],
    owned: ids(saved?.owned),
    favourites: ids(saved?.favourites),
  }
}
const store = persisted('store-v3:gallery-templates', load)
const links = persisted('store-v3:gallery-template-links', (k) => { const v = readJSON(k, {}); return v && typeof v === 'object' ? v : {} })

const newId = () => `gt${Math.random().toString(36).slice(2, 8)}`

const pick = (galleryId) => ({
  cover: (({ layout, show }) => ({ layout, show }))(coverStore(galleryId).get()),
  grid: gridStore(galleryId).get(),
  sections: (({ layout, show, type }) => ({ layout, show, type }))(sectionStore(galleryId).get()),
  footer: (({ layout, show }) => ({ layout, show }))(footerStore(galleryId).get()),
})

/** Copies a template's data into a gallery (or a template's scope). Words, socials and photos stay. */
const write = (galleryId, { cover, grid: g, sections, footer }) => {
  coverStore(galleryId).set((s) => ({ ...s, ...cover }))
  gridStore(galleryId).set(g)
  sectionStore(galleryId).set((s) => ({ ...s, ...sections }))
  footerStore(galleryId).set((s) => ({ ...s, layout: { ...footer.layout, photoId: s.layout.photoId }, show: footer.show }))
}

/** The four parts of a template. A custom one reads its scope's saved settings. */
export const dataOf = (t) => (t.kind === 'custom' ? pick(templateScope(t.id)) : t.data)

/** Whether a template can be used: free ones, bought premium ones, and the photographer's own. */
export const isUsable = (t, owned) => t.kind !== 'premium' || owned.includes(t.id)

const asCustom = (c) => ({ ...c, kind: 'custom' })

/**
 * Every template and the actions on them.
 *   all        the whole catalog: prebuilt, premium (locked until bought) and custom
 *   usable     what the photographer can pick for a gallery: all but the locked premium ones
 *   favourite  ids marked ♥
 */
export function useGalleryTemplates() {
  const [state, setState] = store.use()
  const all = [...PREBUILT, ...state.custom.map(asCustom)]
  const byId = (id) => all.find((t) => t.id === id) ?? null

  const toggleFavourite = useCallback((id) => setState((s) => ({ ...s, favourites: s.favourites.includes(id) ? s.favourites.filter((x) => x !== id) : [...s.favourites, id] })), [setState])
  /** "Buys" a premium template. (The prototype takes no payment.) */
  const purchase = useCallback((id) => setState((s) => (s.owned.includes(id) ? s : { ...s, owned: [...s.owned, id] })), [setState])
  const rename = useCallback((id, name) => setState((s) => ({ ...s, custom: s.custom.map((t) => (t.id === id ? { ...t, name: name.trim().slice(0, LIMITS.name) } : t)) })), [setState])

  /** Makes a custom template from another one (or from the defaults when `from` is null) and returns it. */
  const create = useCallback((name, from = null) => {
    const t = { id: newId(), name: name.trim().slice(0, LIMITS.name) || 'New template', created: Date.now(), from: from?.id ?? null }
    if (from) write(templateScope(t.id), dataOf(from))
    setState((s) => ({ ...s, custom: [...s.custom, t] }))
    return asCustom(t)
  }, [setState])

  /** Saves a gallery's own look as a custom template. */
  const createFromGallery = useCallback((name, galleryId) => {
    const t = { id: newId(), name: name.trim().slice(0, LIMITS.name), created: Date.now(), from: null }
    write(templateScope(t.id), pick(galleryId))
    setState((s) => ({ ...s, custom: [...s.custom, t] }))
    return asCustom(t)
  }, [setState])

  const remove = useCallback((id) => {
    setState((s) => ({ ...s, custom: s.custom.filter((t) => t.id !== id), favourites: s.favourites.filter((x) => x !== id) }))
    links.set((m) => Object.fromEntries(Object.entries(m).filter(([, v]) => v !== id)))
    KEYS.forEach((name) => { try { localStorage.removeItem(galleryKey(templateScope(id), name)) } catch { /* ignore */ } })
  }, [setState])

  return {
    all,
    usable: all.filter((t) => isUsable(t, state.owned)),
    owned: state.owned,
    favourite: state.favourites,
    byId,
    toggleFavourite, purchase, rename, create, createFromGallery, remove,
  }
}

// ── A gallery's template ───────────────────────────────────────────────────

/** The template a gallery was last set to, or null (it was never set, or the template is gone). */
export const templateOf = (galleryId, state = store.get(), map = links.get()) => {
  const id = map[galleryId]
  return [...PREBUILT, ...state.custom.map(asCustom)].find((t) => t.id === id) ?? null
}

/** The gallery's template, re-read when the choice or the templates change. */
export function useGalleryTemplate(galleryId) {
  const [state] = store.use()
  const [map] = links.use()
  return templateOf(galleryId, state, map)
}

/** Sets a gallery to a template: copies its cover, grid, heading and footer style in and remembers the choice. */
export function applyTemplate(template, galleryId) {
  write(galleryId, dataOf(template))
  links.set((m) => ({ ...m, [galleryId]: template.id }))
}

/** How many galleries are set to a template. */
export const galleriesOnTemplate = (id, galleries = getGalleries()) => galleries.filter((g) => links.get()[g.id] === id).length
