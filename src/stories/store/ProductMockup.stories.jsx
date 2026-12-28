import ProductMockup from '../../components/ProductMockup'
import { defaultVariant } from '../../lib/pricing'
import { productById, products, customPlain, customToned, entries, landscapeIds, entry } from './fixtures'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/store/ProductMockup.md?raw'

const p = (id) => productById[id]
const v = (product, overrides) => defaultVariant(product, overrides)

export default {
  title: 'Store/ProductMockup',
  component: ProductMockup,
  parameters: specDocs(spec),
  args: { product: p('framed-print'), scene: true, zoom: 1, className: '' },
  argTypes: {
    product: { control: 'select', options: products.map((x) => x.id), mapping: productById },
    variant: { control: 'object' },
    items: { control: false },
    scene: { control: 'boolean' },
    zoom: { control: { type: 'range', min: 1, max: 3, step: 0.1 } },
    shot: { control: 'select', options: [undefined, 'pair', 'corner', 'back'] },
    className: { control: 'text' },
  },
  render: (args) => <div className="max-w-[360px]"><ProductMockup {...args} /></div>,
}

// Framed Print has WHCC product photos (data/vendorScenes.js): the client's photo is painted into them.
export const Frame = { name: 'WHCC scene (Framed Print, Natural, no mat)' }
export const FrameWithMat = { name: 'WHCC scene (Walnut, white mat, 16 × 20")', args: { variant: v(p('framed-print'), { frame: 'walnut', mat: 'white', size: '16x20' }) } }
export const SceneShots = {
  name: 'WHCC extra shots (shot: pair · corner · back)',
  render: (args) => (
    <div className="grid grid-cols-3 gap-3">
      {['pair', 'corner', 'back'].map((id) => (
        <div key={id} className="space-y-1">
          <ProductMockup {...args} variant={v(p('framed-print'), { mat: 'white' })} shot={id} className="aspect-square rounded-xl" />
          <p className="text-12-r text-type-2">{id}</p>
        </div>
      ))}
    </div>
  ),
  decorators: [(Story) => <div className="max-w-[720px]"><Story /></div>],
}
export const FrameCss = { name: 'Frame drawn in CSS (Framed Print, scene off)', args: { scene: false, variant: v(p('framed-print'), { frame: 'walnut', mat: 'white' }), className: 'bg-surface-2' } }
export const DeskFrame = { name: 'Frame on a table (Desk Frame)', args: { product: p('desk-frame') } }
export const Canvas = { name: 'Canvas (0.75" Gallery, Mirror edge)', args: { product: p('canvas') } }
export const CanvasThick = { name: 'Canvas (1.5" Thick, Black edge)', args: { product: p('canvas'), variant: v(p('canvas'), { depth: 'thick', edge: 'black' }) } }
export const Metal = { name: 'Metal (gloss)', args: { product: p('metal') } }
export const MetalSatin = { name: 'Metal (satin)', args: { product: p('metal'), variant: v(p('metal'), { finish: 'satin' }) } }
export const Triptych = { args: { product: p('triptych') } }
export const TriptychNatural = { name: 'Triptych (Natural Oak)', args: { product: p('triptych'), variant: v(p('triptych'), { frame: 'natural-oak' }) } }
export const Album = { name: 'Album (Charcoal Linen)', args: { product: p('heirloom-album') } }
export const AlbumIvory = { name: 'Album (Ivory Leather)', args: { product: p('heirloom-album'), variant: v(p('heirloom-album'), { cover: 'ivory-leather' }) } }
export const Photobook = { name: 'Photo book (Photo wrap)', args: { product: p('layflat-book') } }
export const PhotobookLinen = { name: 'Photo book (Linen)', args: { product: p('layflat-book'), variant: v(p('layflat-book'), { cover: 'linen' }) } }
export const Print = { name: 'Print (borderless)', args: { product: p('fine-art-print') } }
export const PrintBorder = { name: 'Print (white border)', args: { product: p('fine-art-print'), variant: v(p('fine-art-print'), { border: 'white' }) } }
export const Acrylic = { name: 'Acrylic (0.75")', args: { product: p('acrylic-block') } }
export const AcrylicThick = { name: 'Acrylic (1")', args: { product: p('acrylic-block'), variant: v(p('acrylic-block'), { thickness: '1' }) } }
export const Digital = { name: 'Digital Download', args: { product: p('digital-download') } }
export const DigitalGallery = { name: 'Whole Gallery Download', args: { product: p('digital-gallery') } }
export const PhotoOnly = { name: 'Photo only (custom product)', args: { product: customPlain } }
export const Tones = {
  name: 'Photo tones (custom option)',
  render: (args) => (
    <div className="grid grid-cols-3 gap-3">
      {customToned.options[1].values.map((t) => (
        <div key={t.id} className="space-y-1">
          <ProductMockup {...args} product={customToned} variant={v(customToned, { tone: t.id })} className="aspect-square rounded-xl" />
          <p className="text-12-r text-type-2">{t.label}</p>
        </div>
      ))}
    </div>
  ),
  decorators: [(Story) => <div className="max-w-[560px]"><Story /></div>],
}

export const Sizes = {
  name: 'Size re-cuts the mat opening (WHCC scene)',
  render: (args) => (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {p('framed-print').options[0].values.map((s) => (
        <div key={s.id} className="space-y-1">
          <ProductMockup {...args} product={p('framed-print')} variant={v(p('framed-print'), { size: s.id, mat: 'white' })} className="aspect-square rounded-xl" />
          <p className="text-12-r text-type-2">{s.label}</p>
        </div>
      ))}
    </div>
  ),
  decorators: [(Story) => <div className="max-w-[880px]"><Story /></div>],
}

export const ClientPhotos = {
  name: "Client's photos and crop (landscape)",
  args: { product: p('canvas'), items: [entry(p('canvas'), landscapeIds[0], { zoom: 1.4, ox: 0.1, oy: 0 })] },
}
export const TriptychPhotos = { name: "Triptych with client's photos", args: { product: p('triptych'), items: entries(p('triptych'), 3, 9) } }
export const Zoomed = { name: 'Zoomed (Detail view, 2.1×)', args: { zoom: 2.1 } }
export const NoScene = { name: 'No scene', args: { product: p('digital-download'), scene: false, className: 'aspect-square rounded-xl bg-surface-2' } }
export const Narrow = {
  name: 'Narrow digital (no file pill)',
  args: { product: p('digital-download'), className: 'aspect-square rounded-xl' },
  render: (args) => <div className="w-[120px]"><ProductMockup {...args} /></div>,
}
export const Thumbnails = {
  name: 'Thumbnail sizes (56 · 84 · 128px)',
  render: (args) => (
    <div className="flex items-end gap-3">
      <ProductMockup {...args} className="aspect-square w-14 rounded-xl" />
      <ProductMockup {...args} className="aspect-square w-[84px] rounded-lg" />
      <ProductMockup {...args} className="aspect-square w-32 rounded-xl" />
    </div>
  ),
}
