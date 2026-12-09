import { Link } from 'react-router-dom'
import { DownloadSimple, ArrowRight } from '@phosphor-icons/react'
import OrderConfirmation from '../../components/OrderConfirmation'
import CheckoutShell from '../../components/CheckoutShell'
import { Button } from '../../components/ui'
import { lineSubtotal } from '../../lib/pricing'
import { CARTS } from './fixtures'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/store/OrderConfirmation.md?raw'

/** An order snapshot in the shape Payment.jsx takes it, from a fixture cart. */
const makeOrder = (lines, { method = 'online', shipped = true, promo = null } = {}) => {
  const withIds = lines.map((l, i) => ({ ...l, id: `line-${i}` }))
  const subtotal = withIds.reduce((s, l) => s + lineSubtotal(l), 0)
  const promoOff = promo ? Math.round(subtotal * 0.1) : 0
  const ship = shipped ? 12 : 0
  const tax = Math.round((subtotal - promoOff) * 0.0825 * 100) / 100
  return {
    number: '123456789',
    placedAt: '2026-12-04T10:00:00.000Z',
    method,
    email: 'lexie@example.com',
    name: 'Lexie Taylor',
    phone: '(555) 201-4410',
    address: shipped ? '24 Orchard Lane, Apt 3, Austin, TX 78701' : null,
    delivery: shipped ? 'Standard · 7–10 business days' : null,
    shipped,
    lines: withIds,
    promo,
    totals: { subtotal, savings: 0, promoOff, ship, tax, total: subtotal - promoOff + ship + tax },
  }
}

const back = (primary = true) => (
  <Button as={Link} to="/g/demo" size="2xl" variant={primary ? 'default' : 'outline'} icon={ArrowRight} iconPosition={primary ? 'right' : 'none'} interaction="slide">Continue to gallery</Button>
)

export default {
  title: 'Store/OrderConfirmation',
  component: OrderConfirmation,
  parameters: { ...specDocs(spec), layout: 'fullscreen' },
  argTypes: { order: { control: false }, actions: { control: false } },
  render: (args) => (
    <CheckoutShell step={3} summary={false}>
      <OrderConfirmation {...args} />
    </CheckoutShell>
  ),
}

export const PaidOnline = {
  name: 'Paid online (prints)',
  args: {
    order: makeOrder(CARTS.withPackage, { promo: 'LEXIE10' }),
    note: 'Your photographer checks your prints before they go to the lab. We’ll email you when they ship.',
    actions: back(),
  },
}
export const PlacedOffline = {
  name: 'Placed offline',
  args: {
    order: makeOrder(CARTS.mixed, { method: 'offline' }),
    note: 'Pay $X to your photographer directly. Your order goes ahead, and any downloads unlock, once they mark it paid.',
    actions: back(),
  },
}
export const FilesWithDownload = {
  name: 'Files paid online (with Download)',
  args: {
    order: makeOrder([CARTS.filesOnly[0]], { shipped: false }),
    note: 'Your downloads are unlocked. Save them here or from your gallery, any time.',
    actions: (
      <>
        {back(false)}
        <Button size="2xl" icon={DownloadSimple}>Download 3 photos</Button>
      </>
    ),
  },
}
export const Phone = { ...FilesWithDownload, name: 'Phone (stacked, receipt before actions)', globals: { viewport: { value: 'phone' } } }
