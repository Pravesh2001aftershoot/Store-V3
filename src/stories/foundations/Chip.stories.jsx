import { useState } from 'react'
import { Chip } from '../../components/ui'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/primitives/Chip.md?raw'

const categories = ['Prints', 'Frames', 'Canvas', 'Albums', 'Digital']

function Row({ size, items = categories }) {
  const [value, setValue] = useState(items[0])
  return (
    <div role="group" aria-label="Categories" className="no-scrollbar flex gap-1.5 overflow-x-auto">
      {items.map((c) => <Chip key={c} size={size} selected={c === value} onClick={() => setValue(c)}>{c}</Chip>)}
    </div>
  )
}

export default {
  title: 'Foundations/Chip',
  component: Chip,
  parameters: specDocs(spec),
  args: { children: 'Prints', selected: false, size: 'md', disabled: false },
  argTypes: { size: { control: 'inline-radio', options: ['sm', 'md'] } },
}

export const Playground = {}
export const Selected = { args: { selected: true } }
export const Disabled = { args: { disabled: true } }
export const Sizes = {
  name: 'Sizes (S · M)',
  render: () => (
    <div className="space-y-3">
      <div className="flex items-center gap-2"><Chip size="sm">All</Chip><Chip size="sm" selected>Golden Hour</Chip><span className="text-12-r text-type-2">S · 32px · 12-M</span></div>
      <div className="flex items-center gap-2"><Chip size="md">Prints</Chip><Chip size="md" selected>Frames</Chip><span className="text-12-r text-type-2">M · 36px · 13-M</span></div>
    </div>
  ),
}
export const ChipRow = { name: 'Row (pick one)', render: () => <Row size="md" /> }
export const FilterRow = { name: 'Filter row (S)', render: () => <Row size="sm" items={['All', 'Golden Hour', 'Portraits', 'Details', 'Adventures']} /> }
