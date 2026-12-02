import ProductCard from '../../components/ProductCard'
import { productById, products, customWithImage } from './fixtures'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/store/ProductCard.md?raw'

export default {
  title: 'Store/ProductCard',
  component: ProductCard,
  parameters: specDocs(spec),
  args: { product: productById.canvas },
  argTypes: { product: { control: 'select', options: products.map((x) => x.id), mapping: productById } },
  render: (args) => <div className="max-w-[320px]"><ProductCard {...args} /></div>,
}

export const Default = { name: 'Default (with swatches)' }
export const WithBadge = { name: 'With badge and swatches', args: { product: productById['framed-print'] } }
export const BadgeNoSwatches = { name: 'With badge, no swatches', args: { product: productById.metal } }
export const Plain = { name: 'No badge, no swatches', args: { product: productById['fine-art-print'] } }
export const Digital = { args: { product: productById['digital-gallery'] } }
export const UploadedImage = { name: 'Uploaded image', args: { product: customWithImage } }

export const Grid = {
  name: 'Shop grid',
  render: () => (
    <div className="grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4">
      {products.map((p) => <ProductCard key={p.id} product={p} />)}
    </div>
  ),
  decorators: [(Story) => <div className="max-w-[1200px]"><Story /></div>],
}

export const Phone = {
  name: 'Phone grid',
  globals: { viewport: { value: 'phone' } },
  render: Grid.render,
}
