import { persisted, readJSON } from '../../lib/persisted'
import { gallery } from '../../data/gallery'
import { uid } from './core/uid'

// The email editor's saved state, in localStorage (no account sync):
//   store-v3:email-drafts  the photographer's emails (up to 30), newest first. An email is saved on its first edit, not when opened.
//   store-v3:email-brand   the brand kit: studio name, address, accent, fonts, button shape. Applied to every email.

export const MAX_DRAFTS = 30

export const DEFAULT_BRAND = { name: gallery.studio, address: '', showLogo: true, accent: 'ink', fonts: 'editorial', buttonShape: 'soft' }

const drafts = persisted('store-v3:email-drafts', (k) => {
  const v = readJSON(k, [])
  return Array.isArray(v) ? v.filter((d) => d && typeof d.id === 'string' && Array.isArray(d.blocks)).slice(0, MAX_DRAFTS) : []
})

const brand = persisted('store-v3:email-brand', (k) => {
  const v = readJSON(k, null)
  return v && typeof v === 'object' ? { ...DEFAULT_BRAND, ...v } : DEFAULT_BRAND
})

export function useEmailDrafts() {
  const [list, set] = drafts.use()
  return {
    drafts: list,
    get: (id) => list.find((d) => d.id === id),
    upsert: (doc) => set((l) => [{ ...doc, updatedAt: Date.now() }, ...l.filter((d) => d.id !== doc.id)].slice(0, MAX_DRAFTS)),
    remove: (id) => set((l) => l.filter((d) => d.id !== id)),
    duplicate: (id) => {
      const src = list.find((d) => d.id === id)
      if (!src) return null
      const copy = { ...JSON.parse(JSON.stringify(src)), id: uid(), name: `${src.name} copy`, updatedAt: Date.now() }
      set((l) => [copy, ...l].slice(0, MAX_DRAFTS))
      return copy
    },
  }
}

export function useEmailBrand() {
  const [kit, set] = brand.use()
  return { brand: kit, setBrand: (patch) => set((k) => ({ ...k, ...patch })), reset: () => set(DEFAULT_BRAND) }
}
