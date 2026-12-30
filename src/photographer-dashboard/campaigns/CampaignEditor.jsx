import { useEffect, useMemo, useState } from 'react'
import { Link, Navigate, useParams, useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, CalendarBlank, EnvelopeSimple, Images, Lightning, Pause, Play, Rocket, SidebarSimple, Storefront, Ticket, UsersThree } from '@phosphor-icons/react'
import { Button, Chip, IconButton, Badge } from '../../components/ui'
import { notify } from '../../gallery/lib/actions'
import { BottomCTA, Empty, ease } from '../components/ui'
import PreviewFrame from '../components/PreviewFrame'
import PartsRail from '../components/PartsRail'
import { useDocked, usePhone, useTopOffset } from '../lib/hooks'
import { DEFAULT_GALLERY, galleryPath, useGalleries } from '../../data/galleries'
import { STATUS, audienceText, couponLabel, dateRange, phaseOf, problems, useCampaigns } from '../../data/campaigns'
import { useEmailBrand, useEmailDrafts } from '../emails/emails'
import { EmailFrame } from '../emails/EmailPreview'
import { InlineName } from '../components/InlineName'
import { CHANNEL_ICONS } from './parts'
import { AudiencePane, BannerPane, CouponsPane, DetailsPane, EmailPane } from './CampaignPanes'

/**
 * Campaign editor (`/dashboard/campaigns/:id`) — one campaign or automation, built like the brand kit's: a live preview of what
 * clients get, the picked part's editor docked on its right, and an icon rail of parts at the far right (`?part=`). The parts: Details
 * (name, dates or trigger), Audience, Coupons, then a part for each channel: Email, Gallery banner, Store banner. The preview has a switch
 * for the channel it shows (the gallery and store are the real client pages with this campaign's banner forced on, whatever its dates; the
 * email is drawn in your brand) and follows the part you open. The toolbar starts with ← back and the name, and ends with
 * Start / Pause. Everything saves as it changes. Narrower than 960px the editors open as bottom sheets over a full-width preview, with the parts as chips.
 */
export default function CampaignEditorRoute() {
  const { id } = useParams()
  const camps = useCampaigns()
  const c = camps.get(id)
  if (!c) return <Navigate to="/dashboard/campaigns" replace />
  return <Workspace key={c.id} c={c} camps={camps} />
}

const PART_IDS = ['details', 'audience', 'coupons', 'email', 'gallery', 'store']
const CHANNEL_PARTS = ['email', 'gallery', 'store']
const CHANNEL_NAMES = { email: 'Email', gallery: 'Gallery', store: 'Store' }

function Workspace({ c, camps }) {
  const docked = useDocked()
  const phone = usePhone()
  const top = useTopOffset()
  const { galleries } = useGalleries()
  const [params, setParams] = useSearchParams()
  const [panel, setPanel] = useState(true)
  const [peek, setPeek] = useState(false)
  const [emailPreview, setEmailPreview] = useState(null) // which of the campaign's emails the preview shows (null = the first)
  const phase = phaseOf(c)

  const edit = (patch) => camps.update({ ...c, ...(typeof patch === 'function' ? patch(c) : patch) })
  const editChannel = (name, patch) => edit((x) => ({ channels: { ...x.channels, [name]: { ...x.channels[name], ...patch } } }))

  const picked = PART_IDS.includes(params.get('part')) ? params.get('part') : null
  const setEditing = (id) => setParams((prev) => {
    const next = new URLSearchParams(prev)
    if (id) next.set('part', id); else next.delete('part')
    return next
  }, { replace: true })
  // Docked, one editor is always open (Details to start); as a sheet, none until a part is picked.
  const editing = docked ? picked ?? 'details' : picked
  useEffect(() => { setPeek(false) }, [editing])
  useEffect(() => { setPanel(true) }, [picked])

  // The preview shows a channel: the one being edited, else the first that's on.
  const firstOn = CHANNEL_PARTS.find((k) => c.channels[k].on) ?? 'gallery'
  const [channel, setChannel] = useState(CHANNEL_PARTS.includes(picked) ? picked : firstOn)
  useEffect(() => { if (CHANNEL_PARTS.includes(editing)) setChannel(editing) }, [editing])

  const start = () => {
    const found = problems(c)
    if (found.length) {
      notify(found[0].text)
      setEditing(found[0].part)
      return
    }
    edit({ status: 'active' })
    const p = phaseOf({ ...c, status: 'active' })
    notify(c.kind === 'automation' ? `${c.name} is on` : p === 'scheduled' ? `${c.name} is scheduled for ${dateRange(c.start, c.end)}` : p === 'ended' ? `${c.name} has already ended` : `${c.name} is live`)
  }
  const pause = () => { edit({ status: 'paused' }); notify(`${c.name} paused`) }

  const action = c.status === 'active'
    ? { label: 'Pause', icon: Pause, run: pause, variant: 'outline' }
    : c.status === 'paused'
      ? { label: 'Resume', icon: Play, run: start, variant: 'default' }
      : { label: c.kind === 'automation' ? 'Turn on' : 'Start campaign', icon: Rocket, run: start, variant: 'default' }
  const actionButton = (size) => <Button variant={action.variant} size={size} icon={action.icon} onClick={action.run}>{action.label}</Button>

  const shared = { onClose: docked ? undefined : () => setEditing(null), phone: !docked, peek, onPeek: setPeek, inline: docked }
  const parts = [
    { id: 'details', title: 'Details', icon: c.kind === 'automation' ? Lightning : CalendarBlank, detail: c.kind === 'automation' ? 'Name and trigger' : dateRange(c.start, c.end) },
    { id: 'audience', title: 'Audience', icon: UsersThree, detail: audienceText(c.audience, galleries) },
    { id: 'coupons', title: 'Coupons', icon: Ticket, detail: c.coupons.length ? c.coupons.map(couponLabel).join(', ') : 'None' },
    { id: 'email', title: c.kind === 'automation' ? 'Reminders' : 'Email', icon: EnvelopeSimple, detail: c.channels.email.on ? (c.kind === 'automation' ? `${c.channels.email.items.length} ${c.channels.email.items.length === 1 ? 'reminder' : 'reminders'}` : 'On') : 'Off', dot: c.channels.email.on },
    { id: 'gallery', title: 'Gallery banner', icon: Images, detail: c.channels.gallery.on ? 'On' : 'Off', dot: c.channels.gallery.on },
    { id: 'store', title: 'Store banner', icon: Storefront, detail: c.channels.store.on ? 'On' : 'Off', dot: c.channels.store.on },
  ]

  const editors = (
    <>
      <DetailsPane {...shared} open={editing === 'details'} c={c} edit={edit} />
      <AudiencePane {...shared} open={editing === 'audience'} c={c} edit={edit} />
      <CouponsPane {...shared} open={editing === 'coupons'} c={c} edit={edit} />
      <EmailPane {...shared} open={editing === 'email'} c={c} edit={edit} editChannel={editChannel} previewId={emailPreview} onPreview={setEmailPreview} />
      <BannerPane {...shared} open={editing === 'gallery'} c={c} channel="gallery" editChannel={editChannel} />
      <BannerPane {...shared} open={editing === 'store'} c={c} channel="store" editChannel={editChannel} />
    </>
  )

  const heading = (
    <div className="flex min-w-0 items-center gap-3">
      <Link to="/dashboard/campaigns" aria-label="Back to campaigns" className="flex shrink-0 items-center rounded-lg text-type-2 transition hover:text-type-0">
        <ArrowLeft size={16} />
      </Link>
      <div className="min-w-0 flex-1 text-14-m text-type-0"><InlineName value={c.name} onSave={(name) => edit({ name })} label="Campaign name" limit={60} /></div>
      <Badge size="md" tone={STATUS[phase].tone} className="shrink-0 max-sm:hidden">{STATUS[phase].label}</Badge>
    </div>
  )
  const stage = (
    <Stage
      c={c}
      channel={channel}
      editChannel={editChannel}
      emailPreview={emailPreview}
      fit={phone}
      heading={docked ? heading : undefined}
      actions={docked && (
        <>
          {actionButton('md')}
          <IconButton variant="clear" size="sm" label={panel ? 'Hide editor panel' : 'Show editor panel'} aria-pressed={panel} onClick={() => setPanel((v) => !v)}>
            <SidebarSimple size={16} weight={panel ? 'fill' : 'regular'} className="-scale-x-100" />
          </IconButton>
        </>
      )}
    />
  )

  if (docked) {
    return (
      <div className="flex" style={{ height: `calc(100svh - ${top}px)` }}>
        {stage}
        <motion.div className="shrink-0 overflow-hidden" initial={false} animate={{ width: panel ? 'auto' : 0 }} transition={{ duration: 0.3, ease }} aria-hidden={!panel || undefined} inert={!panel || undefined}>
          <aside className="flex h-full w-[380px] flex-col border-l border-border bg-surface-1 xl:w-[400px]">{editors}</aside>
        </motion.div>
        <PartsRail label="Campaign parts" layoutId="campaign-part" groups={[parts.slice(0, 3), parts.slice(3)]} part={editing} onPick={setEditing} />
      </div>
    )
  }

  return (
    <div className="flex flex-col" style={{ height: `calc(100svh - ${top}px)` }}>
      <div className="flex shrink-0 items-center gap-2 border-b border-border bg-surface-1 px-4 py-3">{heading}</div>
      <div className="no-scrollbar flex shrink-0 gap-2 overflow-x-auto border-b border-border bg-surface-1 px-4 py-3">
        {parts.map((p) => <Chip key={p.id} size="md" icon={p.icon} selected={editing === p.id} onClick={() => setEditing(p.id)}>{p.title}</Chip>)}
      </div>
      {stage}
      {editors}
      {!editing && <BottomCTA>{actionButton('2xl')}</BottomCTA>}
    </div>
  )
}

/** The preview: the real gallery or store page showing this campaign's banner, or the email, or a note that the channel is off. */
function Stage({ c, channel, editChannel, emailPreview, fit, heading, actions }) {
  const { galleries } = useGalleries()
  const emails = useEmailDrafts()
  const { brand } = useEmailBrand()
  const ch = c.channels[channel]
  // A gallery that's in the audience (the first one), else the sample.
  const galleryId = useMemo(() => {
    const ids = c.audience.kind === 'gallery' ? c.audience.galleryIds.filter((id) => galleries.some((g) => g.id === id)) : []
    return ids[0] ?? (galleries.some((g) => g.id === DEFAULT_GALLERY) ? DEFAULT_GALLERY : galleries[0]?.id)
  }, [c.audience, galleries])

  const toolbar = heading !== undefined
  const common = { fit, heading, actions, toolbar, className: 'min-h-0 min-w-0 flex-1' }
  const note = (title, body, on) => (
    <div className="p-6">
      <Empty icon={CHANNEL_ICONS[channel]} title={title} action={on && <Button variant="outline" size="md" onClick={on}>Turn on</Button>}>{body}</Empty>
    </div>
  )

  if (channel === 'email') {
    const item = ch.items.find((m) => m.id === emailPreview) ?? ch.items[0]
    const doc = item?.emailId ? emails.get(item.emailId) : null
    return (
      <PreviewFrame {...common} src="/" href={doc ? `/dashboard/emails/${doc.id}` : '/dashboard/emails'} label="Email preview" widths={{ desktop: 600, tablet: 600, phone: 390 }} bare={ch.on && !!doc}>
        {!ch.on ? note('The emails are off', 'No email goes out for this campaign.', () => editChannel('email', { on: true }))
          : !doc ? note('No email yet', ch.items.length ? 'Choose a template in the Email part.' : 'Add an email in the Email part.')
          : <EmailFrame doc={doc} brand={brand} width="100%" bare />}
      </PreviewFrame>
    )
  }
  if (!ch.on) {
    return (
      <PreviewFrame {...common} src="/" label={`${CHANNEL_NAMES[channel]} preview`}>
        {note(channel === 'gallery' ? 'The gallery banner is off' : 'The store banner is off', 'Turn it on to see it on the page.', () => editChannel(channel, { on: true }))}
      </PreviewFrame>
    )
  }
  const src = channel === 'gallery' ? `${galleryPath(galleryId)}?campaign=${c.id}` : `/shop?campaign=${c.id}`
  // Scroll the page to where the banner is: the card sits down the grid; everything else is at the top.
  const target = channel === 'gallery' ? (ch.type === 'card' ? 'promo' : 'top') : undefined
  return <PreviewFrame key={channel === 'store' ? 'store' : `gallery-${galleryId}`} {...common} src={src} target={target} label={`${CHANNEL_NAMES[channel]} preview`} />
}
