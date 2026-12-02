/**
 * Shared fixtures for the Gallery stories: the sample gallery, its real photos and key faces, and a
 * decorator that wraps a story in the providers GalleryPage gives its components.
 *
 * Decorator: `decorators: [withGallery]`. Per-story options go in `parameters.gallery`:
 *   left   downloads left (a number shows LeftBadge on download buttons; null = no limit)
 *   perms  overrides for the visitor's permissions (VisitorContext), e.g. { share: false }
 */
import { useMemo } from 'react'
import { DEFAULT_GALLERY, GalleryProvider } from '../../data/galleries'
import { gallery as sampleGallery, photos as allPhotos, coverPhoto as sampleCover } from '../../gallery/data/photos'
import { people, withFaces } from '../../gallery/data/faces'
import { DownloadContext, useDownloads } from '../../gallery/lib/downloads'
import { registerPhoto } from '../../data/gallery'
import { recordPurchase } from '../../data/purchases'
import { gallerySale } from '../../data/catalog'
import { defaults as accessDefaults } from '../../photographer-dashboard/gallery/access'
import { VisitorContext } from '../../gallery/lib/visitor'
import { notify } from '../../gallery/lib/actions'
import { useCoverConfig, defaultContent } from '../../gallery/templates/cover/config'
import { useSectionConfig } from '../../gallery/templates/set-header/config'

// ── Data ────────────────────────────────────────────────────────────────────

/** The sample gallery (Lexie & Taylor) with the studio's branding. */
export const gallery = sampleGallery

/** Every sample photo. Photos without a known size get 3:2 until measured, as in `useMeasuredPhotos`. */
export const photos = allPhotos.map((p) => (p.w && p.h ? p : { ...p, w: 3, h: 2 }))

/** A first page of the grid (the grid loads 24 at a time). */
export const pagePhotos = photos.slice(0, 36)

export const coverPhoto = sampleCover

/** Collections in the order their photos first appear. */
export const collectionsOf = (list) => [...new Set(list.map((p) => p.collection).filter(Boolean))]
export const collections = collectionsOf(photos)

/** Photos grouped by collection plus each collection's range, as GalleryPage builds them. */
export function sectionsOf(list) {
  const ordered = []
  const sections = collectionsOf(list)
    .map((title) => {
      const start = ordered.length
      list.forEach((p) => p.collection === title && ordered.push(p))
      return { title, start, end: ordered.length }
    })
    .filter((s) => s.end > s.start)
  return { ordered, sections }
}

export { people, withFaces }

/** Ids of the first `n` photos in a list, as a Set (favourites, hidden, selection). */
export const idsOf = (list, n = list.length) => new Set(list.slice(0, n).map((p) => p.id))

/** The collection headings' style, from the real cover and heading settings (needed when the grid has sections). */
export function useHeadings(count = photos.length) {
  const text = useMemo(() => defaultContent(gallery, count), [count])
  const cover = useCoverConfig(text)
  return useSectionConfig(cover.config)
}

// ── Providers ───────────────────────────────────────────────────────────────

const OPEN_PERMS = {
  favorites: { on: true, limit: null },
  hide: { on: true, bulk: true },
  faces: true,
  faceOnly: null,
  share: true,
  screenshot: false,
  hiddenCollections: [],
}

/**
 * The download action GalleryPage puts in DownloadContext. The story version only says what would
 * download (with a toast) instead of saving a file.
 */
export const downloadAction = (left = null) => ({
  allowed: true,
  left,
  one: (p) => notify(`Downloading ${p.name}${left == null ? '' : ` · ${Math.max(0, left - 1)} downloads left`}`),
})

/** Story decorator: the sample gallery, the visitor's permissions and the download action. */
export function withGallery(Story, context) {
  const opts = context.parameters.gallery ?? {}
  const visitor = opts.perms ? { perms: { ...OPEN_PERMS, ...opts.perms }, visitor: { open: true, steps: [] } } : null
  const body = (
    <DownloadContext.Provider value={downloadAction(opts.left ?? null)}>
      <Story />
    </DownloadContext.Provider>
  )
  return (
    <GalleryProvider id={DEFAULT_GALLERY}>
      {visitor ? <VisitorContext.Provider value={visitor}>{body}</VisitorContext.Provider> : body}
    </GalleryProvider>
  )
}

/** For fixed-position overlays: full screen, and an iframe on the docs page so they don't cover it. */
export const overlayParameters = (docs) => ({
  layout: 'fullscreen',
  docs: { ...docs, story: { inline: false, height: '640px' } },
})

// ── Download pane and faces (DownloadPane, Allowance, FacePane, FaceAvatar, FaceStack, ScanStep) ─────

// Imports are aliased so this section doesn't clash with the other sections' names.
import { useState as useFixtureState } from 'react'
import { photos as panePhotos, gallery as paneGallery } from '../../data/gallery'
import { DEFAULT_GALLERY as PANE_GALLERY, GalleryProvider as PaneGalleryProvider } from '../../data/galleries'
import { defaults as paneAccessDefaults } from '../../photographer-dashboard/gallery/access'
import { VisitorContext as PaneVisitorContext, permissionsFor } from '../../gallery/lib/visitor'
import { people as facePeople, withFaces as paneWithFaces } from '../../gallery/data/faces'

/** A plain grid of the gallery's photos, standing in for the gallery behind a side pane. */
export const GalleryBackdrop = () => (
  <div className="grid h-screen grid-cols-3 gap-1 overflow-hidden bg-surface-0 p-1 sm:grid-cols-5">
    {panePhotos.slice(0, 30).map((p) => (
      <img key={p.id} src={p.thumb} alt="" loading="lazy" className="aspect-square w-full rounded-sm object-cover" />
    ))}
  </div>
)

/**
 * The value GalleryPage puts in VisitorContext, for a visitor whose audience ("Anyone with the link")
 * has these download rules. `null` = an OPEN visitor (settings never saved): both sizes, no PIN, no
 * limit, and High res sold in every Digital Download version the store offers.
 * `rules`: `{ pin?: '1234', limit?: number, highFree?: bool, web?: bool, high?: bool }`.
 */
export function visitorWithDownloads(rules) {
  if (!rules) return { visitor: { open: true, steps: [], signedIn: false }, perms: permissionsFor({ open: true }) }
  const d = structuredClone(paneAccessDefaults().data.anyone)
  const dl = d.downloads
  if (rules.pin) dl.pin = { on: true, code: rules.pin }
  if (rules.limit) dl.image.limit = String(rules.limit)
  if (rules.highFree) dl.image.highFree = true
  dl.image.sizes = { web: rules.web ?? true, high: rules.high ?? true }
  const visitor = { open: false, mode: 'anyone', roles: [], roleFixed: null, aud: 'anyone', d, expired: false, steps: [], signedIn: false }
  return { visitor, perms: permissionsFor(visitor, null), session: null, setSession: () => {}, signOut: () => {} }
}

/**
 * GalleryProvider (the sample gallery) + VisitorContext, as GalleryPage renders them. The first
 * `downloaded` photos are written to this story's ledger (`gallery-downloads:<clientKey>`) on every
 * mount, so the allowance starts where the story says even after a download in an earlier run.
 */
export function PaneProviders({ rules = null, clientKey, downloaded = 0, children }) {
  useFixtureState(() => {
    if (!clientKey) return
    try {
      localStorage.setItem(`gallery-downloads:${clientKey}`, JSON.stringify(panePhotos.slice(0, downloaded).map((p) => p.id)))
    } catch { /* storage unavailable */ }
  })
  const [value] = useFixtureState(() => visitorWithDownloads(rules))
  return (
    <PaneGalleryProvider id={PANE_GALLERY}>
      <PaneVisitorContext.Provider value={value}>{children}</PaneVisitorContext.Provider>
    </PaneGalleryProvider>
  )
}

/**
 * The download pane's sources, in GalleryPage's order: the selection (`pick` photos), Whole gallery,
 * Favourites, one of the visitor's sets, then the collections.
 */
export const downloadSources = ({ pick = 0 } = {}) => [
  ...(pick ? [{ id: 'pick', label: pick === 1 ? 'This photo' : 'Selected photos', photos: panePhotos.slice(40, 40 + pick) }] : []),
  { id: 'all', label: 'Whole gallery', photos: panePhotos },
  { id: 'favs', label: 'Favourites', photos: panePhotos.filter((_, i) => i % 9 === 0).slice(0, 24), empty: 'Tap the heart on a photo to add it' },
  { id: 'set:wall', group: 'Your sets', label: 'For the wall', photos: panePhotos.filter((_, i) => i % 15 === 3).slice(0, 14) },
  ...paneGallery.collections
    .filter((c) => c !== 'All')
    .map((c) => ({ id: `c:${c}`, group: 'Collections', label: c, photos: panePhotos.filter((p) => p.collection === c) })),
]

/** Two key faces seen together in the most photos, and two never in the same shot. */
const facePairs = facePeople.flatMap((a, i) => facePeople.slice(i + 1).map((b) => ({ ids: [a.id, b.id], n: paneWithFaces(panePhotos, [a.id, b.id], 'all').length })))
export const togetherPair = [...facePairs].sort((a, b) => b.n - a.n)[0]?.ids ?? []
export const apartPair = facePairs.find((p) => p.n === 0)?.ids ?? togetherPair

/**
 * Camera stubs for the face scan: getUserMedia can't be relied on in Storybook. Use one as a story's
 * `beforeEach`; it returns its cleanup.
 * - `cameraWaiting`: the request never answers ("Starting the camera…").
 * - `cameraBlocked`: the request is refused.
 * - `cameraFake`: a simulated live feed, drawn from a gallery photo on a canvas.
 */
function stubCamera(getUserMedia) {
  const md = navigator.mediaDevices
  if (!md) return () => {}
  const own = Object.prototype.hasOwnProperty.call(md, 'getUserMedia')
  const before = md.getUserMedia
  Object.defineProperty(md, 'getUserMedia', { value: getUserMedia, configurable: true, writable: true })
  return () => {
    if (own) Object.defineProperty(md, 'getUserMedia', { value: before, configurable: true, writable: true })
    else delete md.getUserMedia
  }
}
export const cameraWaiting = () => stubCamera(() => new Promise(() => {}))
export const cameraBlocked = () => stubCamera(() => Promise.reject(new DOMException('Permission denied', 'NotAllowedError')))
export const cameraFake = () => {
  let timer
  const restore = stubCamera(async () => {
    const img = new Image()
    img.src = (facePeople[0]?.photo ?? panePhotos[0]).thumb
    await img.decode().catch(() => {})
    const c = document.createElement('canvas')
    c.width = c.height = 720
    const g = c.getContext('2d')
    const draw = () => {
      const side = Math.min(img.naturalWidth, img.naturalHeight) || 1
      g.drawImage(img, (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 2, side, side, 0, 0, 720, 720)
    }
    draw()
    timer = setInterval(draw, 100)
    return c.captureStream(10)
  })
  return () => { clearInterval(timer); restore() }
}

/** A selfie for the scan's upload input: the matched person's best photo, as a File. */
export async function selfieFile() {
  const blob = await (await fetch((facePeople[0]?.photo ?? panePhotos[0]).thumb)).blob()
  return new File([blob], 'selfie.jpg', { type: blob.type || 'image/jpeg' })
}

// ── Buying and downloading (QuickBuy, SizePrompt, OrderSummary, GalleryOffer) ───────────────

/** The photo the buy and download stories open on, registered with the store as `GalleryPage.buy` does. */
export const buyPhoto = registerPhoto(photos[0])

/**
 * Story-only gallery ids, each with its own saved purchases (src/data/purchases.js), so "Yours"
 * states don't leak into other stories. Seeded on import; `recordPurchase` is additive.
 */
export const BUY_GALLERY = {
  none: 'sb-buy',
  photo: 'sb-buy-owned-photo', // buyPhoto bought at the original resolution
  some: 'sb-buy-owned-some', // photos 0 and 1 bought at the original resolution
  all: 'sb-buy-owned-all', // the Whole Gallery Download at the original resolution
}
recordPurchase(BUY_GALLERY.photo, { ids: [photos[0].id] })
recordPurchase(BUY_GALLERY.some, { ids: [photos[0].id, photos[1].id] })
recordPurchase(BUY_GALLERY.all, { all: true })

/**
 * Story-only download ledgers (`gallery-downloads:<clientKey>`, read by useDownloads): photos this
 * visitor has already downloaded, written on import so the allowance reads the same on every load.
 */
export const LEDGER = {
  fresh: { key: 'sb-dl-fresh', ids: [] },
  used: { key: 'sb-dl-used', ids: [photos[3].id, photos[4].id, photos[5].id] }, // 3 other photos
  again: { key: 'sb-dl-again', ids: [photos[0].id, photos[3].id] }, // buyPhoto downloaded before
  out: { key: 'sb-dl-out', ids: [photos[3].id, photos[4].id, photos[5].id] }, // all 3 of a limit of 3
}
Object.values(LEDGER).forEach(({ key, ids }) => {
  try { localStorage.setItem(`gallery-downloads:${key}`, JSON.stringify(ids)) } catch { /* storage blocked */ }
})

/**
 * A signed-in visitor (VisitorContext value) whose audience is the dashboard default with these
 * download settings: `limit` (number or ''), `highFree` (High res given away, so nothing is sold),
 * `personalUse`, `sizes` ({ web, high }).
 */
export function visitorWith({ limit = '', highFree = false, personalUse = false, sizes = { web: true, high: true } } = {}) {
  const d = structuredClone(accessDefaults().data.anyone)
  d.downloads.personalUse = personalUse
  d.downloads.image = { ...d.downloads.image, limit: String(limit), highFree, sizes }
  return { perms: OPEN_PERMS, visitor: { open: false, d, steps: [], signedIn: false } }
}

/** GalleryProvider → VisitorContext, as GalleryPage sets them up. `galleryId`: one of BUY_GALLERY. */
export function BuyProviders({ galleryId = BUY_GALLERY.none, visitor, children }) {
  const value = useMemo(() => visitor ?? visitorWith(), [visitor])
  return (
    <GalleryProvider id={galleryId}>
      <VisitorContext.Provider value={value}>{children}</VisitorContext.Provider>
    </GalleryProvider>
  )
}

/** Calls `children(dl)` with the real `useDownloads(clientKey)`. Render inside BuyProviders. */
export function WithDownloads({ clientKey = LEDGER.fresh.key, children }) {
  return children(useDownloads(clientKey))
}

/**
 * A High res quote from the real `dl.quote(photos, everything, sizeId)`, re-priced as if the catalog put
 * the Whole Gallery Download on sale (`discount` 0–0.4, as in Store → catalog). Same maths as `quote`.
 */
export function discountedQuote(q, discount) {
  if (!q?.gallery || !discount) return q
  const was = q.galleryWas ?? q.gallery
  const sale = gallerySale({ price: was, discount })
  const whole = q.count > 0 && sale < q.perPhoto
  return { ...q, gallery: sale, galleryWas: was, whole, total: whole ? sale : q.perPhoto, saves: whole ? q.perPhoto - sale : 0 }
}
