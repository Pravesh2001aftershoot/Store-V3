import CartDrawer from '../../components/CartDrawer'
import { Button } from '../../components/ui'
import { useStore } from '../../state/store'
import { withCart } from './CartSeed'
import { CARTS, LINES } from './fixtures'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/store/CartDrawer.md?raw'

/** The drawer is open on load; closing it leaves a button to open it again. */
function Demo() {
  const { setDrawer } = useStore()
  return (
    <div className="min-h-screen p-6">
      <Button size="xl" onClick={() => setDrawer(true)} className="max-sm:w-full">Open cart</Button>
      <CartDrawer />
    </div>
  )
}

export default {
  title: 'Store/CartDrawer',
  component: CartDrawer,
  parameters: { ...specDocs(spec), layout: 'fullscreen', docs: { ...specDocs(spec).docs, story: { inline: false, height: '600px' } } },
  render: () => <Demo />,
}

export const WithLines = { name: 'With lines', decorators: [withCart({ lines: CARTS.mixed, drawer: true })] }
/** Per-photo products are one line per image; the same image three times is one line with a quantity of 3. */
export const Quantities = {
  name: 'One line per image, with quantity',
  decorators: [withCart({ lines: [{ ...LINES.framed, photos: [0, 1, 2].map(() => ({ ...LINES.framed.photos[0] })) }, LINES.files], drawer: true })],
}
export const WithPackageSavings = { name: 'With package savings', decorators: [withCart({ lines: CARTS.withPackage, drawer: true })] }
export const FilesOnly = { name: 'Files only (no Edit on whole gallery)', decorators: [withCart({ lines: CARTS.filesOnly, drawer: true })] }
export const LongCart = { name: 'Long cart (scrolls)', decorators: [withCart({ lines: CARTS.long, drawer: true })] }
export const Empty = { name: 'Empty cart', decorators: [withCart({ lines: [], drawer: true })] }

export const Phone = {
  name: 'Phone (full screen, stacked buttons)',
  globals: { viewport: { value: 'phone' } },
  decorators: [withCart({ lines: [LINES.heirloomPackage, LINES.framed], drawer: true })],
}

export const PhoneEmpty = {
  name: 'Phone, empty cart',
  globals: { viewport: { value: 'phone' } },
  decorators: [withCart({ lines: [], drawer: true })],
}
