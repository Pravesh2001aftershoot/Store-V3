import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Lock, CaretRight } from '@phosphor-icons/react'
import { Wordmark } from './Layout'
import OrderSummary, { Totals } from './OrderSummary'
import { cn } from '../lib/utils'

/** Cart › Details › Payment: earlier steps are links (40px tall on phones), the current one is bold. */
function Steps({ steps, step, className }) {
  return (
    <nav aria-label="Checkout steps" className={cn('flex items-center gap-2 text-13-r', className)}>
      {steps.map(([l, to], i) => (
        <span key={l} className="flex items-center gap-2">
          {i > 0 && <CaretRight size={12} className="text-type-3" />}
          {i < step ? (
            <Link to={to} className="inline-flex items-center justify-center text-type-1 hover:text-type-0 max-sm:min-h-10 max-sm:min-w-10">{l}</Link>
          ) : (
            <span aria-current={i === step ? 'step' : undefined} className={cn(i === step ? 'font-medium text-type-0' : 'text-type-3')}>{l}</span>
          )}
        </span>
      ))}
    </nav>
  )
}

/** `summary={false}` leaves out the order summary (the order is complete). */
export default function CheckoutShell({ step, children, summary = true }) {
  const steps = [
    ['Cart', '/cart'],
    ['Details', '/checkout'],
    ['Payment', '/payment'],
  ]
  return (
    <div className="min-h-screen bg-surface-0">
      <header className="border-b border-border bg-surface-1">
        <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between px-4 md:px-8">
          <Wordmark />
          <Steps steps={steps} step={step} className="hidden sm:flex" />
          <span className="flex items-center gap-1.5 text-12-r text-type-2">
            <Lock size={16} /> Secure checkout
          </span>
        </div>
        {/* Phones: the same steps on a row of their own under the header, so Cart and Details stay reachable. */}
        <Steps steps={steps} step={step} className="h-12 border-t border-border px-4 sm:hidden" />
      </header>
      <div className={cn('mx-auto grid max-w-[1200px] grid-cols-1 gap-10 px-4 py-10 md:px-8', summary && 'lg:grid-cols-[minmax(0,1fr)_400px]')}>
        <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}>
          {children}
        </motion.div>
        {summary && (
          <aside className="lg:sticky lg:top-8 lg:self-start">
            <OrderSummary>
              <Totals showShipping={step >= 1} />
            </OrderSummary>
          </aside>
        )}
      </div>
    </div>
  )
}
