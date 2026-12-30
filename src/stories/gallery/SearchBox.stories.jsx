import { useState } from 'react'
import { fn } from 'storybook/test'
import { SearchBox } from '../../gallery/components/SearchBox'
import { IconButton } from '../../components/ui'
import { DownloadSimple, EyeSlash, Heart, MagnifyingGlass, Stack } from '@phosphor-icons/react'
import { localPhotos } from '../../data/gallery'
import { findPhotos } from '../../gallery/lib/search'
import { people } from '../../gallery/data/faces'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/gallery/SearchBox.md?raw'

const faces = people.slice(0, 3).map((p) => p.id)

// The set names the nav passes: the collections, then a client's own set.
const places = (onPlace) => [
  ...['Getting ready', 'Ceremony', 'Portraits', 'Reception'].map((c) => ({ id: `c:${c}`, label: c, onSelect: () => onPlace?.(c) })),
  { id: 'set:1', label: 'For the album', icon: Stack, onSelect: () => onPlace?.('For the album') },
]

// The actions the nav passes when the photographer allows them all.
const allShortcuts = (onAction) => [
  { id: 'favs', label: 'Favourites', icon: Heart, count: 12, onSelect: () => onAction?.('favs') },
  { id: 'hidden', label: 'Hidden photos', icon: EyeSlash, count: 3, onSelect: () => onAction?.('hidden') },
  { id: 'download', label: 'Download photos', icon: DownloadSimple, onSelect: () => onAction?.('download') },
]

/** As the nav holds it: the words, the open state, and the count of photos they find (the grid itself is left out here). */
function Demo({ q: startQ = '', open: startOpen = false, withPeople = true, withShortcuts = true, withPlaces = true, recent: startRecent = [], chosen = 0, mode = 'field', onPeople, onAction, onPlace }) {
  const [q, setQ] = useState(startQ)
  const [recent, setRecent] = useState(startRecent)
  const [open, setOpen] = useState(startOpen)
  const matches = findPhotos(localPhotos, { q, ids: [], mode: 'any' }).length
  const trigger = mode === 'icon'
    ? ({ open: o, toggle }) => <IconButton variant="ghost" size="lg" icon={MagnifyingGlass} label="Search photos" active={o} aria-expanded={o} onClick={toggle} />
    : mode === 'sheet' ? () => null : undefined
  return (
    <div className="flex min-h-[560px] items-start justify-end bg-surface-0 p-4">
      <SearchBox
        photos={localPhotos}
        q={q}
        onQ={setQ}
        matches={matches}
        people={withPeople ? chosen : 0}
        faces={withPeople ? (chosen ? people.slice(3, 3 + chosen).map((p) => p.id) : faces) : []}
        onPeople={withPeople ? onPeople : undefined}
        shortcuts={withShortcuts ? allShortcuts(onAction) : []}
        places={withPlaces ? places(onPlace) : []}
        recent={recent}
        onRecent={(t) => setRecent((l) => [t, ...l.filter((x) => x !== t)].slice(0, 5))}
        onClearRecent={() => setRecent([])}
        open={open}
        onOpenChange={setOpen}
        trigger={trigger}
        className={mode === 'field' ? 'w-[280px]' : undefined}
      />
    </div>
  )
}

export default {
  title: 'Gallery/SearchBox',
  component: SearchBox,
  parameters: { ...specDocs(spec), layout: 'fullscreen', docs: { ...specDocs(spec).docs, story: { inline: false, height: '600px' } } },
  args: { q: '', open: false, withPeople: true, withShortcuts: true, withPlaces: true, recent: [], chosen: 0, mode: 'field', onPeople: fn(), onAction: fn(), onPlace: fn() },
  argTypes: {
    q: { control: 'text', description: 'Story only: the words it starts with; each keyword followed by a comma is a chip' },
    open: { control: 'boolean', description: 'Story only: starts with the pop-over open' },
    withPeople: { control: 'boolean', description: 'Story only: face search on (passes onPeople: the key faces at the end of the field open Find people)' },
    chosen: { control: { type: 'range', min: 0, max: 3 }, description: 'Story only: people already chosen (the field shows their faces, on the pressed fill)' },
    withShortcuts: { control: 'boolean', description: 'Story only: passes `shortcuts` (Favourites, Hidden photos, Download photos), shown as “Go to” rows when the words name them' },
    withPlaces: { control: 'boolean', description: 'Story only: passes `places` (four collections and a client set), shown as Sets chips' },
    recent: { control: 'object', description: 'Story only: the recent searches it starts with (Recent chips while the field is empty)' },
    mode: { control: 'inline-radio', options: ['field', 'icon', 'sheet'], description: 'Story only: field as trigger (desktop), a magnifier trigger (tablet), or no trigger (phones: the sheet, opened from the dock)' },
    photos: { control: false }, onQ: { control: false }, matches: { control: false }, people: { control: false }, faces: { control: false },
    onOpenChange: { control: false }, trigger: { control: false }, width: { control: false }, className: { control: false }, onPeople: { control: false }, shortcuts: { control: false }, onAction: { control: false }, places: { control: false }, onRecent: { control: false }, onClearRecent: { control: false }, onPlace: { control: false },
  },
  render: (args) => <Demo key={JSON.stringify(args)} {...args} />,
}

export const Default = { name: 'Field (closed)' }
/** Day 0: nothing searched yet, so just two suggested things and the set names. */
export const Open = { name: 'Pop-over open, first visit', args: { open: true } }
/** After a few searches: Recent chips (with Clear) above the two suggestions. */
export const Recent = { name: 'Recent searches', args: { open: true, recent: ['Flowers, Cake', 'first dance', 'novia'] } }
/** A typed word that names a set shows that set. */
export const SetMatch = { name: 'A set name (“cere”)', args: { open: true, q: 'cere' } }
export const Typed = { name: 'Typed in Spanish (tags selected)', args: { open: true, q: 'novia con flores' } }
/** A tapped tag, or typed words after Enter or a comma, sit in the field as a removable chip. */
export const Chips = { name: 'Keywords as chips', args: { open: true, q: 'Flowers, novia, ' } }
/** More keywords than fit: the chip row scrolls sideways (fades mark the cut-off edges); the input stays on the right. */
export const ManyChips = { name: 'Many chips (scrolls sideways)', args: { open: true, q: 'Flowers, Cake, Dancing & party, Sky, Rings & jewellery, ' } }
export const Skipped = { name: 'A word it doesn’t know', args: { open: true, q: 'flowers zzz' } }
export const NoMatch = { name: 'Nothing matches', args: { open: true, q: 'zzz' } }
/** Words naming an action add a “Go to” row; tapping it closes the pop-over and opens Favourites. */
export const Actions = { name: 'An action (“fav”)', args: { open: true, q: 'fav' } }
/** “download” names the action and the digital products. */
export const ActionsAndProducts = { name: 'An action and products (“download”)', args: { open: true, q: 'download' } }
/** Product words add “In the store” rows that open the product page. */
export const Products = { name: 'Products (“canvas”)', args: { open: true, q: 'canvas' } }
/** People already chosen: the field's Find people button shows them instead of the key faces, on the pressed fill. */
export const PeopleChosen = { name: 'People chosen (their faces in the field)', args: { chosen: 2 } }
export const NoFaces = { name: 'Face search off (no faces in the field)', args: { open: true, withPeople: false } }
export const Tablet = { name: 'Tablet (magnifier, field inside)', args: { mode: 'icon', open: true }, globals: { viewport: { value: 'tablet' } } }
export const Phone = { name: 'Phone (bottom sheet)', args: { mode: 'sheet', open: true, q: 'Flowers, ' }, globals: { viewport: { value: 'phone' } } }
