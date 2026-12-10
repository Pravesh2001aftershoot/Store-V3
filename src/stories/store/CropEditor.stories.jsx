import { useEffect, useState } from 'react'
import CropEditor from '../../components/CropEditor'
import CroppedImage from '../../components/CroppedImage'
import { cellAspect } from '../../lib/pricing'
import { DEFAULT_CROP } from '../../lib/crop'
import { getPhoto, photoIds, landscapeIds, productById } from './fixtures'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/store/CropEditor.md?raw'

const framed = productById['framed-print']
const portrait = cellAspect(framed, { size: '11x14' }, 'portrait')
const landscape = cellAspect(framed, { size: '11x14' }, 'landscape')

function Controlled(args) {
  const [crop, setCrop] = useState(args.crop)
  useEffect(() => setCrop(args.crop), [args.crop])
  return (
    <div className="space-y-3">
      <div className="overflow-hidden rounded-xl bg-surface-3">
        <CropEditor {...args} crop={crop} onChange={setCrop} />
      </div>
      <div className="flex items-center gap-3">
        <CroppedImage photo={args.photo} crop={crop} aspect={args.aspect} className="h-16 rounded-[3px] ring-1 ring-scrim-5" />
        <p className="text-12-r text-type-2 tabular-nums">
          Drag to pan, scroll or pinch to zoom · zoom {crop.zoom.toFixed(2)} · x {crop.ox.toFixed(2)} · y {crop.oy.toFixed(2)}
        </p>
      </div>
    </div>
  )
}

export default {
  title: 'Store/CropEditor',
  component: CropEditor,
  parameters: specDocs(spec),
  args: { photo: getPhoto(photoIds[7]), crop: DEFAULT_CROP, aspect: portrait, className: 'h-[clamp(160px,45svh,340px)]' },
  argTypes: {
    photo: { control: false },
    onChange: { control: false },
    crop: { control: 'object' },
    aspect: { control: { type: 'range', min: 0.4, max: 2.5, step: 0.01 } },
    className: { control: 'text' },
  },
  render: (args) => <div className="max-w-[560px]"><Controlled {...args} /></div>,
}

export const Small = { name: 'Small (QuickBuy)' }

export const Large = {
  name: 'Large (Builder)',
  args: { className: 'h-[48svh] min-h-[320px] lg:h-[calc(100svh-300px)]' },
  render: (args) => <div className="max-w-[880px]"><Controlled {...args} /></div>,
}

export const Zoomed = {
  name: 'Zoomed in',
  args: { crop: { zoom: 1.8, ox: 0.1, oy: -0.1 } },
}

export const LandscapeFrame = {
  name: 'Landscape frame',
  args: { photo: getPhoto(landscapeIds[0] ?? photoIds[0]), aspect: landscape },
}

export const SquareFrame = {
  name: 'Square frame (album)',
  args: { aspect: cellAspect(productById['heirloom-album'], { size: '10x10' }) },
}

export const Phone = {
  globals: { viewport: { value: 'phone' } },
}
