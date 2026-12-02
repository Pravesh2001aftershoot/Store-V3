import { useState } from 'react'
import { PositionGrid } from '../../gallery/templates/cover/controls'
import { photos } from '../../data/gallery'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/gallery/editor/PositionGrid.md?raw'

function Controlled(args) {
  const [value, setValue] = useState(args.value)
  return <PositionGrid {...args} value={value} onChange={setValue} />
}

export default {
  title: 'Gallery editor/PositionGrid',
  component: PositionGrid,
  parameters: specDocs(spec),
  args: { value: 'bottom-left', photo: photos[0] },
  argTypes: {
    value: { control: 'select', options: ['top-left', 'top-center', 'top-right', 'middle-left', 'middle-center', 'middle-right', 'bottom-left', 'bottom-center', 'bottom-right'] },
    photo: { control: false },
    onChange: { control: false },
  },
  render: (args) => <Controlled {...args} />,
  decorators: [(Story) => <div className="max-w-[360px] rounded-2xl border border-border bg-surface-1 p-5"><Story /></div>],
}

export const WithPhoto = { name: 'With photo' }
export const NoPhoto = { name: 'No photo', args: { photo: undefined, value: 'middle-center' } }
