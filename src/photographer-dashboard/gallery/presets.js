import { persisted } from '../../lib/persisted'
import { ROLES, defaults, galleryAccessStore, normalize, randomPin } from './access'

// Settings presets (Settings → Preset). A preset is a saved set of gallery settings for both access modes
// (Anyone with the link and By role): the mode, the roles, one link or a link per role, and what every
// audience can do. Saved once for the account under PRESETS_KEY, not per gallery.
//
// A new gallery is made with a copy of the default preset (`seedGalleryAccess`), written to its own
// settings, so changing a preset later never reaches a gallery that already exists. Only the gallery being
// saved when a preset is updated takes the change; galleries made after it start from it.
//
// What a preset leaves out, because it belongs to one gallery: the link name, the expiry date, approved
// people, passwords, the download PIN, which sets are hidden and each set's own rules.

export const PRESETS_KEY = 'store-v3:gallery-presets'
/** The built-in preset: the settings every gallery started with before presets. Can be updated, not deleted. */
export const STANDARD_ID = 'standard'
export const PRESET_NAME_MAX = 40
const AUDIENCES = ['anyone', ...ROLES.map((r) => r.id)]

/** The part of a gallery's settings a preset keeps: everything but what belongs to one gallery. */
export function presetConfig(s) {
  const data = {}
  for (const aud of AUDIENCES) {
    const d = structuredClone(s.data[aud])
    d.approved.people = []
    d.pin.value = ''
    d.downloads.pin.code = ''
    d.sets.hidden = []
    data[aud] = d
  }
  return { mode: s.mode, roles: [...s.roles], singleLink: s.singleLink, data }
}

/** Whether these settings are exactly the preset's (in everything a preset keeps). */
export const matchesPreset = (s, preset) => JSON.stringify(presetConfig(s)) === JSON.stringify(preset.config)

/** Whether two settings differ in anything a preset keeps. */
export const presetDiffers = (a, b) => JSON.stringify(presetConfig(a)) !== JSON.stringify(presetConfig(b))

/**
 * `s` with a preset's settings applied, keeping what belongs to this gallery (link name, expiry, approved
 * people, passwords, download PIN, hidden sets, set rules). A download PIN the preset turns on gets a new code.
 */
export function applyPreset(s, preset) {
  const next = structuredClone(s)
  const c = preset.config
  next.mode = c.mode
  next.roles = [...c.roles]
  next.singleLink = c.singleLink
  for (const aud of AUDIENCES) {
    const own = s.data[aud]
    const d = structuredClone(c.data[aud])
    d.approved.people = own.approved.people
    d.pin.value = own.pin.value
    d.downloads.pin.code = own.downloads.pin.code || (d.downloads.pin.on ? randomPin() : '')
    d.sets.hidden = own.sets.hidden
    next.data[aud] = d
  }
  next.preset = preset.id
  return normalize(next)
}

const standard = () => ({ id: STANDARD_ID, name: 'Standard', builtIn: true, config: presetConfig(defaults()) })
const fresh = () => ({ defaultId: STANDARD_ID, list: [standard()] })

/** Saved presets, read safely: Standard is always there, and the default always names a preset. */
function load(key) {
  let raw = null
  try { raw = JSON.parse(localStorage.getItem(key)) } catch { /* unreadable: start again */ }
  if (!raw || !Array.isArray(raw.list)) return fresh()
  const base = defaults()
  const list = raw.list
    .filter((p) => p && typeof p.id === 'string' && typeof p.name === 'string' && p.config && typeof p.config === 'object')
    // Fill anything missing from older or hand-edited storage from the defaults, then tidy as a gallery would.
    .map((p) => ({ id: p.id, name: p.name.slice(0, PRESET_NAME_MAX), builtIn: p.id === STANDARD_ID, config: presetConfig(normalize(mergeConfig(base, p.config))) }))
  if (!list.some((p) => p.id === STANDARD_ID)) list.unshift(standard())
  const defaultId = list.some((p) => p.id === raw.defaultId) ? raw.defaultId : STANDARD_ID
  return { defaultId, list }
}

/** A saved config over the defaults, keeping only values of the right type. */
function mergeConfig(def, saved) {
  const walk = (d, v) => {
    if (Array.isArray(d)) return Array.isArray(v) ? v : d
    if (d && typeof d === 'object') return Object.fromEntries(Object.keys(d).map((k) => [k, walk(d[k], v?.[k])]))
    return typeof v === typeof d ? v : d
  }
  return walk(def, saved)
}

const store = persisted(PRESETS_KEY, load)

/** `{ defaultId, list }` plus actions. */
export function usePresets() {
  const [state, set] = store.use()
  return { ...state, ...actions(set) }
}

export const getPresets = () => store.get()
export const presetById = (id) => store.get().list.find((p) => p.id === id) ?? null

function actions(set) {
  return {
    /** Replaces a preset's settings with these gallery settings. */
    update: (id, s) => set((st) => ({ ...st, list: st.list.map((p) => (p.id === id ? { ...p, config: presetConfig(s) } : p)) })),
    /** A new preset from these gallery settings; returns it. `makeDefault`: new galleries start from it. */
    create: (name, s, makeDefault = false) => {
      const p = { id: `p${Date.now().toString(36)}`, name: name.trim().slice(0, PRESET_NAME_MAX), builtIn: false, config: presetConfig(s) }
      set((st) => ({ defaultId: makeDefault ? p.id : st.defaultId, list: [...st.list, p] }))
      return p
    },
    makeDefault: (id) => set((st) => ({ ...st, defaultId: id })),
    /** Standard can't be deleted. Deleting the default makes Standard the default again. */
    remove: (id) => set((st) => (id === STANDARD_ID ? st : { defaultId: st.defaultId === id ? STANDARD_ID : st.defaultId, list: st.list.filter((p) => p.id !== id) })),
  }
}

/** A preset's name is taken (not case-sensitive), other than by `except`. */
export const nameTaken = (list, name, except) => list.some((p) => p.id !== except && p.name.trim().toLowerCase() === name.trim().toLowerCase())

/**
 * Gives a new gallery its own copy of the default preset. Called when a gallery is made; it's a copy, so
 * changes to the preset later don't reach it.
 */
export function seedGalleryAccess(galleryId) {
  const { defaultId, list } = store.get()
  const preset = list.find((p) => p.id === defaultId) ?? list[0]
  const access = galleryAccessStore(galleryId)
  access.set(applyPreset(access.get(), preset))
}
