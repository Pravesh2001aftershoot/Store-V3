import { persisted, readJSON } from '../lib/persisted'

// Campaigns & automations: the photographer's marketing, saved in localStorage under `store-v3:campaigns`
// (no account sync). The dashboard's Campaigns tab writes it; the client gallery and store read it to show banners
// and to accept coupon codes at checkout.
//
//   campaign = {
//     id, kind: 'campaign' | 'automation', name, preset (the preset it started from, or null),
//     status: 'draft' | 'active' | 'paused',
//     start, end            campaign only: 'yyyy-mm-dd', the end day included. A one-day campaign has start === end.
//     trigger               automation only: { id, amount, unit: 'hours' | 'days' } (see TRIGGERS). `id` is the event; `amount` / `unit`
//                           are derived on save from the longest reminder's delay (what the gallery-expiring banner window uses).
//     audience              { kind: 'group', group: 'all' | 'client' | 'guest' } | { kind: 'gallery', galleryIds: [id] }
//     coupons               [{ id, code, type: 'percent' | 'amount' | 'shipping', value, minSpend, from, to }]
//                           `from` / `to` ('yyyy-mm-dd' or ''): campaign only, the days within start..end the code works on (both included).
//                           '' = no limit on that side, so both empty = the whole campaign.
//     channels: {
//       email:   { on, items: [email] }   — up to MAX_EMAILS, each sent on its own day
//                email = { id, emailId (a saved email in the Email editor), couponId | null, sendOn: 'yyyy-mm-dd' | '', delay }
//                delay (automation only; the email is then a reminder): { amount: 0–90, unit: 'hours' | 'days' }, how long after / before the trigger it goes out
//                couponId null = a plain promotional or reminder email with no coupon; sendOn (campaign): the day it goes out, '' = the start day
//       gallery: { on, ...banner }   — shown in the client gallery (GALLERY_BANNERS)
//       store:   { on, ...banner }   — shown in the print store (STORE_BANNERS)
//     }
//   }
//   banner = { type, headline, body, cta, to: 'shop' | 'packages' | 'gallery', couponId | null, tone: 'dark' | 'light' | 'accent', after }
//   `after` (the in-grid card only): how many photos come before it.
//
// A campaign shows from its start day to its end day while it's Active; an automation shows while it's Active and its
// trigger is true for the visitor (see `triggerHolds`).

const KEY = 'store-v3:campaigns'
export const MAX_CAMPAIGNS = 40
export const MAX_EMAILS = 5
export const LIMITS = { name: 60, headline: 60, body: 140, cta: 24, code: 16, discount: 99999 }

export const KINDS = [
  { id: 'campaign', label: 'Campaign', plural: 'Campaigns' },
  { id: 'automation', label: 'Automation', plural: 'Automations' },
]

// ---- Channels ----

export const CHANNELS = [
  { id: 'email', label: 'Email', hint: 'Sent to your contacts, built in the Email editor' },
  { id: 'gallery', label: 'Gallery banner', hint: 'Shown to clients inside their gallery' },
  { id: 'store', label: 'Store banner', hint: 'Shown in your print store' },
]

export const GALLERY_BANNERS = [
  { id: 'strip', label: 'Top strip', hint: 'A slim bar above the cover' },
  { id: 'card', label: 'Card in the grid', hint: 'A small card between the photos' },
  { id: 'popup', label: 'Welcome pop-up', hint: 'Opens once when the gallery does' },
]
export const STORE_BANNERS = [
  { id: 'strip', label: 'Top strip', hint: 'Replaces the bar above the store header' },
  { id: 'hero', label: 'Home banner', hint: 'A wide banner at the top of the store home' },
]
export const BANNER_TONES = [
  { id: 'dark', label: 'Dark' },
  { id: 'light', label: 'Light' },
  { id: 'accent', label: 'Accent' },
]
export const BANNER_LINKS = [
  { id: 'shop', label: 'Shop all prints', path: '/shop' },
  { id: 'packages', label: 'Packages', path: '/packages' },
  { id: 'gallery', label: 'The gallery', path: null },
]
export const bannerTypes = (channel) => (channel === 'gallery' ? GALLERY_BANNERS : STORE_BANNERS)

// ---- Triggers (automations) ----

export const TRIGGERS = [
  { id: 'abandoned-cart', label: 'Abandoned cart', hint: 'A client leaves prints or digital items in the cart without checking out', when: 'after', of: 'the cart was left', amount: 1, unit: 'hours', email: 'cart-reminder', headline: 'Still thinking it over?', body: 'Your prints are saved in your cart.', cta: 'Back to my cart', coupon: { code: 'COMEBACK10', type: 'percent', value: 10 } },
  { id: 'gallery-expiring', label: 'Gallery expiring', hint: 'A gallery is close to its expiry date', when: 'before', of: 'the gallery expires', amount: 7, unit: 'days', email: 'gallery-expiring', headline: 'Your gallery closes soon', body: 'Download and order your favourites before it’s gone.', cta: 'Order prints', coupon: { code: 'LASTCALL15', type: 'percent', value: 15 } },
  { id: 'gallery-live', label: 'Gallery shared', hint: 'You share a gallery with a client', when: 'after', of: 'the gallery is shared', amount: 0, unit: 'hours', email: 'gallery-live', headline: 'Your photos are ready', body: 'Welcome gift: free shipping on your first print order.', cta: 'See your gallery', coupon: { code: 'WELCOME', type: 'shipping', value: 0 } },
  { id: 'favourites', label: 'Favourites, no order', hint: 'A client hearts photos but hasn’t ordered', when: 'after', of: 'the last favourite', amount: 3, unit: 'days', email: 'print-sale', headline: 'Turn your favourites into prints', body: 'Order the photos you loved, framed and ready to hang.', cta: 'Shop favourites', coupon: { code: 'LOVED10', type: 'percent', value: 10 } },
  { id: 'gallery-expired', label: 'Gallery expired', hint: 'A gallery has closed: invite the client back', when: 'after', of: 'the gallery expired', amount: 2, unit: 'days', email: 'rebook', headline: 'Missed your gallery?', body: 'Ask us to reopen it and order your favourites.', cta: 'Contact the studio', coupon: null },
]
export const triggerById = (id) => TRIGGERS.find((t) => t.id === id)

/** "1 hour after the cart was left", "7 days before the gallery expires". */
export const triggerText = (t) => {
  const def = triggerById(t.id)
  if (!def) return ''
  if (!t.amount) return `As soon as ${def.of}`
  return `${t.amount} ${t.unit === 'hours' ? (t.amount === 1 ? 'hour' : 'hours') : t.amount === 1 ? 'day' : 'days'} ${def.when} ${def.of}`
}

const unitWord = (n, unit) => (unit === 'hours' ? (n === 1 ? 'hour' : 'hours') : n === 1 ? 'day' : 'days')
const hoursOf = (d) => (d.unit === 'days' ? d.amount * 24 : d.amount)

/** A reminder's timing as a short phrase: "Right away", "1 hour", "3 days". */
export const delayShort = (d) => (d?.amount ? `${d.amount} ${unitWord(d.amount, d.unit)}` : 'Right away')

/** "1 hour after the cart was left" for one reminder (`delay` = { amount, unit }) of a trigger. */
export const reminderText = (trigger, delay) => triggerText({ id: trigger.id, ...delay })

/** An automation's reminders in the order they go out. */
export const remindersInOrder = (c) => {
  const def = triggerById(c.trigger.id)
  const items = c.channels.email.items.filter((m) => m.delay)
  return items.sort((a, b) => (def?.when === 'before' ? hoursOf(b.delay) - hoursOf(a.delay) : hoursOf(a.delay) - hoursOf(b.delay)))
}

/** "1 hour after the cart was left", or for several: "3 reminders: 1 hour, 3 hours after the cart was left". */
export function remindersText(c) {
  const def = triggerById(c.trigger.id)
  const list = c.channels.email.on ? remindersInOrder(c) : []
  if (!def || !list.length) return triggerText(c.trigger)
  if (list.length === 1) return reminderText(c.trigger, list[0].delay)
  const times = list.map((m) => (m.delay.amount ? `${m.delay.amount} ${unitWord(m.delay.amount, m.delay.unit)}` : 'right away'))
  return `${list.length} reminders: ${times.join(', ')} ${def.when} ${def.of}`
}

// ---- Audience ----

export const GROUPS = [
  { id: 'all', label: 'Everyone', hint: 'Every client and guest' },
  { id: 'client', label: 'Clients', hint: 'People you’ve photographed for' },
  { id: 'guest', label: 'Guests', hint: 'People invited to a client’s gallery' },
]
export const groupLabel = (id) => GROUPS.find((g) => g.id === id)?.label ?? 'Everyone'

/** Short description of who a campaign goes to. `galleries` is the registry list (to name the galleries). */
export function audienceText(a, galleries = []) {
  if (a.kind === 'gallery') {
    const names = a.galleryIds.map((id) => galleries.find((g) => g.id === id)?.title).filter(Boolean)
    if (!names.length) return 'No gallery picked'
    return names.length === 1 ? names[0] : `${names.length} galleries`
  }
  return groupLabel(a.group)
}

// ---- Coupons ----

export const COUPON_TYPES = [
  { id: 'percent', label: 'Percent off', short: '%' },
  { id: 'amount', label: 'Amount off', short: '$' },
  { id: 'shipping', label: 'Free shipping', short: '' },
]

/** "10% off", "$20 off", "Free shipping". */
export function couponLabel(c) {
  if (!c) return ''
  if (c.type === 'shipping') return 'Free shipping'
  if (c.type === 'amount') return `$${c.value} off`
  return `${c.value}% off`
}

/** What a coupon takes off `subtotal`: `{ off, freeShip }`. Under its minimum spend it takes off nothing. */
export function couponOff(c, subtotal) {
  if (!c || subtotal < (c.minSpend || 0)) return { off: 0, freeShip: false }
  if (c.type === 'shipping') return { off: 0, freeShip: true }
  if (c.type === 'amount') return { off: Math.min(subtotal, c.value), freeShip: false }
  return { off: Math.round(subtotal * (c.value / 100)), freeShip: false }
}

/** The code the store has always accepted. */
const BASE_COUPONS = [{ id: 'base-lexie10', code: 'LEXIE10', type: 'percent', value: 10, minSpend: 0 }]

/** One email of a campaign: no saved email yet, and `couponId` (null = no coupon). */
export const makeEmail = (patch = {}) => ({ id: uid('m'), emailId: null, couponId: null, sendOn: '', delay: null, ...patch })

export const makeCoupon = (patch = {}) => ({ id: uid('k'), code: '', type: 'percent', value: 10, minSpend: 0, from: '', to: '', ...patch })

/** Whether a coupon works on `now`: inside its own `from`..`to` days (an empty side is open). The campaign's dates are checked apart. */
export const couponOnDay = (k, now = today()) => (!k.from || now >= k.from) && (!k.to || now <= k.to)

/** "Only May 3 – 5", "From May 3", "Until May 5", or '' when it works the whole campaign. */
export function couponWindow(k) {
  if (!k.from && !k.to) return ''
  if (k.from && k.to) return `Only ${dateRange(k.from, k.to)}`
  return k.from ? `From ${dateRange(k.from, k.from)}` : `Until ${dateRange(k.to, k.to)}`
}

/** Upper-case letters and digits only, limited. */
export const cleanCode = (v) => String(v ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, LIMITS.code)

// ---- Ids and dates ----

const uid = (p = 'c') => `${p}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`

const pad = (n) => String(n).padStart(2, '0')
/** 'yyyy-mm-dd' for a local date. */
export const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
/** A local date from 'yyyy-mm-dd' (noon, so daylight saving can't move the day). */
export const fromIso = (s) => { const [y, m, d] = String(s).split('-').map(Number); return new Date(y, (m || 1) - 1, d || 1, 12) }
export const today = () => iso(new Date())
export const addDays = (s, n) => { const d = fromIso(s); d.setDate(d.getDate() + n); return iso(d) }
const validIso = (s) => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s)

/** "May 10", or "May 3 – 10", or "Nov 28 – Dec 1" (the year when it isn't this one). */
export function dateRange(start, end) {
  if (!validIso(start)) return 'No dates'
  const fmt = (s, year) => fromIso(s).toLocaleDateString(undefined, { month: 'short', day: 'numeric', ...(year ? { year: 'numeric' } : {}) })
  const year = fromIso(start).getFullYear() !== new Date().getFullYear()
  if (!validIso(end) || end === start) return fmt(start, year)
  const same = fromIso(start).getMonth() === fromIso(end).getMonth() && fromIso(start).getFullYear() === fromIso(end).getFullYear()
  return `${fmt(start, year)} – ${same ? fromIso(end).getDate() : fmt(end, year)}`
}

/** The nth (1-based) given weekday (0 = Sunday) of a month. */
const nthWeekday = (year, month, weekday, n) => {
  const first = new Date(year, month, 1, 12)
  return new Date(year, month, 1 + ((weekday - first.getDay() + 7) % 7) + (n - 1) * 7, 12)
}

// ---- Presets ----

/**
 * The campaigns to start from. `dates(year)` gives the run for that year; `nextRun` picks the first year whose run hasn't
 * ended. `email` is an Email editor template; `coupon` is the suggested code.
 */
export const PRESETS = [
  { id: 'valentines', name: 'Valentine’s Day', blurb: 'Prints and albums for couples', email: 'valentines-day', headline: 'For the one you love', body: 'Turn a favourite photo of the two of you into a keepsake.', cta: 'Shop gifts', coupon: { code: 'LOVE15', type: 'percent', value: 15 }, dates: (y) => ({ start: `${y}-02-07`, end: `${y}-02-14` }) },
  { id: 'mothers-day', name: 'Mother’s Day', blurb: 'The week before the second Sunday of May', email: 'mothers-day', headline: 'Give Mum a photo she’ll treasure', body: 'A framed print or album is a gift that keeps on giving.', cta: 'Shop gifts', coupon: { code: 'MUM15', type: 'percent', value: 15 }, dates: (y) => { const d = iso(nthWeekday(y, 4, 0, 2)); return { start: addDays(d, -7), end: d } } },
  { id: 'fathers-day', name: 'Father’s Day', blurb: 'The week before the third Sunday of June', email: 'fathers-day', headline: 'A gift for Dad', body: 'Give Dad a photo of the family to put on his desk.', cta: 'Shop gifts', coupon: { code: 'DAD15', type: 'percent', value: 15 }, dates: (y) => { const d = iso(nthWeekday(y, 5, 0, 3)); return { start: addDays(d, -7), end: d } } },
  { id: 'black-friday', name: 'Black Friday', blurb: 'Friday to Sunday after Thanksgiving', email: 'black-friday', headline: 'Black Friday: our biggest sale', body: 'The biggest prints and albums sale of the year.', cta: 'Shop the sale', coupon: { code: 'BF30', type: 'percent', value: 30 }, dates: (y) => { const d = iso(nthWeekday(y, 10, 4, 4)); return { start: addDays(d, 1), end: addDays(d, 3) } } },
  { id: 'cyber-monday', name: 'Cyber Monday', blurb: 'One day, the Monday after Black Friday', email: 'sale-live', headline: 'Cyber Monday: today only', body: 'One last day of Black Friday prices.', cta: 'Shop now', coupon: { code: 'CYBER25', type: 'percent', value: 25 }, dates: (y) => { const d = iso(nthWeekday(y, 10, 4, 4)); return { start: addDays(d, 4), end: addDays(d, 4) } } },
  { id: 'holiday', name: 'Holiday gifts', blurb: 'Order-by deadline for the holidays', email: 'holiday-deadline', headline: 'Order by Dec 15 for the holidays', body: 'Prints, albums and cards, delivered in time.', cta: 'Shop gifts', coupon: { code: 'HOLIDAY20', type: 'percent', value: 20 }, dates: (y) => ({ start: `${y}-12-01`, end: `${y}-12-15` }) },
  { id: 'flash', name: 'Flash sale', blurb: 'A single day', email: 'sale-live', headline: 'One day only', body: 'Take 20% off prints today.', cta: 'Shop now', coupon: { code: 'FLASH20', type: 'percent', value: 20 }, dates: () => ({ start: addDays(today(), 7), end: addDays(today(), 7) }) },
  { id: 'announce', name: 'News, no discount', blurb: 'A message to your clients: new products, mini sessions', email: 'mini-sessions', headline: 'Something new from the studio', body: 'Take a look at what’s new.', cta: 'Take a look', coupon: null, dates: () => ({ start: addDays(today(), 3), end: addDays(today(), 10) }) },
  { id: 'blank', name: 'Start from scratch', blurb: 'Your own dates, words and channels', email: null, headline: '', body: '', cta: 'Shop now', coupon: null, dates: () => ({ start: addDays(today(), 1), end: addDays(today(), 7) }) },
]
export const presetById = (id) => PRESETS.find((p) => p.id === id)

/** A preset's run in the first year it hasn't ended. */
export function nextRun(preset) {
  const y = new Date().getFullYear()
  for (const year of [y, y + 1]) {
    const r = preset.dates(year)
    if (r.end >= today()) return r
  }
  return preset.dates(y + 1)
}

// ---- Building ----

const banner = (type, o = {}) => ({ on: false, type, headline: '', body: '', cta: 'Shop now', to: 'shop', couponId: null, tone: 'dark', after: 12, ...o })

/** A new campaign (a preset) or automation (a trigger), as a draft with every channel off. */
export function createCampaign({ kind = 'campaign', preset, trigger } = {}) {
  const base = { id: uid(), kind, status: 'draft', created: Date.now(), updatedAt: Date.now() }
  if (kind === 'automation') {
    const def = triggerById(trigger) ?? TRIGGERS[0]
    const coupons = def.coupon ? [makeCoupon(def.coupon)] : []
    return {
      ...base, name: def.label, preset: null,
      trigger: { id: def.id, amount: def.amount, unit: def.unit },
      audience: { kind: 'group', group: 'all' },
      coupons,
      emailTemplate: def.email,
      channels: {
        email: { on: true, items: [makeEmail({ couponId: coupons[0]?.id ?? null, delay: { amount: def.amount, unit: def.unit } })] },
        gallery: banner('strip', { headline: def.headline, body: def.body, cta: def.cta, couponId: coupons[0]?.id ?? null }),
        store: banner('strip', { headline: def.headline, body: def.body, cta: def.cta, couponId: coupons[0]?.id ?? null }),
      },
    }
  }
  const p = presetById(preset) ?? presetById('blank')
  const coupons = p.coupon ? [makeCoupon(p.coupon)] : []
  const { start, end } = nextRun(p)
  const copy = { headline: p.headline, body: p.body, cta: p.cta, couponId: coupons[0]?.id ?? null }
  return {
    ...base, name: p.id === 'blank' ? 'Untitled campaign' : p.name, preset: p.id,
    start, end,
    audience: { kind: 'group', group: 'all' },
    coupons,
    emailTemplate: p.email,
    channels: {
      email: { on: !!p.email, items: p.email ? [makeEmail({ couponId: coupons[0]?.id ?? null })] : [] },
      gallery: banner('strip', { ...copy, on: true }),
      store: banner('strip', { ...copy, on: true }),
    },
  }
}

// ---- Status ----

export const STATUS = {
  draft: { label: 'Draft', tone: 'muted' },
  scheduled: { label: 'Scheduled', tone: 'info' },
  live: { label: 'Live', tone: 'success' },
  ended: { label: 'Ended', tone: 'neutral' },
  paused: { label: 'Paused', tone: 'warn' },
}

/** What a campaign is right now: 'draft' | 'paused' | 'scheduled' | 'live' | 'ended'. Automations are 'live' while active. */
export function phaseOf(c, now = today()) {
  if (c.status === 'draft') return 'draft'
  if (c.status === 'paused') return 'paused'
  if (c.kind === 'automation') return 'live'
  if (now < c.start) return 'scheduled'
  if (now > c.end) return 'ended'
  return 'live'
}

/** "Starts in 12 days", "Ends tomorrow", "Ended 3 days ago", "Runs on {trigger}". */
export function whenText(c, now = today()) {
  const phase = phaseOf(c, now)
  if (c.kind === 'automation') return remindersText(c)
  const days = (a, b) => Math.round((fromIso(b) - fromIso(a)) / 86400000)
  const n = (v, w) => `${v} ${w}${v === 1 ? '' : 's'}`
  if (phase === 'scheduled' || (phase === 'draft' && c.start > now)) { const d = days(now, c.start); return d === 1 ? 'Starts tomorrow' : `Starts in ${n(d, 'day')}` }
  if (c.end < now) { const d = days(c.end, now); return d === 1 ? 'Ended yesterday' : `Ended ${n(d, 'day')} ago` }
  const d = days(now, c.end)
  return d === 0 ? 'Ends today' : d === 1 ? 'Ends tomorrow' : `Ends in ${n(d, 'day')}`
}

/** What stops a campaign from going live: `[{ text, part }]` (`part` is the editor part that fixes it); empty when it can. */
export function problems(c) {
  const out = []
  const add = (text, part) => out.push({ text, part })
  if (!c.name.trim()) add('Give it a name', 'details')
  if (c.kind === 'campaign') {
    if (!validIso(c.start) || !validIso(c.end)) add('Set the start and end dates', 'details')
    else if (c.end < c.start) add('The end date is before the start date', 'details')
    else if (c.end < today()) add('The end date has passed', 'details')
  }
  if (c.audience.kind === 'gallery' && !c.audience.galleryIds.length) add('Pick at least one gallery', 'audience')
  const { email, gallery, store } = c.channels
  if (!email.on && !gallery.on && !store.on) add('Turn on at least one channel', 'gallery')
  if (email.on && !email.items.length) add('Add an email', 'email')
  else if (email.on && email.items.some((m) => !m.emailId)) add('Pick an email', 'email')
  if (gallery.on && !gallery.headline.trim()) add('The gallery banner needs a headline', 'gallery')
  if (store.on && !store.headline.trim()) add('The store banner needs a headline', 'store')
  if (c.coupons.some((k) => !k.code)) add('A coupon needs a code', 'coupons')
  if (c.coupons.some((k) => k.from && k.to && k.to < k.from)) add('A coupon ends before it starts', 'coupons')
  return out
}

// ---- Storage ----

const clampNum = (v, lo, hi, d) => { const n = Number(v); return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : d }
const text = (v, max, d = '') => (typeof v === 'string' ? v.slice(0, max) : d)

const cleanBanner = (b, channel) => {
  const types = bannerTypes(channel).map((t) => t.id)
  return {
    on: !!b?.on,
    type: types.includes(b?.type) ? b.type : 'strip',
    headline: text(b?.headline, LIMITS.headline),
    body: text(b?.body, LIMITS.body),
    cta: text(b?.cta, LIMITS.cta),
    to: BANNER_LINKS.some((l) => l.id === b?.to) ? b.to : 'shop',
    couponId: typeof b?.couponId === 'string' ? b.couponId : null,
    tone: BANNER_TONES.some((t) => t.id === b?.tone) ? b.tone : 'dark',
    after: clampNum(b?.after, 4, 60, 12),
  }
}

/** An email channel's emails. A campaign saved with one email on the channel itself (`emailId`, `couponId`, `sendOn`) becomes a list of one. */
const cleanEmails = (e, fallback) => {
  const list = Array.isArray(e?.items) ? e.items : e?.emailId || e?.couponId || e?.sendOn ? [e] : []
  return list.slice(0, MAX_EMAILS).map((m) => ({
    id: typeof m?.id === 'string' ? m.id : uid('m'),
    emailId: typeof m?.emailId === 'string' ? m.emailId : null,
    couponId: typeof m?.couponId === 'string' ? m.couponId : null,
    sendOn: validIso(m?.sendOn) ? m.sendOn : '',
    // An automation's email is a reminder with its own delay; older ones take the automation's single timing.
    delay: fallback ? { amount: clampNum(m?.delay?.amount, 0, 90, fallback.amount), unit: ['hours', 'days'].includes(m?.delay?.unit) ? m.delay.unit : fallback.unit } : null,
  }))
}

const cleanCoupon = (k) => ({
  id: String(k.id),
  code: cleanCode(k.code),
  type: COUPON_TYPES.some((t) => t.id === k.type) ? k.type : 'percent',
  value: clampNum(k.value, 0, LIMITS.discount, 10),
  minSpend: clampNum(k.minSpend, 0, LIMITS.discount, 0),
  from: validIso(k.from) ? k.from : '',
  to: validIso(k.to) ? k.to : '',
})

const clean = (c) => {
  const kind = c.kind === 'automation' ? 'automation' : 'campaign'
  const coupons = Array.isArray(c.coupons) ? c.coupons.filter((k) => k?.id).map(cleanCoupon).slice(0, 5) : []
  const a = c.audience
  const out = {
    id: String(c.id),
    kind,
    name: text(c.name, LIMITS.name),
    preset: typeof c.preset === 'string' ? c.preset : null,
    status: ['draft', 'active', 'paused'].includes(c.status) ? c.status : 'draft',
    created: typeof c.created === 'number' ? c.created : Date.now(),
    updatedAt: typeof c.updatedAt === 'number' ? c.updatedAt : Date.now(),
    emailTemplate: typeof c.emailTemplate === 'string' ? c.emailTemplate : null,
    audience: a?.kind === 'gallery'
      ? { kind: 'gallery', galleryIds: Array.isArray(a.galleryIds) ? a.galleryIds.filter((g) => typeof g === 'string') : [] }
      : { kind: 'group', group: GROUPS.some((g) => g.id === a?.group) ? a.group : 'all' },
    coupons,
    channels: {
      email: { on: !!c.channels?.email?.on, items: cleanEmails(c.channels?.email, kind === 'automation' ? { amount: clampNum(c.trigger?.amount, 0, 90, triggerById(c.trigger?.id)?.amount ?? 1), unit: c.trigger?.unit === 'days' ? 'days' : c.trigger?.unit === 'hours' ? 'hours' : triggerById(c.trigger?.id)?.unit ?? 'hours' } : null) },
      gallery: cleanBanner(c.channels?.gallery, 'gallery'),
      store: cleanBanner(c.channels?.store, 'store'),
    },
  }
  for (const ch of ['gallery', 'store']) if (!coupons.some((k) => k.id === out.channels[ch].couponId)) out.channels[ch].couponId = null
  out.channels.email.items = out.channels.email.items.map((m) => (coupons.some((k) => k.id === m.couponId) ? m : { ...m, couponId: null }))
  if (kind === 'automation') {
    const def = triggerById(c.trigger?.id) ?? TRIGGERS[0]
    // The trigger's own timing is the longest reminder's delay (the gallery-expiring banner shows from then on).
    const longest = out.channels.email.items.reduce((a, m) => (!a || hoursOf(m.delay) > hoursOf(a) ? m.delay : a), null)
    out.trigger = { id: def.id, amount: longest?.amount ?? def.amount, unit: longest?.unit ?? def.unit }
  } else {
    out.start = validIso(c.start) ? c.start : today()
    out.end = validIso(c.end) ? c.end : out.start
    // A coupon's days sit inside the campaign's: pull them in when the campaign's dates move.
    out.coupons = out.coupons.map((k) => ({
      ...k,
      from: k.from ? (k.from < out.start ? out.start : k.from > out.end ? out.end : k.from) : '',
      to: k.to ? (k.to > out.end ? out.end : k.to < out.start ? out.start : k.to) : '',
    }))
  }
  return out
}

const store = persisted(KEY, (k) => {
  const v = readJSON(k, [])
  return Array.isArray(v) ? v.filter((c) => c?.id).map(clean).slice(0, MAX_CAMPAIGNS) : []
})

/** Every campaign and automation, newest first, and the actions on them. */
export function useCampaigns() {
  const [list, set] = store.use()
  return {
    campaigns: list,
    get: (id) => list.find((c) => c.id === id),
    /** Adds or replaces (by id); it moves to the top. */
    upsert: (c) => set((l) => [{ ...c, updatedAt: Date.now() }, ...l.filter((x) => x.id !== c.id)].slice(0, MAX_CAMPAIGNS)),
    /** Replaces in place, keeping its position (what the editor does on every keystroke). */
    update: (c) => set((l) => l.map((x) => (x.id === c.id ? { ...c, updatedAt: Date.now() } : x))),
    remove: (id) => set((l) => l.filter((c) => c.id !== id)),
    duplicate: (id) => {
      const src = list.find((c) => c.id === id)
      if (!src) return null
      const ids = new Map(src.coupons.map((k) => [k.id, uid('k')]))
      const copy = clean({
        ...JSON.parse(JSON.stringify(src)),
        id: uid(), name: `${src.name} copy`.slice(0, LIMITS.name), status: 'draft', created: Date.now(),
        coupons: src.coupons.map((k) => ({ ...k, id: ids.get(k.id) })),
        channels: Object.fromEntries(Object.entries(src.channels).map(([ch, v]) => [ch, ch === 'email'
          ? { ...v, items: v.items.map((m) => ({ ...m, id: uid('m'), emailId: null, couponId: ids.get(m.couponId) ?? null })) }
          : { ...v, couponId: ids.get(v.couponId) ?? null }])),
      })
      set((l) => [copy, ...l].slice(0, MAX_CAMPAIGNS))
      return copy
    },
  }
}

export const campaignStore = store

// ---- What the client sees ----

/** Whether a gallery is in a campaign's audience (a contact group runs in every gallery). */
export const inAudience = (c, galleryId) => c.audience.kind === 'group' || c.audience.galleryIds.includes(galleryId)

/**
 * Whether an automation's trigger is true right now for what this page can see: `cart` (lines in the cart) and `expiry`
 * (the gallery's expiry day, 'yyyy-mm-dd' or ''). Triggers the prototype can't observe (a gallery being shared, a client's
 * favourites) never hold on the client pages; the dashboard preview shows the banner anyway.
 */
export function triggerHolds(t, { cart = 0, expiry = '' } = {}, now = today()) {
  if (t.id === 'abandoned-cart') return cart > 0
  if (t.id === 'gallery-expiring') return !!expiry && expiry >= now && expiry <= addDays(now, t.unit === 'days' ? t.amount : Math.ceil(t.amount / 24))
  if (t.id === 'gallery-expired') return !!expiry && expiry < now
  return false
}

/**
 * The banners to show on one client page: every Active campaign (in its dates) or automation (its trigger holding) that
 * includes this gallery and has a banner on for `channel` ('gallery' | 'store'). `only` (the dashboard preview) shows
 * just that campaign's banner whatever its dates and status. Each result: `{ campaign, banner, coupon }`.
 */
export function bannersFor(list, channel, galleryId, { only, ctx, now = today() } = {}) {
  const out = []
  for (const c of list) {
    const b = c.channels[channel]
    if (!b.on) continue
    if (only) { if (c.id !== only) continue }
    else {
      if (c.status !== 'active' || !inAudience(c, galleryId)) continue
      if (c.kind === 'campaign' ? now < c.start || now > c.end : !triggerHolds(c.trigger, ctx, now)) continue
    }
    // A coupon with its own days shows only on them (the dashboard preview shows it anyway).
    const k = c.coupons.find((x) => x.id === b.couponId)
    out.push({ campaign: c, banner: b, coupon: k && (only || couponOnDay(k, now)) ? k : null })
  }
  return out
}

/**
 * A code the store accepts at checkout: the studio's own LEXIE10, or a coupon of a campaign that's Active and in its dates
 * and, if the coupon has days of its own, on one of them (an automation's coupon while it's Active). Returns the coupon or null.
 */
export function findCoupon(code, list = store.get(), now = today()) {
  const c = String(code ?? '').trim().toUpperCase()
  if (!c) return null
  const base = BASE_COUPONS.find((k) => k.code === c)
  if (base) return base
  for (const camp of list) {
    if (camp.status !== 'active') continue
    if (camp.kind === 'campaign' && (now < camp.start || now > camp.end)) continue
    const k = camp.coupons.find((x) => x.code === c)
    if (k && (camp.kind === 'automation' || couponOnDay(k, now))) return k
  }
  return null
}
