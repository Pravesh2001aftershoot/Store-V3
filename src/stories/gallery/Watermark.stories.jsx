import { useEffect, useState } from 'react'
import Watermark from '../../components/Watermark'
import { useBrandKits } from '../../data/brandKits'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/gallery/Watermark.md?raw'
import { photos, withGallery } from './fixtures'

const photo = photos.find((p) => p.w > p.h) ?? photos[0]

/** A photo under the default brand kit's watermark. Story controls seed the kit. */
function Demo({ where, ...w }) {
  const brand = useBrandKits()
  const [ready, setReady] = useState(false)
  useEffect(() => {
    brand.edit(brand.defaultId, 'watermark', { on: true, kind: 'text', text: '© Esteban Gill', grid: true, view: true, ...w })
    setReady(true)
  }, [JSON.stringify(w)]) // eslint-disable-line react-hooks/exhaustive-deps
  if (!ready) return null
  return (
    <div className="relative w-[480px] max-w-full overflow-hidden rounded-xl" style={{ aspectRatio: `${photo.w} / ${photo.h}` }}>
      <img src={photo.thumb ?? photo.src} alt="" className="h-full w-full object-cover" />
      <Watermark where={where} />
    </div>
  )
}

export default {
  title: 'Gallery/Watermark',
  component: Watermark,
  decorators: [withGallery],
  parameters: specDocs(spec),
  args: { where: 'grid', position: 'bottom-right', size: 30, opacity: 60, rotation: 0, flipH: false, flipV: false, margin: 4, color: 'white' },
  argTypes: {
    where: { control: 'inline-radio', options: ['grid', 'view'] },
    position: { control: 'select', options: ['top-left', 'top-center', 'top-right', 'middle-left', 'middle-center', 'middle-right', 'bottom-left', 'bottom-center', 'bottom-right'], description: 'Story only: the kit’s setting' },
    size: { control: { type: 'range', min: 5, max: 80 } },
    opacity: { control: { type: 'range', min: 5, max: 100 } },
    rotation: { control: { type: 'range', min: -180, max: 180 } },
    flipH: { control: 'boolean' }, flipV: { control: 'boolean' },
    margin: { control: { type: 'range', min: 0, max: 15 } },
    color: { control: 'inline-radio', options: ['white', 'black'] },
    className: { control: false }, style: { control: false }, studio: { control: false },
  },
  render: (args) => <Demo {...args} />,
}

export const Corner = {}
export const Centered = { args: { position: 'middle-center', size: 50, opacity: 40 } }
export const Rotated = { args: { position: 'middle-center', rotation: -25, size: 50 } }
export const Flipped = { args: { flipH: true, rotation: 12 } }
