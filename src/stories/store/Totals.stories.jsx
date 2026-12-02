import { Totals } from '../../components/OrderSummary'
import { withCart } from './CartSeed'
import { CARTS, LINES } from './fixtures'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/store/Totals.md?raw'

export default {
  title: 'Store/Totals',
  component: Totals,
  parameters: specDocs(spec),
  args: { showShipping: true },
  argTypes: { showShipping: { control: 'boolean' } },
  render: (args) => (
    <div className="max-w-[360px] rounded-2xl border border-border bg-surface-1 p-5">
      <Totals {...args} />
    </div>
  ),
}

export const ShippingShown = { name: 'Ships, fee shown', decorators: [withCart({ lines: [LINES.framed, LINES.prints] })] }
export const ShippingLater = { name: 'Ships, fee calculated next', args: { showShipping: false }, decorators: [withCart({ lines: [LINES.framed, LINES.prints] })] }
export const FreeShipping = { name: 'Free shipping (studio pickup)', decorators: [withCart({ lines: [LINES.framed, LINES.prints], shipping: 'pickup' })] }
export const PromoApplied = { name: 'With promo applied', decorators: [withCart({ lines: [LINES.framed, LINES.prints], promo: 'LEXIE10' })] }
export const PackageSavings = { name: 'With package savings', decorators: [withCart({ lines: CARTS.withPackage })] }
export const SavingsAndPromo = { name: 'Package savings and promo', decorators: [withCart({ lines: CARTS.withPackage, promo: 'LEXIE10', shipping: 'express' })] }
export const FilesOnly = { name: 'Files only (instant download)', decorators: [withCart({ lines: CARTS.filesOnly })] }
export const Empty = { name: 'Empty cart', decorators: [withCart({ lines: [] })] }
