import ProductScene from '../../components/ProductScene'
import { VENDOR_SCENES } from '../../data/vendorScenes'
import { TONE_FILTER } from '../../lib/looks'
import { photoIds, landscapeIds } from './fixtures'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/store/ProductScene.md?raw'

const set = VENDOR_SCENES['framed-print']
const scenes = {
  natural: set.main['natural-oak'],
  walnut: set.main.walnut,
  ...Object.fromEntries(set.more.map((x) => [x.id, x])),
  ...Object.fromEntries(Object.entries(set.sizes).map(([id, x]) => [`size ${id}`, x])),
}

export default {
  title: 'Store/ProductScene',
  component: ProductScene,
  parameters: specDocs(spec),
  args: { scene: scenes.natural, photos: [{ photoId: 'p1043' }, { photoId: 'p91' }], aspect: 0.8, mat: true },
  argTypes: {
    scene: { control: 'select', options: Object.keys(scenes), mapping: scenes },
    photos: { control: 'object' },
    aspect: { control: { type: 'range', min: 0.5, max: 1.6, step: 0.01 } },
    mat: { control: 'boolean' },
    filter: { control: 'text' },
    className: { control: false },
  },
  render: (args) => (
    <div className="relative aspect-square max-w-[420px] overflow-hidden rounded-xl bg-surface-2">
      <ProductScene {...args} />
    </div>
  ),
}

export const Natural = { name: 'Natural frame, white mat (8 × 10")' }
export const Walnut = { name: 'Walnut frame, white mat', args: { scene: scenes.walnut } }
export const NoMat = { name: 'No mat (photo fills the frame)', args: { scene: scenes.walnut, mat: false } }
export const Pair = { name: 'Two frames (the back one partly hidden)', args: { scene: scenes.pair } }
export const Landscape = { name: 'Landscape photo (opening re-cut 5:4)', args: { photos: [{ photoId: landscapeIds[0] }], aspect: 1.25 } }
export const Crop = { name: "Client's crop (zoom 1.6, moved right)", args: { photos: [{ photoId: photoIds[3], crop: { zoom: 1.6, ox: 0.15, oy: 0 } }] } }
export const Tone = { name: 'Photo tone (B&W filter)', args: { filter: TONE_FILTER.bw } }
export const Ratios = {
  name: 'Opening per print ratio (2:3 · 4:5 · 11:14 · 1:1)',
  render: (args) => (
    <div className="grid max-w-[880px] grid-cols-4 gap-3">
      {[2 / 3, 0.8, 11 / 14, 1].map((a) => (
        <div key={a} className="relative aspect-square overflow-hidden rounded-xl bg-surface-2">
          <ProductScene {...args} aspect={a} />
        </div>
      ))}
    </div>
  ),
}
export const SizeInHand = {
  name: 'Print in a hand, per size (8 × 10 · 11 × 14 · 16 × 20 · 20 × 30)',
  render: (args) => (
    <div className="grid max-w-[880px] grid-cols-4 gap-3">
      {Object.entries(set.sizes).map(([id, sc]) => (
        <div key={id} className="relative aspect-square overflow-hidden rounded-xl bg-surface-2">
          {/* A bare print fills the sheet whatever the aspect; any portrait aspect keeps it upright. */}
          <ProductScene {...args} scene={sc} aspect={0.8} />
        </div>
      ))}
    </div>
  ),
}
export const SizeLandscape = {
  name: 'Print in a hand, landscape (the shot turns 90°)',
  args: { scene: set.sizes['16x20'], photos: [{ photoId: landscapeIds[0] }], aspect: 1.25 },
}
export const PlainShot = { name: 'Shot with no slots (corner detail)', args: { scene: scenes.corner } }
