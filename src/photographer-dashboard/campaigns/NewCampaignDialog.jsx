import { useNavigate } from 'react-router-dom'
import { ChoiceCard, Dialog } from '../../components/ui'
import { PRESETS, TRIGGERS, createCampaign, dateRange, nextRun, useCampaigns } from '../../data/campaigns'
import { notify } from '../../gallery/lib/actions'
import { useEmailDrafts } from '../emails/emails'
import { PRESET_ICONS, TRIGGER_ICONS, emailFor, withCoupon } from './parts'

/**
 * "New campaign" / "New automation": pick what to start from. A campaign starts from a preset (its dates for the next time it
 * comes round, a suggested coupon and words, an email from the Email editor's templates) or from scratch; an automation starts from a
 * trigger. The new draft opens in its editor. A centred dialog; a bottom sheet on phones.
 */
export default function NewCampaignDialog({ kind, open, onClose }) {
  const navigate = useNavigate()
  const { upsert } = useCampaigns()
  const emails = useEmailDrafts()
  const automation = kind === 'automation'

  const start = (args) => {
    const c = createCampaign(args)
    // The email comes from a template, saved in the Email editor so the photographer can edit it there.
    const mail0 = c.emailTemplate && emailFor(c.emailTemplate, c.name)
    const first = c.channels.email.items[0]
    const mail = mail0 && withCoupon(mail0, c.coupons.find((k) => k.id === first?.couponId))
    if (mail) emails.upsert(mail)
    const next = { ...c, channels: { ...c.channels, email: { ...c.channels.email, on: !!mail, items: mail ? [{ ...first, emailId: mail.id }] : [] } } }
    upsert(next)
    notify(`${next.name} created`)
    onClose()
    navigate(`/dashboard/campaigns/${next.id}`)
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      size="lg"
      title={automation ? 'New automation' : 'New campaign'}
      description={automation ? 'Pick what sets it off. It runs on its own once you start it.' : 'Start from a ready-made campaign, or from scratch. You can change everything after.'}
    >
      <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {automation
          ? TRIGGERS.map((t) => (
            <li key={t.id}>
              <ChoiceCard control="action" size="lg" icon={TRIGGER_ICONS[t.id]} title={t.label} description={t.hint} onClick={() => start({ kind: 'automation', trigger: t.id })} className="h-full" />
            </li>
          ))
          : PRESETS.map((p) => {
            const run = nextRun(p)
            return (
              <li key={p.id}>
                <ChoiceCard
                  control="action"
                  size="lg"
                  icon={PRESET_ICONS[p.id]}
                  title={p.name}
                  description={p.id === 'blank' || p.id === 'announce' || p.id === 'flash' ? p.blurb : `${dateRange(run.start, run.end)} · ${p.blurb}`}
                  onClick={() => start({ kind: 'campaign', preset: p.id })}
                  className="h-full"
                />
              </li>
            )
          })}
      </ul>
    </Dialog>
  )
}
