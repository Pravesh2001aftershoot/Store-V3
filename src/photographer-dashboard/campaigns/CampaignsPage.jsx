import { useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Copy, DotsThree, Lightning, Megaphone, PencilSimple, Pause, Play, Plus, Trash } from '@phosphor-icons/react'
import { Button, IconButton, Menu, PromoBanner, Tabs, Tag } from '../../components/ui'
import { useGalleries } from '../../data/galleries'
import { STATUS, audienceText, couponLabel, dateRange, phaseOf, useCampaigns, whenText } from '../../data/campaigns'
import { notify } from '../../gallery/lib/actions'
import { BottomCTA, Empty, PageHeader, Stat } from '../components/ui'
import { usePhone } from '../lib/hooks'
import { useEmailDrafts } from '../emails/emails'
import NewCampaignDialog from './NewCampaignDialog'
import { CHANNEL_ICONS, PRESET_ICONS, TRIGGER_ICONS } from './parts'

const RANK = { live: 0, scheduled: 1, paused: 2, draft: 3, ended: 4 }

/**
 * Campaigns home (`/dashboard/campaigns`): two tabs, Campaigns (a start and end date; a discount or just a message) and Automations
 * (they run when something happens: an abandoned cart, a gallery about to expire). Each is a card — a peek at its banner, its
 * status, dates or trigger, who it goes to and which channels it uses — that opens its editor. ⋯: Edit, Duplicate, Pause / Resume, Delete.
 * "New campaign" / "New automation" open the picker (`NewCampaignDialog`). A summary strip counts what's live.
 */
export default function CampaignsPage() {
  const phone = usePhone()
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const tab = params.get('tab') === 'automation' ? 'automation' : 'campaign'
  const [creating, setCreating] = useState(null)
  const { campaigns, update, remove, duplicate } = useCampaigns()
  const emails = useEmailDrafts()

  const phases = useMemo(() => new Map(campaigns.map((c) => [c.id, phaseOf(c)])), [campaigns])
  const of = (kind) => campaigns.filter((c) => c.kind === kind)
  const shown = useMemo(() => of(tab).sort((a, b) => RANK[phases.get(a.id)] - RANK[phases.get(b.id)] || b.updatedAt - a.updatedAt), [campaigns, tab, phases]) // eslint-disable-line react-hooks/exhaustive-deps
  const count = (p, kind) => of(kind).filter((c) => phases.get(c.id) === p).length
  const coupons = campaigns.filter((c) => ['live', 'scheduled'].includes(phases.get(c.id))).reduce((n, c) => n + c.coupons.length, 0)

  const setTab = (t) => setParams(t === 'automation' ? { tab: 'automation' } : {}, { replace: true })
  const del = (c) => {
    if (!window.confirm(`Delete “${c.name}”? ${c.channels.email.items.some((m) => m.emailId) ? (c.channels.email.items.length > 1 ? 'Its emails go too. ' : 'Its email goes too. ') : ''}This can’t be undone.`)) return
    c.channels.email.items.forEach((m) => m.emailId && emails.remove(m.emailId))
    remove(c.id)
    notify(`${c.name} deleted`)
  }
  const dup = (c) => {
    const copy = duplicate(c.id)
    if (!copy) return
    // Each email gets its own copy in the Email editor.
    const items = copy.channels.email.items.map((m, i) => {
      const src = c.channels.email.items[i]?.emailId
      const mail = src && emails.duplicate(src)
      return mail ? { ...m, emailId: mail.id } : m
    })
    if (items.some((m) => m.emailId)) update({ ...copy, channels: { ...copy.channels, email: { ...copy.channels.email, items } } })
    notify(`${copy.name} created`)
  }
  const toggle = (c) => {
    const next = c.status === 'active' ? 'paused' : 'active'
    update({ ...c, status: next })
    notify(next === 'paused' ? `${c.name} paused` : `${c.name} resumed`)
  }

  const primary = tab === 'automation' ? 'New automation' : 'New campaign'
  const other = tab === 'automation' ? 'New campaign' : 'New automation'

  return (
    <div className="mx-auto max-w-[1400px] px-4 pb-6 pt-6 sm:pb-24 md:px-8 md:pt-10">
      <PageHeader
        title="Campaigns"
        actions={!phone && (
          <>
            <Button variant="outline" size="xl" icon={tab === 'automation' ? Megaphone : Lightning} onClick={() => setCreating(tab === 'automation' ? 'campaign' : 'automation')}>{other}</Button>
            <Button size="xl" icon={Plus} onClick={() => setCreating(tab)}>{primary}</Button>
          </>
        )}
      />
      <p className="mt-2 max-w-[600px] text-14-r-p text-type-2">Run a sale or share news with your clients by email, a banner in their gallery and a banner in your store. Automations send on their own when a client leaves a cart or a gallery is about to close.</p>

      <div className="mt-8 grid grid-cols-2 gap-6 rounded-2xl border border-border bg-surface-1 p-5 sm:grid-cols-4">
        <Stat label="Live now" value={count('live', 'campaign')} hint={count('live', 'campaign') ? 'Campaigns running today' : 'No campaign today'} />
        <Stat label="Scheduled" value={count('scheduled', 'campaign')} hint="Start on their date" />
        <Stat label="Automations on" value={count('live', 'automation')} hint={`of ${of('automation').length}`} />
        <Stat label="Coupons" value={coupons} hint="Live or scheduled" />
      </div>

      <div className="-mx-4 mt-8 border-b border-border px-4 md:mx-0 md:px-0">
        <Tabs
          label="Campaigns or automations"
          items={[{ id: 'campaign', label: 'Campaigns', count: of('campaign').length }, { id: 'automation', label: 'Automations', count: of('automation').length }]}
          value={tab}
          onChange={setTab}
          className="-mb-px"
        />
      </div>

      {shown.length === 0 ? (
        <div className="mt-6">
          <Empty
            icon={tab === 'automation' ? Lightning : Megaphone}
            title={tab === 'automation' ? 'No automations yet' : 'No campaigns yet'}
            action={<Button size="md" icon={Plus} onClick={() => setCreating(tab)}>{primary}</Button>}
          >
            {tab === 'automation'
              ? 'Send a reminder when a client leaves prints in the cart, or a gallery is about to expire, without lifting a finger.'
              : 'Start from Mother’s Day, Black Friday or a one-day flash sale: dates, a coupon and the words are filled in for you.'}
          </Empty>
        </div>
      ) : (
        <ul className="mt-6 grid gap-x-4 gap-y-6 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
          {shown.map((c) => (
            <li key={c.id}>
              <CampaignCard
                campaign={c}
                phase={phases.get(c.id)}
                onEdit={() => navigate(`/dashboard/campaigns/${c.id}`)}
                onDuplicate={() => dup(c)}
                onToggle={() => toggle(c)}
                onDelete={() => del(c)}
              />
            </li>
          ))}
        </ul>
      )}

      <BottomCTA>
        <Button size="2xl" icon={Plus} onClick={() => setCreating(tab)}>{primary}</Button>
        <Button variant="outline" size="2xl" onClick={() => setCreating(tab === 'automation' ? 'campaign' : 'automation')}>{other}</Button>
      </BottomCTA>

      <NewCampaignDialog kind={creating ?? tab} open={!!creating} onClose={() => setCreating(null)} />
    </div>
  )
}

function CampaignCard({ campaign: c, phase, onEdit, onDuplicate, onToggle, onDelete }) {
  const { galleries } = useGalleries()
  const to = `/dashboard/campaigns/${c.id}`
  const status = STATUS[phase]
  // The panel shows the first banner that's on, as the client would see it; with none on, the campaign's icon.
  const shown = ['gallery', 'store'].map((k) => c.channels[k]).find((b) => b.on && b.headline.trim())
  const coupon = shown && c.coupons.find((k) => k.id === shown.couponId)
  const Icon = (c.kind === 'automation' ? TRIGGER_ICONS[c.trigger.id] : PRESET_ICONS[c.preset]) ?? Megaphone
  const channels = ['email', 'gallery', 'store'].filter((k) => c.channels[k].on)
  const names = { email: 'Email', gallery: 'Gallery banner', store: 'Store banner' }
  return (
    <div className="group relative">
      <Link to={to} className="block overflow-hidden rounded-2xl bg-surface-2">
        <div className="relative grid aspect-[4/3] place-items-center p-4">
          {shown ? (
            <div className="pointer-events-none w-full overflow-hidden rounded-lg shadow-[0_10px_30px_-12px_rgba(0,0,0,.35)] transition duration-500 group-hover:scale-[1.02]" aria-hidden>
              <PromoBanner type="strip" tone={shown.tone} headline={shown.headline} body={shown.body} cta={shown.cta} code={coupon?.code} />
            </div>
          ) : (
            <span className="grid h-14 w-14 place-items-center rounded-full bg-surface-1 text-type-0 transition duration-500 group-hover:scale-105"><Icon size={24} /></span>
          )}
          <div className="absolute left-3 top-3"><Tag size="md" tone={status.tone}>{status.label}</Tag></div>
        </div>
      </Link>
      <div className="mt-3 flex items-start gap-2">
        <Link to={to} className="min-w-0 flex-1">
          <p className="truncate text-14-m text-type-0">{c.name}</p>
          <p className="mt-0.5 truncate text-12-r text-type-2">
            {c.kind === 'campaign' ? `${dateRange(c.start, c.end)} · ${whenText(c)}` : whenText(c)}
          </p>
          <p className="mt-1 flex items-center gap-1.5 truncate text-12-r text-type-3">
            {channels.length ? channels.map((k) => { const I = CHANNEL_ICONS[k]; return <I key={k} size={12} aria-label={names[k]} className="shrink-0" /> }) : null}
            <span className="truncate">{audienceText(c.audience, galleries)}{c.coupons.length ? ` · ${c.coupons.map(couponLabel).join(', ')}` : ''}</span>
          </p>
        </Link>
        <Menu
          align="end"
          title={`${c.name} options`}
          trigger={({ toggle, open }) => <IconButton variant="ghost" size="sm" icon={DotsThree} label={`${c.name} options`} aria-expanded={open} onClick={toggle} className="-mr-1 shrink-0" />}
          items={[
            { label: 'Edit', icon: PencilSimple, onSelect: onEdit },
            { label: 'Duplicate', icon: Copy, onSelect: onDuplicate },
            ...(c.status === 'draft' ? [] : [{ label: c.status === 'active' ? 'Pause' : 'Resume', icon: c.status === 'active' ? Pause : Play, hint: c.status === 'active' ? 'Banners and codes stop until you resume' : undefined, onSelect: onToggle }]),
            null,
            { label: 'Delete', icon: Trash, danger: true, onSelect: onDelete },
          ]}
        />
      </div>
    </div>
  )
}
