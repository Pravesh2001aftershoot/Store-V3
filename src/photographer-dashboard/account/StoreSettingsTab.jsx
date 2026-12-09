import { useEffect, useMemo, useRef, useState } from 'react'
import { Money, PaypalLogo, SquareLogo, StripeLogo } from '@phosphor-icons/react'
import { Button, Field, Tag } from '../../components/ui'
import { notify } from '../../gallery/lib/actions'
import { useDraft } from '../../lib/useDraft'
import { usePortfolio } from '../../portfolio/data/config'
import Modal from '../components/Modal'
import SaveBar from '../components/SaveBar'
import { Rows, SelectField, Section, ToggleRow } from './parts'
import { CASH_NOTE_MAX, CURRENCIES, HOLD_DAYS, PAYMENT_PROVIDERS, accountEmail, fmtDate, useStoreSettings } from './account'

const ICONS = { stripe: StripeLogo, paypal: PaypalLogo, square: SquareLogo, cash: Money }
const CONNECT_MS = 900 // the mocked hand-off to the provider

/**
 * Account › Store: how clients pay, how long new orders wait for approval and the store's
 * currency. Connecting or disconnecting a provider saves straight away (in production it's an OAuth
 * hand-off); cash collection, the order hold and the currency are a draft until Save (SaveBar).
 */
export default function StoreSettingsTab() {
  const [saved, setSaved] = useStoreSettings()
  const { profile } = usePortfolio()
  const editable = useMemo(() => ({ cash: saved.cash, hold: saved.hold, currency: saved.currency }), [saved])
  const { draft, setDraft, dirty, reset } = useDraft(editable)
  const set = (patch) => setDraft((d) => ({ ...d, ...patch }))

  const [connecting, setConnecting] = useState(null) // provider id
  const [disconnect, setDisconnect] = useState(null) // provider being confirmed
  const timer = useRef(0)
  useEffect(() => () => clearTimeout(timer.current), [])

  const connect = (p) => {
    setConnecting(p.id)
    timer.current = setTimeout(() => {
      setSaved((s) => ({ ...s, payments: { ...s.payments, [p.id]: { account: accountEmail(profile.name), since: Date.now() } } }))
      setConnecting(null)
      notify(`${p.name} connected`)
    }, CONNECT_MS)
  }
  const confirmDisconnect = () => {
    const p = disconnect
    setSaved((s) => {
      const payments = { ...s.payments }
      delete payments[p.id]
      return { ...s, payments }
    })
    setDisconnect(null)
    notify(`${p.name} disconnected`)
  }

  const save = () => {
    setSaved((s) => ({ ...s, ...draft }))
    notify('Store settings saved')
  }

  const online = PAYMENT_PROVIDERS.filter((p) => p.id !== 'cash')
  const cash = PAYMENT_PROVIDERS.find((p) => p.id === 'cash')
  const noPayments = !Object.keys(saved.payments).length && !saved.cash.enabled

  return (
    <>
      <Section title="Payments" desc="How clients pay for their orders. Connect at least one, or collect cash in person.">
        {noPayments && (
          <div className="mb-4 flex items-start gap-2 rounded-xl bg-surface-2 p-3">
            <Tag tone="warn" className="shrink-0 whitespace-nowrap">Not set up</Tag>
            <p className="text-13-r text-type-1">Clients can’t check out until you connect a payment method.</p>
          </div>
        )}
        <div className="-my-1 divide-y divide-border">
          {online.map((p) => {
            const conn = saved.payments[p.id]
            return (
              <ProviderRow key={p.id} provider={p} hint={conn ? `${conn.account} · since ${fmtDate(new Date(conn.since))}` : p.desc} connected={!!conn}>
                {conn ? (
                  <Button variant="outline" size="md" className="max-sm:w-full" onClick={() => setDisconnect(p)}>Disconnect</Button>
                ) : (
                  <Button variant="default" size="md" className="max-sm:w-full" disabled={!!connecting && connecting !== p.id} status={connecting === p.id ? 'loading' : undefined} onClick={() => connect(p)}>
                    {connecting === p.id ? 'Connecting…' : 'Connect'}
                  </Button>
                )}
              </ProviderRow>
            )
          })}
          <div>
            <ToggleRow
              label={cash.name}
              icon={<ProviderIcon id="cash" />}
              hint={cash.desc}
              checked={draft.cash.enabled}
              onChange={(v) => set({ cash: { ...draft.cash, enabled: v } })}
            />
            {draft.cash.enabled && (
              <Field
                className="pb-4"
                label="Instructions for clients"
                placeholder="e.g. Pay when you pick up your prints at the studio"
                value={draft.cash.note}
                onChange={(e) => set({ cash: { ...draft.cash, note: e.target.value.slice(0, CASH_NOTE_MAX) } })}
                hint={`Shown at checkout and on the order receipt. ${draft.cash.note.length}/${CASH_NOTE_MAX}`}
              />
            )}
          </div>
        </div>
      </Section>

      <Section title="Order approval" desc="Check new orders before they go to the lab.">
        <Rows first>
          <ToggleRow
            label="Hold orders for approval"
            hint={draft.hold.enabled
              ? `New orders wait up to ${draft.hold.days === 1 ? '1 day' : `${draft.hold.days} days`} for you to approve them. Any you haven’t approved by then go to the lab automatically.`
              : 'New orders go to the lab as soon as they’re paid.'}
            checked={draft.hold.enabled}
            onChange={(v) => set({ hold: { ...draft.hold, enabled: v } })}
          />
        </Rows>
        {draft.hold.enabled && (
          <div className="mt-4 border-t border-border pt-4">
            <SelectField
              label="Hold orders for"
              value={String(draft.hold.days)}
              onChange={(v) => set({ hold: { ...draft.hold, days: Number(v) } })}
              options={HOLD_DAYS.map((d) => ({ value: String(d), label: d === 1 ? '1 day' : `${d} days` }))}
            />
          </div>
        )}
      </Section>

      <Section title="Currency" desc="Your catalogs, store and receipts show prices in this currency.">
        <SelectField label="Store currency" value={draft.currency} onChange={(v) => set({ currency: v })} options={CURRENCIES} />
        <p className="mt-1.5 text-12-r text-type-3">Changing the currency doesn’t convert your prices. Check them after you switch.</p>
      </Section>

      <SaveBar show={dirty} onSave={save} onDismiss={reset} />

      <Modal
        open={!!disconnect}
        onOpenChange={(o) => !o && setDisconnect(null)}
        title={disconnect ? `Disconnect ${disconnect.name}?` : ''}
        footer={
          <>
            <Button size="xl" variant="outline" onClick={() => setDisconnect(null)}>Cancel</Button>
            <Button size="xl" onClick={confirmDisconnect}>Disconnect</Button>
          </>
        }
      >
        <p className="text-14-r-p text-type-1">
          Clients can’t pay with {disconnect?.name} until you connect it again. Orders that are already paid aren’t affected.
        </p>
      </Modal>
    </>
  )
}

function ProviderIcon({ id }) {
  const Icon = ICONS[id]
  return <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-surface-2 text-type-0"><Icon size={20} /></span>
}

/** A payment provider: its mark, name (and Connected tag), a line under it, and its action on the right (under it on phones). */
function ProviderRow({ provider, hint, connected, children }) {
  return (
    <div className="flex flex-wrap items-center gap-3 py-3.5 max-sm:items-start">
      <ProviderIcon id={provider.id} />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <p className="text-14-m text-type-0">{provider.name}</p>
          {connected && <Tag tone="success">Connected</Tag>}
        </div>
        <p className="mt-0.5 truncate text-13-r text-type-2 max-sm:whitespace-normal">{hint}</p>
      </div>
      <div className="shrink-0 max-sm:w-full">{children}</div>
    </div>
  )
}
