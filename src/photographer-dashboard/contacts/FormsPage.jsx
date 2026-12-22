import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowSquareOut, ClipboardText, Copy, DotsThree, PencilSimple, Plus, ShareNetwork, Trash, UsersThree } from '@phosphor-icons/react'
import { Button, IconButton, Menu, Tag } from '../../components/ui'
import { plural } from '../../lib/utils'
import { notify } from '../../gallery/lib/actions'
import { BottomCTA, Empty, PageHeader } from '../components/ui'
import { usePhone } from '../lib/hooks'
import { fmtDate } from '../store/orders'
import { useWebsiteFormId } from '../../website/data/config'
import { usePortfolioFormId } from '../../portfolio/data/config'
import { formUrl, useForms, visibleFields } from './forms'
import ShareFormDialog from './ShareFormDialog'

/** Where a form's leads are listed: Contacts on the Leads tab, filtered to people who answered it. */
export const leadsPath = (formId) => `/dashboard/contacts?type=lead&source=form:${formId}`

/**
 * Forms (`/dashboard/contacts/forms`): the photographer's lead forms. Each row: name, how many fields
 * show, responses (a link to those leads in Contacts), the last response, and ⋯ (Edit, Share, Open
 * form, View leads, Duplicate, Delete). The forms the website's Contact section and the portfolio's
 * Contact footer show are tagged "On website" / "On portfolio". New form makes an enquiry form and opens the builder. Every account starts with the
 * pre-built Website enquiry form.
 */
export default function FormsPage() {
  const { forms, create, duplicate, remove } = useForms()
  const navigate = useNavigate()
  const phone = usePhone()
  const [sharing, setSharing] = useState(null)
  const onSite = useWebsiteFormId()
  const onPortfolio = usePortfolioFormId()
  const siteTag = (f) => (
    <>
      {f.id === onSite && <Tag tone="success">On website</Tag>}
      {f.id === onPortfolio && <Tag tone="success">On portfolio</Tag>}
    </>
  )

  const make = () => { const f = create(); navigate(`/dashboard/contacts/forms/${f.id}`) }
  const del = (f) => {
    const where = [f.id === onSite && 'website’s Contact section', f.id === onPortfolio && 'portfolio’s Contact footer'].filter(Boolean)
    const site = where.length ? ` Your ${where.join(' and your ')} ${where.length > 1 ? 'show' : 'shows'} it: visitors will see an email button instead until you choose another form.` : ''
    if (!window.confirm(`Delete ${f.name}? Its link and embeds stop working. The leads it brought in stay in Contacts.${site}`)) return
    remove(f.id)
    notify(`${f.name} deleted`)
  }
  const newForm = <Button size={phone ? '2xl' : 'xl'} icon={Plus} onClick={make}>New form</Button>
  const menu = (f) => (
    <Menu
      align="end"
      title={`${f.name} options`}
      trigger={({ toggle, open }) => <IconButton variant="ghost" size="sm" icon={DotsThree} label={`${f.name} options`} aria-expanded={open} onClick={toggle} />}
      items={[
        { label: 'Edit', icon: PencilSimple, onSelect: () => navigate(`/dashboard/contacts/forms/${f.id}`) },
        { label: 'Share', icon: ShareNetwork, onSelect: () => setSharing(f) },
        { label: 'Open form', icon: ArrowSquareOut, onSelect: () => window.open(formUrl(f.id), '_blank', 'noreferrer') },
        { label: 'View leads', icon: UsersThree, onSelect: () => navigate(leadsPath(f.id)) },
        { label: 'Duplicate', icon: Copy, onSelect: () => { const c = duplicate(f.id); if (c) notify(`${c.name} made`) } },
        null,
        { label: 'Delete', icon: Trash, danger: true, onSelect: () => del(f) },
      ]}
    />
  )
  const responses = (f) => (f.responses
    ? <Link to={leadsPath(f.id)} className="tabular-nums text-type-0 underline-offset-4 hover:underline">{plural(f.responses, 'response')}</Link>
    : <span className="text-type-3">No responses yet</span>)

  return (
    <div className="mx-auto flex min-h-[calc(100svh-56px)] max-w-[1400px] flex-col px-4 pb-6 pt-6 sm:min-h-svh sm:pb-24 md:px-8 md:pt-10">
      <PageHeader title="Forms" actions={!phone && forms.length > 0 && newForm} />
      <p className="mt-2 max-w-[640px] text-14-r text-type-2">Build an enquiry form, share its link or embed it on another site. Website enquiry is the form your website and portfolio show to start with. Everyone who sends it lands in Contacts as a lead, and someone already in Contacts is never added twice.</p>

      {forms.length === 0 ? (
        <div className="mt-8">
          <Empty icon={ClipboardText} title="No forms yet" action={!phone && <Button size="md" icon={Plus} onClick={make}>New form</Button>}>
            Start from an enquiry form with name, email, phone, event date, location, budget and a message, then add, hide or remove what you need.
          </Empty>
        </div>
      ) : phone ? (
        <ul className="mt-6 divide-y divide-border rounded-2xl border border-border bg-surface-1">
          {forms.map((f) => (
            <li key={f.id} className="flex items-center gap-3 py-3 pl-4 pr-2">
              <Link to={`/dashboard/contacts/forms/${f.id}`} className="min-w-0 flex-1">
                <p className="flex items-center gap-2"><span className="truncate text-14-m text-type-0">{f.name}</span>{siteTag(f)}</p>
                <p className="truncate text-12-r text-type-2">{plural(visibleFields(f).length, 'field')} · {f.responses ? plural(f.responses, 'response') : 'No responses yet'}</p>
                {f.lastAt && <p className="truncate text-12-r text-type-3">Last response {fmtDate(f.lastAt)}</p>}
              </Link>
              {menu(f)}
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-6 overflow-hidden rounded-2xl border border-border bg-surface-1">
          <table className="w-full table-fixed text-left">
            <thead>
              <tr className="border-b border-border text-11-sb uppercase text-type-3">
                <th className="w-[36%] px-4 py-3 font-[inherit]">Form</th>
                <th className="px-4 py-3 font-[inherit]">Fields</th>
                <th className="px-4 py-3 font-[inherit]">Responses</th>
                <th className="hidden px-4 py-3 font-[inherit] lg:table-cell">Last response</th>
                <th className="w-14 px-2 py-3"><span className="sr-only">Options</span></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {forms.map((f) => (
                <tr key={f.id} className="transition hover:bg-surface-2-60">
                  <td className="px-4 py-3">
                    <Link to={`/dashboard/contacts/forms/${f.id}`} className="block min-w-0">
                      <span className="flex items-center gap-2"><span className="truncate text-14-m text-type-0">{f.name}</span>{siteTag(f)}</span>
                      <span className="block truncate text-12-r text-type-3">Made {fmtDate(f.created)}</span>
                    </Link>
                  </td>
                  <td className="truncate px-4 py-3 text-14-r tabular-nums text-type-1">{visibleFields(f).length} shown{f.fields.length > visibleFields(f).length ? ` · ${f.fields.length - visibleFields(f).length} hidden` : ''}</td>
                  <td className="truncate px-4 py-3 text-14-r">{responses(f)}</td>
                  <td className="hidden truncate px-4 py-3 text-14-r tabular-nums text-type-1 lg:table-cell">{f.lastAt ? fmtDate(f.lastAt) : <span className="text-type-3">—</span>}</td>
                  <td className="px-2 py-3 text-right">{menu(f)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {!sharing && <BottomCTA>{newForm}</BottomCTA>}
      <ShareFormDialog open={!!sharing} form={sharing} onOpenChange={(o) => !o && setSharing(null)} />
    </div>
  )
}
