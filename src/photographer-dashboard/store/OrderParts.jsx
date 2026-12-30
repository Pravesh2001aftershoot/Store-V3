import { CreditCard, Money, PaypalLogo, StripeLogo } from '@phosphor-icons/react'
import { Badge } from '../../components/ui'
import { cn } from '../../lib/utils'
import { LINE_STATUSES, METHODS, statusOf } from './orders'

// Small pieces shared by the Orders list and an order's screen.

const METHOD_ICONS = { stripe: StripeLogo, square: CreditCard, paypal: PaypalLogo, cash: Money }

/** How the client paid: a 16px icon and the name ("Stripe", "Square", "PayPal", "Cash"). */
export function MethodLabel({ method, className }) {
  const Icon = METHOD_ICONS[method] ?? CreditCard
  return (
    <span className={cn('inline-flex min-w-0 items-center gap-1.5', className)}>
      <Icon size={16} className="shrink-0 text-type-2" />
      <span className="truncate">{METHODS[method] ?? method}</span>
    </span>
  )
}

/** Pending (warn), Confirmed (success), Cancelled (neutral) or Failed (danger). */
export function OrderStatusTag({ status, className }) {
  const s = statusOf(status)
  return <Badge size="xs" tone={s.tone} className={className}>{s.label}</Badge>
}

/** One item's delivery status (see LINE_STATUSES). */
export function LineStatusTag({ status, className }) {
  const s = LINE_STATUSES[status]
  return <Badge size="xs" tone={s.tone} className={className}>{s.label}</Badge>
}
