import { useCallback, useMemo } from 'react'
import { persisted, readJSON } from '../../lib/persisted'
import { productById, packageById } from '../../data/catalog'
import { photos } from '../../data/gallery'
import { DEFAULT_GALLERY, getGallery } from '../../data/galleries'
import { cellAspect, defaultOrientation, frameInches, packagePrice, variantLabel, variantPrice } from '../../lib/pricing'
import { DEFAULT_CROP, clampCrop } from '../../lib/crop'
import { uid } from '../../lib/utils'

// Orders the photographer has received from their store (dummy). The orders themselves are a fixed,
// seeded list (the prototype's client checkout doesn't write orders yet); what the photographer
// changes is saved on top of them under `store-v3:dash-orders` as
//   { [orderId]: { status?, crops?: { [lineId]: crop }, sentAt?, shipments? } }
// so `useOrders()` always returns the seeded order with those edits applied.
//
// Order: { id, email, name, phone, shipping, billing (null = same as shipping), galleryId, galleryTitle,
//          placedAt (ms), method, status, lines, bundles, shippingCost, discount, taxRate, sentAt, shipments }
//   method   — 'stripe' | 'square' | 'paypal' | 'cash'
//   status   — 'pending' | 'confirmed' | 'cancelled' | 'failed'
//   lines    — [{ id, productId, variant, photoId, orientation, crop, qty, price, bundleId? }]
//              `price` is per item; lines in a bundle (a package) are included in the bundle's price (0)
//   bundles  — [{ id, packageId, name, price }]
//   shipments— [{ id, carrier, number, url, lineIds, delivered, addedAt }] (one per parcel)

const KEY = 'store-v3:dash-orders'

export const STATUSES = [
  { id: 'pending', label: 'Pending', tone: 'warn' },
  { id: 'confirmed', label: 'Confirmed', tone: 'success' },
  { id: 'cancelled', label: 'Cancelled', tone: 'neutral' },
  { id: 'failed', label: 'Failed', tone: 'danger' },
]
export const statusOf = (id) => STATUSES.find((s) => s.id === id) ?? STATUSES[0]

export const METHODS = {
  stripe: 'Stripe',
  square: 'Square',
  paypal: 'PayPal',
  cash: 'Cash',
}

/** Delivery status of one item, from its order's status, whether it's a file, and its parcel. */
export const LINE_STATUSES = {
  awaiting: { label: 'Awaiting approval', tone: 'warn' },
  unpaid: { label: 'Awaiting payment', tone: 'warn' },
  production: { label: 'In production', tone: 'neutral' },
  shipped: { label: 'Shipped', tone: 'info' },
  delivered: { label: 'Delivered', tone: 'success' },
  cancelled: { label: 'Cancelled', tone: 'neutral' },
  failed: { label: 'Not charged', tone: 'danger' },
}

export const CARRIERS = [
  { value: 'UPS', label: 'UPS', url: (n) => `https://www.ups.com/track?tracknum=${encodeURIComponent(n)}` },
  { value: 'USPS', label: 'USPS', url: (n) => `https://tools.usps.com/go/TrackConfirmAction?tLabels=${encodeURIComponent(n)}` },
  { value: 'FedEx', label: 'FedEx', url: (n) => `https://www.fedex.com/fedextrack/?trknbr=${encodeURIComponent(n)}` },
  { value: 'DHL', label: 'DHL', url: (n) => `https://www.dhl.com/us-en/home/tracking.html?tracking-id=${encodeURIComponent(n)}` },
  { value: 'Other', label: 'Other', url: null },
]
export const LIMITS = { tracking: 40, url: 300 }

/* ── Seed ────────────────────────────────────────────────────────────────── */

// A small seeded random so the list is the same on every load.
const rng = (seed) => () => {
  seed = (seed * 1664525 + 1013904223) % 4294967296
  return seed / 4294967296
}

const CUSTOMERS = [
  ['Lexie Taylor', 'lexie.taylor@gmail.com', '(415) 555-0142', '2140 Larkin St', 'San Francisco, CA 94109'],
  ['Marcus Bell', 'marcus.bell@outlook.com', '(212) 555-0187', '88 Greenwich Ave, Apt 4C', 'New York, NY 10011'],
  ['Priya Mehta', 'priya.mehta@gmail.com', '(512) 555-0110', '1607 W 6th St', 'Austin, TX 78703'],
  ['Hannah Okafor', 'hannah.okafor@icloud.com', '(617) 555-0163', '41 Commonwealth Ave', 'Boston, MA 02116'],
  ['Daniel Nguyen', 'dan.nguyen@gmail.com', '(206) 555-0129', '515 Pike St, Unit 1202', 'Seattle, WA 98101'],
  ['Sofia Romero', 'sofia.romero@yahoo.com', '(305) 555-0175', '1200 Brickell Bay Dr', 'Miami, FL 33131'],
  ['James Whitfield', 'j.whitfield@gmail.com', '(303) 555-0154', '2930 Umatilla St', 'Denver, CO 80211'],
  ['Amara Collins', 'amara.collins@gmail.com', '(503) 555-0191', '725 NW 23rd Ave', 'Portland, OR 97210'],
  ['Ethan Brooks', 'ethan.brooks@hey.com', '(312) 555-0138', '1550 N Lake Shore Dr', 'Chicago, IL 60610'],
  ['Grace Kim', 'grace.kim@gmail.com', '(310) 555-0122', '904 Ocean Ave', 'Santa Monica, CA 90403'],
  ['Noah Patel', 'noah.patel@proton.me', '(404) 555-0169', '3344 Peachtree Rd NE', 'Atlanta, GA 30326'],
  ['Olivia Grant', 'olivia.grant@gmail.com', '(615) 555-0147', '211 Broadway', 'Nashville, TN 37201'],
]

const GALLERIES = [
  [DEFAULT_GALLERY, 'Lexie & Taylor Wedding'],
  ['mehta-family', 'Mehta Family Session'],
  ['harbour-engagement', 'Harbour Engagement'],
  ['oakridge-seniors', 'Oakridge Senior Portraits'],
  ['nguyen-newborn', 'Nguyen Newborn'],
  ['coastal-elopement', 'Coastal Elopement'],
]

// What a seeded order can hold: product id and the variant picked (size first).
const ITEMS = [
  ['fine-art-print', { size: '4x6' }],
  ['fine-art-print', { size: '5x7', paper: 'matte' }],
  ['fine-art-print', { size: '8x10', paper: 'lustre' }],
  ['fine-art-print', { size: '11x14', paper: 'cotton' }],
  ['framed-print', { size: '11x14', frame: 'natural-oak' }],
  ['framed-print', { size: '16x20', frame: 'black-oak', mat: 'white' }],
  ['canvas', { size: '16x20' }],
  ['canvas', { size: '24x36', depth: 'thick' }],
  ['metal', {}],
  ['acrylic-block', { size: '5x7' }],
  ['desk-frame', { size: '5x7', frame: 'walnut' }],
  ['digital-download', { size: 'original' }],
  ['digital-download', { size: 'px3600' }],
  ['digital-download', { size: 'original' }],
]

const DAY = 86_400_000
/** "Today" for the seeded data, so ages (and therefore statuses) don't drift. */
export const NOW = Date.UTC(2026, 11, 4, 17, 30)

// Seeded ids are counted, not random, so saved edits (crops by line id) still match after a reload.
let seq = 0
const sid = (p) => `${p}${(seq++).toString(36)}`

const fullVariant = (product, v) => Object.fromEntries(product.options.map((o) => [o.id, v[o.id] ?? o.values[0].id]))

function makeLine(r, productId, v, extra = {}) {
  const product = productById[productId]
  const photo = photos[Math.floor(r() * photos.length)]
  const variant = fullVariant(product, v)
  return {
    id: sid('l'),
    productId,
    variant,
    photoId: photo.id,
    orientation: defaultOrientation(product, photo),
    crop: DEFAULT_CROP,
    qty: product.digital ? 1 : r() < 0.2 ? 2 : 1,
    price: variantPrice(product, variant),
    ...extra,
  }
}

function seed() {
  const r = rng(20261204)
  const hex = () => Math.floor(r() * 0xffffffff).toString(16).padStart(8, '0')
  const out = []
  for (let i = 0; i < 34; i++) {
    const [name, email, phone, line1, city] = CUSTOMERS[Math.floor(r() * CUSTOMERS.length)]
    const [galleryId, galleryTitle] = GALLERIES[Math.floor(r() * GALLERIES.length)]
    // Newest first, a day or two apart, with a time of day.
    const placedAt = NOW - Math.round((i * 2.1 + r() * 1.5) * DAY) - Math.round(r() * 10) * 3_600_000
    const roll = r()
    const age = (NOW - placedAt) / DAY
    let status = roll < 0.62 ? 'confirmed' : roll < 0.8 ? 'pending' : roll < 0.9 ? 'cancelled' : 'failed'
    if (age > 30 && status === 'pending') status = 'confirmed'
    const methodRoll = r()
    const method = status === 'pending' && methodRoll < 0.5 ? 'cash' : methodRoll < 0.5 ? 'stripe' : methodRoll < 0.72 ? 'square' : methodRoll < 0.9 ? 'paypal' : 'cash'

    const lines = []
    const bundles = []
    const count = 1 + Math.floor(r() * 4)
    for (let k = 0; k < count; k++) {
      const [pid, v] = ITEMS[Math.floor(r() * ITEMS.length)]
      lines.push(makeLine(r, pid, v))
    }
    // Every few orders include a package: its items are listed under it and paid by its price.
    if (r() < 0.25) {
      const pkg = packageById[['the-keepsake', 'the-heirloom', 'gallery-wall'][Math.floor(r() * 3)]]
      const bundleId = sid('b')
      bundles.push({ id: bundleId, packageId: pkg.id, name: pkg.name, price: packagePrice(pkg) })
      pkg.slots.forEach((s) => lines.push({ ...makeLine(r, s.productId, s.variant, { bundleId, price: 0 }), qty: s.qty }))
    }

    const prints = lines.filter((l) => !productById[l.productId].digital)
    const shippingCost = prints.length ? [12, 18, 24][Math.min(2, Math.floor(prints.length / 2))] : 0
    const discount = r() < 0.2 ? 0.1 : 0

    // Confirmed print orders older than 5 days have shipped, in one or two parcels.
    const shipments = []
    if (status === 'confirmed' && prints.length && age > 5) {
      const split = prints.length > 2 && r() < 0.6 ? Math.ceil(prints.length / 2) : prints.length
      const groups = [prints.slice(0, split), prints.slice(split)].filter((g) => g.length)
      groups.forEach((g, gi) => {
        const carrier = CARRIERS[Math.floor(r() * 3)]
        const number = carrier.value === 'UPS' ? `1Z${hex().toUpperCase()}${hex().slice(0, 6).toUpperCase()}` : `9400${Math.floor(r() * 1e15).toString().padStart(15, '0')}`
        shipments.push({ id: sid('s'), carrier: carrier.value, number, url: carrier.url(number), lineIds: g.map((l) => l.id), delivered: age > 12 || (gi === 0 && age > 9), addedAt: placedAt + (4 + gi) * DAY })
      })
    }

    out.push({
      id: `${hex()}${hex()}${hex()}`.slice(0, 24),
      name,
      email,
      phone,
      shipping: { line1, city, country: 'United States' },
      billing: r() < 0.8 ? null : { line1: '1600 Amphitheatre Pkwy', city: 'Mountain View, CA 94043', country: 'United States' },
      galleryId,
      galleryTitle,
      placedAt,
      method,
      status,
      lines,
      bundles,
      shippingCost,
      discount,
      taxRate: 0.0825,
      sentAt: status === 'confirmed' ? placedAt + 60_000 : null,
      shipments,
    })
  }
  return out
}

const SEED = seed()

/* ── Saved edits ─────────────────────────────────────────────────────────── */

const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v)
const readCrop = (c) => (isObj(c) && [c.zoom, c.ox, c.oy].every(Number.isFinite) ? { zoom: c.zoom, ox: c.ox, oy: c.oy } : null)
const readShipment = (s) =>
  isObj(s) && typeof s.id === 'string' && typeof s.number === 'string'
    ? {
        id: s.id,
        carrier: typeof s.carrier === 'string' ? s.carrier : 'Other',
        number: s.number.slice(0, LIMITS.tracking),
        url: typeof s.url === 'string' ? s.url.slice(0, LIMITS.url) : '',
        lineIds: Array.isArray(s.lineIds) ? s.lineIds.filter((x) => typeof x === 'string') : [],
        delivered: s.delivered === true,
        addedAt: Number.isFinite(s.addedAt) ? s.addedAt : NOW,
      }
    : null

const load = (key) => {
  const v = readJSON(key, {})
  if (!isObj(v)) return {}
  return Object.fromEntries(
    Object.entries(v).filter(([, e]) => isObj(e)).map(([id, e]) => [id, {
      ...(STATUSES.some((s) => s.id === e.status) ? { status: e.status } : {}),
      ...(isObj(e.crops) ? { crops: Object.fromEntries(Object.entries(e.crops).map(([k, c]) => [k, readCrop(c)]).filter(([, c]) => c)) } : {}),
      ...(Number.isFinite(e.sentAt) ? { sentAt: e.sentAt } : {}),
      ...(Array.isArray(e.shipments) ? { shipments: e.shipments.map(readShipment).filter(Boolean) } : {}),
    }])
  )
}

const edits = persisted(KEY, load)

/* ── Derived ─────────────────────────────────────────────────────────────── */

const apply = (o, e) => {
  if (!e) return o
  return {
    ...o,
    status: e.status ?? o.status,
    sentAt: e.sentAt ?? o.sentAt,
    shipments: e.shipments ?? o.shipments,
    lines: e.crops ? o.lines.map((l) => (e.crops[l.id] ? { ...l, crop: e.crops[l.id], cropEdited: true } : l)) : o.lines,
  }
}

export const isDigitalLine = (l) => !!productById[l.productId]?.digital

/** The line's delivery status (a key of LINE_STATUSES). */
export function lineStatus(order, line) {
  if (order.status === 'pending') return order.method === 'cash' ? 'unpaid' : 'awaiting'
  if (order.status === 'cancelled') return 'cancelled'
  if (order.status === 'failed') return 'failed'
  if (isDigitalLine(line)) return 'delivered'
  const s = order.shipments.find((x) => x.lineIds.includes(line.id))
  return s ? (s.delivered ? 'delivered' : 'shipped') : 'production'
}

/** Subtotal (items + packages), discount, shipping, tax and total. */
export function totals(order) {
  const items = order.lines.reduce((s, l) => s + l.price * l.qty, 0) + order.bundles.reduce((s, b) => s + b.price, 0)
  const discount = Math.round(items * order.discount * 100) / 100
  const tax = Math.round((items - discount) * order.taxRate * 100) / 100
  const total = Math.round((items - discount + order.shippingCost + tax) * 100) / 100
  return { items, discount, shipping: order.shippingCost, tax, total }
}

/** What the line shows: product name, its options and size, the photo and the print's shape. */
export function describeLine(line) {
  const product = productById[line.productId]
  const photo = photos.find((p) => p.id === line.photoId) ?? photos[0]
  const digital = !!product.digital
  return {
    product,
    photo,
    digital,
    name: product.name,
    options: variantLabel(product, line.variant),
    aspect: digital ? photo.w / photo.h : cellAspect(product, line.variant, line.orientation),
    inches: digital ? null : frameInches(product, line.variant, line.orientation),
  }
}

/** The order's number as shown: `#` and its first 8 characters, upper-case. */
export const orderNumber = (o) => `#${o.id.slice(0, 8).toUpperCase()}`
/** The gallery's current title when it still exists, else the one saved with the order. */
export const galleryTitleOf = (o) => getGallery(o.galleryId)?.title ?? o.galleryTitle

/**
 * Every order (newest first) with the photographer's edits, plus the actions:
 *   approve(id)        pending → confirmed (an online order is charged, a cash order is marked paid)
 *   cancel(id)         pending → cancelled
 *   setCrop(id, lineId, crop)
 *   resend(id)         records when the download link was last emailed
 *   addShipment(id, { carrier, number, url, lineIds }) / removeShipment(id, shipmentId)
 */
export function useOrders() {
  const [saved, setSaved] = edits.use()
  const orders = useMemo(() => SEED.map((o) => apply(o, saved[o.id])), [saved])
  const patch = useCallback((id, fn) => setSaved((cur) => ({ ...cur, [id]: { ...cur[id], ...fn(cur[id] ?? {}) } })), [setSaved])

  const approve = useCallback((id) => patch(id, () => ({ status: 'confirmed', sentAt: Date.now() })), [patch])
  const cancel = useCallback((id) => patch(id, () => ({ status: 'cancelled' })), [patch])
  const setCrop = useCallback((id, lineId, crop) => patch(id, (e) => ({ crops: { ...e.crops, [lineId]: crop } })), [patch])
  const resend = useCallback((id) => patch(id, () => ({ sentAt: Date.now() })), [patch])
  const shipmentsOf = (id, e) => e.shipments ?? SEED.find((o) => o.id === id)?.shipments ?? []
  const addShipment = useCallback(
    (id, s) => patch(id, (e) => ({ shipments: [...shipmentsOf(id, e), { id: uid(), delivered: false, addedAt: Date.now(), ...s }] })),
    [patch] // eslint-disable-line react-hooks/exhaustive-deps
  )
  const removeShipment = useCallback(
    (id, sid) => patch(id, (e) => ({ shipments: shipmentsOf(id, e).filter((s) => s.id !== sid) })),
    [patch] // eslint-disable-line react-hooks/exhaustive-deps
  )

  return { orders, approve, cancel, setCrop, resend, addShipment, removeShipment }
}

/** Orders received, revenue and average order value. Revenue counts confirmed orders only. */
export function metrics(orders) {
  const paid = orders.filter((o) => o.status === 'confirmed')
  const revenue = paid.reduce((s, o) => s + totals(o).total, 0)
  const monthStart = new Date(NOW)
  monthStart.setUTCDate(1)
  monthStart.setUTCHours(0, 0, 0, 0)
  return {
    count: orders.length,
    thisMonth: orders.filter((o) => o.placedAt >= monthStart.getTime()).length,
    pending: orders.filter((o) => o.status === 'pending').length,
    revenue: Math.round(revenue * 100) / 100,
    paid: paid.length,
    average: paid.length ? Math.round((revenue / paid.length) * 100) / 100 : 0,
  }
}

export const clampLineCrop = (line, crop) => {
  const d = describeLine(line)
  return clampCrop(crop, d.photo, d.aspect)
}

const DATE = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
const TIME = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit' })
export const fmtDate = (ms) => DATE.format(ms)
export const fmtDateTime = (ms) => `${DATE.format(ms)} at ${TIME.format(ms)}`
