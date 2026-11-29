import { useCallback } from 'react'
import { persisted, readJSON } from '../lib/persisted'
import { uid } from '../lib/utils'
import { DEFAULT_GALLERY } from './galleries'
import { photos as samplePhotos } from '../gallery/data/photos'

// Albums the photographer designs from a gallery's photos (the dashboard's Album designer).
//
// An album is a list of spreads (two facing pages). Each spread uses one of LAYOUTS: fixed frames
// laid out across the spread, filled with photo ids from the album's gallery. The album moves
// through a simple proofing flow: draft → review (client comments on spreads) → approved → ordered
// (sent to the lab, locked).
//
//   { id, title, galleryId, size, cover, status, spreads, comments, created, updated, sentAt }
//   spreads  — [{ id, layout, photos: [photoId | null, …one per frame], bg }]
//   comments — [{ id, spreadId, author: 'client' | 'you', text, at, resolved }]

const KEY = 'store-v3:albums'

export const LIMITS = { title: 60, spreads: 40, comment: 280 }

/** Page sizes in inches (w × h of one page). A spread is two pages side by side. */
export const SIZES = [
  { id: '8x8', label: '8 × 8 in', w: 8, h: 8 },
  { id: '10x10', label: '10 × 10 in', w: 10, h: 10 },
  { id: '12x12', label: '12 × 12 in', w: 12, h: 12 },
  { id: '14x11', label: '14 × 11 in', w: 14, h: 11 },
]
export const sizeOf = (id) => SIZES.find((s) => s.id === id) ?? SIZES[2]
/** Width ÷ height of a spread. */
export const spreadRatio = (id) => { const s = sizeOf(id); return (s.w * 2) / s.h }

export const COVERS = [
  { id: 'linen', label: 'Linen' },
  { id: 'leather', label: 'Leather' },
  { id: 'photo', label: 'Photo wrap' },
]

/** Page colours. They're the album's paper, so they use the app's neutral tokens. */
export const BACKGROUNDS = [
  { id: 'white', label: 'White', className: 'bg-white' },
  { id: 'stone', label: 'Stone', className: 'bg-surface-2' },
  { id: 'black', label: 'Black', className: 'bg-type-0' },
]
export const bgClass = (id) => (BACKGROUNDS.find((b) => b.id === id) ?? BACKGROUNDS[0]).className

/**
 * Spread layouts. Each frame is [x, y, w, h] in % of the spread (the fold is at x = 50).
 * `orient` hints at what auto design puts in a frame: 'land' (landscape) or 'port' (portrait).
 */
export const LAYOUTS = [
  { id: 'feature', label: 'Feature', frames: [[58, 12, 34, 76]], orient: ['port'] },
  { id: 'panorama', label: 'Panorama', frames: [[0, 0, 100, 100]], orient: ['land'] },
  { id: 'pair', label: 'Pair', frames: [[0, 0, 50, 100], [50, 0, 50, 100]], orient: ['port', 'port'] },
  { id: 'matted-pair', label: 'Matted pair', frames: [[7, 14, 36, 72], [57, 14, 36, 72]], orient: ['port', 'port'] },
  { id: 'hero-two', label: 'Hero + two', frames: [[0, 0, 50, 100], [54, 5, 42, 43], [54, 52, 42, 43]], orient: ['port', 'land', 'land'] },
  { id: 'hero-three', label: 'Hero + three', frames: [[0, 0, 50, 100], [54, 5, 42, 28], [54, 36, 42, 28], [54, 67, 42, 28]], orient: ['port', 'land', 'land', 'land'] },
  { id: 'grid', label: 'Grid of four', frames: [[4, 5, 42, 43], [4, 52, 42, 43], [54, 5, 42, 43], [54, 52, 42, 43]], orient: ['land', 'land', 'land', 'land'] },
  { id: 'filmstrip', label: 'Filmstrip', frames: [[4, 30, 22, 40], [28, 30, 20, 40], [52, 30, 20, 40], [74, 30, 22, 40]], orient: ['port', 'port', 'port', 'port'] },
]
export const layoutOf = (id) => LAYOUTS.find((l) => l.id === id) ?? LAYOUTS[0]

/** Keeps a spread's photos when its layout changes: as many as fit, in order; the rest are dropped. */
export const relayout = (spread, layoutId) => {
  const n = layoutOf(layoutId).frames.length
  const kept = spread.photos.filter(Boolean).slice(0, n)
  return { ...spread, layout: layoutId, photos: [...kept, ...Array(n - kept.length).fill(null)] }
}

export const newSpread = (layout = 'pair') => ({ id: uid(), layout, photos: Array(layoutOf(layout).frames.length).fill(null), bg: 'white' })

// Auto design: a rhythm of layouts so the album reads like a designed book, not a contact sheet.
const RHYTHM = ['feature', 'hero-two', 'pair', 'grid', 'panorama', 'matted-pair', 'hero-three', 'pair', 'filmstrip', 'hero-two']

/**
 * Lays `photos` out over `count` spreads, in order. Frames are matched to orientation where it can
 * (a landscape photo for a panorama, portraits for tall frames). Every photo is used at most once;
 * if there are too few photos the last frames stay empty.
 */
export function autoDesign(photos, count) {
  const pool = [...photos]
  const isLand = (p) => (p.w ?? 3) >= (p.h ?? 2)
  const take = (orient) => {
    if (!pool.length) return null
    const i = pool.findIndex((p) => (orient === 'land' ? isLand(p) : !isLand(p)))
    // Look a few photos ahead for the right orientation so the story order mostly holds.
    const at = i >= 0 && i < 6 ? i : 0
    return pool.splice(at, 1)[0].id
  }
  return Array.from({ length: count }, (_, k) => {
    const layout = layoutOf(RHYTHM[k % RHYTHM.length])
    return { id: uid(), layout: layout.id, photos: layout.orient.map(take), bg: layout.id === 'feature' || layout.id === 'filmstrip' ? 'stone' : 'white' }
  })
}

export const photoIds = (album) => album.spreads.flatMap((s) => s.photos).filter(Boolean)
export const emptyFrames = (album) => album.spreads.reduce((n, s) => n + s.photos.filter((p) => !p).length, 0)
export const openComments = (album) => album.comments.filter((c) => !c.resolved && c.author === 'client').length

export const STATUS = {
  draft: { label: 'Draft', tone: 'muted' },
  review: { label: 'In review', tone: 'warn' },
  approved: { label: 'Approved', tone: 'success' },
  ordered: { label: 'Sent to lab', tone: 'dark' },
}
/** Approved and ordered albums can't be edited (reopen an approved one; duplicate an ordered one). */
export const isLocked = (a) => a.status === 'approved' || a.status === 'ordered'

const SEED = {
  id: 'lexie-taylor-album',
  title: 'Lexie & Taylor — Heirloom album',
  galleryId: DEFAULT_GALLERY,
  size: '12x12',
  cover: 'linen',
  status: 'draft',
  spreads: autoDesign(samplePhotos.slice(0, 60), 12),
  comments: [],
  created: Date.UTC(2026, 9, 2),
  updated: Date.UTC(2026, 9, 2),
  sentAt: null,
}

const clean = (a) => ({
  ...a,
  size: sizeOf(a.size).id,
  cover: COVERS.some((c) => c.id === a.cover) ? a.cover : 'linen',
  status: STATUS[a.status] ? a.status : 'draft',
  spreads: (Array.isArray(a.spreads) ? a.spreads : []).filter((s) => s?.id).map((s) => {
    const n = layoutOf(s.layout).frames.length
    const p = Array.isArray(s.photos) ? s.photos.slice(0, n) : []
    return { id: s.id, layout: layoutOf(s.layout).id, photos: [...p, ...Array(n - p.length).fill(null)], bg: s.bg || 'white' }
  }),
  comments: Array.isArray(a.comments) ? a.comments.filter((c) => c?.id && c.text) : [],
  sentAt: typeof a.sentAt === 'number' ? a.sentAt : null,
})

const load = (key) => {
  const saved = readJSON(key, null)
  if (!Array.isArray(saved)) return [SEED]
  return saved.filter((a) => a?.id && a.title && a.galleryId).map(clean)
}

const registry = persisted(KEY, load)

export const getAlbum = (id) => registry.get().find((a) => a.id === id) ?? null

/** Sample client notes added when an album is first sent for review, so the proofing flow can be tried. */
const sampleFeedback = (album) => {
  const s = album.spreads
  const at = Date.now()
  return [
    s[1] && { id: uid(), spreadId: s[1].id, author: 'client', text: 'Could we swap the small top photo for one with Grandma in it?', at, resolved: false },
    s[3] && { id: uid(), spreadId: s[3].id, author: 'client', text: 'Love this page! Maybe a bigger version of the first dance?', at, resolved: false },
  ].filter(Boolean)
}

/** All albums plus actions. */
export function useAlbums() {
  const [list, setList] = registry.use()

  const patch = useCallback((id, fn) => setList((l) => l.map((a) => (a.id === id ? { ...fn(a), updated: Date.now() } : a))), [setList])

  const create = useCallback(({ title, galleryId, size, cover, photos, spreads }) => {
    const a = {
      id: uid(),
      title: title.trim().slice(0, LIMITS.title),
      galleryId,
      size,
      cover,
      status: 'draft',
      spreads: photos?.length ? autoDesign(photos, spreads) : Array.from({ length: spreads }, () => newSpread()),
      comments: [],
      created: Date.now(),
      updated: Date.now(),
      sentAt: null,
    }
    setList((l) => [a, ...l])
    return a
  }, [setList])

  const update = useCallback((id, fields) => patch(id, (a) => ({ ...a, ...fields })), [patch])

  const duplicate = useCallback((id) => {
    const src = getAlbum(id)
    if (!src) return null
    const a = {
      ...src,
      id: uid(),
      title: `${src.title} (copy)`.slice(0, LIMITS.title),
      status: 'draft',
      spreads: src.spreads.map((s) => ({ ...s, id: uid() })),
      comments: [],
      created: Date.now(),
      updated: Date.now(),
      sentAt: null,
    }
    setList((l) => [a, ...l])
    return a
  }, [setList])

  const remove = useCallback((id) => setList((l) => l.filter((a) => a.id !== id)), [setList])

  /** draft → review. The first time, sample client notes arrive on two spreads. */
  const sendForReview = useCallback((id) => patch(id, (a) => ({ ...a, status: 'review', comments: a.comments.length ? a.comments : sampleFeedback(a) })), [patch])
  const approve = useCallback((id) => patch(id, (a) => ({ ...a, status: 'approved' })), [patch])
  const reopen = useCallback((id) => patch(id, (a) => ({ ...a, status: 'draft' })), [patch])
  const sendToLab = useCallback((id) => patch(id, (a) => ({ ...a, status: 'ordered', sentAt: Date.now() })), [patch])

  return { albums: list, create, update, patch, duplicate, remove, sendForReview, approve, reopen, sendToLab }
}
