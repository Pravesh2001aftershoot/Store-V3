import { useState } from 'react'
import { Slider } from '../../gallery/templates/cover/controls'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/gallery/editor/Slider.md?raw'

function Controlled(args) {
  const [value, setValue] = useState(args.value)
  return <Slider {...args} value={value} onChange={setValue} />
}

export default {
  title: 'Gallery editor/Slider',
  component: Slider,
  parameters: specDocs(spec),
  args: { label: 'Discount', value: 15, min: 0, max: 50, step: 5 },
  argTypes: { onChange: { control: false }, format: { control: false } },
  render: (args) => <Controlled {...args} />,
  decorators: [(Story) => <div className="max-w-[360px] rounded-2xl border border-border bg-surface-1 p-5"><Story /></div>],
}

export const Percent = { args: { format: (v) => `${v}%` } }
export const Pixels = { args: { label: 'Margin', value: 48, min: 0, max: 120, step: 4, format: (v) => `${v}px` } }
export const AtMin = { name: 'At minimum', args: { value: 0, format: (v) => `${v}%` } }
export const AtMax = { name: 'At maximum', args: { value: 50, format: (v) => `${v}%` } }
