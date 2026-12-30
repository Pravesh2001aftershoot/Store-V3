import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useParams } from 'react-router-dom'
import { useGridSettings } from './lib/settings'
import { areaStyle, useGalleryBackground } from './lib/background'
import { useBreakpoint, useMeasuredPhotos } from './lib/hooks'
import CoverSection from './templates/cover/CoverSection'
import { defaultContent as coverDefaults, useCoverConfig } from './templates/cover/config'
import { useSectionConfig } from './templates/set-header/config'
import NavBar from './components/NavBar'
import GalleryGrid, { sectionId } from './components/GalleryGrid'
import Lightbox from './components/Lightbox'
import Toaster from './components/Toaster'
import QuickBuy from './components/QuickBuy'
import SelectionBar from './components/SelectionBar'
import FacePane from './components/FacePane'
import DownloadPane from './components/DownloadPane'
import SizePrompt from './components/SizePrompt'
import { people } from './data/faces'
import { addRecent, findPhotos, hasSearch, queryText, recentSearches } from './lib/search'
import { registerPhoto } from '../data/gallery'
import { MAX_SETS, downloadPhoto, notify, sharePhotos, useFavorites, useHidden, useSets } from './lib/actions'
import { DownloadContext, useDownloads, useSizePref, useTermsAgreed } from './lib/downloads'
import SetLock from './components/SetLock'
import { VisitorContext, approvedPerson, setAllows, useVisitor, useVisitorState } from './lib/visitor'
import SignIn from './components/SignIn'
import SampleBanner, { endSampleTour, sampleTourOn, stickyTop } from './components/SampleBanner'
import { seedSampleDesign } from './lib/sampleDesign'
import { useNewGallery } from '../photographer-dashboard/galleries/GalleryForm'
import ScreenshotGuard from './components/ScreenshotGuard'
import { CampaignBanner, useCampaignBanners, useDismissed } from '../components/CampaignBanner'
import { Dialog } from '../components/ui'
import { useCoverPhoto } from './templates/cover/photo'
import FooterSection from './templates/footer/FooterSection'
import { useGalleryLibrary } from './lib/library'
import { isEmbedded, scrollToEl, usePreviewTarget } from '../lib/embed'
import { fallbackCover, useGalleryData } from './lib/useGalleryData'
import { DEFAULT_GALLERY, GalleryProvider, setActiveGallery, useGalleries } from '../data/galleries'

// Every collection is a section of one continuous scroll, so there's no "All" tab.
// The photographer can rename, reorder and add collections in the dashboard (lib/library.js).
const BATCH = 24

/**
 * Client gallery — the app's entry page. Cover → nav → one infinite grid of all collections, in order.
 * The collection tabs follow the scroll (scroll-spy); tapping one jumps to that section.
 */
export default function GalleryPage() {
  const params = useParams()
  const { galleries } = useGalleries()
  // Rendered at `/g/:id`. Without an id (not routed today), fall back to the sample or the newest gallery.
  const galleryId = params.galleryId ?? (galleries.some((g) => g.id === DEFAULT_GALLERY) ? DEFAULT_GALLERY : galleries[0].id)
  // A built-in genre sample starts with its own cover, grid and footer (idempotent: only fills unsaved keys).
  seedSampleDesign(galleryId)
  const data = useGalleryData(galleryId)
  useEffect(() => { if (data) setActiveGallery(galleryId) }, [data, galleryId])
  if (!data) return <GalleryNotFound />
  return (
    <GalleryProvider id={galleryId}>
      <VisitorGate key={galleryId} data={data} />
    </GalleryProvider>
  )
}

const EMPTY = new Set()

/**
 * Sign-in in front of the gallery, from the photographer's Settings step (lib/visitor.js). While any
 * step is left (or the link has expired) the sign-in screen shows; then the gallery, with the
 * visitor's permissions in VisitorContext.
 */
function VisitorGate({ data }) {
  // The photographer looking round the sample gallery from the dashboard welcome: no sign-in.
  const [tour] = useState(() => !!data.meta.sample && sampleTourOn())
  const state = useVisitorState({ tour })
  const { visitor, session } = state
  const gated = !visitor.open && (visitor.expired || visitor.steps.length > 0)
  // The sign-in screen's cover and face scan need the gallery's photos (uploads included).
  const library = useGalleryLibrary(data.base, data.baseCollections)
  const cover = useCoverPhoto(fallbackCover(data, library.photos), library.photos).photo
  const wasGated = useRef(gated)
  useEffect(() => {
    if (gated) { wasGated.current = true; return }
    if (!wasGated.current) return
    wasGated.current = false
    window.scrollTo({ top: 0, behavior: 'instant' })
    // The gallery's toaster mounts with it, so greet on the next tick.
    const name = approvedPerson(visitor.d, session?.email)?.name?.split(' ')[0]
    const t = setTimeout(() => notify(name ? `Welcome, ${name}` : session?.email ? `Signed in as ${session.email}` : 'Welcome'), 300)
    return () => clearTimeout(t)
  }, [gated, visitor.d, session?.email])

  if (gated) return <SignIn gallery={data.gallery} cover={cover} photos={library.photos} state={state} />
  return (
    <VisitorContext.Provider value={state}>
      <ClientGallery data={data} />
    </VisitorContext.Provider>
  )
}

function GalleryNotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-background px-6 text-center">
      <p className="text-11-sb uppercase tracking-wider text-type-3">Gallery not found</p>
      <h1 className="text-24-m text-type-0">This gallery isn’t available</h1>
      <p className="max-w-sm text-14-r-p text-type-2">The link may be old, or the gallery may have been removed. Ask your photographer for a new link.</p>
    </div>
  )
}

function ClientGallery({ data }) {
  const { gallery, base: allPhotos, baseCollections: BASE_COLLECTIONS } = data
  const [settings] = useGridSettings()
  const isPhone = useBreakpoint() === 'mobile' // the phone dock sits where toasts would
  const [collection, setCollection] = useState(BASE_COLLECTIONS[0])
  const { perms, visitor, session, setSession, signOut } = useVisitor()
  const [savedFavs, toggleFavRaw, , setFavs] = useFavorites(data.clientKey)
  const [savedHidden, toggleHidden, , setHidden] = useHidden(data.clientKey)
  // Turned off by the photographer: favourites / hidden photos saved earlier on this device are ignored.
  const favorites = perms.favorites.on ? savedFavs : EMPTY
  const hidden = perms.hide.on ? savedHidden : EMPTY
  const favLimit = perms.favorites.limit
  const atFavLimit = (adding) => favLimit != null && favorites.size + adding > favLimit
  const toggleFav = (id) => {
    if (!perms.favorites.on) return
    if (!favorites.has(id) && atFavLimit(1)) return notify(`You can favourite up to ${favLimit} photos. Remove one to add another.`)
    toggleFavRaw(id)
  }
  const [sets, createSet, deleteSet] = useSets(data.clientKey)
  const [view, setView] = useState('all') // 'all' | 'favs' | 'hidden' | 'search' | 'set:<id>'
  const NO_SEARCH = { q: '', ids: [], mode: 'any' }
  const [search, setSearch] = useState(NO_SEARCH) // the words and people shown in the 'search' view
  const inBucket = view !== 'all' // a flat list (favourites / hidden / a set), not the sectioned gallery
  const [selecting, setSelecting] = useState(false) // multi-select mode
  const [selected, setSelected] = useState(() => new Set()) // selected photo ids
  const anchor = useRef(null) // id of the last photo toggled — the start of a Shift-click range
  // ── Overlays ──────────────────────────────────────────────────────────────
  // Two layers. The lightbox (`lightboxId`, the id of the photo open) is the photo viewer. `panel` is
  // the one panel or dialog open above the page:
  //   { kind: 'buy', photo, product?, variant? }        QuickBuy (product / variant: start on them)
  //   { kind: 'download', initial, pick?, size? }       DownloadPane
  //   { kind: 'size', mode, photo, size, remember? }    SizePrompt ('download' | 'change')
  //   { kind: 'people' }                                FacePane (Find people, from the faces in the search field)
  // Opening a panel replaces the one open. Only SizePrompt opens over the lightbox; every other panel
  // closes it. `closePanel(kind)` only closes that kind, so a panel closing late can't close the next.
  const [lightboxId, setLightboxId] = useState(null)
  const [panel, setPanel] = useState(null)
  const openPanel = useCallback((p) => {
    if (p.kind !== 'size') setLightboxId(null)
    setPanel(p)
  }, [])
  const closePanel = useCallback((kind) => setPanel((cur) => (cur?.kind === kind ? null : cur)), [])
  const panelOf = (kind) => (panel?.kind === kind ? panel : null)
  const dl = useDownloads(data.clientKey) // the photographer's download rules + what this visitor has downloaded
  const [minCount, setMinCount] = useState(0)
  const [jump, setJump] = useState(null)
  const gridRef = useRef(null)
  const navRef = useRef(null)
  const [dockShown, setDockShown] = useState(false) // the phone dock is up (SampleBanner's bottom bar hides for it)
  const footerRef = useRef(null)
  const [atEnd, setAtEnd] = useState(false) // the footer is on screen (sample tour only: its bottom bar takes over from the dock)
  const lock = useRef(null) // set while a tab jump is scrolling, so the spy doesn't flick through tabs

  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }) }, [])

  // The photographer's arrangement (collections, order, removed photos, uploads) from the dashboard.
  const library = useGalleryLibrary(allPhotos, BASE_COLLECTIONS)
  // Settings → Sets: visibility keeps collections off the gallery for this visitor; a set with its own
  // password stays out (shown as a SetLock card) until it's entered; a set link shows only its set.
  const COLLECTIONS = useMemo(
    () => (perms.scope
      ? library.collections.filter((c) => c === perms.scope)
      : library.collections.filter((c) => !perms.hiddenCollections.includes(c) && !perms.lockedSets.includes(c))),
    [library.collections, perms.hiddenCollections, perms.lockedSets, perms.scope]
  )
  const lockedSets = useMemo(
    () => (perms.scope ? [] : library.collections.filter((c) => perms.lockedSets.includes(c) && !perms.hiddenCollections.includes(c))),
    [library.collections, perms.hiddenCollections, perms.lockedSets, perms.scope]
  )
  // The right password joins the set to the gallery for this visit (saved with the sign-in session).
  const unlockSet = (title, code) => {
    if (code !== visitor.setRules?.[title]?.pin?.value) return false
    setSession({ setPins: { ...session?.setPins, [title]: code } })
    notify(`${title} is open`)
    return true
  }
  const measured = useMeasuredPhotos(library.photos)
  // Face scan → "Only photos they're in": everything the visitor browses is their own photos.
  const photos = useMemo(() => (perms.faceOnly ? withFaces(measured, [perms.faceOnly]) : measured), [measured, perms.faceOnly])
  const embedded = isEmbedded() // dashboard preview: editing happens in the dashboard, not here
  // Campaigns (dashboard → Campaigns): a strip above the cover, a card between the photos, a pop-up when the gallery opens.
  const banners = useCampaignBanners('gallery', data.meta.id)
  const closed = useDismissed()
  const strips = banners.filter((b) => b.banner.type === 'strip' && !closed.is(b))
  const popup = banners.find((b) => b.banner.type === 'popup' && !closed.is(b))
  const gridCard = banners.find((b) => b.banner.type === 'card')
  // Opened from a dashboard welcome sample card (`?tour=sample`, kept for the tab).
  const [tour] = useState(() => !embedded && data.meta.sample && sampleTourOn())
  useEffect(() => {
    const el = footerRef.current
    if (!tour || !el) return
    const io = new IntersectionObserver(([e]) => setAtEnd(e.isIntersecting))
    io.observe(el)
    return () => io.disconnect()
  }, [tour])
  const newGallery = useNewGallery()

  // Cover settings live here (not in CoverSection) so collection headings can match the cover's style.
  const coverText = useMemo(() => coverDefaults(gallery, photos.length), [gallery, photos.length])
  const cover = useCoverConfig(coverText)
  const [background] = useGalleryBackground()
  const headings = useSectionConfig(cover.config)

  // All photos in collection (tab order) — the cover and footer use the full set, hidden or not.
  const everything = useMemo(() => COLLECTIONS.flatMap((title) => measured.filter((p) => p.collection === title)), [measured, COLLECTIONS])
  const browsable = useMemo(() => {
    if (!perms.faceOnly) return everything
    const mine = new Set(photos.map((p) => p.id))
    return everything.filter((p) => mine.has(p.id))
  }, [everything, photos, perms.faceOnly])
  const coverPhoto = fallbackCover(data, everything)

  // The browsable gallery: hidden photos left out, grouped by collection, plus each collection's range.
  const { ordered, sections } = useMemo(() => {
    const ordered = []
    const sections = COLLECTIONS.map((title) => {
      const start = ordered.length
      photos.forEach((p) => p.collection === title && !hidden.has(p.id) && ordered.push(p))
      return { title, start, end: ordered.length }
    }).filter((s) => s.end > s.start)
    return { ordered, sections }
  }, [photos, hidden, COLLECTIONS])

  const counts = useMemo(() => Object.fromEntries(sections.map((s) => [s.title, s.end - s.start])), [sections])
  const tabs = useMemo(() => sections.map((s) => s.title), [sections])

  const favPhotos = useMemo(() => ordered.filter((p) => favorites.has(p.id)), [ordered, favorites])
  const hiddenPhotos = useMemo(() => browsable.filter((p) => hidden.has(p.id)), [browsable, hidden])
  const openSet = view.startsWith('set:') ? sets.find((x) => `set:${x.id}` === view) : null
  const setPhotos = useMemo(() => {
    if (!openSet) return []
    const ids = new Set(openSet.ids)
    return ordered.filter((p) => ids.has(p.id))
  }, [ordered, openSet])
  const searchPhotos = useMemo(() => findPhotos(ordered, search), [ordered, search])
  // Search needs the sample's own photos, labelled (tags.json) for words and with key faces (faces.json, and
  // the photographer's face-search setting) for people. Either one is enough to offer it.
  const ownPhotos = data.meta.sample && !data.meta.builtIn
  const searchOn = ownPhotos && hasSearch
  // The visitor's last searches in this gallery (the search pop-over's Recent chips).
  const [recent, setRecent] = recentSearches(data.meta.id).use()
  const facesOn = ownPhotos && perms.faces && people.length > 0
  const visible = view === 'favs' ? favPhotos : view === 'hidden' ? hiddenPhotos : view === 'search' ? searchPhotos : openSet ? setPhotos : ordered
  // Favourites, Hidden and an open set get a heading above the grid, drawn like the collection headings (same template and type).
  const bucketTitle = view === 'favs' ? 'Favourites' : view === 'hidden' ? 'Hidden' : openSet ? openSet.name : null
  const bucketSection = bucketTitle ? [{ title: bucketTitle, start: 0, end: visible.length }] : undefined

  // A set's count is what it shows: hidden photos are left out, as everywhere else in the gallery.
  const setsWithCounts = useMemo(
    () => sets.map((x) => ({ ...x, count: x.ids.filter((id) => !hidden.has(id)).length })),
    [sets, hidden]
  )
  // The people panel's choice, kept with the words already typed.
  const applySearch = (ids, mode, q = search.q) => {
    setSearch({ q, ids, mode })
    closePanel('people')
    setView('search')
    toGrid()
  }
  // Typing in the search field (or tapping a tag) filters the grid at once. The first word opens the Search
  // view at the top of the grid; emptying the field (with no people chosen) goes back to all photos.
  // The Search header's face chips: drops people from the search, keeping the words. With nothing left, back to all photos.
  const setPeople = (ids) => {
    setSearch((s) => ({ ...s, ids }))
    if (ids.length === 0 && !search.q.trim()) setView('all')
  }
  const setQuery = (q) => {
    setSearch((s) => ({ ...s, q }))
    const on = q.trim().length > 0 || search.ids.length > 0
    if (on && view !== 'search') { setView('search'); toGrid() }
    if (!on && view === 'search') setView('all')
  }

  // The open set was deleted: fall back to the gallery.
  useEffect(() => {
    if (view.startsWith('set:') && !openSet) setView('all')
  }, [view, openSet])

  // ── Multi-select ──────────────────────────────────────────────────────────
  const selectedPhotos = useMemo(() => visible.filter((p) => selected.has(p.id)), [visible, selected])
  const exitSelect = useCallback(() => {
    setSelecting(false)
    setSelected(new Set())
    anchor.current = null
  }, [])
  const selectAll = useCallback(() => setSelected(new Set(visible.map((p) => p.id))), [visible])
  // Switching views starts a fresh selection.
  useEffect(() => { exitSelect() }, [view, exitSelect])
  // Photos that leave the view (e.g. unfavourited in Favourites) leave the selection too.
  useEffect(() => {
    setSelected((s) => (selectedPhotos.length === s.size ? s : new Set(selectedPhotos.map((p) => p.id))))
  }, [selectedPhotos])

  /** Toggles the photo at `i` in `visible` (entering selection mode). Shift extends from the last one toggled. */
  const select = (i, e) => {
    const id = visible[i]?.id
    if (id == null) return
    setSelecting(true)
    const from = e?.shiftKey && anchor.current != null ? visible.findIndex((p) => p.id === anchor.current) : -1
    if (from !== -1) {
      const [lo, hi] = from < i ? [from, i] : [i, from]
      setSelected((s) => {
        const n = new Set(s)
        visible.slice(lo, hi + 1).forEach((p) => n.add(p.id))
        return n
      })
    } else {
      setSelected((s) => {
        const n = new Set(s)
        n.has(id) ? n.delete(id) : n.add(id)
        return n
      })
    }
    anchor.current = id
  }

  const allFavorite = selectedPhotos.length > 0 && selectedPhotos.every((p) => favorites.has(p.id))
  const plural = (n) => `${n} photo${n === 1 ? '' : 's'}`
  const bulk = {
    // Photos in sets that can't be shared (Settings → Sets) are left out.
    share: () => sharePhotos(selectedPhotos.filter((p) => setAllows(perms, p, 'share'))),
    favorite: () => {
      const n = selectedPhotos.length
      const adding = allFavorite ? 0 : selectedPhotos.filter((p) => !favorites.has(p.id)).length
      if (atFavLimit(adding)) {
        const room = Math.max(0, favLimit - favorites.size)
        return notify(room ? `Only ${room} more fit. You can favourite up to ${favLimit} photos.` : `You can favourite up to ${favLimit} photos. Remove one to add another.`)
      }
      setFavs(selectedPhotos.map((p) => p.id), !allFavorite)
      notify(allFavorite ? `Removed ${plural(n)} from favourites` : `Added ${plural(n)} to favourites`)
      exitSelect()
    },
    hide: () => {
      const n = selectedPhotos.length
      setHidden(selectedPhotos.map((p) => p.id), true)
      notify(`Hid ${plural(n)} — find them under Hidden`)
      exitSelect()
    },
    // Goes through the download pane, so the PIN, sizes and limit apply. Selection ends once it starts.
    download: () => openPanel({ kind: 'download', initial: 'pick', pick: selectedPhotos }),
    createSet: (name) => {
      const made = createSet(name, selectedPhotos.map((p) => p.id))
      if (!made) return notify(`You can keep up to ${MAX_SETS} sets — delete one to make another`)
      notify(`Created “${made.name}” with ${plural(selectedPhotos.length)}`)
      exitSelect()
    },
  }

  // The lightbox tracks a photo id, not a position, so it can't drift onto another photo when `visible` changes.
  const lightboxIndex = lightboxId == null ? -1 : visible.findIndex((p) => p.id === lightboxId)
  const openAt = (i) => setLightboxId(visible[i]?.id ?? null)
  // The open photo left the view (e.g. unfavourited while browsing favourites): close for good.
  useEffect(() => {
    if (lightboxId != null && lightboxIndex === -1) setLightboxId(null)
  }, [lightboxId, lightboxIndex])

  // Hiding (or unhiding, in the Hidden bucket) takes the photo out of the current view. If it's open
  // in the lightbox, step to its neighbour instead of closing.
  const toggleHide = (id) => {
    const wasHidden = hidden.has(id)
    if (lightboxId === id) {
      const i = visible.findIndex((p) => p.id === id)
      setLightboxId(visible[i + 1]?.id ?? visible[i - 1]?.id ?? null)
    }
    toggleHidden(id)
    notify(wasHidden ? 'Photo is back in the gallery' : 'Photo hidden — find it under Hidden')
  }

  // Quick buy works on store photos, so register this gallery photo with the store first.
  // `productId` starts the panel on that product, and `variant` on that choice.
  const buy = (photo, productId, variant) => {
    openPanel({ kind: 'buy', photo: registerPhoto(photo), product: productId ?? null, variant: variant ?? null })
  }

  // ── Download ──────────────────────────────────────────────────────────────
  // One photo (tile or lightbox) asks which size first (web or high res) when the photographer offers
  // both, unless the visitor ticked "Remember my choice"; then it downloads straight away in that size,
  // and the toast's "Change" reopens the question. It needs the PIN or is past the limit: the pane
  // opens on that photo to explain. Downloads are free in every size.
  const [sizePref, setSizePref] = useSizePref(data.clientKey, dl.rules.sizes)
  // With "Personal use only" on (Settings → Downloads), the first single download asks the visitor to
  // agree to personal, non-commercial use; saved per gallery. Off: treated as agreed, never asked.
  const [agreed, setTermsAgreed] = useTermsAgreed(data.clientKey)
  const termsAgreed = !dl.rules.personalUse || agreed
  const saveOne = useCallback((photo, sizeId, remembered) => {
    const size = dl.rules.sizes.find((z) => z.id === sizeId) ?? dl.rules.sizes[0]
    const action = remembered && dl.rules.sizes.length > 1
      ? { label: 'Change', onClick: () => openPanel({ kind: 'size', mode: 'change', photo, size: sizeId }) }
      : undefined
    // With a limit, the toast says what's left after this one (a photo downloaded before is free).
    const after = dl.left - (dl.isNew(photo) ? 1 : 0)
    const note = dl.rules.limit == null ? undefined
      : after ? `${after.toLocaleString()} download${after === 1 ? '' : 's'} left` : 'No downloads left'
    downloadPhoto(photo, { label: size?.label, note, action })
    dl.record([photo])
  }, [dl, openPanel])
  const downloadOne = useCallback((photo) => {
    if (!setAllows(perms, photo, 'download')) return notify('Photos in this set can’t be downloaded')
    if (dl.locked || (dl.isNew(photo) && dl.left < 1)) {
      openPanel({ kind: 'download', initial: 'pick', pick: [photo] })
      return
    }
    const size = sizePref ?? (dl.rules.sizes.length === 1 ? dl.rules.sizes[0]?.id : null)
    if (!size || !termsAgreed) {
      openPanel({ kind: 'size', mode: 'download', photo, size, remember: !!sizePref })
      return
    }
    saveOne(photo, size, !!sizePref)
  }, [dl, sizePref, termsAgreed, saveOne, openPanel, perms])
  // "Download photo" answers with (size, remember) and downloads. "Download size" (the toast's Change)
  // only saves the size — null is Ask every time — and downloads the photo again only if asked to.
  const answerSize = (sizeId, flag) => {
    const { photo, mode } = panelOf('size')
    closePanel('size')
    if (mode === 'change') {
      setSizePref(sizeId)
      if (sizeId && flag) saveOne(photo, sizeId, true)
      else notify(sizeId ? `Single photos will download in ${dl.rules.sizes.find((z) => z.id === sizeId)?.label}` : 'We’ll ask which size each time')
      return
    }
    if (!termsAgreed) setTermsAgreed(true) // Download only enables once the personal-use box is ticked
    setSizePref(flag ? sizeId : null)
    saveOne(photo, sizeId, flag)
  }
  // `left`: downloads left with a limit (badge on the tile and lightbox buttons), else null.
  const downloadLeft = dl.rules.limit != null ? dl.left : null
  const downloadAction = useMemo(
    () => ({ allowed: dl.rules.on, one: downloadOne, left: downloadLeft }),
    [dl.rules.on, downloadOne, downloadLeft]
  )

  // What the pane offers, in order. The view you're in is chosen on open (see NavBar onDownload).
  const downloading = panelOf('download')
  const downloadSources = useMemo(() => {
    if (!downloading) return []
    const list = []
    // Sets that can't be downloaded (Settings → Sets) are left out of every choice.
    const ok = (ps) => ps.filter((p) => setAllows(perms, p, 'download'))
    const { pick: picked } = downloading
    const pick = picked && ok(picked)
    if (pick) list.push({ id: 'pick', label: pick.length === 1 ? 'This photo' : 'Selected photos', photos: pick })
    if (view === 'search' && (search.q || search.ids.length)) {
      const label = search.q.trim() ? `Photos matching “${queryText(search.q)}”` : search.ids.length === 1 ? 'Photos of this person' : 'Photos of these people'
      list.push({ id: 'search', label, photos: ok(searchPhotos) })
    }
    list.push({ id: 'all', label: 'Whole gallery', photos: ok(ordered) })
    if (perms.favorites.on) list.push({ id: 'favs', label: 'Favourites', photos: ok(favPhotos), empty: 'Tap the heart on a photo to add it' })
    sets.forEach((x) => {
      const ids = new Set(x.ids)
      list.push({ id: `set:${x.id}`, group: 'Your sets', label: x.name, photos: ok(ordered.filter((p) => ids.has(p.id))) })
    })
    // One collection is the whole gallery, so only list them when there's a choice. Undownloadable ones aren't listed.
    const downloadable = sections.filter((x) => !perms.noDownloadSets.includes(x.title))
    if (sections.length > 1) {
      downloadable.forEach((x) => list.push({ id: `c:${x.title}`, group: 'Collections', label: x.title, photos: ordered.slice(x.start, x.end) }))
    }
    return list
  }, [downloading, view, search, searchPhotos, ordered, favPhotos, sets, sections, perms])
  // Sets this visitor sees whose photos can't be downloaded: the pane says so.
  const undownloadableSets = sections.filter((x) => perms.noDownloadSets.includes(x.title)).map((x) => x.title)

  const navBottom = () => navRef.current?.getBoundingClientRect().bottom ?? 0

  // Scroll-spy: the active tab is the last section whose heading has passed under the nav.
  useEffect(() => {
    if (inBucket) return
    let frame = 0
    const update = () => {
      frame = 0
      if (lock.current) return
      const line = navBottom() + 32
      let active = tabs[0]
      for (const t of tabs) {
        const el = document.getElementById(sectionId(t))
        if (el && el.getBoundingClientRect().top <= line) active = t
      }
      // At the very bottom a short last section may never reach the line — count it as active.
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2
      if (atBottom) {
        const rendered = tabs.filter((t) => document.getElementById(sectionId(t)))
        if (rendered.length) active = rendered[rendered.length - 1]
      }
      setCollection((c) => (c === active ? c : active))
    }
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update) }
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    update()
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      cancelAnimationFrame(frame)
    }
  }, [inBucket, tabs])

  // Tab tap: make sure the section is loaded, then scroll its heading to just under the nav.
  const goTo = (title) => {
    const s = sections.find((x) => x.title === title)
    if (!s) return
    setView('all')
    setCollection(title)
    setMinCount((m) => Math.max(m, Math.min(s.end, s.start + BATCH)))
    setJump({ title }) // new object each time, so tapping the same tab twice still scrolls
  }

  useLayoutEffect(() => {
    if (!jump) return
    const el = document.getElementById(sectionId(jump.title))
    if (!el) return
    const top = el.getBoundingClientRect().top + window.scrollY - (navRef.current?.offsetHeight ?? 0) - stickyTop()
    lock.current = jump.title
    const release = () => {
      lock.current = null
      window.removeEventListener('scrollend', release)
      window.removeEventListener('wheel', release)
      window.removeEventListener('touchstart', release)
      clearTimeout(timer)
      window.dispatchEvent(new Event('scroll')) // re-sync the spy where the scroll landed
    }
    const timer = setTimeout(release, 1500) // fallback where `scrollend` isn't supported
    window.addEventListener('scrollend', release)
    window.addEventListener('wheel', release, { passive: true }) // the user took over
    window.addEventListener('touchstart', release, { passive: true })
    window.scrollTo({ top, behavior: 'smooth' })
    return release
  }, [jump])

  // Keep the nav pinned at the top of the grid when switching between all photos and a bucket.
  const toGrid = () => {
    const top = (gridRef.current?.offsetTop ?? 0) - stickyTop()
    if (window.scrollY > top) window.scrollTo({ top, behavior: 'instant' })
  }

  // Dashboard preview: show the part being edited.
  usePreviewTarget((target) => {
    if (target === 'cover' || target === 'top') window.scrollTo({ top: 0, behavior: 'smooth' })
    else if (target === 'promo') {
      // The campaign card sits after its photos: load them, then scroll to it.
      setView('all')
      if (gridCard) setMinCount((n) => Math.max(n, gridCard.banner.after + 1))
      setTimeout(() => scrollToEl(document.getElementById('campaign-card') ?? gridRef.current, 120), 200)
    }
    else if (target === 'grid') scrollToEl(gridRef.current)
    else if (target === 'footer') {
      // The grid loads as you scroll, so the footer keeps moving away: load it all, then jump.
      setView('all')
      setMinCount(ordered.length)
      setTimeout(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'smooth' }), 150)
    }
    else if (target?.startsWith('section:')) {
      const title = target.slice(8)
      if (sections.some((s) => s.title === title)) goTo(title)
      else scrollToEl(gridRef.current)
    }
  })

  return (
    <DownloadContext.Provider value={downloadAction}>
    <div className="min-h-screen bg-background">
      {tour && (
        <SampleBanner
          kind={data.meta.kind}
          onUseTemplate={() => { endSampleTour(); newGallery(undefined, { template: data.meta.id }) }}
          hidden={selecting || (dockShown && !atEnd)}
        />
      )}
      {strips.map((b) => (
        <CampaignBanner key={b.campaign.id} item={b} galleryId={data.meta.id} onGallery={() => gridRef.current?.scrollIntoView({ behavior: 'smooth' })} onDismiss={() => closed.dismiss(b)} />
      ))}
      <CoverSection editable={false} gallery={gallery} cover={cover} photo={coverPhoto} photos={everything} collections={tabs} onEnter={() => gridRef.current?.scrollIntoView({ behavior: 'smooth' })} />

      <div ref={gridRef} data-surface-area className="bg-surface-0 text-type-0" style={areaStyle(background)}>
        <NavBar
          navRef={navRef}
          onDockChange={setDockShown}
          dockOff={tour && atEnd}
          gallery={gallery}
          collections={tabs}
          collection={collection}
          onCollection={goTo}
          counts={counts}
          favCount={favPhotos.length}
          hiddenCount={hidden.size}
          sets={setsWithCounts}
          onDeleteSet={(id) => { deleteSet(id); setView('all') }}
          selecting={selecting}
          onSelecting={() => (selecting ? exitSelect() : setSelecting(true))}
          view={view}
          onView={(v) => {
            // "‹ All photos" from the Search view also empties the search, so the field doesn't keep stale words.
            if (v === 'search' && view === 'search') setSearch(NO_SEARCH)
            setView((cur) => (cur === v ? 'all' : v))
            toGrid()
          }}
          find={searchOn ? { photos: ordered, q: search.q, onQ: setQuery, matches: searchPhotos.length, recent, onRecent: (t) => setRecent((l) => addRecent(l, t)), onClearRecent: () => setRecent([]) } : undefined}
          onPeople={facesOn ? () => openPanel({ kind: 'people' }) : undefined}
          peopleOpen={panel?.kind === 'people'}
          searchFaces={facesOn ? people.slice(0, 3).map((p) => p.id) : []}
          canFavorite={perms.favorites.on}
          canHide={perms.hide.on}
          account={visitor.signedIn ? { email: session?.email, role: visitor.mode === 'roles' ? visitor.aud : null, onSignOut: signOut } : null}
          search={search}
          onPeopleChange={setPeople}
          onDownload={dl.rules.on ? (initial) => openPanel({ kind: 'download', initial: initial ?? (view === 'favs' || view === 'search' || view.startsWith('set:') ? view : 'all') }) : undefined}
          downloadOpen={!!downloading}
        />
        <GalleryGrid
          promo={gridCard && { after: gridCard.banner.after, node: <CampaignBanner item={gridCard} galleryId={data.meta.id} onGallery={() => gridRef.current?.scrollIntoView({ behavior: 'smooth' })} /> }}
          photos={visible}
          sections={inBucket ? bucketSection : sections}
          settings={settings}
          favorites={favorites}
          onFavorite={toggleFav}
          hidden={hidden}
          onHide={toggleHide}
          onOpen={openAt}
          onBuy={buy}
          selecting={selecting}
          selected={selected}
          onSelect={openSet ? undefined : select} // no multi-select inside a client's own set
          headings={headings}
          resetKey={view}
          minCount={inBucket ? 0 : minCount}
          emptyMessage={
            view === 'favs' ? 'No favourites yet. Tap the heart on any photo to add it here.'
            : view === 'hidden' ? 'No hidden photos. Photos you hide will wait here.'
            : view === 'search' ? (
              search.q.trim() ? `No photos match “${queryText(search.q)}” right now. They may be hidden, or try other words.`
              : search.mode === 'all' ? 'No photos with all of these people together. Try showing any of them.'
              : 'No photos of these people right now — they may be hidden.'
            )
            : openSet ? 'Nothing in this set right now — its photos may be hidden.'
            : undefined
          }
        />
        {view === 'all' && lockedSets.length > 0 && (
          <section aria-label="Password-protected sets" className="mx-auto max-w-[1200px] px-4 pb-16 pt-6 md:px-8">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {lockedSets.map((t) => {
                const inSet = measured.filter((p) => p.collection === t)
                return <SetLock key={t} title={t} cover={inSet[0] ?? null} count={inSet.length} photographer={gallery.photographer} onUnlock={(c) => unlockSet(t, c)} />
              })}
            </div>
          </section>
        )}
      </div>

      <div ref={footerRef}>
      <FooterSection editable={false} gallery={gallery} coverPhoto={coverPhoto} photos={everything} onGallery={() => gridRef.current?.scrollIntoView({ behavior: 'smooth' })} />
      </div>

      <Dialog open={!!popup} onClose={() => popup && closed.dismiss(popup)} size="sm" label={popup?.banner.headline || 'Offer'} className="bg-transparent shadow-none">
        {popup && <CampaignBanner item={popup} galleryId={data.meta.id} onGallery={() => { closed.dismiss(popup); gridRef.current?.scrollIntoView({ behavior: 'smooth' }) }} onDismiss={() => closed.dismiss(popup)} />}
      </Dialog>

      <Lightbox
        photos={visible}
        index={lightboxIndex === -1 ? null : lightboxIndex}
        onIndex={openAt}
        onClose={() => setLightboxId(null)}
        favorites={favorites}
        onFavorite={toggleFav}
        hidden={hidden}
        onHide={toggleHide}
        onBuy={buy}
      />
      <DownloadPane
        open={!!downloading}
        onClose={() => closePanel('download')}
        sources={downloadSources}
        initial={downloading?.initial}
        initialSize={downloading?.size}
        dl={dl}
        sizePref={sizePref}
        onSizePref={setSizePref}
        gallery={gallery}
        hiddenCount={hidden.size}
        blockedSets={undownloadableSets}
        onStarted={(ids) => ids.includes('pick') && selecting && exitSelect()}
      />
      <SizePrompt
        prompt={panelOf('size')}
        sizes={dl.rules.sizes}
        dl={dl}
        photographer={gallery.photographer}
        termsAgreed={termsAgreed}
        onClose={() => closePanel('size')}
        onDone={answerSize}
      />
      {facesOn && <FacePane open={panel?.kind === 'people'} onClose={() => closePanel('people')} photos={ordered} filter={search} onApply={applySearch} />}
      <QuickBuy
        photo={panelOf('buy')?.photo ?? null}
        startProduct={panelOf('buy')?.product}
        startVariant={panelOf('buy')?.variant}
        digital={dl.rules.sellsFiles ? { owns: dl.owns, ownsAll: dl.ownsAll, ownsGallery: dl.ownsGallery } : null}
        onClose={() => closePanel('buy')}
      />
      <SelectionBar
        open={selecting}
        photos={selectedPhotos}
        total={visible.length}
        allFavorite={allFavorite}
        setCount={sets.length}
        onSelectAll={selectAll}
        onSelectNone={() => setSelected(new Set())}
        onDeselect={(id) => setSelected((s) => { const n = new Set(s); n.delete(id); return n })}
        onShare={perms.share ? bulk.share : undefined}
        onFavorite={perms.favorites.on ? bulk.favorite : undefined}
        onHide={perms.hide.bulk && view !== 'hidden' ? bulk.hide : undefined}
        onDownload={dl.rules.on ? bulk.download : undefined}
        onCreateSet={bulk.createSet}
        onSetLimit={() => notify(`You can keep up to ${MAX_SETS} sets — delete one to make another`)}
        onExit={exitSelect}
      />
      <Toaster raised={selecting ? 'tray' : isPhone} />
      {perms.screenshot && <ScreenshotGuard />}
    </div>
    </DownloadContext.Provider>
  )
}
