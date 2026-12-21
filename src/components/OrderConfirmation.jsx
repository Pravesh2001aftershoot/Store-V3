import { motion } from 'framer-motion'
import { Check } from '@phosphor-icons/react'
import { BottomCTA, CollapsibleCard, useIsPhone } from './ui'
import { SummaryLine, Totals } from './OrderSummary'
import { money, plural } from '../lib/utils'

const ease = [0.22, 1, 0.36, 1]

/** "Dec 4, 2026" */
export const orderDate = (iso) => new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })

/**
 * The end of checkout, for Pay online and Pay offline alike. A thank-you column with the client's
 * details and the `actions` on the left, a receipt card on the right (order number, date, the lines
 * bought and a collapsible Price summary). Reads nothing from the cart: `order` is a snapshot taken
 * as the order was placed, because the cart is emptied right after.
 *
 * `order`: { number, placedAt, method: 'online' | 'offline', email, name, phone, address, delivery,
 *            shipped, lines, totals, promo }
 */
export default function OrderConfirmation({ order, note, actions }) {
  const phone = useIsPhone()
  const offline = order.method === 'offline'
  const details = [
    ['Name', order.name],
    ['Email', order.email],
    order.shipped ? ['Ship to', order.address] : ['Delivery', 'Instant download in your gallery'],
    order.shipped && ['Delivery', order.delivery],
    ['Phone', order.phone],
    ['Payment', offline ? 'Pay your photographer directly' : 'Paid online'],
  ].filter((r) => r && r[1])

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_440px] lg:grid-rows-[auto_1fr] lg:gap-x-16 lg:gap-y-8">
      {/* Thank you + details */}
      <div className="lg:col-start-1 lg:row-start-1 lg:pt-10">
        <h1 className="text-36-sb md:text-48-sb">Thank you for your order!</h1>
        <p className="mt-3 text-16-r text-type-1">
          We’ve emailed your {offline ? 'order details' : 'receipt'} to <span className="text-type-0">{order.email}</span>
        </p>
        <div className="mt-8 border-t border-border pt-8">
          <h2 className="text-20-m">Your details</h2>
          <dl className="mt-5 space-y-3.5 text-14-r">
            {details.map(([k, v]) => (
              <div key={k} className="grid grid-cols-[96px_minmax(0,1fr)] gap-4 sm:grid-cols-[128px_minmax(0,1fr)]">
                <dt className="text-14-m text-type-0">{k}</dt>
                <dd className="break-words text-type-1">{v}</dd>
              </div>
            ))}
          </dl>
          {note && <p className="mt-6 rounded-xl bg-surface-2 p-4 text-13-r text-type-1">{note}</p>}
        </div>
      </div>

      {/* Receipt card */}
      <section className="rounded-2xl border border-border bg-surface-1 p-5 md:p-8 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-start">
        <div className="text-center">
          <motion.span
            initial={{ scale: 0.4, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.35, ease }}
            className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-success text-static-white"
          >
            <Check size={24} weight="bold" />
          </motion.span>
          <p className="mt-4 text-24-m">{offline ? 'Order placed' : 'Order confirmed'}</p>
          <p className="mt-1 text-13-r tabular-nums text-type-2">
            {offline ? `${money(order.totals.total)} to pay your photographer` : `Paid ${money(order.totals.total)}`}
          </p>
        </div>

        <div className="mt-6 border-b border-border pb-4">
          <p className="text-16-sb">Order #{order.number}</p>
          <p className="mt-1 text-14-r text-type-2">{orderDate(order.placedAt)}</p>
        </div>

        <p className="mt-4 text-14-m">{plural(order.lines.length, 'item')}</p>
        <div className="mt-3 max-h-[360px] space-y-3 overflow-y-auto pr-1">
          {order.lines.map((l) => (
            <SummaryLine key={l.id} line={l} size="lg" />
          ))}
        </div>

        <CollapsibleCard flush title="Price summary" className="mt-4 border-t border-border">
          <Totals order={order} />
        </CollapsibleCard>

        <p className="mt-4 text-center text-12-r text-type-3">Didn’t get the email? Check your spam or junk folder.</p>
      </section>

      {/* Actions: under the details on tablet and desktop; on phones, the fixed bottom bar */}
      {actions && !phone && <div className="flex gap-3 lg:col-start-1 lg:row-start-2 lg:self-start">{actions}</div>}
      {actions && <BottomCTA portal>{actions}</BottomCTA>}
    </div>
  )
}
