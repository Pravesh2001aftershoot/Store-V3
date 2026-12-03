import { persisted, readJSON } from '../../lib/persisted'

// The photographer's account: contact and business details, formats, search-engine visibility and
// upload preferences (saved under `store-v3:account`), plus the subscription and its charges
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

/**
 * Charges, newest first: the monthly plan on each billing day since joining, an extra-storage add-on
 * three months ago and a refunded duplicate charge. `{ id, date, description, invoice, amount, status }`.
 */
export function transactions(today = new Date()) {
  const next = nextRenewal(today)
  const rows = []
  for (let i = 1; i <= PLAN.since; i++) {
    const date = day(next.getFullYear(), next.getMonth() - i, PLAN.billingDay)
    const n = PLAN.since - i + 1
    rows.push({ id: `inv-${n}`, date, description: `${PLAN.name} plan · ${PLAN.cycle.toLowerCase()}`, invoice: `AS-${String(10230 + n)}`, amount: PLAN.price, status: 'paid' })
    if (i === 3) {
      rows.push({ id: `add-${n}`, date: day(date.getFullYear(), date.getMonth(), PLAN.billingDay + 6), description: 'Extra storage · 100 GB', invoice: `AS-${10230 + n}-A`, amount: 4.99, status: 'paid' })
    }
    if (i === 5) {
      rows.push({ id: `dup-${n}`, date, description: `${PLAN.name} plan · duplicate charge`, invoice: `AS-${10230 + n}-R`, amount: PLAN.price, status: 'refunded' })
    }
  }
  return rows.sort((a, b) => b.date - a.date)
}

export const fmtDate = (d) => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
