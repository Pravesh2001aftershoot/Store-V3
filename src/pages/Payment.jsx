import { useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { Lock, DownloadSimple, Globe, HandCoins, ArrowRight } from '@phosphor-icons/react'
import { useStore, SHIPPING } from '../state/store'
import { productById } from '../data/catalog'
import { getPhoto } from '../data/gallery'
import { getActiveGalleryId, galleryPath } from '../data/galleries'
import { recordPurchase } from '../data/purchases'
import { lineIsDigital, sizeOf } from '../lib/pricing'
import { downloadPhotos } from '../gallery/lib/actions'
import CheckoutShell from '../components/CheckoutShell'
import OrderConfirmation from '../components/OrderConfirmation'
import { Section, checkoutErrors } from './Checkout'
import { Button, Radio } from '../components/ui'
import { cn, money } from '../lib/utils'

export default function Payment() {
  const { lines, checkout, shipping, totals, shipped, promo, dispatch } = useStore()
  const [method, setMethod] = useState('online') // 'online' | 'offline'
  const [done, setDone] = useState(null) // { order, photos, all } once the order is placed, either way

  if (done) return <DoneStep {...done} />
  if (!lines.length) return <Navigate to="/cart" replace />
  if (Object.keys(checkoutErrors(checkout, shipped)).length) return <Navigate to="/checkout" replace />
  const ship = SHIPPING.find((s) => s.id === shipping)
  const files = lines.filter(lineIsDigital)

  // What the confirmation shows, taken before the cart is emptied.
  const snapshot = () => ({
    number: String(Math.floor(100000000 + Math.random() * 900000000)),
    placedAt: new Date().toISOString(),
    method,
    email: checkout.email,
    name: [checkout.firstName, checkout.lastName].filter(Boolean).join(' '),
    phone: checkout.phone,
    address: shipped ? [checkout.address, checkout.apt, checkout.city, `${checkout.state} ${checkout.zip}`].filter(Boolean).join(', ') : null,
    delivery: shipped ? `${ship.label} · ${ship.eta}` : null,
    shipped,
    lines,
    totals,
    promo,
  })

  // Either way the order is placed, the cart empties and the confirmation shows.
  // Online: digital downloads are "paid": they're recorded for the gallery the client came from
  // (src/data/purchases.js) and unlock straight away. Prints wait for the photographer's approval.
  // Offline: the client pays the photographer directly (cash, bank transfer…). Nothing unlocks until
  // the photographer marks it paid, so no purchase is recorded here.
  const pay = () => {
    const order = snapshot()
    let photos = [], all = false
    if (method === 'online' && files.length) {
      all = files.some((l) => productById[l.productId]?.mode === 'gallery')
      photos = [...new Map(files.flatMap((l) => l.photos).map((e) => [e.photoId, getPhoto(e.photoId)])).values()]
      // A line at the original resolution unlocks the photo outright; a smaller version unlocks just that version.
      // The whole gallery in a smaller version unlocks that version of every photo.
      const ids = [], versions = [], galleries = []
      let originals = false
      files.forEach((l) => {
        const v = sizeOf(productById[l.productId], l.variant)
        if (productById[l.productId]?.mode === 'gallery') return v.edge ? galleries.push(v.id) : (originals = true)
        l.photos.forEach((e) => (v.edge ? versions.push({ photoId: e.photoId, version: v.id }) : ids.push(e.photoId)))
      })
      recordPurchase(getActiveGalleryId(), { all: originals, ids, files: versions, galleries })
    }
    lines.forEach((l) => dispatch({ type: 'remove', id: l.id }))
    setDone({ order, photos, all })
    window.scrollTo(0, 0)
  }

  const methods = [
    { id: 'online', label: 'Pay online', hint: 'Pay now by card, PayPal or Apple Pay on a secure payment page.', icon: Globe },
    { id: 'offline', label: 'Pay offline', hint: 'Pay your photographer directly, by cash or bank transfer. Your order is placed now.', icon: HandCoins },
  ]

  return (
    <CheckoutShell step={2}>
      <div className="space-y-4">
        <h1 className="text-36-sb">Payment</h1>

        <div className="divide-y divide-border rounded-2xl border border-border bg-surface-1 text-14-r">
          {(shipped
            ? [
                ['Contact', checkout.email],
                ['Ship to', [checkout.address, checkout.apt, checkout.city, `${checkout.state} ${checkout.zip}`].filter(Boolean).join(', ')],
                ['Method', `${ship.label} · ${ship.eta} · ${ship.price ? money(ship.price) : 'Free'}`],
              ]
            : [
                ['Contact', checkout.email],
                ['Delivery', 'Instant download in your gallery'],
              ]
          ).map(([k, v]) => (
            <div key={k} className="flex items-center gap-4 px-5 py-3.5">
              <span className="w-20 shrink-0 text-type-2">{k}</span>
              <span className="min-w-0 flex-1 truncate">{v}</span>
              <Link to="/checkout" className="text-13-m underline-offset-4 hover:underline">
                Change
              </Link>
            </div>
          ))}
        </div>

        <Section n={shipped ? 4 : 2} title="Payment method">
          <div role="radiogroup" aria-label="Payment method" className="space-y-2">
            {methods.map((m) => {
              const on = method === m.id
              return (
                <button
                  key={m.id}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => setMethod(m.id)}
                  className={cn('flex w-full items-center gap-3 rounded-xl border p-4 text-left outline-none transition focus-visible:ring-2 focus-visible:ring-ring', on ? 'border-type-0 bg-surface-2' : 'border-border hover:bg-surface-2')}
                >
                  <m.icon size={20} weight={on ? 'fill' : 'regular'} className="shrink-0 text-type-0" />
                  <span className="min-w-0 flex-1">
                    <span className="block text-14-m text-type-0">{m.label}</span>
                    <span className="block text-12-r text-type-2">{m.hint}</span>
                  </span>
                  <Radio checked={on} />
                </button>
              )
            })}
          </div>
        </Section>

        <Button size="2xl" className="h-14 w-full" onClick={pay} icon={method === 'online' ? Lock : undefined}>
          {method === 'online' ? `Pay online · ${money(totals.total)}` : `Place order · ${money(totals.total)}`}
        </Button>
        <p className="text-center text-12-r text-type-3">
          {method === 'offline'
            ? 'Your photographer will share how to pay. Your order goes ahead once they mark it paid.'
            : shipped
              ? 'You’ll finish paying on a secure payment page. You won’t be charged for prints until your photographer approves the order.'
              : 'You’ll finish paying on a secure payment page. Your downloads unlock as soon as you pay.'}
        </p>
      </div>
    </CheckoutShell>
  )
}

/**
 * Order placed, online or offline: the thank-you and receipt (OrderConfirmation). After paying online for
 * files, up to 10 photos bought one by one can be saved from here too; the whole gallery is downloaded
 * from the gallery itself.
 */
function DoneStep({ order, photos, all }) {
  const id = getActiveGalleryId()
  const offline = order.method === 'offline'
  const files = order.lines.some(lineIsDigital)
  const prints = order.lines.length > order.lines.filter(lineIsDigital).length
  const canSave = !offline && !all && photos.length > 0 && photos.length <= 10
  const note = offline
    ? `Pay ${money(order.totals.total)} to your photographer directly. Your order goes ahead, and any downloads unlock, once they mark it paid.`
    : [
        files && (all ? 'Every photo in your gallery is unlocked in high res. Download them from your gallery, one at a time or all at once.' : 'Your downloads are unlocked. Save them here or from your gallery, any time.'),
        prints && 'Your photographer checks your prints before they go to the lab. We’ll email you when they ship.',
      ].filter(Boolean).join(' ')
  const back = (
    <Button as={Link} to={galleryPath(id)} size="2xl" variant={canSave ? 'outline' : 'default'} icon={ArrowRight} iconPosition={!canSave ? 'right' : 'none'} interaction="slide">
      {!offline && files && !canSave ? 'Download in your gallery' : 'Continue to gallery'}
    </Button>
  )
  return (
    <CheckoutShell step={3} summary={false}>
      <OrderConfirmation
        order={order}
        note={note}
        actions={
          canSave ? (
            <>
              {back}
              <Button size="2xl" onClick={() => downloadPhotos(photos)} icon={DownloadSimple}>
                Download {photos.length === 1 ? 'photo' : `${photos.length} photos`}
              </Button>
            </>
          ) : (
            back
          )
        }
      />
    </CheckoutShell>
  )
}
