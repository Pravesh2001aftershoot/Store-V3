import { useState } from 'react'
import { TextAlignLeft, TextAlignCenter, TextAlignRight } from '@phosphor-icons/react'
import { Segmented } from '../../gallery/templates/cover/controls'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/gallery/editor/Segmented.md?raw'

function Controlled(args) {
  const [value, setValue] = useState(args.value)
  return <Segmented {...args} value={value} onChange={setValue} />
}

export default {
  title: 'Gallery editor/Segmented',
  component: Segmented,
  parameters: specDocs(spec),
  args: {
    label: 'Text size',
    options: [{ id: 's', label: 'Small' }, { id: 'm', label: 'Medium' }, { id: 'l', label: 'Large' }],
    value: 'm',
  },
  argTypes: { onChange: { control: false }, info: { control: 'text' } },
  render: (args) => <Controlled {...args} />,
  decorators: [(Story) => <div className="max-w-[360px] rounded-2xl border border-border bg-surface-1 p-5"><Story /></div>],
}

export const Text = {}
export const TwoOptions = { name: 'Two options', args: { label: 'Buttons', options: [{ id: 'row', label: 'Side by side' }, { id: 'stack', label: 'Stacked' }], value: 'row' } }
export const Icons = {
  args: {
    label: 'Text alignment',
    options: [{ id: 'left', label: 'Left', icon: TextAlignLeft }, { id: 'center', label: 'Center', icon: TextAlignCenter }, { id: 'right', label: 'Right', icon: TextAlignRight }],
    value: 'center',
  },
}
export const WithHints = {
  name: 'With hint under it',
  args: {
    label: 'Side margin',
    options: [{ id: 'none', label: 'None', hint: '0px' }, { id: 's', label: 'S', hint: '24px' }, { id: 'm', label: 'M', hint: '48px' }, { id: 'l', label: 'L', hint: '96px' }],
    value: 'm',
  },
}
export const WithInfo = { name: 'With info', args: { info: 'Applies to the title and subtitle' } }
export const NoLabel = { name: 'No label', args: { label: undefined } }
