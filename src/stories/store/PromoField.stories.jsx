import { PromoField } from '../../components/OrderSummary'
import { withCart } from './CartSeed'
import { CARTS } from './fixtures'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/store/PromoField.md?raw'

/** Types a code the way a user would, then presses Apply. */
const submit = (code) => async ({ canvasElement }) => {
  const input = canvasElement.querySelector('input')
  const setValue = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set
  setValue.call(input, code)
  input.dispatchEvent(new Event('input', { bubbles: true }))
  await new Promise((r) => setTimeout(r, 0))
  canvasElement.querySelector('button[type="submit"]').click()
}

export default {
  title: 'Store/PromoField',
  component: PromoField,
  parameters: specDocs(spec),
  render: () => (
    <div className="max-w-[360px] space-y-2">
      <PromoField />
      <p className="text-12-r text-type-3">Try LEXIE10.</p>
    </div>
  ),
}

export const Entry = { decorators: [withCart({ lines: CARTS.mixed })] }
export const InvalidCode = { name: 'Invalid code', decorators: [withCart({ lines: CARTS.mixed })], play: submit('SUMMER') }
export const Applied = { name: 'Code applied', decorators: [withCart({ lines: CARTS.mixed, promo: 'LEXIE10' })] }
export const Phone = {
  name: 'Phone (field and Apply side by side)',
  globals: { viewport: { value: 'phone' } },
  decorators: [withCart({ lines: CARTS.mixed })],
}
