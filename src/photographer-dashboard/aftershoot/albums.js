import { useNavigate } from 'react-router-dom'
import { persisted, readJSON } from '../../lib/persisted'
import { DEFAULT_GALLERY, getGallery, useGalleries } from '../../data/galleries'
import { useCatalogs } from '../../data/storeConfig'
import { notify } from '../../gallery/lib/actions'
import { photos } from '../../gallery/data/photos'
import { seedGalleryAccess } from '../gallery/presets'

// Albums from Aftershoot, the photographer's culling and editing app. A signed-in dashboard user is an
// Aftershoot user, so their albums are listed under Galleries › Aftershoot albums
// (`/dashboard/galleries/aftershoot`). Each album has its own page (`…/aftershoot/<id>`) showing its
// photos, with a Create gallery button that makes a gallery from it (`useCreateGallery`); once it has
// one, the button opens that gallery instead.
//
// The albums are sample data for the prototype (in production they'd come from the Aftershoot
// account). Only the links are saved:
//
//   store-v3:aftershoot-links  { [albumId]: galleryId }   which gallery was made from each album
//
//   album  — { id, name, client, date, photos, status, cover, updated }
//   status — 'culling' | 'editing' | 'edited' (where the album is in Aftershoot)
//   cover  — index into the sample photos: the cover, and where the album's preview photos start

export const ALBUM_STATUS = {
  culling: { label: 'Culling', tone: 'muted' },
  editing: { label: 'Editing', tone: 'warn' },
  edited: { label: 'Edited', tone: 'success' },
}

export const ALBUMS = [
  { id: 'as-lexie-taylor', name: 'Lexie & Taylor — Engagement', client: 'Lexie & Taylor', date: 'September 2026', photos: 356, status: 'edited', cover: 0, updated: Date.UTC(2026, 11, 15) },
  { id: 'as-maya-arjun', name: 'Maya & Arjun — Wedding', client: 'Maya & Arjun', date: 'November 2026', photos: 1240, status: 'editing', cover: 14, updated: Date.UTC(2026, 11, 14) },
  { id: 'as-hartley-family', name: 'The Hartleys — Family session', client: 'Hartley family', date: 'October 2026', photos: 182, status: 'edited', cover: 27, updated: Date.UTC(2026, 11, 12) },
  { id: 'as-noor-headshots', name: 'Noor Studio — Headshots', client: 'Noor Studio', date: 'December 2026', photos: 96, status: 'culling', cover: 41, updated: Date.UTC(2026, 11, 10) },
  { id: 'as-elle-sam', name: 'Elle & Sam — Elopement', client: 'Elle & Sam', date: 'August 2026', photos: 430, status: 'edited', cover: 55, updated: Date.UTC(2026, 11, 6) },
  { id: 'as-bloom-brand', name: 'Bloom Florals — Brand shoot', client: 'Bloom Florals', date: 'July 2026', photos: 210, status: 'edited', cover: 68, updated: Date.UTC(2026, 11, 2) },
]

/** The album's cover (a sample photo). */
export const coverOf = (album) => photos[album.cover % photos.length]
/** Up to `n` of the album's photos, for its page (sample photos, starting at its cover). */
export const albumPhotos = (album, n = 24) => Array.from({ length: Math.min(n, album.photos) }, (_, i) => photos[(album.cover + i) % photos.length])

const links = persisted('store-v3:aftershoot-links', (k) => {
  const v = readJSON(k, null)
  return v && typeof v === 'object' && !Array.isArray(v) ? v : { 'as-lexie-taylor': DEFAULT_GALLERY }
})

/** The gallery an album opens, or null when it has none yet (or its gallery was deleted). */
export const galleryOf = (albumId) => {
  const id = links.get()[albumId]
  return id && getGallery(id) ? id : null
}
export const linkAlbum = (albumId, galleryId) => links.set({ ...links.get(), [albumId]: galleryId })
export const getAlbum = (id) => ALBUMS.find((p) => p.id === id) ?? null

/** The albums, most recently updated first, each with `galleryId` (or null). Re-renders when links change. */
export function useAftershootAlbums() {
  const [map] = links.use()
  const { galleries } = useGalleries()
  const has = (id) => galleries.some((g) => g.id === id)
  return ALBUMS
    .map((p) => ({ ...p, galleryId: map[p.id] && has(map[p.id]) ? map[p.id] : null }))
    .sort((a, b) => b.updated - a.updated)
}

export const ALBUMS_PATH = '/dashboard/galleries/aftershoot'
/** An album's own page. */
export const albumPath = (id) => `${ALBUMS_PATH}/${id}`

/**
 * Create gallery: makes a gallery from an album (its name, client and date, with its photos, on the
 * first catalog), links the two, toasts "Gallery created from <album>" and opens the new gallery in
 * the editor (`/dashboard/galleries/<id>/design`).
 */
export function useCreateGallery() {
  const { create } = useGalleries()
  const { catalogs } = useCatalogs()
  const navigate = useNavigate()
  return (album) => {
    const g = create({ title: album.name, client: album.client, date: album.date, catalogId: catalogs[0]?.id, sample: true })
    linkAlbum(album.id, g.id)
    // Its settings start as a copy of the default preset.
    seedGalleryAccess(g.id)
    notify(`Gallery created from ${album.name}`)
    navigate(`/dashboard/galleries/${g.id}/design`)
    return g
  }
}
