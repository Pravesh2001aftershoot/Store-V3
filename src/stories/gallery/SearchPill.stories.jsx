import { fn } from 'storybook/test'
import { SearchPill } from '../../gallery/components/SearchPill'
import { people } from '../../gallery/data/faces'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/gallery/SearchPill.md?raw'

const faces = people.slice(0, 3).map((p) => p.id)

export default {
  title: 'Gallery/SearchPill',
  component: SearchPill,
  parameters: specDocs(spec),
  args: { faces, query: '', active: false, compact: false, onClick: fn() },
  argTypes: {
    faces: { control: 'check', options: people.map((p) => p.id), description: 'Key faces shown at the end (empty: face search off)' },
    query: { control: 'text', description: 'The applied search, shown in place of the placeholder' },
    active: { control: 'boolean', description: 'The search pane is open' },
    compact: { control: 'boolean', description: 'Magnifier and faces only (tablet)' },
    label: { control: false }, onClick: { control: false },
  },
  render: (args) => (
    <div className="w-[280px] bg-surface-0 p-4">
      <SearchPill {...args} className={args.compact ? undefined : 'w-full'} />
    </div>
  ),
}

export const Default = { name: 'Default (with key faces)' }
export const NoFaces = { name: 'Without faces (face search off)', args: { faces: [] } }
export const WithQuery = { name: 'With a search applied', args: { query: 'flowers' } }
export const Open = { name: 'Pane open (active)', args: { active: true } }
export const Compact = { name: 'Compact (tablet)', args: { compact: true } }
