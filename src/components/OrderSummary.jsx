import { useState } from 'react'
import { Tag, X } from '@phosphor-icons/react'
import { useStore } from '../state/store'
import { couponLabel, findCoupon } from '../data/campaigns'
import { lineSubtotal } from '../lib/pricing'
import { money } from '../lib/utils'
import { LineThumb, lineParts, lineTitle, PartSummary } from './CartBits'
import { Button, Field, IconButton, useIsPhone } from './ui'

export function PromoField() {
  const { promo, dispatch } = useStore()
  const [code, setCode] = useState('')
  const [err, setErr] = useState('')
  const phone = useIsPhone()
  if (promo)
    return (
      <div className="flex items-center justify-between rounded-lg bg-surface-2 px-3 py-2 text-13-r">
        <span className="flex items-center gap-1.5 font-medium">
          <Tag size={16} /> {promo} · {couponLabel(findCoupon(promo)) || 'applied'}
        </span>
        <IconButton variant="ghost" size={phone ? 'lg' : 'sm'} icon={X} label="Remove code" onClick={() => dispatch({ type: 'promo', value: null })} />
      </div>
    )
  const apply = (e) => {
    e.preventDefault()
    const c = code.trim().toUpperCase()
    if (findCoupon(c)) {
      dispatch({ type: 'promo', value: c })
      setErr('')
    } else setErr('That code isn’t valid')
  }
  return (
    <form onSubmit={apply}>
      <div className="flex items-start gap-2">
        <Field
          size="md"
          value={code}
          onChange={(e) => { setCode(e.target.value.toUpperCase()); setErr('') }}
          placeholder="Discount code"
          aria-label="Discount code"
          error={err || undefined}
          className="flex-1"
        />
        <Button size="xl" type="submit" variant="secondary" corner="rounded">
          Apply
        </Button>
      </div>
    </form>
  )
}

/** `order` (a snapshot with `totals`, `promo`, `shipped`) replaces the live cart, for a placed order. */
export function Totals({ showShipping = true, order }) {
  const store = useStore()
  const { totals, promo, shipped } = order ?? store
  const row = (l, v, cls = '') => (
    <div className={`flex items-center justify-between ${cls}`}>
      <span className="text-type-2">{l}</span>
      <span>{v}</span>
    </div>
  )
  return (
    <div className="space-y-2 text-14-r">
      {row('Subtotal', money(totals.subtotal))}
      {promo && (totals.promoShip && !totals.promoOff
        ? row(`Code (${promo})`, 'Free shipping', '[&>span:last-child]:text-type-success')
        : row(`Discount (${promo})`, `−${money(totals.promoOff)}`, '[&>span:last-child]:text-type-success'))}
      {!shipped ? row('Delivery', 'Instant download') : showShipping ? row('Shipping', totals.ship ? money(totals.ship) : 'Free') : row('Shipping', 'Calculated next')}
      {row('Estimated tax', money(totals.tax))}
      <div className="flex items-center justify-between border-t border-border pt-3 text-16-sb">
        <span>Total</span>
        <span>{money(showShipping ? totals.total : totals.total - totals.ship)}</span>
      </div>
      {totals.savings + totals.promoOff > 0 && (
        <p className="flex items-center justify-center gap-1.5 rounded-lg bg-success-bg py-2 text-13-r text-type-success">
          <Tag size={16} /> You’re saving {money(totals.savings + totals.promoOff)} on this order
        </p>
      )}
    </div>
  )
}

/** One line of an order: thumbnail, title and price, then a summary per part. Shared with `OrderConfirmation`. */
export function SummaryLine({ line, size = 'sm' }) {
  return (
    <div className={size === 'lg' ? 'flex items-center gap-4' : 'flex gap-3'}>
      <LineThumb line={line} className={size === 'lg' ? 'w-16 shrink-0 overflow-hidden rounded-xl' : 'w-14 shrink-0 overflow-hidden rounded-lg'} />
      <div className="min-w-0 flex-1 text-13-r">
        <div className="flex justify-between gap-2">
          <p className="text-13-m">{lineTitle(line)}</p>
          <p className="tabular-nums">{money(lineSubtotal(line))}</p>
        </div>
        {lineParts(line).map((p, i) => (
          <p key={i} className="text-12-r text-type-2">
            <PartSummary part={p} />
          </p>
        ))}
      </div>
    </div>
  )
}

export default function OrderSummary({ children }) {
  const { lines } = useStore()
  return (
    <div className="rounded-2xl border border-border bg-surface-1 p-5">
      <p className="mb-4 text-16-sb">Order summary</p>
      <div className="max-h-[320px] space-y-3 overflow-y-auto pr-1">
        {lines.map((l) => (
          <SummaryLine key={l.id} line={l} />
        ))}
      </div>
      <div className="mt-5 space-y-4 border-t border-border pt-5">{children}</div>
    </div>
  )
}
