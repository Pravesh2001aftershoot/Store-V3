import CroppedImage from '../../components/CroppedImage'
import { cellAspect } from '../../lib/pricing'
import { getPhoto, photoIds, landscapeIds, productById, LINES } from './fixtures'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/store/CroppedImage.md?raw'

const framed = productById['framed-print']
const photo = getPhoto(photoIds[7])
const aspect = cellAspect(framed, LINES.framed.variant, 'portrait')

export default {
  title: 'Store/CroppedImage',
  component: CroppedImage,
  parameters: specDocs(spec),
  args: { photo, crop: { zoom: 1, ox: 0, oy: 0 }, aspect, hi: false, className: 'h-16 rounded-[3px] ring-1 ring-black/5' },
  argTypes: {
    photo: { control: false },
    style: { control: false },
    aspect: { control: { type: 'range', min: 0.4, max: 2.5, step: 0.01 } },
    crop: { control: 'object' },
    className: { control: 'text' },
  },
}

export const Thumbnail = {}

export const Sizes = {
  name: 'Sizes (32 · 36 · 48 · 64px)',
  render: (args) => (
    <div className="flex items-end gap-3">
      {['h-8', 'h-9', 'h-12', 'h-16'].map((h) => (
        <div key={h} className="space-y-1 text-center">
          <CroppedImage {...args} className={`${h} rounded-[3px] ring-1 ring-black/5`} />
          <p className="text-12-r text-type-2">{h}</p>
        </div>
      ))}
    </div>
  ),
}

export const Zoomed = {
  name: 'Zoomed and panned crop',
  args: { crop: { zoom: 2, ox: 0.2, oy: -0.15 } },
}

export const Landscape = {
  name: 'Landscape frame',
  args: { photo: getPhoto(landscapeIds[0] ?? photoIds[0]), aspect: cellAspect(framed, LINES.framed.variant, 'landscape') },
}

export const Square = {
  name: 'Square frame',
  args: { aspect: 1 },
}

export const HiRes = {
  name: 'Full size (hi), fluid width',
  args: { hi: true, className: 'w-[280px] rounded-xl' },
}

export const Loading = {
  name: 'Loading (placeholder)',
  args: { photo: { ...photo, src: 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', thumb: 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7' } }, // transparent pixel: the placeholder shows
}
