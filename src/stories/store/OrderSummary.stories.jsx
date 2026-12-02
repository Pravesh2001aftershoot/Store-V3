import OrderSummary, { Totals } from '../../components/OrderSummary'
import { withCart } from './CartSeed'
import { CARTS } from './fixtures'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/store/OrderSummary.md?raw'

export default {
  title: 'Store/OrderSummary',
  component: OrderSummary,
  parameters: specDocs(spec),
  argTypes: { children: { control: false } },
  render: () => (
    <div className="max-w-[400px]">
      <OrderSummary>
        <Totals showShipping />
      </OrderSummary>
    </div>
  ),
}

export const Default = { decorators: [withCart({ lines: CARTS.mixed })] }
export const WithPackage = { name: 'With a package and savings', decorators: [withCart({ lines: CARTS.withPackage })] }
export const Overflow = { name: 'Overflow (list scrolls)', decorators: [withCart({ lines: CARTS.long })] }
export const Empty = { name: 'Empty cart', decorators: [withCart({ lines: [] })] }
export const NoChildren = {
  name: 'Lines only (no children)',
  render: () => <div className="max-w-[400px]"><OrderSummary /></div>,
  decorators: [withCart({ lines: CARTS.mixed })],
}
export const Phone = {
  globals: { viewport: { value: 'phone' } },
  render: () => <OrderSummary><Totals showShipping /></OrderSummary>,
  decorators: [withCart({ lines: CARTS.withPackage })],
}
