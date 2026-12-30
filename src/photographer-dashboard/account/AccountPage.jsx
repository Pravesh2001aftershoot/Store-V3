import { useMemo, useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { CreditCard, DownloadSimple } from '@phosphor-icons/react'
import { Button, CollapsibleCard, Field, IconButton, Select, Tabs, Badge } from '../../components/ui'
import { notify } from '../../gallery/lib/actions'
import { cn, money } from '../../lib/utils'
import { useDraft } from '../../lib/useDraft'
import { usePortfolio } from '../../portfolio/data/config'
import { PageHeader, Stat, StickyBar } from '../components/ui'
import { Avatar } from '../../components/ui'
import { Rows, SelectField, Section, ToggleRow } from './parts'
import StoreSettingsTab from './StoreSettingsTab'
import { useSession } from '../auth/auth'
import SaveBar from '../components/SaveBar'
import { usePhone } from '../lib/hooks'
import {
  CHARGE_CATEGORIES, COUNTRIES, LANGUAGES, LIMITS, PLAN, TIME_ZONES, accountEmail, cleanPhone, fmtDate, nextRenewal, transactions, useAccount, useAutoRenew,
} from './account'

const TABS = [
  { id: 'profile', label: 'Profile' },
  { id: 'store', label: 'Store' },
  { id: 'billing', label: 'Billing' },
]

/** Each tab's URL. Profile is the account's own page, so the sidebar's account menu links straight to these. */
export const accountPath = (id) => (id === 'profile' ? '/dashboard/account' : `/dashboard/account/${id}`)
const SHOWN = 6 // transactions before "Show all"

/**
 * Account: opened from the account menu on the profile row at the bottom of the sidebar. Three tabs:
 *   Profile — contact and business details, time zone and language, search-engine visibility,
 *             branding ("Powered by Aftershoot" in gallery footers) and uploads. Edits are a draft until Save (SaveBar).
 *   Store   — payment providers (Stripe, PayPal, Square, cash), holding orders for approval and
 *             the store currency (StoreSettingsTab).
 *   Billing — the subscription (plan, next renewal, auto-renew, card) and its transactions (dummy).
 * The tab is in the URL: /dashboard/account (Profile), /dashboard/account/store and /dashboard/account/billing.
 * The old /dashboard/account/settings lands on Profile.
 */
export default function AccountPage() {
  const { tab = 'profile' } = useParams()
  const navigate = useNavigate()
  const { profile } = usePortfolio()
  const email = useSession()?.email ?? accountEmail(profile.name)
  const initials = profile.name.split(' ').map((w) => w[0]).slice(0, 2).join('')
  if (!TABS.some((t) => t.id === tab)) return <Navigate to="/dashboard/account" replace />

  return (
    <div className="mx-auto max-w-[1040px] px-4 pb-40 pt-6 max-sm:pb-56 md:px-8 md:pt-10">
      <PageHeader title="Account" />

      <div className="mt-6 flex items-center gap-4">
        <Avatar initials={initials} size="xl" tone="dark" />
        <div className="min-w-0">
          <div className="flex min-w-0 items-center gap-2">
            <p className="truncate text-16-sb text-type-0">{profile.name}</p>
            <Badge size="xs">{PLAN.name}</Badge>
          </div>
          <p className="mt-0.5 truncate text-13-r text-type-2">{email}</p>
        </div>
      </div>

      <StickyBar className="mt-4 pt-2">
        <div data-tour="account-tabs">
          <Tabs
            label="Account"
            items={TABS}
            value={tab}
            onChange={(id) => navigate(accountPath(id))}
          />
        </div>
      </StickyBar>

      {tab === 'profile' ? <ProfileTab email={email} /> : tab === 'billing' ? <BillingTab /> : <StoreSettingsTab />}
    </div>
  )
}

/* ── Profile ──────────────────────────────────────────────────────────────── */

function ProfileTab({ email }) {
  const [saved, setSaved] = useAccount()
  const { draft, setDraft, dirty, reset } = useDraft(saved)
  const set = (patch) => setDraft((d) => ({ ...d, ...patch }))
  const setSearch = (patch) => setDraft((d) => ({ ...d, search: { ...d.search, ...patch } }))
  const text = (key) => ({ value: draft[key], onChange: (e) => set({ [key]: e.target.value.slice(0, LIMITS[key]) }) })

  const save = () => {
    setSaved(draft)
    notify('Profile saved')
  }

  return (
    <>
      <Section title="Contact details" desc="How Aftershoot reaches you about your account.">
        <div className="space-y-4">
          <Field label="Account email" value={email} disabled readOnly hint="This is your sign-in email. Contact support to change it." />
          <Field label="Mobile number" type="tel" inputMode="tel" placeholder="Enter mobile number" value={draft.phone} onChange={(e) => set({ phone: cleanPhone(e.target.value) })} />
        </div>
        <Rows>
          <ToggleRow
            label="Public profile page"
            hint="Anyone can view your profile, with your portfolio and contact details."
            checked={draft.publicProfile}
            onChange={(v) => set({ publicProfile: v })}
          />
        </Rows>
      </Section>

      <Section title="Business details" desc="Shown on your invoices and on your clients’ order receipts.">
        <div className="space-y-4">
          <Field label="Business address" placeholder="Enter your business address" {...text('address')} />
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="City" placeholder="Enter your city" {...text('city')} />
            <Field label="Zip / postal code" placeholder="Enter your zip or postal code" {...text('zip')} />
          </div>
          <SelectField
            label="Country"
            placeholder="Select your country"
            value={draft.country}
            onChange={(v) => set({ country: v })}
            options={COUNTRIES.map((c) => ({ value: c, label: c }))}
          />
        </div>
      </Section>

      <Section title="Standards & formats" desc="Dates, times and emails to clients use these.">
        <div className="grid gap-4 sm:grid-cols-2">
          <SelectField label="Time zone" value={draft.timeZone} onChange={(v) => set({ timeZone: v })} options={TIME_ZONES} />
          <SelectField label="Language" value={draft.language} onChange={(v) => set({ language: v })} options={LANGUAGES} />
        </div>
      </Section>

      <Section title="Search engines" desc="Choose what Google and other search engines can list. Changes can take a few weeks to show.">
        <Rows first>
          <ToggleRow label="Portfolio" hint="Show your portfolio in search results." checked={draft.search.portfolio} onChange={(v) => setSearch({ portfolio: v })} />
          <ToggleRow label="Collections" hint="Show your public collections in search results." checked={draft.search.collections} onChange={(v) => setSearch({ collections: v })} />
          <ToggleRow label="Galleries" hint="Show client galleries in search results. Password-protected galleries are never listed." checked={draft.search.galleries} onChange={(v) => setSearch({ galleries: v })} />
        </Rows>
      </Section>

      <Section title="Branding" desc="What your clients see at the bottom of your galleries.">
        <Rows first>
          <ToggleRow
            label="Show “Powered by Aftershoot”"
            hint="Adds a small “Powered by Aftershoot” line to the footer of every gallery. Turn it off to remove it."
            checked={draft.poweredBy}
            onChange={(v) => set({ poweredBy: v })}
          />
        </Rows>
      </Section>

      <Section title="Uploads" desc="Applies to new uploads only.">
        <Rows first>
          <ToggleRow
            label="Optimize originals on upload"
            hint="Compress originals to save storage, with no visible loss in quality. The uncompressed files aren’t kept."
            checked={draft.optimizeOriginals}
            onChange={(v) => set({ optimizeOriginals: v })}
          />
        </Rows>
      </Section>

      <SaveBar show={dirty} onSave={save} onDismiss={reset} />
    </>
  )
}

/* ── Billing ──────────────────────────────────────────────────────────────── */

function BillingTab() {
  const phone = usePhone()
  const [autoRenew, setAutoRenew] = useAutoRenew()
  const [all, setAll] = useState(false)
  const [category, setCategory] = useState('all')
  const today = useMemo(() => new Date(), [])
  const renewal = nextRenewal(today)
  const days = Math.ceil((renewal - today) / 86400000)
  const rows = useMemo(() => transactions(today), [today])
  const paidThisYear = rows.filter((r) => r.status === 'paid' && r.date.getFullYear() === today.getFullYear()).reduce((s, r) => s + r.amount, 0)
  const filtered = category === 'all' ? rows : rows.filter((r) => r.category === category)
  const shown = all ? filtered : filtered.slice(0, SHOWN)
  const pickCategory = (id) => { setCategory(id); setAll(false) }
  const { card } = PLAN

  const toggleRenew = (on) => {
    if (!on && !window.confirm(`Turn off auto-renew? Your ${PLAN.name} plan ends on ${fmtDate(renewal)} and your galleries go offline after that.`)) return
    setAutoRenew(on)
    notify(on ? `Auto-renew on. Next charge ${fmtDate(renewal)}` : `Auto-renew off. Your plan ends on ${fmtDate(renewal)}`)
  }

  return (
    <>
      {/* Subscription */}
      <div className="mt-8 rounded-2xl border border-border bg-surface-1">
        <div className="flex flex-col gap-1 p-4 md:p-6">
          <div className="flex items-center gap-2">
            <h2 className="text-20-m text-type-0">{PLAN.name} plan</h2>
            <Badge size="xs" tone={autoRenew ? 'success' : 'neutral'}>{autoRenew ? 'Active' : 'Ends ' + fmtDate(renewal)}</Badge>
          </div>
          <p className="text-13-r text-type-2">{money(PLAN.price)} / month · billed {PLAN.cycle.toLowerCase()} · member for {PLAN.since} months</p>
        </div>
        <div className="grid grid-cols-2 gap-x-6 gap-y-5 border-t border-border p-4 md:grid-cols-4 md:p-6">
          <Stat label={autoRenew ? 'Next renewal' : 'Plan ends'} value={fmtDate(renewal)} hint={days === 1 ? 'Tomorrow' : `In ${days} days`} />
          <Stat label="Next charge" value={autoRenew ? money(PLAN.price) : '—'} hint={autoRenew ? `${card.brand} •••• ${card.last4}` : 'Auto-renew is off'} />
          <Stat label={`Paid in ${today.getFullYear()}`} value={money(paidThisYear)} hint={`${rows.filter((r) => r.status === 'paid' && r.date.getFullYear() === today.getFullYear()).length} payments`} />
          <Stat label="Storage" value={`${PLAN.storage.used} GB`} hint={`of ${PLAN.storage.total} GB`} />
        </div>
        <div className="divide-y divide-border border-t border-border px-4 md:px-6">
          <ToggleRow
            label="Auto-renew"
            hint={autoRenew
              ? `Your plan renews on ${fmtDate(renewal)}. We’ll charge ${money(PLAN.price)} to your ${card.brand} ending in ${card.last4}.`
              : `Your plan ends on ${fmtDate(renewal)}. Turn this on to keep your galleries, store and portfolio online.`}
            checked={autoRenew}
            onChange={toggleRenew}
          />
          <div className="flex items-center gap-3 py-3.5">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-surface-2 text-type-1"><CreditCard size={20} /></span>
            <div className="min-w-0 flex-1">
              <p className="text-14-m text-type-0">{card.brand} ending in {card.last4}</p>
              <p className="text-13-r text-type-2">Expires {card.expires}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Transactions: a card that collapses from its header, with a category dropdown */}
      <CollapsibleCard title="Transactions" aside={`${rows.length} charges`} className="mt-8">
        <Select size="sm" variant="subtle"
          label="Category"
          value={category}
          onChange={pickCategory}
          options={[{ value: 'all', label: 'All categories' }, ...CHARGE_CATEGORIES.map((c) => ({ value: c.id, label: c.label }))]}
          className="w-[240px] max-sm:w-full"
        />

        {filtered.length === 0 ? (
          <p className="mt-4 rounded-xl bg-surface-2 px-4 py-6 text-center text-13-r text-type-2">No charges in this category yet.</p>
        ) : phone ? (
          <ul className="-mx-5 mt-4 divide-y divide-border border-y border-border">
            {shown.map((r) => (
              <li key={r.id} className="flex items-center gap-3 py-3 pl-5 pr-3">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-14-m text-type-0">{r.description}</p>
                  <p className="mt-0.5 truncate text-12-r text-type-2">{fmtDate(r.date)} · {categoryLabel(r.category)}</p>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <span className={cn('text-14-m tabular-nums', r.status === 'refunded' ? 'text-type-3 line-through' : 'text-type-0')}>{money(r.amount)}</span>
                  <Status status={r.status} />
                </div>
                <DownloadInvoice row={r} />
              </li>
            ))}
          </ul>
        ) : (
          <div className="-mx-5 mt-4 overflow-x-auto border-y border-border">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-border text-11-sb uppercase text-type-3">
                  <th className="h-10 pl-5 font-normal">Date</th>
                  <th className="h-10 px-4 font-normal">Description</th>
                  <th className="h-10 px-4 font-normal">Category</th>
                  <th className="h-10 px-4 font-normal">Invoice</th>
                  <th className="h-10 px-4 font-normal">Status</th>
                  <th className="h-10 px-4 text-right font-normal">Amount</th>
                  <th className="h-10 w-14 pr-3"><span className="sr-only">Download</span></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {shown.map((r) => (
                  <tr key={r.id} className="text-14-r text-type-1 transition hover:bg-surface-2-60">
                    <td className="h-14 whitespace-nowrap pl-5 tabular-nums">{fmtDate(r.date)}</td>
                    <td className="h-14 px-4 text-type-0">{r.description}</td>
                    <td className="h-14 whitespace-nowrap px-4 text-type-2">{categoryLabel(r.category)}</td>
                    <td className="h-14 whitespace-nowrap px-4 tabular-nums text-type-2">{r.invoice}</td>
                    <td className="h-14 px-4"><Status status={r.status} /></td>
                    <td className={cn('h-14 whitespace-nowrap px-4 text-right tabular-nums', r.status === 'refunded' ? 'text-type-3 line-through' : 'text-type-0')}>{money(r.amount)}</td>
                    <td className="h-14 pr-3 text-right"><DownloadInvoice row={r} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {filtered.length > SHOWN && (
          <div className="mt-4 flex justify-center">
            <Button variant="ghost" size="md" onClick={() => setAll((a) => !a)} className="max-sm:w-full">
              {all ? 'Show fewer' : `Show all ${filtered.length}`}
            </Button>
          </div>
        )}
      </CollapsibleCard>
    </>
  )
}

const categoryLabel = (id) => CHARGE_CATEGORIES.find((c) => c.id === id)?.label ?? ''

function Status({ status }) {
  return status === 'refunded' ? <Badge size="xs">Refunded</Badge> : <Badge size="xs" tone="success">Paid</Badge>
}

/** Saves a plain-text receipt for the charge (the prototype has no PDF invoices). */
function DownloadInvoice({ row }) {
  const download = () => {
    const body = [
      `Aftershoot · Invoice ${row.invoice}`,
      `Date: ${fmtDate(row.date)}`,
      `Item: ${row.description}`,
      `Category: ${categoryLabel(row.category)}`,
      `Amount: ${money(row.amount)}`,
      `Status: ${row.status === 'paid' ? 'Paid' : 'Refunded'}`,
      `Card: ${PLAN.card.brand} ending in ${PLAN.card.last4}`,
    ].join('\n')
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([body], { type: 'text/plain' }))
    a.download = `${row.invoice}.txt`
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 1000)
    notify(`Invoice ${row.invoice} downloaded`)
  }
  return (
    <IconButton variant="ghost" aria-label={`Download invoice ${row.invoice}`} title="Download invoice" onClick={download}>
      <DownloadSimple size={16} />
    </IconButton>
  )
}
