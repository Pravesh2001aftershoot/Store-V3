import { useState } from 'react'
import { Select } from '../../components/ui'
import { specDocs } from '../../../.storybook/specDocs'
import selectSpec from '../../../design-system/components/primitives/Select.md?raw'

const options = [
  { value: 'featured', label: 'Featured' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
  { value: 'newest', label: 'Newest' },
]

function Controlled(args) {
  const [value, setValue] = useState(args.value)
  return <Select {...args} value={value} onChange={setValue} />
}

export default {
  title: 'Foundations/Select',
  component: Select,
  parameters: specDocs(selectSpec),
  args: { options, value: 'featured', title: 'Sort by' },
  argTypes: { value: { control: 'select', options: options.map((o) => o.value) }, onChange: { control: false } },
  render: (args) => <Controlled {...args} />,
}

export const Desktop = {
  name: 'Tablet and desktop (native select)',
}

export const Phone = {
  name: 'Phone (bottom sheet)',
  globals: { viewport: { value: 'phone' } },
}
