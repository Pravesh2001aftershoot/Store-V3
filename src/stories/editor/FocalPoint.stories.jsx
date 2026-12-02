import { useState } from 'react'
import { FocalPoint } from '../../gallery/templates/cover/controls'
import { photos } from '../../data/gallery'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/gallery/editor/FocalPoint.md?raw'

function Controlled(args) {
  const [value, setValue] = useState(args.value)
  return (
    <div>
      <FocalPoint {...args} value={value} onChange={setValue} />
      <p className="mt-2 text-12-r tabular-nums text-type-2">{value.x}% across, {value.y}% down. Click, drag, or focus and use the arrow keys (Shift for bigger steps).</p>
    </div>
  )
}

const landscape = photos.find((p) => p.w > p.h) ?? photos[0]
const portrait = photos.find((p) => p.h > p.w) ?? photos[0]

export default {
  title: 'Gallery editor/FocalPoint',
  component: FocalPoint,
  parameters: specDocs(spec),
  args: { photo: landscape, value: { x: 50, y: 40 } },
  argTypes: { photo: { control: false }, onChange: { control: false } },
  render: (args) => <Controlled {...args} />,
  decorators: [(Story) => <div className="max-w-[360px] rounded-2xl border border-border bg-surface-1 p-5"><Story /></div>],
}

export const Landscape = {}
export const Portrait = { args: { photo: portrait, value: { x: 50, y: 30 } } }
