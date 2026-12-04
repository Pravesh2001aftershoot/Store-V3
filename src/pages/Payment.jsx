import { useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Lock, Info, Check, DownloadSimple, ArrowRight, Globe, HandCoins, Receipt } from '@phosphor-icons/react'
import { useStore, SHIPPING } from '../state/store'
import { productById } from '../data/catalog'
import { getPhoto } from '../data/gallery'
import { getActiveGalleryId, galleryPath } from '../data/galleries'
import { recordPurchase } from '../data/purchases'
import { lineIsDigital, lineSubtotal, sizeOf } from '../lib/pricing'
import { downloadPhotos } from '../gallery/lib/actions'
import CheckoutShell from '../components/CheckoutShell'
import { Section, checkoutErrors } from './Checkout'
import { Button, Radio } from '../components/ui'
import { cn, money } from '../lib/utils'

const ease = [0.22, 1, 0.36, 1]

export default function Payment() {
  const { lines, checkout, shipping, totals, shipped, dispatch } = useStore()
  const [method, setMethod] = useState('online') // 'online' | 'offline'
  const [paid, setPaid] = useState(null) // { all, photos, total, prints } once the digital part is paid
  const [placed, setPlaced] = useState(null) // { total, email } once an offline order is placed
  const [ended, setEnded] = useState(false)

  if (paid) return <PaidStep paid={paid} />
  if (placed) return <PlacedStep placed={placed} />
  if (!lines.length) return <Navigate to="/cart" replace />
  if (Object.keys(checkoutErrors(checkout, shipped)).length) return <Navigate to="/checkout" replace />
  const ship = SHIPPING.find((s) => s.id === shipping)
  const files = lines.filter(lineIsDigital)

  // Prints still end the prototype. Digital downloads are "paid": they're recorded for the gallery the
  // client came from (src/data/purchases.js), leave the cart and unlock in the gallery straight away.
  // Offline: the order is placed and the client pays the photographer directly (cash, bank transfer…).
  // Nothing unlocks until the photographer marks it paid, so no purchase is recorded here.
  const placeOffline = () => {
    lines.forEach((l) => dispatch({ type: 'remove', id: l.id }))
    setPlaced({ total: totals.total, email: checkout.email })
  }

  const pay = () => {
    if (method === 'offline') return placeOffline()
    if (!files.length) return setEnded(true)
    const all = files.some((l) => productById[l.productId]?.mode === 'gallery')
    const photos = [...new Map(files.flatMap((l) => l.photos).map((e) => [e.photoId, getPhoto(e.photoId)])).values()]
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
    files.forEach((l) => dispatch({ type: 'remove', id: l.id }))
    setPaid({ all, photos, total: files.reduce((sum, l) => sum + lineSubtotal(l), 0), prints: lines.length - files.length })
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

        <Button size="lg" className="h-14 w-full" onClick={pay}>
          {method === 'online' ? <><Lock size={16} /> Pay online · {money(totals.total)}</> : <>Place order · {money(totals.total)}</>}
        </Button>
        <AnimatePresence>
          {ended && (
            <motion.p
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="flex items-center justify-center gap-2 rounded-xl bg-surface-2 p-3 text-13-r text-type-1"
            >
              <Info size={16} /> Prototype ends here. No payment was processed.
            </motion.p>
          )}
        </AnimatePresence>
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
 * Payment complete for digital downloads: they're unlocked in the gallery. Up to 10 photos bought one
 * by one can be saved from here too; the whole gallery is downloaded from the gallery itself.
 */
function PaidStep({ paid }) {
  const id = getActiveGalleryId()
  const shown = paid.photos.slice(0, 12)
  const canSave = !paid.all && paid.photos.length > 0 && paid.photos.length <= 10
  return (
    <CheckoutShell step={3} summary={false}>
      <div className="mx-auto max-w-[560px] rounded-2xl border border-border bg-surface-1 p-6 text-center md:p-8">
        <motion.span
          initial={{ scale: 0.4, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.35, ease }}
          className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-success text-white"
        >
          <Check size={24} weight="bold" />
        </motion.span>
        <h1 className="mt-5 text-30-m">Your downloads are ready</h1>
        <p className="mt-2 text-14-r text-type-2">
          {paid.all
            ? 'You own every photo in the gallery in high res. Download them from the gallery, one at a time or all at once.'
            : `${paid.photos.length === 1 ? 'This photo is' : `These ${paid.photos.length} photos are`} yours in high res. Download them here or from the gallery, any time.`}
        </p>
        <p className="mt-1 text-13-r tabular-nums text-type-3">Paid {money(paid.total)} · receipt sent to your email</p>
        {shown.length > 0 && (
          <div className="mt-6 flex flex-wrap justify-center gap-1.5">
            {shown.map((p) => (
              <img key={p.id} src={p.thumb} alt="" className="h-14 w-auto rounded-md object-cover ring-1 ring-black/5" />
            ))}
            {paid.photos.length > shown.length && <span className="self-center text-12-r text-type-2">+{paid.photos.length - shown.length}</span>}
          </div>
        )}
        <div className="mt-7 grid gap-2">
          {canSave && (
            <Button size="lg" onClick={() => downloadPhotos(paid.photos)}>
              <DownloadSimple size={18} /> Download {paid.photos.length === 1 ? 'photo' : `${paid.photos.length} photos`}
            </Button>
          )}
          <Button as={Link} to={galleryPath(id)} size="lg" variant={canSave ? 'outline' : 'default'}>
            {paid.all || !canSave ? 'Download in your gallery' : 'Back to your gallery'} <ArrowRight size={16} />
          </Button>
          {paid.prints > 0 && (
            <Button as={Link} to="/cart" variant="ghost">
              {paid.prints === 1 ? '1 print is' : `${paid.prints} prints are`} still in your cart
            </Button>
          )}
        </div>
      </div>
    </CheckoutShell>
  )
}

/** Offline order placed: nothing is charged here; the photographer marks it paid once the client pays them. */
function PlacedStep({ placed }) {
  const id = getActiveGalleryId()
  return (
    <CheckoutShell step={3} summary={false}>
      <div className="mx-auto max-w-[560px] rounded-2xl border border-border bg-surface-1 p-6 text-center md:p-8">
        <motion.span
          initial={{ scale: 0.4, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.35, ease }}
          className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-type-0 text-white"
        >
          <Receipt size={24} weight="bold" />
        </motion.span>
        <h1 className="mt-5 text-30-m">Order placed</h1>
        <p className="mt-2 text-14-r text-type-2">
          Pay {money(placed.total)} to your photographer directly. Your order goes ahead, and any downloads unlock, once they mark it paid.
        </p>
        <p className="mt-1 text-13-r tabular-nums text-type-3">Order details sent to {placed.email}</p>
        <div className="mt-7 grid gap-2">
          <Button as={Link} to={galleryPath(id)} size="lg">
            Back to your gallery <ArrowRight size={16} />
          </Button>
        </div>
      </div>
    </CheckoutShell>
  )
}
