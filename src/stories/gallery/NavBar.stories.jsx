import { useRef, useState } from 'react'
import NavBar from '../../gallery/components/NavBar'
import GalleryGrid from '../../gallery/components/GalleryGrid'
import Toaster from '../../gallery/components/Toaster'
import { notify } from '../../gallery/lib/actions'
import { useGridSettings } from '../../gallery/lib/settings'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/gallery/NavBar.md?raw'
import { collectionsOf, gallery, idsOf, people, photos, sectionsOf, useHeadings, withGallery } from './fixtures'
import { findPhotos } from '../../gallery/lib/search'

const list = photos.slice(0, 60)
const { ordered, sections } = sectionsOf(list)
const COLLECTIONS = collectionsOf(list)
const COUNTS = Object.fromEntries(sections.map((s) => [s.title, s.end - s.start]))
const SETS = [
  { id: 'wall', name: 'For the wall', ids: ordered.filter((_, i) => i % 7 === 2).map((p) => p.id) },
  { id: 'album', name: 'Album picks', ids: ordered.filter((_, i) => i % 5 === 1).map((p) => p.id) },
]
const FACES = people.slice(0, 2).map((p) => p.id)

/**
 * The nav over a grid of the sample gallery, with GalleryPage's state: the view, favourites, hidden
 * photos, sets, the search (words and people) and selection. The search field filters the grid as you type
 * (Gallery/SearchBox); the faces at the end of the search field (Find people) apply two people here (the panel itself is Gallery/FacePane).
 * Args are where each story starts.
 */
function Demo({ view: startView = 'all', query = '', favourites = 4, hiddenCount = 2, withSets = false, account = null, search: withSearch = true, people: withPeople = true, faceCount = 2, download = true, canFavorite = true, canHide = true, selecting: startSelecting = false }) {
  const navRef = useRef(null)
  const [settings] = useGridSettings()
  const headings = useHeadings(ordered.length)
  const [view, setView] = useState(startView)
  const [collection, setCollection] = useState(COLLECTIONS[0])
  const [favorites, setFavorites] = useState(() => idsOf(ordered.slice(3), favourites))
  const [hidden, setHidden] = useState(() => idsOf(ordered.slice(10), hiddenCount))
  const [sets, setSets] = useState(withSets ? SETS : [])
  const [search, setSearch] = useState({ q: startView === 'search' ? query : '', ids: startView === 'search' && withPeople ? people.slice(0, faceCount).map((p) => p.id) : [], mode: 'any' })
  const [selecting, setSelecting] = useState(startSelecting)

  const visibleAll = ordered.filter((p) => !hidden.has(p.id))
  const searchPhotos = findPhotos(visibleAll, search)
  const openSet = sets.find((x) => `set:${x.id}` === view)
  const shown = view === 'favs' ? visibleAll.filter((p) => favorites.has(p.id))
    : view === 'hidden' ? ordered.filter((p) => hidden.has(p.id))
    : view === 'search' ? searchPhotos
    : openSet ? visibleAll.filter((p) => openSet.ids.includes(p.id))
    : visibleAll
  // As on the page: Favourites, Hidden and an open set get a heading above the grid; Search doesn't.
  const bucketTitle = view === 'favs' ? 'Favourites' : view === 'hidden' ? 'Hidden' : openSet?.name
  const goTo = (title) => {
    setView('all')
    setCollection(title)
    document.getElementById(`collection-${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`)?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <div className="min-h-screen bg-background">
      <div>
        <NavBar
          navRef={navRef}
          gallery={gallery}
          collections={COLLECTIONS}
          collection={collection}
          onCollection={goTo}
          counts={COUNTS}
          favCount={view === 'favs' ? shown.length : visibleAll.filter((p) => favorites.has(p.id)).length}
          hiddenCount={hidden.size}
          sets={sets.map((x) => ({ ...x, count: x.ids.filter((id) => !hidden.has(id)).length }))}
          onDeleteSet={(id) => { setSets((s) => s.filter((x) => x.id !== id)); setView('all') }}
          selecting={selecting}
          onSelecting={() => setSelecting((s) => !s)}
          view={view}
          onView={(v) => {
            if (v === 'search' && view === 'search') setSearch({ q: '', ids: [], mode: 'any' })
            setView((cur) => (cur === v ? 'all' : v))
          }}
          find={withSearch ? {
            photos: visibleAll,
            q: search.q,
            onQ: (q) => {
              setSearch((s) => ({ ...s, q }))
              const on = q.trim() || search.ids.length
              setView((v) => (on ? 'search' : v === 'search' ? 'all' : v))
            },
            matches: searchPhotos.length,
          } : undefined}
          // Story stand-in for the panel: adds the next person (two the first time).
          onPeople={withPeople ? () => { setSearch((s) => ({ ...s, ids: people.slice(0, s.ids.length ? s.ids.length + 1 : FACES.length).map((p) => p.id) })); setView('search') } : undefined}
          searchFaces={withPeople ? people.slice(0, 3).map((p) => p.id) : []}
          search={search}
          onPeopleChange={(ids) => {
            setSearch((s) => ({ ...s, ids }))
            if (!ids.length && !search.q.trim()) setView('all')
          }}
          onDownload={download ? () => notify('Opens the download pane') : undefined}
          downloadOpen={false}
          canFavorite={canFavorite}
          canHide={canHide}
          account={account ? { ...account, onSignOut: () => notify('Signed out') } : null}
        />
        <GalleryGrid
          photos={shown}
          sections={view === 'all' ? sectionsOf(shown).sections : bucketTitle ? [{ title: bucketTitle, start: 0, end: shown.length }] : undefined}
          settings={settings}
          favorites={favorites}
          onFavorite={(id) => setFavorites((s) => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n })}
          hidden={hidden}
          onHide={(id) => setHidden((s) => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n })}
          onOpen={() => notify('Opens the lightbox')}
          onBuy={(p) => notify(`Buy a print of ${p.name}`)}
          selecting={selecting}
          selected={new Set()}
          headings={headings}
          resetKey={view}
          emptyMessage="Nothing here yet"
        />
      </div>
      <Toaster raised />
    </div>
  )
}

export default {
  title: 'Gallery/NavBar',
  component: NavBar,
  decorators: [withGallery],
  parameters: { ...specDocs(spec), layout: 'fullscreen', docs: { ...specDocs(spec).docs, story: { inline: false, height: '640px' } } },
  args: { view: 'all', query: '', favourites: 4, hiddenCount: 2, withSets: false, search: true, people: true, download: true, canFavorite: true, canHide: true },
  argTypes: {
    view: { control: 'inline-radio', options: ['all', 'favs', 'hidden', 'search', 'set:wall'], description: 'Story only: the view it starts in' },
    query: { control: 'text', description: 'Story only: the search the Search view starts with; each keyword followed by a comma is a chip (“Flowers, Cake, ”)' },
    search: { control: 'boolean', description: 'Story only: passes find (the search field and its pop-over; Search in the phone dock)' },
    favourites: { control: { type: 'number', min: 0, max: 20 }, description: 'Story only: favourites to start with' },
    hiddenCount: { control: { type: 'number', min: 0, max: 20 }, description: 'Story only: hidden photos to start with' },
    withSets: { control: 'boolean', description: 'Story only: the client has two sets' },
    faceCount: { control: { type: 'range', min: 0, max: 5 }, description: 'Story only: how many people the Search view starts with' },
    people: { control: 'boolean', description: 'Story only: face search on (passes onPeople: the faces at the end of the search field, or its own button without word search)' },
    download: { control: 'boolean', description: 'Story only: passes onDownload' },
    canFavorite: { control: 'boolean' },
    canHide: { control: 'boolean' },
    navRef: { control: false }, collections: { control: false }, collection: { control: false }, onCollection: { control: false }, gallery: { control: false },
    counts: { control: false }, favCount: { control: false }, sets: { control: false },
    onDeleteSet: { control: false }, onView: { control: false }, selecting: { control: false },
    onSelecting: { control: false }, find: { control: false }, onPeople: { control: false }, peopleOpen: { control: false }, searchFaces: { control: false }, onPeopleChange: { control: false },
    onDownload: { control: false }, downloadOpen: { control: false }, account: { control: false },
  },
  render: (args) => <Demo key={JSON.stringify(args)} {...args} />,
}

export const Desktop = { name: 'Desktop (collection tabs)', globals: { viewport: { value: 'desktop' } } }

export const WithSets = { name: 'With the client’s sets', args: { withSets: true }, globals: { viewport: { value: 'desktop' } } }

export const Favourites = { name: 'Favourites view', args: { view: 'favs' }, globals: { viewport: { value: 'desktop' } } }

export const FavouritesEmpty = { name: 'Favourites view, empty', args: { view: 'favs', favourites: 0 }, globals: { viewport: { value: 'desktop' } } }

export const Hidden = { name: 'Hidden view', args: { view: 'hidden' }, globals: { viewport: { value: 'desktop' } } }

export const SetView = { name: 'A set open (name as the heading)', args: { view: 'set:wall', withSets: true }, globals: { viewport: { value: 'desktop' } } }

export const SearchPeople = { name: 'Search view, people (chips, Add faces, Clear all)', args: { view: 'search' }, globals: { viewport: { value: 'desktop' } } }

export const SearchOnePerson = { name: 'Search view, one person (no Clear all)', args: { view: 'search', faceCount: 1 }, globals: { viewport: { value: 'desktop' } } }

export const SearchWordsOnly = { name: 'Search view, keywords (chips in the field, only All photos on the left)', args: { view: 'search', query: 'Flowers, Sky, ', faceCount: 0 }, globals: { viewport: { value: 'desktop' } } }

export const SearchWords = { name: 'Search view, keywords and people', args: { view: 'search', query: 'Flowers, ' }, globals: { viewport: { value: 'desktop' } } }

export const SearchNoFaces = { name: 'Search without face search', args: { people: false }, globals: { viewport: { value: 'desktop' } } }

export const PeopleOnly = { name: 'Face search only (Find people button, no field)', args: { search: false }, globals: { viewport: { value: 'desktop' } } }

export const SearchOpen = {
  name: 'Search pop-over open',
  globals: { viewport: { value: 'desktop' } },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(await canvas.findByRole('searchbox', { name: 'Search photos' }))
  },
}

export const AccountMenu = {
  name: 'Signed in, account menu open',
  globals: { viewport: { value: 'desktop' } },
  render: (args) => <Demo {...args} account={{ email: 'lexie@example.com', role: 'client' }} />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(await canvas.findByRole('button', { name: 'Your account' }))
  },
}

export const ActionsTurnedOff = {
  name: 'Favourites, hiding, search and download off',
  args: { canFavorite: false, canHide: false, search: false, people: false, download: false },
  globals: { viewport: { value: 'desktop' } },
}

export const Tablet = { name: 'Tablet (icon-only actions, search magnifier)', args: { withSets: true }, globals: { viewport: { value: 'tablet' } } }

export const Phone = { name: 'Phone (top bar, tab row and dock)', globals: { viewport: { value: 'phone' } } }

export const PhoneView = { name: 'Phone, Favourites view', args: { view: 'favs' }, globals: { viewport: { value: 'phone' } } }

export const PhonePeople = { name: 'Phone, Search view (people)', args: { view: 'search' }, globals: { viewport: { value: 'phone' } } }

export const PhoneSearchWords = { name: 'Phone, Search view (keywords: only All photos in the tab row)', args: { view: 'search', query: 'Flowers, ', people: false }, globals: { viewport: { value: 'phone' } } }

export const PhoneAccount = {
  name: 'Phone, signed in as a guest',
  globals: { viewport: { value: 'phone' } },
  render: (args) => <Demo {...args} account={{ email: 'sam@example.com', role: 'guest' }} />,
}

export const PhoneSelecting = { name: 'Phone, selecting (dock hidden)', globals: { viewport: { value: 'phone' } }, render: (args) => <Demo {...args} selecting /> }
