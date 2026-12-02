import { ProductImage } from '../../components/ProductMockup'
import { productById, products, customWithImage } from './fixtures'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/store/ProductImage.md?raw'

export default {
  title: 'Store/ProductImage',
  component: ProductImage,
  parameters: specDocs(spec),
  args: { product: productById['framed-print'], className: '' },
  argTypes: { product: { control: 'select', options: products.map((x) => x.id), mapping: productById }, className: { control: 'text' } },
  decorators: [(Story) => <div className="max-w-[320px] overflow-hidden rounded-2xl"><Story /></div>],
}

export const Mockup = { name: 'Mockup (delivered product)' }
export const DigitalMockup = { name: 'Mockup (digital)', args: { product: productById['digital-download'] } }
export const Uploaded = { name: 'Uploaded image (custom product)', args: { product: customWithImage } }
export const Loading = {
  name: 'Loading (uploaded image)',
  args: { product: { ...customWithImage, images: [{ ...customWithImage.images[0], src: 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7' }] } }, // transparent pixel: the surface-2 placeholder shows
}
