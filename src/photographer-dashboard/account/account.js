import { persisted, readJSON } from '../../lib/persisted'

// The photographer's account: contact and business details, formats, search-engine visibility,
// branding (the "Powered by Aftershoot" line in gallery footers) and upload preferences (saved under `store-v3:account`), plus the subscription and its charges
// (dummy data for the prototype, dated relative to today so it always looks current).

const KEY = 'store-v3:account'

export const LIMITS = { phone: 20, address: 120, city: 60, zip: 12 }

export const COUNTRIES = [
  'Australia', 'Brazil', 'Canada', 'France', 'Germany', 'India', 'Ireland', 'Italy', 'Japan', 'Mexico',
  'Netherlands', 'New Zealand', 'Portugal', 'Singapore', 'South Africa', 'Spain', 'Sweden', 'United Arab Emirates',
  'United Kingdom', 'United States',
]

export const LANGUAGES = [
  { value: 'en', label: 'English' },
  { value: 'es', label: 'Español' },
  { value: 'fr', label: 'Français' },
  { value: 'de', label: 'Deutsch' },
  { value: 'it', label: 'Italiano' },
  { value: 'pt', label: 'Português' },
]

const ZONES = [
  'Pacific/Honolulu', 'America/Los_Angeles', 'America/Denver', 'America/Chicago', 'America/New_York', 'America/Sao_Paulo',
  'Europe/London', 'Europe/Paris', 'Europe/Berlin', 'Africa/Johannesburg', 'Asia/Dubai', 'Asia/Kolkata', 'Asia/Singapore',
  'Asia/Tokyo', 'Australia/Sydney', 'Pacific/Auckland',
]

/** "(GMT+05:30) Kolkata" */
const zoneLabel = (tz) => {
  let off = ''
  try {
    off = new Intl.DateTimeFormat('en-US', { timeZone: tz, timeZoneName: 'longOffset' }).formatToParts(new Date()).find((p) => p.type === 'timeZoneName')?.value ?? ''
  } catch { /* unknown zone */ }
  return `(${off === 'GMT' ? 'GMT+00:00' : off}) ${tz.split('/').pop().replace(/_/g, ' ')}`
}

const browserZone = (() => {
  try { return Intl.DateTimeFormat().resolvedOptions().timeZone } catch { return 'America/New_York' }
})()

/** The listed zones plus the browser's own, as Select options. */
export const TIME_ZONES = [...new Set([...ZONES, browserZone])].map((tz) => ({ value: tz, label: zoneLabel(tz) }))

export const DEFAULTS = {
  phone: '',
  publicProfile: true,
  address: '',
  city: '',
  zip: '',
  country: '',
  timeZone: browserZone,
  language: 'en',
  search: { portfolio: true, collections: true, galleries: false },
  optimizeOriginals: false,
  poweredBy: true,
}

const str = (v, max) => (typeof v === 'string' ? v.slice(0, max) : '')
const bool = (v, d) => (typeof v === 'boolean' ? v : d)

function load(key) {
  const s = readJSON(key, {}) ?? {}
  const search = s.search ?? {}
  return {
    phone: str(s.phone, LIMITS.phone),
    publicProfile: bool(s.publicProfile, DEFAULTS.publicProfile),
    address: str(s.address, LIMITS.address),
    city: str(s.city, LIMITS.city),
    zip: str(s.zip, LIMITS.zip),
    country: COUNTRIES.includes(s.country) ? s.country : '',
    timeZone: TIME_ZONES.some((z) => z.value === s.timeZone) ? s.timeZone : DEFAULTS.timeZone,
    language: LANGUAGES.some((l) => l.value === s.language) ? s.language : DEFAULTS.language,
    search: {
      portfolio: bool(search.portfolio, DEFAULTS.search.portfolio),
      collections: bool(search.collections, DEFAULTS.search.collections),
      galleries: bool(search.galleries, DEFAULTS.search.galleries),
    },
    optimizeOriginals: bool(s.optimizeOriginals, DEFAULTS.optimizeOriginals),
    poweredBy: bool(s.poweredBy, DEFAULTS.poweredBy),
  }
}

const store = persisted(KEY, load)

/** `[account, setAccount]`: account settings, saved to `store-v3:account`. */
export const useAccount = store.use

/** `[autoRenew, setAutoRenew]`: whether the plan renews, saved straight away to `store-v3:account-renew` (not part of the settings draft). */
export const useAutoRenew = persisted('store-v3:account-renew', (k) => readJSON(k, true) !== false).use

/** Digits, spaces, +, -, ( and ) only. */
export const cleanPhone = (v) => v.replace(/[^\d+\-() ]/g, '').slice(0, LIMITS.phone)

/** The account's login email (read-only): the studio name, squashed, at aftershoot.com. */
export const accountEmail = (name) => `${(name || 'studio').toLowerCase().replace(/[^a-z0-9]/g, '')}@aftershoot.com`

/* ── Subscription (dummy) ─────────────────────────────────────────────────── */

export const PLAN = {
  name: 'Starter',
  cycle: 'Monthly',
  price: 15,
  storage: { used: 38.4, total: 100 }, // GB
  card: { brand: 'Visa', last4: '4242', expires: '08/28' },
  billingDay: 14,
  since: 14, // months as a member
}

const day = (y, m, d) => new Date(y, m, d)

/** The next charge: the coming `billingDay` (this month's if it's still ahead, else next month's). */
export function nextRenewal(today = new Date()) {
  const d = day(today.getFullYear(), today.getMonth(), PLAN.billingDay)
  return d > today ? d : day(today.getFullYear(), today.getMonth() + 1, PLAN.billingDay)
}

/** What Aftershoot charges the photographer for, in the order the Transactions filter lists them. */
export const CHARGE_CATEGORIES = [
  { id: 'subscription', label: 'Subscription' },
  { id: 'campaigns', label: 'Campaigns & automation' },
  { id: 'gift-cards', label: 'Gift cards' },
  { id: 'cash', label: 'Cash transactions' },
]

/** Usage charges on top of the plan: `[months back, day offset from the billing day, category, description, amount]`. */
const EXTRAS = [
  [2, 5, 'campaigns', 'Email campaign · 2,400 sends', 12],
  [2, 11, 'cash', 'Cash order fee · Order #7F3A21C0', 1.2],
  [3, 2, 'gift-cards', 'Gift card fee · 3 cards sold', 4.5],
  [4, 9, 'campaigns', 'SMS automation · 310 messages', 9.3],
  [5, 3, 'cash', 'Cash order fee · Order #2B91D4E8', 0.85],
  [6, 8, 'gift-cards', 'Gift card fee · 5 cards sold', 7.5],
  [8, 4, 'campaigns', 'Abandoned-cart automation · 180 emails', 3.6],
]

/**
 * Charges, newest first: the monthly plan on each billing day since joining, an extra-storage add-on
 * three months ago, a refunded duplicate charge, and usage charges for campaigns and automations,
 * gift cards and cash orders (`EXTRAS`). `{ id, date, category, description, invoice, amount, status }`.
 */
export function transactions(today = new Date()) {
  const next = nextRenewal(today)
  const rows = []
  for (let i = 1; i <= PLAN.since; i++) {
    const date = day(next.getFullYear(), next.getMonth() - i, PLAN.billingDay)
    const n = PLAN.since - i + 1
    const base = { category: 'subscription', status: 'paid' }
    rows.push({ ...base, id: `inv-${n}`, date, description: `${PLAN.name} plan · ${PLAN.cycle.toLowerCase()}`, invoice: `AS-${String(10230 + n)}`, amount: PLAN.price })
    if (i === 3) {
      rows.push({ ...base, id: `add-${n}`, date: day(date.getFullYear(), date.getMonth(), PLAN.billingDay + 6), description: 'Extra storage · 100 GB', invoice: `AS-${10230 + n}-A`, amount: 4.99 })
    }
    if (i === 5) {
      rows.push({ ...base, id: `dup-${n}`, date, description: `${PLAN.name} plan · duplicate charge`, invoice: `AS-${10230 + n}-R`, amount: PLAN.price, status: 'refunded' })
    }
    EXTRAS.filter(([back]) => back === i).forEach(([, offset, category, description, amount], k) => {
      rows.push({ id: `use-${n}-${k}`, date: day(date.getFullYear(), date.getMonth(), PLAN.billingDay + offset), category, description, invoice: `AS-${10230 + n}-U${k + 1}`, amount, status: 'paid' })
    })
  }
  return rows.sort((a, b) => b.date - a.date)
}

export const fmtDate = (d) => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })

/* ── Store settings ───────────────────────────────────────────────────────── */

// How clients pay in the store, how long new orders wait for approval and the store's currency,
// saved under `store-v3:store-settings`. Payment connections are mocked: Connect marks the provider
// connected with the account email; there's no OAuth in the prototype.

const STORE_KEY = 'store-v3:store-settings'

/** Payment providers clients can pay through. `cash` has no account to connect: it's switched on. */
export const PAYMENT_PROVIDERS = [
  { id: 'stripe', name: 'Stripe', desc: 'Cards, Apple Pay and Google Pay. Payouts in 2 business days.' },
  { id: 'paypal', name: 'PayPal', desc: 'PayPal balance, Venmo (US) and cards through PayPal checkout.' },
  { id: 'square', name: 'Square', desc: 'Cards and digital wallets, synced with your Square dashboard.' },
  { id: 'cash', name: 'Cash collection', desc: 'Clients place the order online and pay you in person.' },
]

export const HOLD_DAYS = [1, 2, 3, 4, 5, 6, 7]

export const CURRENCIES = [
  { value: 'USD', label: 'US dollar (USD, $)' },
  { value: 'EUR', label: 'Euro (EUR, €)' },
  { value: 'GBP', label: 'British pound (GBP, £)' },
  { value: 'CAD', label: 'Canadian dollar (CAD, $)' },
  { value: 'AUD', label: 'Australian dollar (AUD, $)' },
  { value: 'NZD', label: 'New Zealand dollar (NZD, $)' },
  { value: 'INR', label: 'Indian rupee (INR, ₹)' },
  { value: 'JPY', label: 'Japanese yen (JPY, ¥)' },
  { value: 'SGD', label: 'Singapore dollar (SGD, $)' },
  { value: 'AED', label: 'UAE dirham (AED)' },
  { value: 'ZAR', label: 'South African rand (ZAR, R)' },
  { value: 'BRL', label: 'Brazilian real (BRL, R$)' },
  { value: 'MXN', label: 'Mexican peso (MXN, $)' },
  { value: 'SEK', label: 'Swedish krona (SEK, kr)' },
]

export const CASH_NOTE_MAX = 160

export const STORE_DEFAULTS = {
  // { [providerId]: { account, since } } for connected providers.
  payments: {},
  cash: { enabled: false, note: '' },
  hold: { enabled: true, days: 3 },
  currency: 'USD',
}

function loadStore(key) {
  const s = readJSON(key, {}) ?? {}
  const payments = {}
  for (const p of PAYMENT_PROVIDERS) {
    const v = s.payments?.[p.id]
    if (p.id !== 'cash' && v && typeof v.account === 'string') payments[p.id] = { account: v.account, since: typeof v.since === 'number' ? v.since : Date.now() }
  }
  return {
    payments,
    cash: { enabled: bool(s.cash?.enabled, false), note: str(s.cash?.note, CASH_NOTE_MAX) },
    hold: { enabled: bool(s.hold?.enabled, STORE_DEFAULTS.hold.enabled), days: HOLD_DAYS.includes(s.hold?.days) ? s.hold.days : STORE_DEFAULTS.hold.days },
    currency: CURRENCIES.some((c) => c.value === s.currency) ? s.currency : STORE_DEFAULTS.currency,
  }
}

/** `[storeSettings, setStoreSettings]`: payments, order hold and currency, saved to `store-v3:store-settings`. */
export const useStoreSettings = persisted(STORE_KEY, loadStore).use
