import { useCallback } from 'react'
import { persisted, readJSON } from '../lib/persisted'
import { gallery as sample } from './gallery'
import { DEFAULT_CATALOG, galleryKey, getGalleries, useGalleryId } from './galleries'
import { coverStore } from '../gallery/templates/cover/config'
import { footerStore } from '../gallery/templates/footer/config'
import { gridStore } from '../gallery/lib/settings'
import { sectionStore } from '../gallery/templates/set-header/config'

// Brand kits: the studio's look, made once and shared by galleries.
//
//   store-v3:brand-kits        { kits: [kit], defaultId }
//   store-v3:brand-kit-links   { [galleryId]: kitId } — a gallery with no entry uses the default kit
//
//   kit = { id, name, created, logo, watermark, terms }
//   logo      { mode: 'image' | 'text', light, dark (data URLs, or null), text: { value, font, bold, wide, upper },
//               coverSize, footerSize ('s' | 'm' | 'l') }
//   watermark { on, kind: 'text' | 'image', text, image, color: 'white' | 'black', size (% of the photo's width),
//               opacity (%), rotation (°), flipH, flipV, position (3 × 3, as the cover's text grid), margin (%),
//               grid, view (where it shows) }
//   terms     { on, title, body }
//
// A kit's *gallery template* (cover style, grid style, collection headings, footer) isn't in the kit object: the editors
// for it are the gallery's own, so a kit keeps it in a scope of its own (`kit--<id>`, see `kitScope`)
// under the same per-gallery keys (`store-v3:gallery:kit--<id>:cover | grid | sections | footer`).
// `applyKitTemplate` copies it into a gallery; `pushKitTemplate` into every gallery on the kit.

export const DEFAULT_KIT = 'default'
export const LIMITS = { name: 40, logoText: 24, watermarkText: 30, termsTitle: 40, termsBody: 4000 }

/** Logo size presets: a multiplier on the height each template draws the logo at. */
export const LOGO_SIZES = [
  { id: 's', label: 'Small', scale: 0.75 },
  { id: 'm', label: 'Medium', scale: 1 },
  { id: 'l', label: 'Large', scale: 1.4 },
]
export const LOGO_FONTS = [
  { id: 'sans', label: 'Sans', family: 'var(--font-sans)' },
  { id: 'serif', label: 'Serif', family: 'Georgia, "Times New Roman", serif' },
  { id: 'mono', label: 'Mono', family: 'ui-monospace, SFMono-Regular, Menlo, monospace' },
]

export const WATERMARK_DEFAULT = {
  on: true,
  kind: 'text',
  text: '',
  image: null,
  color: 'white',
  size: 30,
  opacity: 50,
  rotation: 0,
  flipH: false,
  flipV: false,
  position: 'bottom-right',
  margin: 4,
  grid: true,
  view: true,
}

const LOGO_DEFAULT = {
  mode: 'image',
  light: null,
  dark: null,
  text: { value: '', font: 'sans', bold: false, wide: false, upper: false },
  coverSize: 'm',
  footerSize: 'm',
}
const TERMS_DEFAULT = { on: false, title: 'Terms & conditions', body: '' }

// A kit's watermark starts switched off: nothing changes on a gallery until one is set up.
const makeKit = (id, name) => ({
  id,
  name,
  created: Date.now(),
  logo: LOGO_DEFAULT,
  watermark: { ...WATERMARK_DEFAULT, on: false },
  terms: TERMS_DEFAULT,
})

const merge = (k) => ({
  ...k,
  logo: { ...LOGO_DEFAULT, ...k.logo, text: { ...LOGO_DEFAULT.text, ...k.logo?.text } },
  watermark: { ...WATERMARK_DEFAULT, ...k.watermark },
  terms: { ...TERMS_DEFAULT, ...k.terms },
})

const load = (key) => {
  const saved = readJSON(key, null)
  const kits = Array.isArray(saved?.kits) ? saved.kits.filter((k) => k?.id && k.name).map(merge) : []
  if (!kits.length) return { kits: [makeKit(DEFAULT_KIT, 'Studio brand kit')], defaultId: DEFAULT_KIT }
  return { kits, defaultId: kits.some((k) => k.id === saved.defaultId) ? saved.defaultId : kits[0].id }
}

// Logos and watermarks are images saved with the kit; say so when the browser's storage is full.
const save = (key, value) => {
  try { localStorage.setItem(key, JSON.stringify(value)) } catch { window.dispatchEvent(new CustomEvent('store-v3:brand-kit-full')) }
}

const store = persisted('store-v3:brand-kits', load, save)
const links = persisted('store-v3:brand-kit-links', (k) => { const v = readJSON(k, {}); return v && typeof v === 'object' ? v : {} })

// ── The template scope ──────────────────────────────────────────────────────

/** The gallery id a kit's template is saved under. A double dash can't occur in a gallery id (see `slug`). */
export const kitScope = (id) => `kit--${id}`
export const isKitScope = (id) => typeof id === 'string' && id.startsWith('kit--')
const kitOfScope = (id) => id.slice(5)

/** What the kit's preview renders: the sample gallery, under the kit's own scope. */
const previews = new Map()
export const kitPreviewMeta = (scopeId) => {
  if (!previews.has(scopeId)) {
    previews.set(scopeId, {
      id: scopeId,
      title: sample.title,
      client: sample.client,
      date: sample.date,
      collections: sample.collections.filter((c) => c !== 'All'),
      catalogId: DEFAULT_CATALOG,
      sample: true,
      created: 0,
      status: 'draft',
      publishedAt: null,
    })
  }
  return previews.get(scopeId)
}

const TEMPLATE_KEYS = ['cover', 'footer', 'grid', 'sections']

// ── Resolving a gallery's kit ───────────────────────────────────────────────

const kitById = (state, id) => state.kits.find((k) => k.id === id)

/** The kit a gallery uses: its own link, else the default. A kit's own scope resolves to that kit. */
export const kitFor = (galleryId, state = store.get(), map = links.get()) =>
  (isKitScope(galleryId) ? kitById(state, kitOfScope(galleryId)) : null) ??
  kitById(state, map[galleryId]) ??
  kitById(state, state.defaultId) ??
  state.kits[0]

/** The kit the current gallery (or kit preview) uses. */
export function useBrandKit() {
  const id = useGalleryId()
  const [state] = store.use()
  const [map] = links.use()
  return kitFor(id, state, map)
}

/** Every kit plus the actions on them. */
export function useBrandKits() {
  const [state, setState] = store.use()
  const [map, setMap] = links.use()

  const update = useCallback((id, fn) => setState((s) => ({ ...s, kits: s.kits.map((k) => (k.id === id ? fn(k) : k)) })), [setState])
  /** Changes one area of a kit: `edit(id, 'watermark', { opacity: 40 })`. */
  const edit = useCallback((id, area, patch) => update(id, (k) => ({ ...k, [area]: { ...k[area], ...patch } })), [update])

  const uniqueName = (base) => {
    const names = new Set(store.get().kits.map((k) => k.name))
    if (!names.has(base)) return base
    for (let n = 2; ; n++) if (!names.has(`${base} ${n}`)) return `${base} ${n}`
  }
  const newId = () => `bk${Math.random().toString(36).slice(2, 8)}`

  const create = useCallback((name = 'New brand kit') => {
    const kit = makeKit(newId(), uniqueName(name))
    setState((s) => ({ ...s, kits: [...s.kits, kit] }))
    return kit
  }, [setState]) // eslint-disable-line react-hooks/exhaustive-deps

  const duplicate = useCallback((id) => {
    const from = kitById(store.get(), id)
    if (!from) return null
    const kit = { ...merge(JSON.parse(JSON.stringify(from))), id: newId(), name: uniqueName(`${from.name} copy`), created: Date.now() }
    TEMPLATE_KEYS.forEach((name) => {
      try {
        const raw = localStorage.getItem(galleryKey(kitScope(id), name))
        if (raw) localStorage.setItem(galleryKey(kitScope(kit.id), name), raw)
      } catch { /* ignore */ }
    })
    setState((s) => ({ ...s, kits: [...s.kits, kit] }))
    return kit
  }, [setState]) // eslint-disable-line react-hooks/exhaustive-deps

  /** Removes a kit. The last one can't go; galleries on it fall back to the default (the default moves to the first left). */
  const remove = useCallback((id) => {
    const s = store.get()
    if (s.kits.length < 2) return false
    const kits = s.kits.filter((k) => k.id !== id)
    setState({ kits, defaultId: s.defaultId === id ? kits[0].id : s.defaultId })
    setMap((m) => Object.fromEntries(Object.entries(m).filter(([, v]) => v !== id)))
    TEMPLATE_KEYS.forEach((name) => { try { localStorage.removeItem(galleryKey(kitScope(id), name)) } catch { /* ignore */ } })
    return true
  }, [setState, setMap])

  const setDefault = useCallback((id) => setState((s) => ({ ...s, defaultId: id })), [setState])
  const link = useCallback((galleryId, kitId) => setMap((m) => ({ ...m, [galleryId]: kitId })), [setMap])

  return {
    kits: state.kits,
    defaultId: state.defaultId,
    kitOf: (galleryId) => kitFor(galleryId, state, map),
    update, edit, create, duplicate, remove, setDefault, link,
  }
}

/** The galleries a kit is on (those without their own link count for the default kit). */
export const galleriesOnKit = (kitId, galleries = getGalleries()) => galleries.filter((g) => kitFor(g.id).id === kitId)

// ── Moving a template between a kit and galleries ──────────────────────────

/** Copies a kit's cover style, grid style, heading style and footer into a gallery. The gallery's own words and photos stay. */
export function applyKitTemplate(kitId, galleryId) {
  const scope = kitScope(kitId)
  const cover = coverStore(scope).get()
  coverStore(galleryId).set((s) => ({ ...s, layout: cover.layout, show: cover.show }))
  const footer = footerStore(scope).get()
  footerStore(galleryId).set((s) => ({ ...s, layout: { ...footer.layout, photoId: s.layout.photoId }, show: footer.show, content: footer.content, socials: footer.socials }))
  gridStore(galleryId).set(gridStore(scope).get())
  // Heading style only: the words and per-collection layouts belong to the gallery's own collections.
  const { layout, show, type } = sectionStore(scope).get()
  sectionStore(galleryId).set((s) => ({ ...s, layout, show, type }))
}

/** Applies a kit's template to every gallery on it (after the kit's template is edited). */
export const pushKitTemplate = (kitId) => galleriesOnKit(kitId).forEach((g) => applyKitTemplate(kitId, g.id))

/** The reverse: a gallery's cover style, grid style, heading style and footer become the kit's, and reach the kit's other galleries. */
export function saveGalleryToKit(galleryId, kitId) {
  const scope = kitScope(kitId)
  const cover = coverStore(galleryId).get()
  coverStore(scope).set((s) => ({ ...s, layout: cover.layout, show: cover.show }))
  const footer = footerStore(galleryId).get()
  footerStore(scope).set((s) => ({ ...s, layout: footer.layout, show: footer.show, content: footer.content, socials: footer.socials }))
  gridStore(scope).set(gridStore(galleryId).get())
  const { layout, show, type } = sectionStore(galleryId).get()
  sectionStore(scope).set((s) => ({ ...s, layout, show, type }))
  pushKitTemplate(kitId)
}

/** Calls `fn` whenever any part of a kit's template changes. Returns the unsubscribe. */
export function watchKitTemplate(kitId, fn) {
  const scope = kitScope(kitId)
  const offs = [coverStore(scope), footerStore(scope), gridStore(scope), sectionStore(scope)].map((s) => s.subscribe(fn))
  return () => offs.forEach((off) => off())
}

/** A new gallery starts on the default kit: its template is copied in once the kit has one (it has been edited). */
export const applyDefaultKit = (galleryId) => {
  const { defaultId } = store.get()
  const edited = TEMPLATE_KEYS.some((n) => { try { return !!localStorage.getItem(galleryKey(kitScope(defaultId), n)) } catch { return false } })
  if (edited) applyKitTemplate(defaultId, galleryId)
}

// ── Reading an uploaded mark ────────────────────────────────────────────────

const MAX_EDGE = 800
export const MARK_FORMATS = 'PNG, SVG, JPEG or WebP · up to 5 MB'

/** A logo or watermark file as a data URL: SVG as is, anything else scaled down to 800px (PNG keeps its transparency). */
export function readMark(file) {
  return new Promise((resolve, reject) => {
    if (!/^image\/(png|jpe?g|webp|svg\+xml)$/.test(file.type)) return reject(new Error('Choose a PNG, SVG, JPEG or WebP image.'))
    if (file.size > 5 * 1024 * 1024) return reject(new Error('That file is over 5 MB.'))
    const reader = new FileReader()
    reader.onerror = () => reject(new Error('We couldn’t read that file.'))
    reader.onload = () => {
      if (file.type === 'image/svg+xml') return resolve(reader.result)
      const img = new Image()
      img.onload = () => {
        const scale = Math.min(1, MAX_EDGE / Math.max(img.naturalWidth, img.naturalHeight))
        const canvas = document.createElement('canvas')
        canvas.width = Math.round(img.naturalWidth * scale)
        canvas.height = Math.round(img.naturalHeight * scale)
        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height)
        resolve(canvas.toDataURL(file.type === 'image/jpeg' ? 'image/jpeg' : 'image/png', 0.9))
      }
      img.onerror = () => reject(new Error('We couldn’t read that image.'))
      img.src = reader.result
    }
    reader.readAsDataURL(file)
  })
}
