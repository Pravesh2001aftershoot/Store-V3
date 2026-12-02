import { useState } from 'react'
import { Tab, Tabs } from '../../components/ui'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/primitives/Tabs.md?raw'

const collections = ['Golden Hour', 'Portraits', 'Details', 'Adventures'].map((c) => ({ id: c, label: c }))
const genres = [
  { id: 'all', label: 'All', count: 42 },
  { id: 'wedding', label: 'Weddings', count: 18 },
  { id: 'couple', label: 'Couples', count: 11 },
  { id: 'family', label: 'Families', count: 8 },
  { id: 'portraits', label: 'Portraits', count: 5 },
]

function Controlled(args) {
  const [value, setValue] = useState(args.value)
  return <div className="border-b border-border"><Tabs {...args} value={value} onChange={setValue} /></div>
}

export default {
  title: 'Foundations/Tabs',
  component: Tabs,
  parameters: specDocs(spec),
  args: { items: collections, value: 'Golden Hour', size: 'md', label: 'Collections' },
  argTypes: { size: { control: 'inline-radio', options: ['sm', 'md'] }, onChange: { control: false }, value: { control: false } },
  render: (args) => <Controlled {...args} />,
}

export const Page = { name: 'Page nav (M)' }
export const WithCounts = { name: 'With counts', args: { items: genres, value: 'all', label: 'Genres' } }
export const Editor = {
  name: 'Editor pane (S)',
  args: { size: 'sm', items: [{ id: 'templates', label: 'Templates' }, { id: 'layout', label: 'Layout' }, { id: 'text', label: 'Text' }, { id: 'photo', label: 'Photo' }], value: 'layout', label: 'Cover settings' },
  decorators: [(Story) => <div className="max-w-[400px] rounded-2xl bg-surface-1 px-5"><Story /></div>],
}
export const Overflow = {
  name: 'Phone (scrolls sideways)',
  globals: { viewport: { value: 'phone' } },
  args: { items: genres },
}

/** `Tab` on its own inside a `<nav>`, as the gallery collections and portfolio genres use it (`aria-current`, no tablist). */
export const SingleTab = {
  name: 'Tab in a <nav>',
  render: function NavDemo() {
    const [value, setValue] = useState('wedding')
    return (
      <nav aria-label="Genres" className="no-scrollbar flex h-12 gap-6 overflow-x-auto border-b border-border">
        {genres.map((g) => (
          <Tab key={g.id} group="story-nav-underline" selected={value === g.id} aria-current={value === g.id} count={g.count} onClick={() => setValue(g.id)}>
            {g.label}
          </Tab>
        ))}
      </nav>
    )
  },
}
