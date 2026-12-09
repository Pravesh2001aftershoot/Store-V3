import { Fragment, useEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { ArrowCounterClockwise, ArrowLeft, ArrowSquareOut, Copy, Crop, DotsThreeVertical, DownloadSimple, Hand, LockSimple, Package, PaperPlaneTilt, Receipt, Trash, Truck } from '@phosphor-icons/react'
import { Button, Checkbox, CollapsibleCard, Field, IconButton, Tag } from '../../components/ui'
import CropEditor from '../../components/CropEditor'
import CroppedImage from '../../components/CroppedImage'
import { Slider } from '../../gallery/templates/cover/controls'
import { downloadPhoto, downloadPhotos, notify } from '../../gallery/lib/actions'
import { DEFAULT_CROP, printDpi, quality } from '../../lib/crop'
import { cn, money, plural } from '../../lib/utils'
import Modal from '../components/Modal'
import { BottomCTA, Empty, Menu, PageHeader, Select } from '../components/ui'
import { usePhone } from '../lib/hooks'
import {
  CARRIERS, LIMITS, METHODS, clampLineCrop, describeLine, fmtDateTime, galleryTitleOf, isDigitalLine, lineStatus, orderNumber, totals, useOrders,
} from './orders'
import { LineStatusTag, MethodLabel, OrderStatusTag } from './OrderParts'

/**
 * One order (/dashboard/store/orders/:orderId). The items the client bought, each with its product and
 * options, quantity, price, delivery status and an action: download the photo, or, while the order is
 * pending, adjust a print's crop (the size and finish stay as ordered). Beside them (below on tablet
 * and phones): Digital delivery (resend the download link), Order summary, Customer and Tracking
 * (one link per parcel). A pending order is approved (online) or marked paid (cash), or cancelled.
 */
export default function OrderScreen() {
  const { orderId } = useParams()
  const { state } = useLocation()
  const navigate = useNavigate()
  const phone = usePhone()
  const api = useOrders()
  const order = api.orders.find((o) => o.id === orderId)
  const [editing, setEditing] = useState(null) // line id
  const [tracking, setTracking] = useState(false)
  const back = `/dashboard/store/orders${state?.from ? `?${state.from}` : ''}`

  if (!order) {
    return (
      <div className="mx-auto max-w-[1400px] px-4 pt-6 md:px-8 md:pt-10">
        <Empty icon={Receipt} title="Order not found" action={<Button variant="outline" size="md" onClick={() => navigate('/dashboard/store/orders')}>All orders</Button>}>
          It may have been placed in another browser.
        </Empty>
      </div>
    )
  }

  const t = totals(order)
  const pending = order.status === 'pending'
  const cash = order.method === 'cash'
  const approve = () => {
    api.approve(order.id)
    notify(cash ? `${orderNumber(order)} marked paid` : `${orderNumber(order)} approved. ${money(t.total)} charged`)
  }
  const cancel = () => {
    if (!window.confirm(`Cancel order ${orderNumber(order)}? ${order.email} won’t be charged, and we’ll email them that it was cancelled.`)) return
    api.cancel(order.id)
    notify(`${orderNumber(order)} cancelled`)
  }
  const actions = pending && [
    <Button key="c" variant="outline" size={phone ? '2xl' : 'xl'} onClick={cancel}>Cancel order</Button>,
    <Button key="a" size={phone ? '2xl' : 'xl'} onClick={approve}>{cash ? 'Mark as paid' : 'Approve order'}</Button>,
  ]
  const editLine = order.lines.find((l) => l.id === editing)

  return (
    <div className="mx-auto max-w-[1400px] px-4 pb-16 pt-6 md:px-8 md:pt-10">
      <Link to={back} className="inline-flex items-center gap-1.5 text-13-m text-type-2 transition hover:text-type-0">
        <ArrowLeft size={14} /> Orders
      </Link>
      <PageHeader
        className="mt-3"
        title={<span className="flex min-w-0 items-center gap-3"><span className="truncate tabular-nums">Order {orderNumber(order)}</span><OrderStatusTag status={order.status} /></span>}
        actions={!phone && actions}
      />
      <p className="mt-1.5 text-13-r text-type-2">
        Placed {fmtDateTime(order.placedAt)} · {galleryTitleOf(order)} · {plural(order.lines.reduce((n, l) => n + l.qty, 0), 'item')}
      </p>
      {pending && (
        <p className="mt-4 rounded-xl bg-warning-bg px-4 py-3 text-13-r text-type-warning">
          {cash
            ? `${order.name} is paying you ${money(t.total)} directly. Check each print’s crop, then mark the order paid once the money arrives.`
            : `Check each print’s crop, then approve the order. Approving charges ${order.name}’s card ${money(t.total)} and sends the prints to production.`}
        </p>
      )}

      <div className="mt-6 grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_340px] xl:grid-cols-[minmax(0,1fr)_380px] xl:gap-6">
        <Items order={order} onEdit={setEditing} />
        <aside className="grid gap-4">
          <DigitalDelivery order={order} onResend={() => { api.resend(order.id); notify(`Download link sent to ${order.email}`) }} />
          <Summary order={order} t={t} />
          <Customer order={order} />
          <Tracking order={order} onAdd={() => setTracking(true)} onRemove={(s) => { api.removeShipment(order.id, s.id); notify('Tracking link removed') }} />
        </aside>
      </div>

      {actions && <BottomCTA>{actions}</BottomCTA>}

      <CropDialog
        line={editLine}
        onClose={() => setEditing(null)}
        onSave={(crop) => {
          api.setCrop(order.id, editLine.id, crop)
          setEditing(null)
          notify(`Crop saved for ${describeLine(editLine).name}`)
        }}
      />
      <AddTracking
        open={tracking}
        order={order}
        onClose={() => setTracking(false)}
        onAdd={(s) => {
          api.addShipment(order.id, s)
          setTracking(false)
          notify(`Tracking added. ${order.email} can follow the parcel`)
        }}
      />
    </div>
  )
}

/* ── Items ────────────────────────────────────────────────────────────────── */

/** Lines outside a package first, then each package's row with its lines under it. */
function groups(order) {
  const loose = order.lines.filter((l) => !l.bundleId)
  return [
    ...(loose.length ? [{ bundle: null, lines: loose }] : []),
    ...order.bundles.map((b) => ({ bundle: b, lines: order.lines.filter((l) => l.bundleId === b.id) })),
  ]
}

function Items({ order, onEdit }) {
  const phone = usePhone()
  const confirmed = order.status === 'confirmed'
  const all = () => {
    downloadPhotos([...new Map(order.lines.map((l) => { const p = describeLine(l).photo; return [p.id, p] })).values()])
  }
  return (
    <section className="min-w-0 overflow-hidden rounded-2xl border border-border bg-surface-1">
      <div className="flex items-center gap-3 border-b border-border py-3 pl-5 pr-3">
        <h2 className="min-w-0 flex-1 truncate text-16-m text-type-0">Items</h2>
        {confirmed && (
          <IconButton variant="ghost" aria-label="Download every photo in this order" title="Download all photos" onClick={all}>
            <DownloadSimple size={18} />
          </IconButton>
        )}
      </div>
      {phone ? (
        <ul className="divide-y divide-border">
          {groups(order).map(({ bundle, lines }) => (
            <Fragment key={bundle?.id ?? 'loose'}>
              {bundle && <BundleRow bundle={bundle} lines={lines} />}
              {lines.map((l) => (
                <li key={l.id} className={cn('flex items-start gap-3 py-3 pl-4 pr-2', bundle && 'pl-6')}>
                  <Thumb line={l} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-14-m text-type-0">{describeLine(l).name}</p>
                    <LineOptions line={l} />
                    <p className="mt-1 text-12-r tabular-nums text-type-2">Qty {l.qty} · {bundle ? 'Included' : money(l.price * l.qty)}</p>
                    <LineStatusTag status={lineStatus(order, l)} className="mt-1.5" />
                  </div>
                  <LineAction order={order} line={l} onEdit={onEdit} />
                </li>
              ))}
            </Fragment>
          ))}
        </ul>
      ) : (
        <table className="w-full table-fixed text-left">
          <thead>
            <tr className="h-10 border-b border-border bg-surface-2/60 text-11-sb uppercase text-type-3">
              <th className="w-[96px] pl-5 font-normal">Image</th>
              <th className="px-4 font-normal">Product</th>
              <th className="w-[64px] px-2 font-normal">Qty</th>
              <th className="w-[96px] px-2 font-normal">Price</th>
              <th className="w-[148px] px-2 font-normal">Status</th>
              <th className="w-[60px] pr-3"><span className="sr-only">Action</span></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {groups(order).map(({ bundle, lines }) => (
              <Fragment key={bundle?.id ?? 'loose'}>
                {bundle && <BundleRow bundle={bundle} lines={lines} table />}
                {lines.map((l) => (
                  <tr key={l.id} className="text-13-r text-type-1">
                    <td className={cn('py-3 pl-5', bundle && 'pl-8')}><Thumb line={l} /></td>
                    <td className="px-4 py-3">
                      <p className="truncate text-14-m text-type-0">{describeLine(l).name}</p>
                      <LineOptions line={l} />
                    </td>
                    <td className="px-2 py-3 tabular-nums">{l.qty}</td>
                    <td className="px-2 py-3 tabular-nums">{bundle ? <span className="text-type-3">Included</span> : money(l.price * l.qty)}</td>
                    <td className="px-2 py-3"><LineStatusTag status={lineStatus(order, l)} /></td>
                    <td className="pr-3 text-right"><LineAction order={order} line={l} onEdit={onEdit} /></td>
                  </tr>
                ))}
              </Fragment>
            ))}
          </tbody>
        </table>
      )}
    </section>
  )
}

/** A package's heading row: its name, how many items it holds and its price. */
function BundleRow({ bundle, lines, table }) {
  const label = (
    <span className="flex min-w-0 items-center gap-2">
      <Package size={16} className="shrink-0 text-type-2" />
      <span className="truncate text-14-m text-type-0">{bundle.name}</span>
      <Tag>Package</Tag>
      <span className="shrink-0 text-12-r text-type-3">{plural(lines.reduce((n, l) => n + l.qty, 0), 'item')}</span>
    </span>
  )
  if (!table) {
    return (
      <li className="flex items-center gap-3 bg-surface-2/50 py-2.5 pl-4 pr-4">
        <span className="min-w-0 flex-1">{label}</span>
        <span className="text-13-m tabular-nums text-type-0">{money(bundle.price)}</span>
      </li>
    )
  }
  return (
    <tr className="bg-surface-2/50 text-13-r">
      <td colSpan={2} className="py-2.5 pl-5 pr-4">{label}</td>
      <td className="px-2 tabular-nums text-type-1">1</td>
      <td className="px-2 text-13-m tabular-nums text-type-0">{money(bundle.price)}</td>
      <td colSpan={2} />
    </tr>
  )
}

function LineOptions({ line }) {
  const d = describeLine(line)
  return (
    <>
      <p className="mt-0.5 line-clamp-2 text-12-r text-type-2">{d.options}{d.inches && line.orientation === 'landscape' ? ' · Landscape' : ''}</p>
      <p className="mt-0.5 truncate text-12-r text-type-3">{d.photo.name}{line.cropEdited && ' · Crop adjusted'}</p>
    </>
  )
}

/** The photo as it will print (its crop and shape), in a 72 × 56 box. */
function Thumb({ line }) {
  const d = describeLine(line)
  return (
    <span className="grid h-14 w-[72px] shrink-0 place-items-center overflow-hidden rounded-lg bg-surface-2">
      <CroppedImage photo={d.photo} crop={line.crop} aspect={d.aspect} className={cn('max-h-14 max-w-[72px]', d.aspect >= 72 / 56 ? 'w-[72px]' : 'h-14')} />
    </span>
  )
}

/**
 * Pending: a print's crop can be adjusted (files have no crop). Confirmed: download the photo.
 * Cancelled and failed orders have no action.
 */
function LineAction({ order, line, onEdit }) {
  const d = describeLine(line)
  if (order.status === 'pending') {
    if (d.digital) return <span className="block w-9" />
    return (
      <IconButton variant="ghost" aria-label={`Adjust the crop of ${d.name}`} title="Adjust crop" onClick={() => onEdit(line.id)}>
        <Crop size={18} />
      </IconButton>
    )
  }
  if (order.status !== 'confirmed') return <span className="block w-9" />
  return (
    <IconButton variant="ghost" aria-label={`Download the photo for ${d.name}`} title="Download photo" onClick={() => downloadPhoto(d.photo, { label: d.name })}>
      <DownloadSimple size={18} />
    </IconButton>
  )
}

/* ── Side cards ───────────────────────────────────────────────────────────── */

/** The side cards collapse from their header (`CollapsibleCard`); all start open. */
const Card = CollapsibleCard

function Row({ label, children, strong }) {
  return (
    <div className="flex items-baseline justify-between gap-4 py-1.5">
      <span className={cn('shrink-0', strong ? 'text-14-m text-type-0' : 'text-13-r text-type-2')}>{label}</span>
      <span className={cn('min-w-0 truncate text-right tabular-nums', strong ? 'text-16-m text-type-0' : 'text-13-r text-type-0')}>{children}</span>
    </div>
  )
}

/** Files the client bought: who they went to, how many, when the link was last sent, and Resend. */
function DigitalDelivery({ order, onResend }) {
  const files = order.lines.filter(isDigitalLine)
  if (!files.length) return null
  const confirmed = order.status === 'confirmed'
  const sent = confirmed && order.sentAt ? fmtDateTime(order.sentAt) : order.status === 'pending' ? 'Once the order is confirmed' : 'Not sent'
  return (
    <Card
      title="Digital delivery"
      footer={
        <>
          <Button size="xl" variant="outline" className="w-full" disabled={!confirmed} onClick={onResend} icon={PaperPlaneTilt}>
            Resend download link
          </Button>
          {!confirmed && <p className="mt-2 text-12-r text-type-3">{order.status === 'pending' ? 'The link is sent when the order is confirmed.' : 'This order wasn’t charged, so there’s nothing to download.'}</p>}
        </>
      }
    >
      <Row label="Sent to">{order.email}</Row>
      <Row label="Includes">{plural(files.length, 'file')}</Row>
      <Row label="Last sent">{sent}</Row>
    </Card>
  )
}

function Summary({ order, t }) {
  const paidLine = {
    confirmed: `Paid with ${METHODS[order.method]}`,
    pending: order.method === 'cash' ? 'Awaiting cash payment' : `Not charged yet · ${METHODS[order.method]}`,
    cancelled: 'Cancelled · not charged',
    failed: `Payment failed · ${METHODS[order.method]}`,
  }[order.status]
  return (
    <Card title="Order summary">
      <Row label="Items">{money(t.items)}</Row>
      {t.discount > 0 && <Row label={`Discount (${Math.round(order.discount * 100)}%)`}>−{money(t.discount)}</Row>}
      <Row label="Shipping">{t.shipping ? money(t.shipping) : 'Free'}</Row>
      <Row label={`Tax (${(order.taxRate * 100).toFixed(2).replace(/0$/, '')}%)`}>{money(t.tax)}</Row>
      <div className="my-2 h-px bg-border" />
      <Row label="Total" strong>{money(t.total)}</Row>
      <p className="mt-1 text-12-r text-type-3">{paidLine}</p>
    </Card>
  )
}

function Detail({ label, children }) {
  return (
    <div className="py-2">
      <p className="text-11-sb uppercase text-type-3">{label}</p>
      <div className="mt-1 text-14-r text-type-0">{children}</div>
    </div>
  )
}

const Address = ({ a }) => <>{a.line1}<br />{a.city}<br /><span className="text-type-2">{a.country}</span></>

function Customer({ order }) {
  return (
    <Card title="Customer">
      <Detail label="Name">{order.name}</Detail>
      <Detail label="Email"><a href={`mailto:${order.email}`} className="break-all underline-offset-4 hover:underline">{order.email}</a></Detail>
      <Detail label="Phone"><a href={`tel:${order.phone.replace(/[^\d+]/g, '')}`} className="tabular-nums underline-offset-4 hover:underline">{order.phone}</a></Detail>
      {order.lines.some((l) => !isDigitalLine(l)) && <Detail label="Shipping address"><Address a={order.shipping} /></Detail>}
      <Detail label="Billing address">{order.billing ? <Address a={order.billing} /> : <span className="text-type-2">Same as shipping</span>}</Detail>
      <Detail label="Payment method"><MethodLabel method={order.method} /></Detail>
    </Card>
  )
}

/** One row per parcel: carrier, tracking number, what's in it, and a link to the carrier's page. */
function Tracking({ order, onAdd, onRemove }) {
  const prints = order.lines.filter((l) => !isDigitalLine(l))
  if (!prints.length || order.status === 'cancelled' || order.status === 'failed') return null
  const confirmed = order.status === 'confirmed'
  return (
    <Card
      title="Tracking"
      aside={order.shipments.length ? plural(order.shipments.length, 'parcel') : null}
      footer={confirmed
        ? <Button size="xl" variant="outline" className="w-full" onClick={onAdd} icon={Truck}>Add tracking link</Button>
        : <p className="text-12-r text-type-3">Add tracking once the order is confirmed and shipped.</p>}
    >
      {order.shipments.length === 0 ? (
        <p className="py-1 text-13-r text-type-2">{confirmed ? 'No parcels shipped yet. Add a tracking link for each parcel you send.' : 'Nothing shipped yet.'}</p>
      ) : (
        <ul className="-mx-1 divide-y divide-border">
          {order.shipments.map((s, i) => (
            <li key={s.id} className="flex items-center gap-3 px-1 py-2.5">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-surface-2 text-type-1"><Truck size={18} /></span>
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-2">
                  <span className="truncate text-14-m text-type-0">Parcel {i + 1} · {s.carrier}</span>
                  <Tag tone={s.delivered ? 'success' : 'info'}>{s.delivered ? 'Delivered' : 'In transit'}</Tag>
                </p>
                <p className="mt-0.5 truncate text-12-r tabular-nums text-type-2">{s.number} · {plural(s.lineIds.length, 'item')}</p>
              </div>
              <IconButton variant="ghost" aria-label={`Track parcel ${i + 1}`} title="Open tracking page" disabled={!s.url} onClick={() => window.open(s.url, '_blank', 'noopener')}>
                <ArrowSquareOut size={16} />
              </IconButton>
              <Menu
                label={`Parcel ${i + 1} options`}
                trigger={({ toggle, open }) => (
                  <IconButton variant="ghost" aria-label={`Parcel ${i + 1} options`} aria-expanded={open} onClick={toggle} className={cn(open && 'bg-surface-2 text-type-0')}>
                    <DotsThreeVertical size={18} weight="bold" />
                  </IconButton>
                )}
                items={[
                  { label: 'Copy tracking link', icon: Copy, disabled: !s.url, onClick: () => { navigator.clipboard?.writeText(s.url); notify('Tracking link copied') } },
                  null,
                  { label: 'Remove', icon: Trash, danger: true, onClick: () => window.confirm(`Remove the tracking link for parcel ${i + 1}?`) && onRemove(s) },
                ]}
              />
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}

/* ── Crop editor ─────────────────────────────────────────────────────────── */

/**
 * The client side's crop stage for one print: drag to reposition, scroll / pinch or the slider to
 * zoom. The product, size, finish and orientation are what the client ordered and can't change here.
 */
function CropDialog({ line, onClose, onSave }) {
  const [crop, setCrop] = useState(DEFAULT_CROP)
  useEffect(() => { if (line) setCrop(line.crop ?? DEFAULT_CROP) }, [line?.id]) // eslint-disable-line react-hooks/exhaustive-deps
  const d = line && describeLine(line)
  const dpi = d && printDpi(d.photo, crop, d.aspect, d.inches.w)
  const q = d && quality(dpi)
  return (
    <Modal
      open={!!line}
      onOpenChange={(o) => !o && onClose()}
      title="Adjust crop"
      size="lg"
      footer={
        <>
          <Button size="xl" variant="ghost" onClick={() => setCrop(DEFAULT_CROP)} className="sm:mr-auto" icon={ArrowCounterClockwise}>Reset</Button>
          <Button size="xl" variant="outline" onClick={onClose}>Cancel</Button>
          <Button size="xl" onClick={() => onSave(clampLineCrop(line, crop))}>Save crop</Button>
        </>
      }
    >
      {d && (
        <div className="grid gap-5 md:grid-cols-[minmax(0,1fr)_240px]">
          <div className="relative overflow-hidden rounded-2xl bg-surface-2">
            <CropEditor photo={d.photo} crop={crop} aspect={d.aspect} onChange={setCrop} className="h-[42svh] min-h-[280px] md:h-[440px]" />
            <span className="pointer-events-none absolute left-3 top-3 flex items-center gap-1.5 rounded-full bg-surface-1/85 px-3 py-1.5 text-12-r text-type-1 backdrop-blur">
              <Hand size={14} /> Drag to reposition · scroll or pinch to zoom
            </span>
          </div>
          <div className="space-y-5">
            <div>
              <p className="text-16-m text-type-0">{d.name}</p>
              <p className="mt-0.5 text-13-r text-type-2">{d.options}</p>
              <p className="mt-0.5 text-13-r tabular-nums text-type-2">{d.inches.w} × {d.inches.h}" · <span className="capitalize">{line.orientation}</span></p>
            </div>
            <Slider label="Zoom" min={1} max={3} step={0.01} value={crop.zoom} onChange={(z) => setCrop((c) => clampLineCrop(line, { ...c, zoom: z }))} format={(v) => `${Math.round(v * 100)}%`} />
            <div className="flex items-center gap-2">
              <Tag tone={q.tone === 'good' ? 'success' : q.tone === 'low' ? 'warn' : 'neutral'}>{q.label}</Tag>
              <span className="text-12-r tabular-nums text-type-2">~{dpi} DPI</span>
            </div>
            <p className="flex gap-2 border-t border-border pt-4 text-12-r-p text-type-3">
              <LockSimple size={14} className="mt-0.5 shrink-0" />
              Size, finish and orientation are what the client ordered. Only the crop can change here.
            </p>
          </div>
        </div>
      )}
    </Modal>
  )
}

/* ── Add tracking ─────────────────────────────────────────────────────────── */

const isUrl = (s) => /^https?:\/\/\S+\.\S+/.test(s)

function AddTracking({ open, order, onClose, onAdd }) {
  const prints = order.lines.filter((l) => !isDigitalLine(l))
  const shipped = new Set(order.shipments.flatMap((s) => s.lineIds))
  const unshipped = prints.filter((l) => !shipped.has(l.id))
  const choices = unshipped.length ? unshipped : prints
  const [carrier, setCarrier] = useState('UPS')
  const [number, setNumber] = useState('')
  const [url, setUrl] = useState('')
  const [picked, setPicked] = useState([])
  const [tried, setTried] = useState(false)
  useEffect(() => {
    if (!open) return
    setCarrier('UPS'); setNumber(''); setUrl(''); setTried(false)
    setPicked(choices.map((l) => l.id))
  }, [open]) // eslint-disable-line react-hooks/exhaustive-deps

  const c = CARRIERS.find((x) => x.value === carrier)
  const link = url.trim() || (c.url && number.trim() ? c.url(number.trim()) : '')
  const errors = {
    number: !number.trim() ? 'Enter the tracking number' : null,
    url: url.trim() && !isUrl(url.trim()) ? 'Enter a full link, starting with https://' : !link ? 'Add the carrier’s tracking link' : null,
    items: !picked.length ? 'Pick what’s in this parcel' : null,
  }
  const submit = () => {
    setTried(true)
    if (Object.values(errors).some(Boolean)) return
    onAdd({ carrier, number: number.trim(), url: link, lineIds: picked })
  }
  const toggle = (id) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]))

  return (
    <Modal
      open={open}
      onOpenChange={(o) => !o && onClose()}
      title="Add tracking link"
      footer={<><Button size="xl" variant="outline" onClick={onClose}>Cancel</Button><Button size="xl" onClick={submit}>Add tracking</Button></>}
    >
      <div className="space-y-4">
        <div>
          <span className="mb-1.5 block text-13-m text-type-1">Carrier</span>
          <Select label="Carrier" size="lg" value={carrier} onChange={setCarrier} options={CARRIERS} className="w-full" />
        </div>
        <Field label="Tracking number" value={number} maxLength={LIMITS.tracking} onChange={(e) => setNumber(e.target.value)} placeholder="1Z999AA10123456784" error={tried && errors.number} autoFocus />
        <Field
          label={c.url ? 'Tracking link (optional)' : 'Tracking link'}
          value={url}
          maxLength={LIMITS.url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://"
          inputMode="url"
          error={tried && errors.url}
          hint={c.url ? `Leave blank to link to ${c.label}’s tracking page.` : undefined}
        />
        <div>
          <p className="mb-1.5 text-13-m text-type-1">In this parcel</p>
          <ul className="divide-y divide-border rounded-xl border border-border">
            {choices.map((l) => {
              const d = describeLine(l)
              const on = picked.includes(l.id)
              return (
                <li key={l.id}>
                  <div role="checkbox" aria-checked={on} tabIndex={0} onClick={() => toggle(l.id)} onKeyDown={(e) => (e.key === ' ' || e.key === 'Enter') && (e.preventDefault(), toggle(l.id))} className="flex cursor-pointer items-center gap-3 px-3 py-2.5 outline-none transition hover:bg-surface-2/50 focus-visible:bg-surface-2/50">
                    <Checkbox checked={on} />
                    <Thumb line={l} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-14-m text-type-0">{d.name}{l.qty > 1 && <span className="text-type-3"> × {l.qty}</span>}</span>
                      <span className="block truncate text-12-r text-type-2">{d.options}</span>
                    </span>
                  </div>
                </li>
              )
            })}
          </ul>
          {tried && errors.items && <p className="mt-1 text-12-r text-type-error">{errors.items}</p>}
        </div>
      </div>
    </Modal>
  )
}
