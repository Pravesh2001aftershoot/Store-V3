import { CheckCircle, ArrowRight } from '@phosphor-icons/react'
import CheckoutShell from '../../components/CheckoutShell'
import { Button, Field } from '../../components/ui'
import { withCart } from './CartSeed'
import { CARTS } from './fixtures'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/store/CheckoutShell.md?raw'

/** Stand-in page content, in the shape of Checkout.jsx / Payment.jsx. */
function Details() {
  return (
    <div className="space-y-4">
      <h1 className="text-36-sb">Checkout</h1>
      <div className="space-y-4 rounded-2xl border border-border bg-surface-1 p-5">
        <p className="text-16-sb">Contact</p>
        <Field label="Email" type="email" placeholder="you@example.com" />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="First name" />
          <Field label="Last name" />
        </div>
      </div>
      <Button size="2xl" icon={ArrowRight} iconPosition="right" interaction="slide" className="max-sm:w-full">Continue to payment</Button>
    </div>
  )
}

function Payment() {
  return (
    <div className="space-y-4">
      <h1 className="text-36-sb">Payment</h1>
      <div className="space-y-4 rounded-2xl border border-border bg-surface-1 p-5">
        <Field label="Card number" placeholder="1234 1234 1234 1234" />
        <div className="grid grid-cols-2 gap-4">
          <Field label="Expiry" placeholder="MM / YY" />
          <Field label="CVC" placeholder="123" />
        </div>
      </div>
      <Button size="2xl" className="max-sm:w-full">Pay now</Button>
    </div>
  )
}

function Paid() {
  return (
    <div className="mx-auto max-w-[560px] rounded-2xl border border-border bg-surface-1 p-6 text-center md:p-8">
      <CheckCircle size={24} className="mx-auto text-type-success" />
      <h1 className="mt-4 text-24-m">Thank you, your order is placed</h1>
      <p className="mt-2 text-14-r text-type-2">We’ve emailed your receipt.</p>
    </div>
  )
}

const PAGES = { 0: Details, 1: Details, 2: Payment, 3: Paid }

export default {
  title: 'Store/CheckoutShell',
  component: CheckoutShell,
  parameters: { ...specDocs(spec), layout: 'fullscreen', docs: { ...specDocs(spec).docs, story: { inline: false, height: '760px' } } },
  args: { step: 1, summary: true },
  argTypes: { step: { control: 'inline-radio', options: [0, 1, 2, 3] }, summary: { control: 'boolean' }, children: { control: false } },
  render: (args) => {
    const Page = PAGES[args.step]
    return <CheckoutShell {...args}><Page /></CheckoutShell>
  },
  decorators: [withCart({ lines: CARTS.withPackage })],
}

export const DetailsStep = { name: 'Details step (with summary)' }
export const PaymentStep = { name: 'Payment step', args: { step: 2 } }
export const PromoApplied = { name: 'Payment step, promo applied', args: { step: 2 }, decorators: [withCart({ lines: CARTS.withPackage, promo: 'LEXIE10' })] }
export const PaidStep = { name: 'Paid (no summary)', args: { step: 3, summary: false } }
export const FilesOnly = { name: 'Files only cart', decorators: [withCart({ lines: CARTS.filesOnly })] }
export const EmptyCart = { name: 'Empty cart', decorators: [withCart({ lines: [] })] }
export const Tablet = { name: 'Tablet (one column, steps shown)', globals: { viewport: { value: 'tablet' } } }
export const Phone = { name: 'Phone (no steps, summary below)', globals: { viewport: { value: 'phone' } } }
