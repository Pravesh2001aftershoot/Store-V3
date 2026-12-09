import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { CaretRight, Receipt } from '@phosphor-icons/react'
import { Button, Tabs } from '../../components/ui'
import { cn, money, plural } from '../../lib/utils'
import { Empty, PageHeader, Stat, StickyBar } from '../components/ui'
import { usePhone } from '../lib/hooks'
import { STATUSES, fmtDate, galleryTitleOf, metrics, orderNumber, totals, useOrders } from './orders'
import { MethodLabel, OrderStatusTag } from './OrderParts'

const SHOWN = 15 // rows before "Show all"

/**
 * Store › Orders: every order clients have placed, across every gallery and catalog. Three totals
 * (orders received, revenue, average order value), then underline tabs by status (All, Pending,
 * Confirmed, Cancelled, Failed; the tab is in the URL as `?status=`) over a table of orders, newest
 * first. Opening an order shows its items, delivery and the customer (OrderScreen).
 */
export default function OrdersPage() {
  const { orders } = useOrders()
  const phone = usePhone()
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const tab = STATUSES.some((s) => s.id === params.get('status')) ? params.get('status') : 'all'
  const [all, setAll] = useState(false)
  const m = metrics(orders)

  const rows = tab === 'all' ? orders : orders.filter((o) => o.status === tab)
  const shown = all ? rows : rows.slice(0, SHOWN)
  const tabs = [{ id: 'all', label: 'All', count: orders.length }, ...STATUSES.map((s) => ({ id: s.id, label: s.label, count: orders.filter((o) => o.status === s.id).length }))]
  const open = (o) => navigate(`/dashboard/store/orders/${o.id}`, { state: { from: params.toString() } })
  const setTab = (id) => {
    setAll(false)
    setParams(id === 'all' ? {} : { status: id }, { replace: true })
  }

  return (
    <div className="mx-auto max-w-[1400px] px-4 pb-16 pt-6 md:px-8 md:pt-10">
      <PageHeader title="Orders" />

      <div className="mt-6 grid gap-3 sm:grid-cols-3 md:gap-4">
        <MetricCard label="Orders received" value={m.count.toLocaleString('en-US')} hint={`${m.thisMonth} this month · ${m.pending} pending`} />
        <MetricCard label="Revenue" value={money(m.revenue)} hint={`From ${plural(m.paid, 'confirmed order')}`} />
        <MetricCard label="Average order value" value={money(m.average)} hint="Confirmed orders" />
      </div>

      <StickyBar className="mt-6 pt-2">
        <Tabs label="Orders by status" items={tabs} value={tab} onChange={setTab} />
      </StickyBar>

      {rows.length === 0 ? (
        <div className="mt-4">
          <Empty icon={Receipt} title={`No ${STATUSES.find((s) => s.id === tab)?.label.toLowerCase() ?? ''} orders`}>
            {tab === 'pending' ? 'Orders waiting for your approval or for a cash payment show here.' : 'Orders show here as clients place them.'}
          </Empty>
        </div>
      ) : phone ? (
        <ul className="mt-4 divide-y divide-border overflow-hidden rounded-2xl border border-border bg-surface-1">
          {shown.map((o) => (
            <li key={o.id}>
              <Link to={`/dashboard/store/orders/${o.id}`} state={{ from: params.toString() }} className="flex items-start gap-3 px-4 py-3.5 transition active:bg-surface-2/60">
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-2">
                    <span className="text-14-m tabular-nums text-type-0">{orderNumber(o)}</span>
                    {tab === 'all' && <OrderStatusTag status={o.status} />}
                  </p>
                  <p className="mt-0.5 truncate text-13-r text-type-1">{o.email}</p>
                  <p className="mt-0.5 truncate text-12-r text-type-3">{fmtDate(o.placedAt)} · {galleryTitleOf(o)}</p>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1">
                  <Amount o={o} className="text-14-m" />
                  <MethodLabel method={o.method} className="text-12-r text-type-2" />
                </div>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-4 overflow-hidden rounded-2xl border border-border bg-surface-1">
          <table className="w-full table-fixed text-left">
            <thead>
              <tr className="h-11 border-b border-border bg-surface-2/60 text-11-sb uppercase text-type-3">
                <th className="w-[19%] pl-5 font-normal lg:w-[13%]">Order ID</th>
                <th className="w-[30%] px-4 font-normal lg:w-[24%] xl:w-[20%]">Customer email</th>
                <th className="hidden px-4 font-normal xl:table-cell xl:w-[19%]">Gallery</th>
                <th className="hidden px-4 font-normal lg:table-cell lg:w-[14%]">Placed on</th>
                <th className="px-4 font-normal">Payment</th>
                {tab === 'all' && <th className="px-4 font-normal">Status</th>}
                <th className="px-4 text-right font-normal">Amount</th>
                <th className="w-12 pr-3"><span className="sr-only">Open</span></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {shown.map((o) => (
                <tr key={o.id} onClick={() => open(o)} className="group cursor-pointer text-13-r text-type-1 transition hover:bg-surface-2/40">
                  <td className="py-3.5 pl-5">
                    <Link to={`/dashboard/store/orders/${o.id}`} state={{ from: params.toString() }} onClick={(e) => e.stopPropagation()} className="text-14-m tabular-nums text-type-0 underline-offset-4 hover:underline">
                      {orderNumber(o)}
                    </Link>
                    <span className="mt-0.5 block truncate text-12-r text-type-3 lg:hidden">{fmtDate(o.placedAt)}</span>
                  </td>
                  <td className="px-4 py-3.5">
                    <span className="block truncate text-type-0">{o.email}</span>
                    <span className="mt-0.5 block truncate text-12-r text-type-3 xl:hidden">{galleryTitleOf(o)}</span>
                  </td>
                  <td className="hidden truncate px-4 py-3.5 xl:table-cell">{galleryTitleOf(o)}</td>
                  <td className="hidden whitespace-nowrap px-4 py-3.5 tabular-nums lg:table-cell">{fmtDate(o.placedAt)}</td>
                  <td className="px-4 py-3.5"><MethodLabel method={o.method} /></td>
                  {tab === 'all' && <td className="px-4 py-3.5"><OrderStatusTag status={o.status} /></td>}
                  <td className="px-4 py-3.5 text-right"><Amount o={o} className="text-14-m" /></td>
                  <td className="pr-3 text-right text-type-3 transition group-hover:text-type-0"><CaretRight size={16} className="ml-auto" /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {rows.length > SHOWN && (
        <div className="mt-4 flex justify-center">
          <Button variant="ghost" size="md" onClick={() => setAll((a) => !a)} className="max-sm:w-full">
            {all ? 'Show fewer' : `Show all ${rows.length}`}
          </Button>
        </div>
      )}
    </div>
  )
}

function MetricCard(props) {
  return (
    <div className="rounded-2xl border border-border bg-surface-1 p-4 md:p-5">
      <Stat {...props} />
    </div>
  )
}

/** The order total. Cancelled and failed orders weren't charged: `type-3`, struck through. */
function Amount({ o, className }) {
  const off = o.status === 'cancelled' || o.status === 'failed'
  return <span className={cn('whitespace-nowrap tabular-nums', off ? 'text-type-3 line-through' : 'text-type-0', className)}>{money(totals(o).total)}</span>
}
