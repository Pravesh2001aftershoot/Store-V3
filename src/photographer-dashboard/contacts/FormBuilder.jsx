import { useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowSquareOut, Plus, ShareNetwork } from '@phosphor-icons/react'
import { Button, Field, Menu, Tabs } from '../../components/ui'
import { plural } from '../../lib/utils'
import { notify } from '../../gallery/lib/actions'
import { BottomCTA, PageHeader } from '../components/ui'
import { InlineName } from '../components/InlineName'
import { useMedia, usePhone } from '../lib/hooks'
import { fmtDate } from '../store/orders'
import { ADDABLE, CUSTOM, FIELD_KINDS, FORM_LIMITS, formUrl, newField, useForms } from './forms'
import FormFieldRow, { FIELD_ICONS } from './FormFieldRow'
import LeadForm from './LeadForm'
import ShareFormDialog from './ShareFormDialog'
import { leadsPath } from './FormsPage'
import { useWebsiteFormId } from '../../website/data/config'
import { usePortfolioFormId } from '../../portfolio/data/config'

/**
 * The form builder (`/dashboard/contacts/forms/:formId`). Left: the form's words (heading, intro,
 * button, thank-you) and its fields: open one to change its label, placeholder, options or Required;
 * the switch hides it from the form without losing it; ⋯ moves or removes it; Add field adds one.
 * Right: a live preview of the form as visitors see it. Below 1024px, Edit / Preview tabs switch
 * between them. Changes save as they're made. A form the website or portfolio shows says so under
 * the name, with a link to that page's Contact editor in the Website tab.
 */
export default function FormBuilder() {
  const { formId } = useParams()
  const { forms, update } = useForms()
  const phone = usePhone()
  const wide = useMedia('(min-width: 1024px)')
  const [open, setOpen] = useState(null) // the field whose settings are open
  const [view, setView] = useState('edit')
  const [sharing, setSharing] = useState(false)
  const onSite = useWebsiteFormId() === formId
  const onPortfolio = usePortfolioFormId() === formId
  const form = forms.find((f) => f.id === formId)
  if (!form) return <Navigate to="/dashboard/contacts/forms" replace />

  const set = (patch) => update(form.id, patch)
  const setField = (id, patch) => update(form.id, (f) => ({ fields: f.fields.map((x) => (x.id === id ? { ...x, ...patch } : x)) }))
  const move = (i, dir) => update(form.id, (f) => {
    const fields = [...f.fields]
    const j = i + dir
    if (j < 0 || j >= fields.length) return {}
    ;[fields[i], fields[j]] = [fields[j], fields[i]]
    return { fields }
  })
  const removeField = (field) => {
    set({ fields: form.fields.filter((x) => x.id !== field.id) })
    notify(`${field.label || FIELD_KINDS[field.kind].label} removed`, { label: 'Undo', onClick: () => update(form.id, (f) => ({ fields: [...f.fields.slice(0, form.fields.indexOf(field)), field, ...f.fields.slice(form.fields.indexOf(field))] })) })
  }
  const add = (kind) => {
    const f = newField(kind)
    set({ fields: [...form.fields, f] })
    setOpen(f.id)
  }
  const full = form.fields.length >= FORM_LIMITS.fields
  const has = (kind) => form.fields.some((f) => f.kind === kind)
  const item = (kind) => ({ label: FIELD_KINDS[kind].label, icon: FIELD_ICONS[FIELD_KINDS[kind].icon], onSelect: () => add(kind) })
  const addMenu = (
    <Menu
      title="Add field"
      trigger={({ toggle, open: o }) => <Button variant="outline" size="md" icon={Plus} disabled={full} aria-expanded={o} onClick={toggle} className="max-sm:w-full">Add field</Button>}
      items={[
        ...ADDABLE.filter((k) => !has(k)).map(item),
        null,
        ...CUSTOM.map(item),
      ]}
    />
  )

  const shareBtn = <Button size={phone ? '2xl' : 'xl'} icon={ShareNetwork} onClick={() => setSharing(true)}>Share</Button>
  const openBtn = <Button variant="secondary" size="xl" icon={ArrowSquareOut} onClick={() => window.open(formUrl(form.id), '_blank', 'noreferrer')}>Open form</Button>

  const editor = (
    <div className="space-y-8">
      <section>
        <h2 className="text-16-m text-type-0">Words</h2>
        <div className="mt-3 space-y-4">
          <Field label="Heading" value={form.heading} limit={FORM_LIMITS.heading} onChange={(e) => set({ heading: e.target.value })} placeholder="Let’s talk about your day" hint={onSite || onPortfolio ? `Optional here: your ${onSite ? 'website' : 'portfolio'} shows its Contact heading beside the form.` : undefined} />
          <Field label="Intro (optional)" multiline rows={3} value={form.intro} limit={FORM_LIMITS.intro} onChange={(e) => set({ intro: e.target.value })} />
          <Field label="Button" value={form.submitLabel} limit={FORM_LIMITS.submitLabel} onChange={(e) => set({ submitLabel: e.target.value })} placeholder="Send" />
          <Field label="Thank-you message" multiline rows={2} value={form.success} limit={FORM_LIMITS.success} onChange={(e) => set({ success: e.target.value })} hint="Shown after someone sends the form." />
        </div>
      </section>

      <section>
        <div className="flex items-end justify-between gap-3">
          <div>
            <h2 className="text-16-m text-type-0">Fields</h2>
            <p className="mt-0.5 text-12-r text-type-2">{plural(form.fields.filter((f) => !f.hidden).length, 'field')} shown · up to {FORM_LIMITS.fields}</p>
          </div>
          {!phone && addMenu}
        </div>
        <ul className="mt-3 space-y-2">
          {form.fields.map((f, i) => (
            <FormFieldRow
              key={f.id}
              field={f}
              open={open === f.id}
              onToggle={() => setOpen(open === f.id ? null : f.id)}
              onChange={(patch) => setField(f.id, patch)}
              onMove={(dir) => move(i, dir)}
              onRemove={() => removeField(f)}
              first={i === 0}
              last={i === form.fields.length - 1}
            />
          ))}
        </ul>
        {phone && <div className="mt-3">{addMenu}</div>}
        <p className="mt-3 text-12-r text-type-3">Name and email are on every form: a lead’s email is how Contacts knows them, so someone who writes in twice, or is already a client, stays one contact.</p>
      </section>
    </div>
  )

  const preview = (
    <div className="rounded-2xl border border-border bg-surface-1 p-5 md:p-8">
      <LeadForm form={form} />
    </div>
  )

  return (
    <div className="mx-auto max-w-[1400px] px-4 pb-28 pt-6 sm:pb-24 md:px-8 md:pt-10">
      <Link to="/dashboard/contacts/forms" className="inline-flex items-center gap-1.5 text-13-m text-type-2 transition hover:text-type-0">
        <ArrowLeft size={16} /> Forms
      </Link>
      <PageHeader
        className="mt-3"
        title={<InlineName value={form.name} onSave={(name) => set({ name })} limit={FORM_LIMITS.name} label="Form name" />}
        actions={!phone && <>{openBtn}{shareBtn}</>}
      />
      <p className="mt-1.5 text-13-r text-type-2">
        {form.responses
          ? <><Link to={leadsPath(form.id)} className="text-13-m text-type-0 underline-offset-4 hover:underline">{plural(form.responses, 'response')}</Link> · last {fmtDate(form.lastAt)}</>
          : 'No responses yet'}
        {onSite && <> · On your <Link to="/dashboard/website?part=contact" className="text-13-m text-type-0 underline-offset-4 hover:underline">website’s Contact section</Link></>}
        {onPortfolio && <> · On your <Link to="/dashboard/website?page=portfolio&part=contact" className="text-13-m text-type-0 underline-offset-4 hover:underline">portfolio’s Contact footer</Link></>}
        {' '}· Saved as you go
      </p>

      {wide ? (
        <div className="mt-8 grid grid-cols-[minmax(0,520px)_minmax(0,1fr)] items-start gap-10">
          {editor}
          <div className="sticky top-6">
            <p className="mb-3 text-11-sb uppercase text-type-3">Preview</p>
            {preview}
          </div>
        </div>
      ) : (
        <>
          <div className="mt-6 border-b border-border">
            <Tabs label="Builder view" items={[{ id: 'edit', label: 'Edit' }, { id: 'preview', label: 'Preview' }]} value={view} onChange={setView} className="-mb-px" />
          </div>
          <div className="mt-6">{view === 'edit' ? editor : preview}</div>
        </>
      )}

      {!sharing && <BottomCTA>{shareBtn}</BottomCTA>}
      <ShareFormDialog open={sharing} form={form} onOpenChange={setSharing} />
    </div>
  )
}
