import { useRef, useState } from 'react'
import NavBar from '../../gallery/components/NavBar'
import GalleryGrid from '../../gallery/components/GalleryGrid'
import Toaster from '../../gallery/components/Toaster'
import { notify } from '../../gallery/lib/actions'
import { useGridSettings } from '../../gallery/lib/settings'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/gallery/NavBar.md?raw'
import { collectionsOf, gallery, idsOf, people, photos, sectionsOf, useHeadings, withFaces, withGallery } from './fixtures'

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
 * photos, sets, the face filter and selection. The Layout menu changes the real grid settings.
 * Args are where each story starts.
 */
function Demo({ view: startView = 'all', favourites = 4, hiddenCount = 2, withSets = false, account = null, people: withPeople = true, download = true, canFavorite = true, canHide = true, selecting: startSelecting = false }) {
  const navRef = useRef(null)
  const [settings, setSetting] = useGridSettings()
  const headings = useHeadings(ordered.length)
  const [view, setView] = useState(startView)
  const [collection, setCollection] = useState(COLLECTIONS[0])
  const [favorites, setFavorites] = useState(() => idsOf(ordered.slice(3), favourites))
  const [hidden, setHidden] = useState(() => idsOf(ordered.slice(10), hiddenCount))
  const [sets, setSets] = useState(withSets ? SETS : [])
  const [faceFilter, setFaceFilter] = useState({ ids: startView === 'faces' ? FACES : [], mode: 'any' })
  const [selecting, setSelecting] = useState(startSelecting)

  const visibleAll = ordered.filter((p) => !hidden.has(p.id))
  const facePhotos = withFaces(visibleAll, faceFilter.ids, faceFilter.mode)
  const openSet = sets.find((x) => `set:${x.id}` === view)
  const shown = view === 'favs' ? visibleAll.filter((p) => favorites.has(p.id))
    : view === 'hidden' ? ordered.filter((p) => hidden.has(p.id))
    : view === 'faces' ? facePhotos
    : openSet ? visibleAll.filter((p) => openSet.ids.includes(p.id))
    : visibleAll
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
          settings={settings}
          onSetting={setSetting}
          favCount={view === 'favs' ? shown.length : visibleAll.filter((p) => favorites.has(p.id)).length}
          hiddenCount={hidden.size}
          sets={sets.map((x) => ({ ...x, count: x.ids.filter((id) => !hidden.has(id)).length }))}
          onDeleteSet={(id) => { setSets((s) => s.filter((x) => x.id !== id)); setView('all') }}
          selecting={selecting}
          onSelecting={() => setSelecting((s) => !s)}
          view={view}
          onView={(v) => setView((cur) => (cur === v ? 'all' : v))}
          onClearFavs={() => { setFavorites(new Set()); setView('all') }}
          onUnhideAll={() => { setHidden(new Set()); setView('all') }}
          onFaces={withPeople && people.length ? () => { setFaceFilter({ ids: FACES, mode: 'any' }); setView('faces') } : undefined}
          facesOpen={false}
          faceFilter={faceFilter}
          faceCount={facePhotos.length}
          onClearFaces={() => { setFaceFilter({ ids: [], mode: 'any' }); setView('all') }}
          onDownload={download ? () => notify('Opens the download pane') : undefined}
          downloadOpen={false}
          canFavorite={canFavorite}
          canHide={canHide}
          account={account ? { ...account, onSignOut: () => notify('Signed out') } : null}
        />
        <GalleryGrid
          photos={shown}
          sections={view === 'all' ? sectionsOf(shown).sections : undefined}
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
  args: { view: 'all', favourites: 4, hiddenCount: 2, withSets: false, people: true, download: true, canFavorite: true, canHide: true },
  argTypes: {
    view: { control: 'inline-radio', options: ['all', 'favs', 'hidden', 'faces', 'set:wall'], description: 'Story only: the view it starts in' },
    favourites: { control: { type: 'number', min: 0, max: 20 }, description: 'Story only: favourites to start with' },
    hiddenCount: { control: { type: 'number', min: 0, max: 20 }, description: 'Story only: hidden photos to start with' },
    withSets: { control: 'boolean', description: 'Story only: the client has two sets' },
    people: { control: 'boolean', description: 'Story only: passes onFaces (People)' },
    download: { control: 'boolean', description: 'Story only: passes onDownload' },
    canFavorite: { control: 'boolean' },
    canHide: { control: 'boolean' },
    navRef: { control: false }, collections: { control: false }, collection: { control: false }, onCollection: { control: false }, gallery: { control: false },
    counts: { control: false }, settings: { control: false }, onSetting: { control: false }, favCount: { control: false }, sets: { control: false },
    onDeleteSet: { control: false }, onView: { control: false }, onClearFavs: { control: false }, onUnhideAll: { control: false }, selecting: { control: false },
    onSelecting: { control: false }, onFaces: { control: false }, facesOpen: { control: false }, faceFilter: { control: false }, faceCount: { control: false },
    onClearFaces: { control: false }, onDownload: { control: false }, downloadOpen: { control: false }, account: { control: false },
  },
  render: (args) => <Demo key={JSON.stringify(args)} {...args} />,
}

export const Desktop = { name: 'Desktop (collection tabs)', globals: { viewport: { value: 'desktop' } } }

export const WithSets = { name: 'With the client’s sets', args: { withSets: true }, globals: { viewport: { value: 'desktop' } } }

export const Favourites = { name: 'Favourites view', args: { view: 'favs' }, globals: { viewport: { value: 'desktop' } } }

export const FavouritesEmpty = { name: 'Favourites view, empty', args: { view: 'favs', favourites: 0 }, globals: { viewport: { value: 'desktop' } } }

export const Hidden = { name: 'Hidden view', args: { view: 'hidden' }, globals: { viewport: { value: 'desktop' } } }

export const SetView = { name: 'A set open', args: { view: 'set:wall', withSets: true }, globals: { viewport: { value: 'desktop' } } }

export const PeopleView = { name: 'People view', args: { view: 'faces' }, globals: { viewport: { value: 'desktop' } } }

export const LayoutMenu = {
  name: 'Layout menu open',
  globals: { viewport: { value: 'desktop' } },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(await canvas.findByRole('button', { name: 'Grid layout' }))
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
  name: 'Favourites, hiding, people and download off',
  args: { canFavorite: false, canHide: false, people: false, download: false },
  globals: { viewport: { value: 'desktop' } },
}

export const Tablet = { name: 'Tablet (icon-only actions)', args: { withSets: true }, globals: { viewport: { value: 'tablet' } } }

export const Phone = { name: 'Phone (top bar, tab row and dock)', globals: { viewport: { value: 'phone' } } }

export const PhoneView = { name: 'Phone, Favourites view', args: { view: 'favs' }, globals: { viewport: { value: 'phone' } } }

export const PhonePeople = { name: 'Phone, People view', args: { view: 'faces' }, globals: { viewport: { value: 'phone' } } }

export const PhoneLayout = {
  name: 'Phone, layout sheet open',
  globals: { viewport: { value: 'phone' } },
  play: async ({ canvasElement, userEvent }) => {
    // The dock is portalled into document.body, outside the story's canvas.
    const body = canvasElement.ownerDocument.body
    let button
    for (let i = 0; i < 40 && !button; i++) {
      button = [...body.querySelectorAll('nav[aria-label="Gallery actions"] button')].find((b) => b.textContent.includes('Layout'))
      if (!button) await new Promise((r) => setTimeout(r, 50))
    }
    if (button) await userEvent.click(button)
  },
}

export const PhoneAccount = {
  name: 'Phone, signed in as a guest',
  globals: { viewport: { value: 'phone' } },
  render: (args) => <Demo {...args} account={{ email: 'sam@example.com', role: 'guest' }} />,
}

export const PhoneSelecting = { name: 'Phone, selecting (dock hidden)', globals: { viewport: { value: 'phone' } }, render: (args) => <Demo {...args} selecting /> }
