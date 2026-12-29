import { useState } from 'react'
import { fn } from 'storybook/test'
import { SearchBox } from '../../gallery/components/SearchBox'
import { IconButton } from '../../components/ui'
import { MagnifyingGlass } from '@phosphor-icons/react'
import { localPhotos } from '../../data/gallery'
import { findPhotos } from '../../gallery/lib/search'
import { people } from '../../gallery/data/faces'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/gallery/SearchBox.md?raw'

const faces = people.slice(0, 3).map((p) => p.id)

/** As the nav holds it: the words, the open state, and the count of photos they find (the grid itself is left out here). */
function Demo({ q: startQ = '', open: startOpen = false, withPeople = true, mode = 'field', onPeople }) {
  const [q, setQ] = useState(startQ)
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
        faces={withPeople ? faces : []}
        onPeople={withPeople ? onPeople : undefined}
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
  args: { q: '', open: false, withPeople: true, mode: 'field', onPeople: fn() },
  argTypes: {
    q: { control: 'text', description: 'Story only: the words it starts with; each keyword followed by a comma is a chip' },
    open: { control: 'boolean', description: 'Story only: starts with the pop-over open' },
    withPeople: { control: 'boolean', description: 'Story only: face search on (passes onPeople: “Find people” at the end)' },
    mode: { control: 'inline-radio', options: ['field', 'icon', 'sheet'], description: 'Story only: field as trigger (desktop), a magnifier trigger (tablet), or no trigger (phones: the sheet, opened from the dock)' },
    photos: { control: false }, onQ: { control: false }, matches: { control: false }, people: { control: false }, faces: { control: false },
    onOpenChange: { control: false }, trigger: { control: false }, width: { control: false }, className: { control: false }, onPeople: { control: false },
  },
  render: (args) => <Demo key={JSON.stringify(args)} {...args} />,
}

export const Default = { name: 'Field (closed)' }
export const Open = { name: 'Pop-over open, empty', args: { open: true } }
export const Typed = { name: 'Typed in Spanish (tags selected)', args: { open: true, q: 'novia con flores' } }
/** A tapped tag, or typed words after Enter or a comma, sit in the field as a removable chip. */
export const Chips = { name: 'Keywords as chips', args: { open: true, q: 'Flowers, novia, ' } }
/** More keywords than fit: the chip row scrolls sideways (fades mark the cut-off edges); the input stays on the right. */
export const ManyChips = { name: 'Many chips (scrolls sideways)', args: { open: true, q: 'Flowers, Cake, Dancing & party, Sky, Rings & jewellery, ' } }
export const Skipped = { name: 'A word it doesn’t know', args: { open: true, q: 'flowers zzz' } }
export const NoMatch = { name: 'Nothing matches', args: { open: true, q: 'zzz' } }
export const NoFaces = { name: 'Face search off (no Find people)', args: { open: true, withPeople: false } }
export const Tablet = { name: 'Tablet (magnifier, field inside)', args: { mode: 'icon', open: true }, globals: { viewport: { value: 'tablet' } } }
export const Phone = { name: 'Phone (bottom sheet)', args: { mode: 'sheet', open: true, q: 'Flowers, ' }, globals: { viewport: { value: 'phone' } } }
