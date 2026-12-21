import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { PencilSimple, Plus, Trash } from '@phosphor-icons/react'
import { Alert, Button, Checkbox, ChoiceCard, ChoiceGroup, CollapsibleCard, Field, Label, Section, Select, Stepper, Switch } from '../../components/ui'
import EditorPane from '../../gallery/templates/editor/EditorPane'
import { Segmented, TextField } from '../../gallery/templates/cover/controls'
import { notify } from '../../gallery/lib/actions'
import { useGalleries } from '../../data/galleries'
import {
  BANNER_LINKS, BANNER_TONES, COUPON_TYPES, GROUPS, LIMITS, addDays, bannerTypes, cleanCode, MAX_EMAILS, couponLabel, couponWindow, makeCoupon, makeEmail, presetById,
  dateRange, delayShort, reminderText, remindersText, triggerById, useCampaigns, whenText,
} from '../../data/campaigns'
import { useContacts } from '../contacts/contacts'
import { useEmailDrafts } from '../emails/emails'
import { TEMPLATES, purposeLabel } from '../emails/templates'
import { dropCoupon, emailFor, withCoupon } from './parts'

// The Campaign editor's panes, in the gallery editor's shell (EditorPane), one per part: Details, Audience, Coupons, then one for
// each channel (Email, Gallery banner, Store banner). `c` is the campaign, `edit(patch)` changes it (patch: an object, or a function of the
// campaign), `editChannel(name, patch)` changes one channel. Everything saves as it's changed. `shared` is EditorPane's
// open / close / phone / peek props.

/** The coupon select every channel has: none, or one of the campaign's coupons. */
function CouponPick({ c, value, onChange, hint, allowNone = true }) {
  return (
    <div>
      <Label>Coupon</Label>
      <Select
        label="Coupon"
        className="w-full"
        value={value ?? ''}
        onChange={(v) => onChange(v || null)}
        options={[...(allowNone ? [{ value: '', label: c.coupons.length ? 'No coupon' : 'No coupons yet' }] : []), ...c.coupons.filter((k) => k.code).map((k) => ({ value: k.id, label: `${k.code} · ${couponLabel(k)}` }))]}
      />
      <p className="mt-1.5 text-12-r text-type-3">{hint ?? (c.coupons.length ? 'Shown as a code the client can copy. It works at checkout while the campaign is live.' : 'Add one in Coupons first.')}</p>
    </div>
  )
}

/** A show / hide switch at the head of a channel's pane, with what it does under it. */
function ChannelSwitch({ label, hint, on, onChange }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div>
        <p className="text-14-m text-type-0">{label}</p>
        <p className="mt-0.5 text-12-r text-type-2">{hint}</p>
      </div>
      <Switch checked={on} onChange={onChange} label={label} />
    </div>
  )
}

/** EditorPane's `tabs`: these panes have none (one body), so no tab row shows. */
const ONE = []

// ---- Details ----

export function DetailsPane({ c, edit, ...shared }) {
  const campaign = c.kind === 'campaign'
  const def = triggerById(c.trigger?.id)
  const bad = campaign && c.end < c.start
  return (
    <EditorPane {...shared} tabs={ONE} title="Details" previewLabel="Preview campaign">
      <Section>
        <TextField label="Name" value={c.name} onChange={(name) => edit({ name })} limit={LIMITS.name} error={!c.name.trim() ? 'Give it a name' : undefined} hint="Only you see this." />
      </Section>
      {campaign ? (
        <Section title="When" hint="The campaign shows from the first day to the last day, both included.">
          <div className="grid grid-cols-2 gap-3">
            <Field size="md" type="date" label="Starts" value={c.start} onChange={(e) => e.target.value && edit((x) => ({ start: e.target.value, end: x.end < e.target.value ? e.target.value : x.end }))} />
            <Field size="md" type="date" label="Ends" min={c.start} value={c.end} error={bad ? 'Before the start' : undefined} onChange={(e) => e.target.value && edit({ end: e.target.value })} />
          </div>
          <div className="flex items-start justify-between gap-4 pt-1">
            <div>
              <p className="text-13-m text-type-0">One day only</p>
              <p className="mt-0.5 text-12-r text-type-2">Ends on the day it starts, like a flash sale.</p>
            </div>
            <Switch checked={c.start === c.end} onChange={(on) => edit((x) => ({ end: on ? x.start : addDays(x.start, 6) }))} label="One day only" />
          </div>
          <p className="text-12-r text-type-3">{whenText(c)}</p>
        </Section>
      ) : (
        <Section title="Runs when" hint={def?.hint}>
          <div className="rounded-xl bg-surface-2 px-4 py-3">
            <p className="text-14-m text-type-0">{def?.label}</p>
            <p className="mt-0.5 text-12-r text-type-2">{remindersText(c)}</p>
          </div>
          <p className="text-12-r text-type-3">Set what goes out, and when, as reminders in Email.</p>
        </Section>
      )}
    </EditorPane>
  )
}

// ---- Audience ----

export function AudiencePane({ c, edit, ...shared }) {
  const { galleries } = useGalleries()
  const { contacts } = useContacts()
  const a = c.audience
  const people = useMemo(() => contacts.filter((k) => k.type !== 'vendor'), [contacts])
  const reach = people.filter((k) => (a.kind === 'group' ? a.group === 'all' || k.type === a.group : k.galleries.some((g) => a.galleryIds.includes(g)))).length
  const inGroup = (g) => people.filter((k) => g === 'all' || k.type === g).length
  const toggle = (id) => edit({ audience: { kind: 'gallery', galleryIds: a.galleryIds.includes(id) ? a.galleryIds.filter((x) => x !== id) : [...a.galleryIds, id] } })
  return (
    <EditorPane {...shared} tabs={ONE} title="Audience" previewLabel="Preview campaign">
      <Section title="Start it on" hint="Who the email goes to, and where the banners show.">
        <ChoiceGroup label="Audience">
          <ChoiceCard size="sm" title="A contact group" description="Clients, guests, or everyone" selected={a.kind === 'group'} onClick={() => edit({ audience: { kind: 'group', group: 'all' } })} />
          <ChoiceCard size="sm" title="Galleries" description="One or more of your galleries" selected={a.kind === 'gallery'} onClick={() => edit({ audience: { kind: 'gallery', galleryIds: galleries[0] ? [galleries[0].id] : [] } })} />
        </ChoiceGroup>
      </Section>
      {a.kind === 'group' ? (
        <Section title="Group">
          <ChoiceGroup label="Contact group">
            {GROUPS.map((g) => (
              <ChoiceCard key={g.id} size="sm" title={g.label} description={`${g.hint} · ${inGroup(g.id)}`} selected={a.group === g.id} onClick={() => edit({ audience: { kind: 'group', group: g.id } })} />
            ))}
          </ChoiceGroup>
        </Section>
      ) : (
        <Section title="Galleries" hint={a.galleryIds.length ? undefined : 'Pick at least one.'}>
          <ul className="space-y-1">
            {galleries.map((g) => (
              <li key={g.id}>
                <Checkbox checked={a.galleryIds.includes(g.id)} onChange={() => toggle(g.id)} className="min-h-10 w-full">
                  <span className="truncate text-14-m text-type-0">{g.title}</span>
                </Checkbox>
              </li>
            ))}
          </ul>
        </Section>
      )}
      <Section>
        <p className="text-13-r text-type-1"><span className="text-13-m text-type-0">Email:</span> {reach === 1 ? '1 contact' : `${reach} contacts`}</p>
        <p className="text-13-r text-type-1"><span className="text-13-m text-type-0">Banners:</span> {a.kind === 'gallery' ? (a.galleryIds.length === 1 ? 'in that gallery' : 'in those galleries') : 'in every gallery and in the store'}</p>
        {a.kind === 'group' && a.group !== 'all' && <Alert tone="info" size="sm">Banners can’t tell clients from guests, so everyone who opens a gallery sees them. A group narrows the email.</Alert>}
      </Section>
    </EditorPane>
  )
}

// ---- Coupons ----

export function CouponsPane({ c, edit, ...shared }) {
  const { campaigns } = useCampaigns()
  const taken = (k) => k.code && (k.code === 'LEXIE10' || campaigns.some((o) => o.id !== c.id && o.coupons.some((x) => x.code === k.code)) || c.coupons.some((x) => x.id !== k.id && x.code === k.code))
  const emails = useEmailDrafts()
  const set = (id, patch) => {
    edit((x) => ({ coupons: x.coupons.map((k) => (k.id === id ? { ...k, ...patch } : k)) }))
    // The email carrying this coupon shows its new code and days.
    for (const m of c.channels.email.items) {
      const doc = m.couponId === id && m.emailId ? emails.get(m.emailId) : null
      if (doc) emails.upsert(withCoupon(doc, { ...c.coupons.find((k) => k.id === id), ...patch }))
    }
  }
  const uses = (k) => ['email', 'gallery', 'store'].filter((ch) => (ch === 'email' ? c.channels.email.items.some((m) => m.couponId === k.id) : c.channels[ch].couponId === k.id)).map((ch) => ({ email: 'Email', gallery: 'Gallery banner', store: 'Store banner' }[ch]))
  const add = () => edit((x) => ({ coupons: [...x.coupons, makeCoupon({ code: '' })] }))
  const remove = (k) => { edit((x) => dropCoupon(x, k.id)); notify(`${k.code || 'Coupon'} removed`) }
  return (
    <EditorPane {...shared} tabs={ONE} title="Coupons" previewLabel="Preview campaign">
      <p className="mb-4 text-12-r text-type-2">A coupon works at checkout while the campaign is live, or only on the days you pick inside it. Choose which channels show it in each channel’s pane.</p>
      {c.coupons.length === 0 && <p className="mb-4 rounded-xl bg-surface-2 px-4 py-6 text-center text-13-r text-type-2">No coupons. Add one to give a discount, or run the campaign as a message.</p>}
      <div className="space-y-4">
        {c.coupons.map((k) => (
          <CollapsibleCard
            key={k.id}
            title={k.code || 'New coupon'}
            aside={k.code ? couponLabel(k) : undefined}
            defaultOpen={!k.code || c.coupons.length === 1}
            footer={<Button variant="secondary" size="md" icon={Trash} onClick={() => remove(k)} className="w-full">Remove coupon</Button>}
          >
          <div className="space-y-3">
            <Field size="md" label="Code" value={k.code} placeholder="SPRING20" error={taken(k) ? 'That code is already used' : undefined} onChange={(e) => set(k.id, { code: cleanCode(e.target.value) })} />
            <div>
              <Label>Gives</Label>
              <Select
                label="Gives"
                className="w-full"
                options={COUPON_TYPES.map((t) => ({ value: t.id, label: t.label }))}
                value={k.type}
                onChange={(type) => set(k.id, { type, value: type === 'shipping' ? 0 : k.value || 10 })}
              />
            </div>
            {k.type !== 'shipping' && (
              <Field
                size="md"
                label={k.type === 'percent' ? 'Percent off' : 'Amount off'}
                numeric
                inputMode="decimal"
                prefix={k.type === 'amount' ? '$' : undefined}
                suffix={k.type === 'percent' ? '%' : undefined}
                value={String(k.value || '')}
                onChange={(e) => { const n = parseFloat(e.target.value.replace(/[^\d.]/g, '').slice(0, 6)); set(k.id, { value: Number.isFinite(n) ? Math.min(k.type === 'percent' ? 100 : LIMITS.discount, n) : 0 }) }}
              />
            )}
            <Field size="md" label="Minimum order (optional)" numeric inputMode="decimal" prefix="$" placeholder="No minimum" value={k.minSpend ? String(k.minSpend) : ''} onChange={(e) => { const n = parseFloat(e.target.value.replace(/[^\d.]/g, '').slice(0, 6)); set(k.id, { minSpend: Number.isFinite(n) ? n : 0 }) }} />
            {c.kind === 'campaign' && (
              <div className="space-y-3">
                <div>
                  <Label>Works on</Label>
                  <Select
                    label="Works on"
                    className="w-full"
                    options={[{ value: 'all', label: 'Whole campaign' }, { value: 'dates', label: 'Specific dates' }]}
                    value={k.from || k.to ? 'dates' : 'all'}
                    onChange={(v) => set(k.id, v === 'all' ? { from: '', to: '' } : { from: c.start, to: c.end })}
                  />
                </div>
                {(k.from || k.to) && (
                  <>
                    <div className="grid grid-cols-2 gap-3">
                      <Field size="md" type="date" label="From" min={c.start} max={k.to || c.end} value={k.from} onChange={(e) => e.target.value && set(k.id, { from: e.target.value, to: k.to && k.to < e.target.value ? e.target.value : k.to })} />
                      <Field size="md" type="date" label="To" min={k.from || c.start} max={c.end} value={k.to} onChange={(e) => e.target.value && set(k.id, { to: e.target.value })} />
                    </div>
                    <p className="text-12-r text-type-3">Between {dateRange(c.start, c.end)}. Outside these days the code isn’t accepted at checkout and banners hide it.</p>
                  </>
                )}
              </div>
            )}
            <p className="text-12-r text-type-3">{uses(k).length ? `Shown in: ${uses(k).join(', ')}` : 'Not shown in any channel yet'}</p>
          </div>
          </CollapsibleCard>
        ))}
      </div>
      <Button variant="secondary" size="md" icon={Plus} onClick={add} disabled={c.coupons.length >= 5} className="mt-4 max-sm:w-full">{c.coupons.length >= 5 ? 'Up to 5 coupons' : 'Add a coupon'}</Button>
    </EditorPane>
  )
}

// ---- Email ----

const EMAIL_PURPOSES = ['campaign', 'automation', 'promotional']

/** One email of the campaign: its template, when it goes out, and whether it carries a coupon or is a plain promo / reminder. */
function EmailItem({ c, m, index, patch, remove, previewing, onPreview }) {
  const navigate = useNavigate()
  const emails = useEmailDrafts()
  const doc = m.emailId ? emails.get(m.emailId) : null
  const coupon = c.coupons.find((k) => k.id === m.couponId)
  const usable = c.coupons.filter((k) => k.code)
  const options = useMemo(() => TEMPLATES.filter((t) => EMAIL_PURPOSES.includes(t.purpose)).map((t) => ({ value: t.id, label: `${purposeLabel(t.purpose)} · ${t.name}` })), [])
  const several = c.channels.email.items.length > 1
  const automation = c.kind === 'automation'

  const pick = (templateId) => {
    if (doc && !window.confirm('Replace this email with the template? Your edits to it are lost.')) return
    const next = emailFor(templateId, several ? `${c.name} ${index + 1}` : c.name)
    if (!next) return
    emails.upsert(withCoupon(next, coupon))
    if (doc) emails.remove(doc.id)
    patch({ emailId: next.id })
    onPreview()
    notify('Email ready. Edit it in the Email editor')
  }
  // Each email decides for itself: with a coupon attached, or a plain promotional or reminder message with none.
  const setCoupon = (couponId) => {
    patch({ couponId })
    const k = c.coupons.find((x) => x.id === couponId)
    if (doc) emails.upsert(withCoupon(doc, k))
  }
  const toggleCoupon = (on) => (on && !usable.length ? notify('Add a coupon in Coupons first') : setCoupon(on ? usable[0].id : null))

  return (
    <CollapsibleCard
      title={automation ? `Reminder ${index + 1}` : doc?.name || `Email ${index + 1}`}
      aside={automation ? `${delayShort(m.delay)} · ${m.couponId ? coupon?.code : 'No coupon'}` : m.couponId ? coupon?.code : 'No coupon'}
      defaultOpen={!doc || c.channels.email.items.length === 1}
      footer={<Button variant="secondary" size="md" icon={Trash} onClick={remove} className="w-full">{automation ? 'Remove reminder' : 'Remove email'}</Button>}
    >
      <div className="space-y-4">
        {doc ? (
          <>
            <div className="rounded-xl bg-surface-2 px-4 py-3">
              <p className="truncate text-14-m text-type-0">{doc.name}</p>
              <p className="mt-0.5 truncate text-12-r text-type-2">{doc.subject || 'No subject yet'}</p>
            </div>
            <Button variant="secondary" size="md" icon={PencilSimple} onClick={() => navigate(`/dashboard/emails/${doc.id}`)} className="max-sm:w-full">Edit in Email editor</Button>
          </>
        ) : (
          <p className="text-13-r text-type-2">Choose a template to start the email.</p>
        )}
        <div>
          <Label>{doc ? 'Use another template' : 'Template'}</Label>
          <Select label="Email template" className="w-full" value="" placeholder="Choose a template" onChange={pick} options={options} />
        </div>
        {c.kind === 'campaign' ? (
          <Field size="md" type="date" label="Send on" min={c.start} max={c.end} value={m.sendOn} hint="Leave it empty to send on the first day." onChange={(e) => patch({ sendOn: e.target.value })} />
        ) : (
          <div>
            <Label>Send it</Label>
            <div className="flex items-center gap-2">
              <Stepper label="Amount" min={0} max={90} value={m.delay.amount} onChange={(amount) => patch({ delay: { ...m.delay, amount } })} />
              <Select label="Unit" className="flex-1" value={m.delay.unit} onChange={(unit) => patch({ delay: { ...m.delay, unit } })} options={[{ value: 'hours', label: m.delay.amount === 1 ? 'hour' : 'hours' }, { value: 'days', label: m.delay.amount === 1 ? 'day' : 'days' }]} />
            </div>
            <p className="mt-1.5 text-12-r text-type-3">{reminderText(c.trigger, m.delay)}</p>
          </div>
        )}
        <ChannelSwitch
          label={automation ? 'Add a discount' : 'Attach a coupon'}
          hint={m.couponId ? `The code goes in this ${automation ? 'reminder’s' : 'email’s'} code block.` : usable.length ? `Off: ${automation ? 'a plain reminder' : 'a promotional or reminder email'}, with no code.` : 'Add a coupon in Coupons first.'}
          on={!!m.couponId}
          onChange={toggleCoupon}
        />
        {m.couponId && <CouponPick c={c} allowNone={false} value={m.couponId} onChange={setCoupon} hint={coupon && couponWindow(coupon) ? `${couponWindow(coupon)}. The email says so.` : 'Valid for the whole campaign.'} />}
        {several && doc && !previewing && <Button variant="secondary" size="md" onClick={onPreview} className="max-sm:w-full">Show in preview</Button>}
      </div>
    </CollapsibleCard>
  )
}

export function EmailPane({ c, edit, editChannel, onPreview, previewId, ...shared }) {
  const { contacts } = useContacts()
  const emails = useEmailDrafts()
  const ch = c.channels.email
  const automation = c.kind === 'automation'
  const word = automation ? 'reminder' : 'email'
  const patchItem = (id, patch) => edit((x) => ({ channels: { ...x.channels, email: { ...x.channels.email, items: x.channels.email.items.map((m) => (m.id === id ? { ...m, ...patch } : m)) } } }))
  const add = () => {
    const last = ch.items[ch.items.length - 1]?.delay
    // A new reminder lands a step after the last one (a day later when that is in days, else 2 hours later).
    const m = makeEmail(automation ? { delay: last ? { amount: Math.min(90, last.amount + (last.unit === 'days' ? 1 : 2)), unit: last.unit } : { amount: 1, unit: 'hours' } } : {})
    editChannel('email', { items: [...ch.items, m] })
    onPreview(m.id)
  }
  const remove = (m) => {
    const doc = m.emailId && emails.get(m.emailId)
    if (doc && !window.confirm(`Remove this ${word}? Its email is deleted from the Email editor too.`)) return
    if (doc) emails.remove(doc.id)
    editChannel('email', { items: ch.items.filter((x) => x.id !== m.id) })
    notify(automation ? 'Reminder removed' : 'Email removed')
  }
  const audienceCount = contacts.filter((k) => k.type !== 'vendor' && (c.audience.kind === 'group' ? c.audience.group === 'all' || k.type === c.audience.group : k.galleries.some((g) => c.audience.galleryIds.includes(g)))).length

  return (
    <EditorPane {...shared} tabs={ONE} title={automation ? 'Reminders' : 'Email'} previewLabel="Preview email">
      <Section>
        <ChannelSwitch
          label={automation ? 'Send reminders' : 'Send emails'}
          hint={automation ? `Each reminder goes out at its own time after the trigger, with its own email and, if you like, a discount. Up to ${MAX_EMAILS}.` : 'Built from the Email editor’s templates, in your brand. Send up to 5, each with a coupon or without.'}
          on={ch.on}
          onChange={(on) => editChannel('email', { on })}
        />
      </Section>
      {ch.on && (
        <Section title={`${automation ? 'Reminders' : 'Emails'}${ch.items.length > 1 ? ` · ${ch.items.length}` : ''}`}>
          {ch.items.length === 0 && <p className="rounded-xl bg-surface-2 px-4 py-6 text-center text-13-r text-type-2">{automation ? 'No reminders yet. Add one to send an email when it’s time, with or without a discount.' : 'No emails yet. Add one to send a message, with or without a coupon.'}</p>}
          <div className="space-y-3">
            {ch.items.map((m, i) => (
              <EmailItem key={m.id} c={c} m={m} index={i} patch={(p) => patchItem(m.id, p)} remove={() => remove(m)} previewing={(previewId ?? ch.items[0]?.id) === m.id} onPreview={() => onPreview(m.id)} />
            ))}
          </div>
          <Button variant="secondary" size="md" icon={Plus} onClick={add} disabled={ch.items.length >= MAX_EMAILS} className="max-sm:w-full">{ch.items.length >= MAX_EMAILS ? `Up to ${MAX_EMAILS} ${word}s` : `Add ${automation ? 'a reminder' : 'an email'}`}</Button>
          <p className="text-12-r text-type-3">Each {word} goes to {audienceCount === 1 ? '1 contact' : `${audienceCount} contacts`}.</p>
        </Section>
      )}
    </EditorPane>
  )
}

// ---- Banners ----

/** The words a campaign started with (its preset's or its trigger's), for Reset. */
const originalCopy = (c) => {
  const src = c.kind === 'automation' ? triggerById(c.trigger.id) : presetById(c.preset)
  return src ? { headline: src.headline, body: src.body, cta: src.cta } : { headline: '', body: '', cta: 'Shop now' }
}

export function BannerPane({ c, channel, editChannel, ...shared }) {
  const b = c.channels[channel]
  const gallery = channel === 'gallery'
  const types = bannerTypes(channel)
  const set = (patch) => editChannel(channel, patch)
  const type = types.find((t) => t.id === b.type)
  return (
    <EditorPane
      {...shared}
      tabs={ONE}
      title={gallery ? 'Gallery banner' : 'Store banner'}
      previewLabel="Preview banner"
      resetLabel="Reset words"
      onReset={b.on ? () => { set(originalCopy(c)); notify('Words reset') } : undefined}
    >
      <Section>
        <ChannelSwitch
          label={gallery ? 'Show in the gallery' : 'Show in the store'}
          hint={gallery ? 'Clients see it when they open their gallery.' : 'Shoppers see it in your print store.'}
          on={b.on}
          onChange={(on) => set({ on })}
        />
      </Section>
      {b.on && (
        <>
          <Section title="Banner">
            <Segmented label="Type" options={types.map((t) => ({ id: t.id, label: t.label }))} value={b.type} onChange={(t) => set({ type: t })} />
            {type && <p className="-mt-1 text-12-r text-type-3">{type.hint}.</p>}
            {gallery && b.type === 'card' && (
              <div>
                <Label>Place it after</Label>
                <div className="flex items-center gap-3">
                  <Stepper label="Photos before the card" min={4} max={60} step={4} value={b.after} onChange={(after) => set({ after })} />
                  <span className="text-13-r text-type-2">photos</span>
                </div>
              </div>
            )}
            <Segmented label="Colour" options={BANNER_TONES} value={b.tone} onChange={(tone) => set({ tone })} />
          </Section>
          <Section title="Message">
            <TextField label="Headline" value={b.headline} onChange={(headline) => set({ headline })} limit={LIMITS.headline} error={!b.headline.trim() ? 'Add a headline to show the banner' : undefined} />
            <TextField label="Details" value={b.body} onChange={(body) => set({ body })} limit={LIMITS.body} multiline hint={b.type === 'strip' ? 'A strip shows it on wide screens only.' : undefined} />
          </Section>
          <Section title="Button">
            <TextField label="Button text" value={b.cta} onChange={(cta) => set({ cta })} limit={LIMITS.cta} hint="Leave empty for a banner with no button." />
            <div>
              <Label>Goes to</Label>
              <Select label="Button goes to" value={b.to} onChange={(to) => set({ to })} options={BANNER_LINKS.map((l) => ({ value: l.id, label: l.label }))} />
            </div>
            <CouponPick c={c} value={b.couponId} onChange={(couponId) => set({ couponId })} />
          </Section>
        </>
      )}
    </EditorPane>
  )
}
