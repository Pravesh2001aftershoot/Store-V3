import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import {
  AddressBook, ArrowsClockwise, CheckCircle, ClipboardText, FolderPlus, DotsThree, DownloadSimple, EnvelopeSimple, FileCsv, Images, MagnifyingGlass,
  PencilSimple, Plus, Trash, UploadSimple, UserCheck, WarningCircle,
} from '@phosphor-icons/react'
import { Avatar, Button, Checkbox, Field, IconButton, Menu, Select, Tabs, Badge, Tooltip, Dialog } from '../../components/ui'
import { cn, plural } from '../../lib/utils'
import { useGalleries } from '../../data/galleries'
import { notify } from '../../gallery/lib/actions'
import { BottomCTA, Empty, PageHeader } from '../components/ui'
import { usePhone } from '../lib/hooks'
import { initials } from '../gallery/access'
import { fmtDate } from '../store/orders'
import WithGallery, { CoverImage } from '../galleries/GalleryCover'
import {
  ADDED_RANGES, COLUMNS, EMAIL_RE, LIMITS, MAX_IMPORT_BYTES, SOURCES, TYPES, cleanPhone, downloadTemplate, exportCsv, filterContacts,
  parseCsv, phoneOk, typeLabel, typeTone, useContacts,
} from './contacts'
import { useForms } from './forms'
import { FORMS_PATH, LEADS_PATH } from './paths'

/** Contacts' type tabs. Leads aren't one: they have their own page, CRM → Leads. */
const FILTERS = ['all', ...TYPES.filter((t) => t.id !== 'lead').map((t) => t.id)]
/** The list's filters, kept in the URL (`?type=client&added=30&gallery=<id>&source=form:<id>`) so a link can open a view. */
const DEFAULTS = { type: 'all', added: 'any', gallery: 'any', source: 'any' }
const fieldsOf = (c) => ({ type: c.type, name: c.name, email: c.email, phone: c.phone, company: c.company })

/**
 * Two pages share this list, split by contact type:
 * - Contacts (Marketing → Contacts, `/dashboard/contacts`): clients, guests and vendors, one contact
 *   per email: added by hand, imported from a CSV (made from the template) or on a gallery's approved
 *   list. Type tabs (All, Clients, Guests, Vendors).
 * - Leads (`leads`; CRM → Leads, `/dashboard/crm/leads`): the contacts whose type is Lead, mostly
 *   people who sent a lead form. No type tabs, no Type column, no import; New lead adds one by hand.
 *   Mark as client turns a lead into a client, which moves it to Contacts.
 * Both: search by name, email or company; filter by when they were added, gallery and source (or one
 * form); export what's shown as a CSV. Each row's menu has Edit, Mark as client (leads), Add to
 * gallery, Email and Delete.
 */
export default function ContactsPage({ leads = false }) {
  const { contacts, remove, update } = useContacts()
  const { forms, respondents, responsesOf, forget, formName } = useForms()
  const { galleries } = useGalleries()
  const navigate = useNavigate()
  const phone = usePhone()
  const [params, setParams] = useSearchParams()
  const [q, setQ] = useState('')
  const [form, setForm] = useState(null) // null | 'new' | contact
  const [importing, setImporting] = useState(null) // null | { file: File | null }
  const [linking, setLinking] = useState(null) // null | contact (Add to gallery)

  // Old links to the Leads tab (`/dashboard/contacts?type=lead…`) land on CRM → Leads, filters kept.
  const legacyLeads = !leads && params.get('type') === 'lead'
  const f = Object.fromEntries(Object.entries(DEFAULTS).map(([k, d]) => [k, params.get(k) || d]))
  if (!FILTERS.includes(f.type)) f.type = 'all'
  const setF = (patch) => setParams((p) => {
    const n = new URLSearchParams(p)
    for (const [k, v] of Object.entries(patch)) { if (v === DEFAULTS[k]) n.delete(k); else n.set(k, v) }
    return n
  }, { replace: true })
  if (leads) f.type = 'all'
  const narrowed = f.added !== 'any' || f.gallery !== 'any' || f.source !== 'any'
  const clearAll = () => { setQ(''); setF(DEFAULTS) }

  // This page's people: leads, or everyone else.
  const pool = useMemo(() => contacts.filter((c) => (c.type === 'lead') === leads), [contacts, leads])
  // Tab counts follow the other filters; the list follows all of them.
  const base = useMemo(() => filterContacts(pool, { ...f, type: 'all', q }, respondents), [pool, f.added, f.gallery, f.source, q, respondents]) // eslint-disable-line react-hooks/exhaustive-deps
  const shown = useMemo(() => (f.type === 'all' ? base : base.filter((c) => c.type === f.type)), [base, f.type])
  const galleryTitle = (id) => galleries.find((g) => g.id === id)?.title ?? ''
  const formId = f.source.startsWith('form:') ? f.source.slice(5) : null

  const del = (c) => {
    const where = c.approved.map(galleryTitle).filter(Boolean)
    const answers = responsesOf(c.email).length
    const msg = where.length
      ? `Remove ${c.name} from Contacts? They stay on the approved list of ${where.join(', ')}.`
      : `Delete ${c.name}${answers ? ` and their ${plural(answers, 'form response')}` : ''}? This can’t be undone.`
    if (!window.confirm(msg)) return
    remove(c)
    if (!where.length && answers) forget(c.email)
    notify(`${c.name} removed`)
  }
  const convert = (c) => { update(c, { ...fieldsOf(c), type: 'client' }); notify(`${c.name} is now a client, in Contacts`) }

  // Export what's shown. Filtered to one form: a column per field of that form, with each person's latest answer.
  const exportShown = () => {
    const live = forms.find((x) => x.id === formId)
    const extra = live ? live.fields.filter((x) => !['name', 'email', 'phone', 'company'].includes(x.kind)).map((x) => ({
      label: x.label,
      value: (c) => responsesOf(c.email).find((r) => r.formId === formId)?.answers.find((a) => a.id === x.id)?.value ?? '',
    })) : []
    const tab = leads ? 'leads' : f.type === 'all' ? 'contacts' : TYPES.find((t) => t.id === f.type).plural.toLowerCase()
    exportCsv(shown, { galleryTitle, extra, filename: `${tab}${live ? `-${live.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}` : ''}.csv` })
    notify(`${plural(shown.length, noun)} exported`)
  }

  /** The quiet line under a name: where they came from and when. */
  const origin = (c) => {
    if (c.source === 'form') return [formName(c.form), c.created && fmtDate(c.created)].filter(Boolean).join(' · ')
    if (!c.saved) return 'From a gallery'
    return c.created ? `Added ${fmtDate(c.created)}` : SOURCES.find((s) => s.id === c.source)?.label
  }

  const sourceOptions = [
    { value: 'any', label: 'Any source' },
    ...SOURCES.map((s) => ({ value: s.id, label: s.label })),
    ...forms.map((x) => ({ value: `form:${x.id}`, label: `Form: ${x.name}` })),
    ...(formId && !forms.some((x) => x.id === formId) ? [{ value: f.source, label: `Form: ${formName(formId)}` }] : []),
  ]

  const noun = leads ? 'lead' : 'contact'
  const newContact = <Button size={phone ? '2xl' : 'xl'} onClick={() => setForm('new')} icon={Plus}>{leads ? 'New lead' : 'New contact'}</Button>
  const importBtn = !leads && <Button variant="secondary" size={phone ? '2xl' : 'xl'} onClick={() => setImporting({ file: null })} icon={UploadSimple}>Import contacts</Button>
  const formsBtn = <Button variant="outline" size="md" onClick={() => navigate(FORMS_PATH)}>{forms.length ? 'Go to lead forms' : 'Make a lead form'}</Button>

  if (legacyLeads) {
    const rest = new URLSearchParams(params)
    rest.delete('type')
    return <Navigate to={`${LEADS_PATH}${rest.size ? `?${rest}` : ''}`} replace />
  }

  return (
    <div className="mx-auto flex min-h-[calc(100svh-56px)] max-w-[1400px] flex-col px-4 pb-6 pt-6 sm:min-h-svh sm:pb-24 md:px-8 md:pt-10">
      <PageHeader
        title={leads ? 'Leads' : 'Contacts'}
        actions={!phone && (leads || pool.length > 0) && <>{importBtn}{newContact}</>}
      />

      {leads && pool.length === 0 ? (
        <div className="mt-8">
          <Empty icon={ClipboardText} title="No leads yet" action={formsBtn}>
            Share a lead form’s link or embed it on your website. Everyone new who sends it shows up here.
          </Empty>
        </div>
      ) : pool.length === 0 ? (
        <div className="mt-8 flex flex-1 flex-col">
          <UploadZone onFile={(file) => setImporting({ file })} className="flex-1" big />
          <p className="mt-4 text-center text-13-r text-type-2">
            Clients you add to a gallery’s approved list show up here too. Leads from your forms are in <Link to={LEADS_PATH} className="text-13-m text-type-0 underline-offset-4 hover:underline">CRM → Leads</Link>.
            {!phone && <> <Button variant="link" size="sm" onClick={() => setForm('new')}>Add a contact</Button></>}
          </p>
        </div>
      ) : (
        <>
          <div className="mt-8 flex flex-col gap-3 lg:flex-row lg:items-center">
            <Field size="md" corner="pill" icon={MagnifyingGlass} type="search" value={q} onChange={(e) => setQ(e.target.value)} onClear={() => setQ('')} placeholder="Search by name, email or company" aria-label={leads ? 'Search leads' : 'Search contacts'} className="w-full lg:max-w-[320px]" />
            <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
              <Select size="md" corner="pill" label="Added" value={f.added} onChange={(v) => setF({ added: v })} options={ADDED_RANGES.map((r) => ({ value: r.id, label: r.id === 'any' ? 'Added any time' : r.label }))} className="sm:w-[160px]" />
              <Select size="md" corner="pill" label="Gallery" value={f.gallery} onChange={(v) => setF({ gallery: v })} options={[{ value: 'any', label: 'All galleries' }, { value: 'none', label: 'Not in a gallery' }, ...galleries.map((g) => ({ value: g.id, label: g.title }))]} className="sm:w-[168px]" />
              <Select size="md" corner="pill" label="Source" value={f.source} onChange={(v) => setF({ source: v })} options={sourceOptions} className="max-sm:col-span-2 sm:w-[184px]" />
              {(narrowed || q) && <Button variant="ghost" size="md" onClick={clearAll} className="max-sm:col-span-2">Clear filters</Button>}
            </div>
            <div className="flex shrink-0 items-center gap-3 lg:ml-auto">
              <p className="text-13-r tabular-nums text-type-3 max-lg:hidden">{plural(shown.length, noun)}</p>
              <Button variant="outline" size="md" icon={DownloadSimple} disabled={!shown.length} onClick={exportShown} className="max-sm:w-full">Export CSV</Button>
            </div>
          </div>
          {!leads && <div className="-mx-4 mt-3 px-4 md:mx-0 md:px-0">
            <Tabs
              label="Contact type"
              items={FILTERS.map((t) => ({ id: t, label: t === 'all' ? 'All' : TYPES.find((x) => x.id === t).plural, count: t === 'all' ? base.length : base.filter((c) => c.type === t).length }))}
              value={f.type}
              onChange={(type) => setF({ type })}
              className="-mb-px"
            />
          </div>}

          {shown.length === 0 ? (
            <div className="mt-6">
              <Empty
                icon={leads ? ClipboardText : AddressBook}
                title={q ? `No ${noun}s match “${q}”` : narrowed ? `No ${noun}s match these filters` : `No ${TYPES.find((t) => t.id === f.type)?.plural.toLowerCase()} yet`}
                action={<Button variant="outline" size="md" onClick={clearAll}>{q || narrowed ? 'Clear filters' : 'Show all contacts'}</Button>}
              >
                {q ? 'Search looks at the name, email and company.' : narrowed ? 'Try a wider date range, another gallery or any source.' : 'Add one, or set the contact type in your import file.'}
              </Empty>
            </div>
          ) : phone ? (
            <ul className="mt-5 divide-y divide-border rounded-2xl border border-border bg-surface-1">
              {shown.map((c) => (
                <li key={c.id} className="flex items-center gap-3 py-3 pl-4 pr-2">
                  <Avatar initials={initials(c.name)} />
                  <button type="button" onClick={() => setForm(c)} className="min-w-0 flex-1 text-left">
                    <span className="flex items-center gap-2">
                      <span className="truncate text-14-m text-type-0">{c.name}</span>
                      {!leads && <Badge size="xs" tone={typeTone(c.type)}>{typeLabel(c.type)}</Badge>}
                    </span>
                    <span className="block truncate text-12-r text-type-2">{c.email}</span>
                    <span className="block truncate text-12-r text-type-3">{[c.company, origin(c)].filter(Boolean).join(' · ')}</span>
                    {c.galleries.length > 0 && <GalleryNote ids={c.galleries} title={galleryTitle} />}
                  </button>
                  <RowMenu c={c} onEdit={() => setForm(c)} onLink={galleries.length ? () => setLinking(c) : null} onConvert={c.type === 'lead' ? () => convert(c) : null} onDelete={() => del(c)} />
                </li>
              ))}
            </ul>
          ) : (
            <div className="mt-5 overflow-hidden rounded-2xl border border-border bg-surface-1">
              <table className="w-full table-fixed text-left">
                <thead>
                  <tr className="border-b border-border text-11-sb uppercase text-type-3">
                    <th className="w-[30%] px-4 py-3 font-[inherit] xl:w-[22%]">Name</th>
                    {!leads && <th className="w-[104px] px-4 py-3 font-[inherit]">Type</th>}
                    <th className="px-4 py-3 font-[inherit] xl:w-[22%]">Email</th>
                    <th className="hidden px-4 py-3 font-[inherit] lg:table-cell xl:w-[14%]">Phone no.</th>
                    <th className="hidden px-4 py-3 font-[inherit] xl:table-cell">Business</th>
                    <th className="hidden px-4 py-3 font-[inherit] xl:table-cell">Galleries</th>
                    <th className="w-14 px-2 py-3"><span className="sr-only">Options</span></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {shown.map((c) => (
                    <tr key={c.id} className="transition hover:bg-surface-2-60">
                      <td className="px-4 py-3">
                        <button onClick={() => setForm(c)} className="flex min-w-0 max-w-full items-center gap-3 text-left">
                          <Avatar initials={initials(c.name)} />
                          <span className="min-w-0">
                            <span className="block truncate text-14-m text-type-0">{c.name}</span>
                            <span className="block truncate text-12-r text-type-3">{origin(c)}</span>
                          </span>
                        </button>
                      </td>
                      {!leads && <td className="px-4 py-3"><Badge tone={typeTone(c.type)} size="md">{typeLabel(c.type)}</Badge></td>}
                      <td className="truncate px-4 py-3 text-14-r text-type-1" title={c.email}>{c.email}</td>
                      <td className="hidden truncate px-4 py-3 text-14-r tabular-nums text-type-1 lg:table-cell">{c.phone || <Dash />}</td>
                      <td className="hidden truncate px-4 py-3 text-14-r text-type-1 xl:table-cell">{c.company || <Dash />}</td>
                      <td className="hidden px-4 py-3 xl:table-cell">{c.galleries.length ? <GalleryNote ids={c.galleries} title={galleryTitle} /> : <Dash />}</td>
                      <td className="px-2 py-3 text-right"><RowMenu c={c} onEdit={() => setForm(c)} onLink={galleries.length ? () => setLinking(c) : null} onConvert={c.type === 'lead' ? () => convert(c) : null} onDelete={() => del(c)} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      {!form && !importing && !linking && (
        <BottomCTA>
          {pool.length > 0 && importBtn}
          {newContact}
        </BottomCTA>
      )}

      <ContactForm open={!!form} onOpenChange={(o) => !o && setForm(null)} contact={form === 'new' ? null : form} newType={leads ? 'lead' : 'client'} galleryTitle={galleryTitle} />
      <LinkModal open={!!linking} contact={linking} onOpenChange={(o) => !o && setLinking(null)} />
      <ImportModal open={!!importing} file={importing?.file ?? null} onOpenChange={(o) => !o && setImporting(null)} />
    </div>
  )
}

const Dash = () => <span className="text-type-3">—</span>

/** "Lexie & Taylor" (+ how many more), linking to the first gallery. */
function GalleryNote({ ids, title }) {
  const first = title(ids[0])
  return (
    <Link
      to={`/dashboard/galleries/${ids[0]}`}
      onClick={(e) => e.stopPropagation()}
      className="mt-0.5 flex min-w-0 items-center gap-1 text-12-r text-type-2 hover:text-type-0"
    >
      <Images size={12} className="shrink-0" />
      <span className="truncate">{first}</span>
      {ids.length > 1 && <span className="shrink-0 tabular-nums text-type-3">+{ids.length - 1}</span>}
      <Tooltip title={ids.map(title).join(', ')} />
    </Link>
  )
}

function RowMenu({ c, onEdit, onLink, onConvert, onDelete }) {
  return (
    <Menu
      align="end"
      title={`${c.name} options`}
      trigger={({ toggle, open }) => (
        <IconButton variant="ghost" size="sm" icon={DotsThree} label={`${c.name} options`} aria-expanded={open} onClick={toggle} />
      )}
      items={[
        { label: 'Edit', icon: PencilSimple, onSelect: onEdit },
        ...(onConvert ? [{ label: 'Mark as client', icon: UserCheck, onSelect: onConvert }] : []),
        ...(onLink ? [{ label: 'Add to gallery', icon: FolderPlus, onSelect: onLink }] : []),
        { label: 'Email', icon: EnvelopeSimple, onSelect: () => { window.location.href = `mailto:${c.email}` } },
        null,
        { label: c.approved.length ? 'Remove from contacts' : 'Delete', icon: Trash, danger: true, onSelect: onDelete },
      ]}
    />
  )
}

// ---- Add / edit ----

const BLANK = { type: 'client', name: '', email: '', phone: '', company: '' }

/**
 * Add contact / Edit contact: type, name, email, phone (all required) and company. Editing someone who
 * sent a form also lists their form responses, newest first.
 * Adding has an optional second step, Add to a gallery: pick galleries, or Skip. Closing the dialog
 * on that step counts as Skip (the contact is already saved). No galleries: the step is left out.
 */
function ContactForm({ open, onOpenChange, contact, newType = 'client', galleryTitle }) {
  const { add, update, link, emailTaken } = useContacts()
  const { responsesOf } = useForms()
  const { galleries } = useGalleries()
  const [f, setF] = useState(BLANK)
  const [tried, setTried] = useState(false)
  const [added, setAdded] = useState(null) // the new contact, on the Add to a gallery step
  const [picked, setPicked] = useState([])
  useEffect(() => {
    if (!open) return
    setF(contact ? { type: contact.type, name: contact.name, email: contact.email, phone: contact.phone, company: contact.company } : { ...BLANK, type: newType })
    setTried(false)
    setAdded(null)
    setPicked([])
  }, [open]) // eslint-disable-line react-hooks/exhaustive-deps
  const set = (p) => setF((x) => ({ ...x, ...p }))

  const errors = {
    name: !f.name.trim() && 'Enter a name',
    email: !f.email.trim() ? 'Enter an email' : !EMAIL_RE.test(f.email.trim()) ? 'Enter a valid email' : emailTaken(f.email, contact?.id) && 'Already in your contacts',
    phone: !f.phone.trim() ? 'Enter a phone number' : !phoneOk(f.phone) && 'Enter a valid phone number',
  }
  const ok = !Object.values(errors).some(Boolean)
  // Show a field's error once the photographer has tried to save, or as soon as a typed value is wrong.
  const show = (k) => (tried || (k !== 'name' && f[k].trim()) ? errors[k] || null : null)

  const submit = (e) => {
    e?.preventDefault()
    setTried(true)
    if (!ok) return
    const fields = { type: f.type, name: f.name.trim(), email: f.email.trim(), phone: f.phone.trim(), company: f.company.trim() }
    if (contact) {
      if (!update(contact, fields)) return // another contact took the email meanwhile: the field shows why
      notify('Contact saved')
      return onOpenChange(false)
    }
    const c = add(fields)
    if (!galleries.length) { notify(`${c.name} added`); return onOpenChange(false) }
    setAdded({ ...c, saved: true })
  }

  // On the gallery step the contact already exists: closing (✕, Esc, Skip) just finishes.
  const close = (o) => {
    if (o) return
    if (added) notify(`${added.name} added`)
    onOpenChange(false)
  }
  const attach = () => {
    if (!picked.length) return close(false)
    link(added, picked)
    notify(`${added.name} added to ${picked.length === 1 ? galleryTitle(picked[0]) : plural(picked.length, 'gallery', 'galleries')}`)
    onOpenChange(false)
  }

  const fromGalleries = contact?.approved?.map(galleryTitle).filter(Boolean) ?? []
  const answers = contact ? responsesOf(contact.email) : []

  if (added) {
    return (
      <Dialog
        open={open}
        onOpenChange={close}
        title="Add to a gallery"
        footer={(
          <>
            <Button variant="outline" size="xl" onClick={() => close(false)}>Skip</Button>
            <Button size="xl" disabled={!picked.length} onClick={attach}>
              {picked.length > 1 ? `Add to ${plural(picked.length, 'gallery', 'galleries')}` : 'Add to gallery'}
            </Button>
          </>
        )}
      >
        <p className="-mt-1 mb-3 text-14-r text-type-2">
          {added.name} is saved. Pick the galleries they belong to, or skip and do it later from their ⋯ menu.
        </p>
        <GalleryPicker value={picked} onChange={setPicked} />
      </Dialog>
    )
  }

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={contact ? 'Edit contact' : 'Add contact'}
      footer={(
        <>
          <Button variant="outline" size="xl" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button size="xl" onClick={submit}>{contact ? 'Save' : 'Add contact'}</Button>
        </>
      )}
    >
      <form onSubmit={submit} className="space-y-4 pb-1" noValidate>
        <div>
          <p className="mb-1.5 text-13-m text-type-1">Contact type</p>
          <Select size="lg" label="Contact type" value={f.type} onChange={(v) => set({ type: v })} options={TYPES.map((t) => ({ value: t.id, label: t.label }))} className="w-full" />
        </div>
        <Field label="Name" value={f.name} onChange={(e) => set({ name: e.target.value.slice(0, LIMITS.name) })} placeholder="Alex Turner" autoFocus error={show('name')} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Email" type="email" value={f.email} onChange={(e) => set({ email: e.target.value.slice(0, LIMITS.email) })} placeholder="alex@example.com" error={show('email')} />
          <Field label="Phone number" type="tel" inputMode="tel" value={f.phone} onChange={(e) => set({ phone: cleanPhone(e.target.value) })} placeholder="+1 555 010 0199" error={show('phone')} />
        </div>
        <Field label="Company (optional)" value={f.company} onChange={(e) => set({ company: e.target.value.slice(0, LIMITS.company) })} placeholder="Turner Printing Company" />
        {fromGalleries.length > 0 && (
          <p className="flex items-start gap-2 rounded-xl bg-surface-2 px-3 py-2.5 text-12-r text-type-2">
            <Images size={16} className="mt-px shrink-0" />
            <span>On the approved list of {fromGalleries.join(', ')}. Changes here don’t change who can open {fromGalleries.length > 1 ? 'those galleries' : 'that gallery'}.</span>
          </p>
        )}
        {answers.length > 0 && <Responses list={answers} />}
        <button type="submit" hidden />
      </form>
    </Dialog>
  )
}

/** A contact's form responses, newest first: the form, when, and every answer they gave. */
function Responses({ list }) {
  return (
    <div className="border-t border-border pt-4">
      <p className="text-13-m text-type-0">{plural(list.length, 'form response')}</p>
      <ul className="mt-2 space-y-2">
        {list.map((r) => (
          <li key={r.id} className="rounded-xl bg-surface-2 px-3 py-2.5">
            <p className="flex items-center gap-1.5 text-12-r text-type-1">
              <ClipboardText size={14} className="shrink-0" />
              <span className="truncate text-type-0">{r.formName}</span>
              <span className="shrink-0 text-type-3">· {fmtDate(r.at)}</span>
            </p>
            <dl className="mt-1.5 grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-x-3 gap-y-1 text-12-r">
              {r.answers.filter((a) => !['name', 'email'].includes(a.kind)).map((a) => (
                <div key={a.id} className="contents">
                  <dt className="truncate text-type-2">{a.label}</dt>
                  <dd className="whitespace-pre-line break-words text-type-0">{a.kind === 'budget' ? `$${a.value}` : a.kind === 'date' || a.kind === 'customDate' ? fmtDay(a.value) : a.value}</dd>
                </div>
              ))}
            </dl>
          </li>
        ))}
      </ul>
    </div>
  )
}

/** "2027-06-12" as "Jun 12, 2027". */
const fmtDay = (v) => {
  const d = new Date(`${v}T00:00:00`)
  return Number.isNaN(d.getTime()) ? v : d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

/**
 * Add to gallery, from a contact's ⋯ menu: the same list as the add flow's second step, starting
 * with the galleries the contact is attached to. Galleries whose approved list they're on stay ticked.
 */
function LinkModal({ open, contact: current, onOpenChange }) {
  const { link } = useContacts()
  const last = useRef(current) // keeps the dialog filled while it animates closed
  if (current) last.current = current
  const contact = last.current
  const { galleries } = useGalleries()
  const [picked, setPicked] = useState([])
  useEffect(() => { if (open && contact) setPicked(contact.linked) }, [open]) // eslint-disable-line react-hooks/exhaustive-deps
  if (!contact) return <Dialog open={false} onOpenChange={onOpenChange} title="" />
  const same = picked.length === contact.linked.length && picked.every((g) => contact.linked.includes(g))
  const save = () => {
    const fresh = link(contact, picked)
    const title = (id) => galleries.find((g) => g.id === id)?.title
    notify(fresh.length === 1 && picked.length === contact.linked.length + 1 ? `${contact.name} added to ${title(fresh[0])}` : 'Galleries saved')
    onOpenChange(false)
  }
  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={`Add ${contact.name} to a gallery`}
      footer={(
        <>
          <Button variant="outline" size="xl" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button size="xl" disabled={same} onClick={save}>Save</Button>
        </>
      )}
    >
      <GalleryPicker value={picked} onChange={setPicked} locked={contact.approved} />
    </Dialog>
  )
}

/**
 * Every gallery, newest first, as rows to tick: cover, title, client and date. `locked`: galleries
 * whose approved list the contact is on (ticked, can't be unticked here).
 */
function GalleryPicker({ value, onChange, locked = [] }) {
  const { galleries } = useGalleries()
  const list = useMemo(() => [...galleries].sort((a, b) => b.created - a.created), [galleries])
  const toggle = (id) => onChange(value.includes(id) ? value.filter((g) => g !== id) : [...value, id])
  return (
    <ul className="-mx-2 space-y-0.5 pb-1" aria-label="Galleries">
      {list.map((g) => {
        const isLocked = locked.includes(g.id)
        const on = isLocked || value.includes(g.id)
        return (
          <li key={g.id}>
            <button
              type="button"
              role="checkbox"
              aria-checked={on}
              disabled={isLocked}
              onClick={() => toggle(g.id)}
              className="flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left outline-none transition hover:bg-surface-2 focus-visible:ring-2 focus-visible:ring-ring disabled:hover:bg-transparent"
            >
              <span className="h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-surface-2">
                <WithGallery id={g.id}>
                  {({ photo }) => (photo ? <CoverImage photo={photo} className="h-full w-full object-cover" /> : <span className="grid h-full w-full place-items-center text-type-3"><Images size={20} /></span>)}
                </WithGallery>
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-14-m text-type-0">{g.title}</span>
                <span className="block truncate text-12-r text-type-2">{isLocked ? 'On this gallery’s approved list' : [g.client !== g.title && g.client, g.date].filter(Boolean).join(' · ')}</span>
              </span>
              <Checkbox checked={on} className={cn(isLocked && 'opacity-40')} />
            </button>
          </li>
        )
      })}
    </ul>
  )
}

// ---- Import ----

/**
 * Drop a CSV here, or Browse files. Download template saves the CSV with the expected headers.
 * `big`: the empty page's full-height version.
 */
function UploadZone({ onFile, big, className }) {
  const input = useRef(null)
  const [over, setOver] = useState(false)
  const depth = useRef(0)
  const hasFiles = (e) => [...(e.dataTransfer?.types ?? [])].includes('Files')
  return (
    <div
      onDragEnter={(e) => { if (!hasFiles(e)) return; e.preventDefault(); depth.current++; setOver(true) }}
      onDragOver={(e) => { if (hasFiles(e)) e.preventDefault() }}
      onDragLeave={() => { depth.current = Math.max(0, depth.current - 1); if (!depth.current) setOver(false) }}
      onDrop={(e) => {
        e.preventDefault()
        depth.current = 0
        setOver(false)
        const file = e.dataTransfer.files?.[0]
        if (file) onFile(file)
      }}
      className={cn(
        'flex flex-col items-center justify-center rounded-2xl border border-dashed px-6 text-center transition',
        big ? 'min-h-[420px] py-14' : 'min-h-[320px] py-10',
        over ? 'border-edge-0 bg-surface-2' : 'border-border bg-surface-2-60',
        className
      )}
    >
      <span className={cn('grid place-items-center rounded-full bg-surface-2 text-type-1 transition', big ? 'h-20 w-20' : 'h-16 w-16', over && 'scale-105 bg-surface-1')}>
        <FileCsv size={24} />
      </span>
      <p className={cn('mt-5 text-type-0', big ? 'text-20-m' : 'text-16-m')}>{over ? 'Drop to upload' : 'Drag your CSV here to upload'}</p>
      <p className="mt-1 max-w-[380px] text-14-r-p text-type-2">Fill in our template, save it as a CSV, then upload it here.</p>
      <div className="mt-6 flex items-center gap-2 max-sm:w-full max-sm:flex-col-reverse max-sm:[&>*]:h-12 max-sm:[&>*]:w-full">
        <Button variant="outline" size="xl" onClick={downloadTemplate} icon={DownloadSimple}>Download template</Button>
        <Button size="xl" onClick={() => input.current?.click()} icon={UploadSimple}>Browse files</Button>
      </div>
      <input
        ref={input}
        type="file"
        accept=".csv,text/csv"
        hidden
        onChange={(e) => { const file = e.target.files?.[0]; e.target.value = ''; if (file) onFile(file) }}
      />
    </div>
  )
}

const kb = (n) => (n < 1024 * 1024 ? `${Math.max(1, Math.round(n / 1024))} KB` : `${(n / 1024 / 1024).toFixed(1)} MB`)

/**
 * Import contacts: pick or drop a CSV, then review what will be added (and which rows are skipped,
 * with why) before Import. Opens straight on the review when a file was dropped on the empty page.
 */
function ImportModal({ open, file: initial, onOpenChange }) {
  const { emailTaken, importRows } = useContacts()
  const [file, setFile] = useState(null)
  const [result, setResult] = useState(null) // null | { error } | { ready, skipped }
  const [help, setHelp] = useState(false)

  const read = async (f) => {
    setFile(f)
    if (!/\.csv$/i.test(f.name) && f.type !== 'text/csv') {
      return setResult({ error: /\.xlsx?$/i.test(f.name)
        ? 'This is an Excel workbook. In Excel, choose File → Save As → CSV, then upload the CSV.'
        : 'Choose a CSV file made from the template.' })
    }
    if (f.size > MAX_IMPORT_BYTES) return setResult({ error: `This file is ${kb(f.size)}. Upload a CSV up to ${kb(MAX_IMPORT_BYTES)}.` })
    try { setResult(parseCsv(await f.text(), emailTaken)) } catch { setResult({ error: 'We couldn’t read this file. Save it again as a CSV and retry.' }) }
  }
  useEffect(() => {
    if (!open) return
    setFile(null); setResult(null); setHelp(false)
    if (initial) read(initial)
  }, [open, initial]) // eslint-disable-line react-hooks/exhaustive-deps

  const reset = () => { setFile(null); setResult(null) }
  const n = result?.ready?.length ?? 0
  const submit = () => {
    if (!n) return
    importRows(result.ready)
    notify(`${plural(n, 'contact')} imported`)
    onOpenChange(false)
  }

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title="Import contacts"
      footer={file && (
        <>
          <Button variant="outline" size="xl" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button size="xl" disabled={!n} onClick={submit}>{n ? `Import ${plural(n, 'contact')}` : 'Import'}</Button>
        </>
      )}
    >
      <p className="-mt-1 text-14-r text-type-2">
        Upload a CSV file to add contacts.{' '}
        <button type="button" onClick={() => setHelp((h) => !h)} aria-expanded={help} className="text-14-m text-type-0 underline underline-offset-4">
          {help ? 'Hide format' : 'What goes in the file?'}
        </button>
      </p>
      {help && (
        <div className="mt-3 rounded-xl border border-border p-3">
          <ul className="space-y-1.5 text-13-r text-type-1">
            {COLUMNS.map((c) => (
              <li key={c.id} className="flex gap-2">
                <span className="w-[112px] shrink-0 text-13-m text-type-0">{c.label}</span>
                <span className="text-type-2">{c.hint ?? `e.g. ${c.example}`}{c.required ? '' : ' (optional)'}</span>
              </li>
            ))}
          </ul>
          <p className="mt-2.5 border-t border-border pt-2.5 text-12-r text-type-3">One contact per row, headers in the first row. Rows with an email already in Contacts are skipped.</p>
        </div>
      )}

      <div className="mt-4">
        {!file ? (
          <UploadZone onFile={read} />
        ) : (
          <div className="space-y-3">
            <div className="flex items-center gap-3 rounded-xl border border-border p-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-surface-2 text-type-1"><FileCsv size={20} /></span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-14-m text-type-0">{file.name}</span>
                <span className="block text-12-r text-type-3">{kb(file.size)}</span>
              </span>
              <Button variant="ghost" size="md" onClick={reset} icon={ArrowsClockwise}>Change file</Button>
            </div>

            {result?.error && (
              <p className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/5 px-3 py-2.5 text-13-r text-type-error">
                <WarningCircle size={16} className="mt-px shrink-0" />
                <span>{result.error}</span>
              </p>
            )}
            {result?.ready && (
              <>
                <p className={cn('flex items-center gap-2 rounded-xl px-3 py-2.5 text-13-m', n ? 'bg-success-bg text-type-success' : 'bg-surface-2 text-type-1')}>
                  {n ? <CheckCircle size={16} weight="fill" className="shrink-0" /> : <WarningCircle size={16} className="shrink-0" />}
                  {n ? `${plural(n, 'contact')} ready to import` : 'No new contacts to import'}
                </p>
                {n > 0 && (
                  <p className="px-1 text-12-r text-type-2">
                    {TYPES.map((t) => [t, result.ready.filter((r) => r.type === t.id).length]).filter(([, k]) => k).map(([t, k]) => `${k} ${k === 1 ? t.label.toLowerCase() : t.plural.toLowerCase()}`).join(' · ')}
                  </p>
                )}
                {result.skipped.length > 0 && (
                  <div className="rounded-xl border border-border">
                    <p className="border-b border-border px-3 py-2.5 text-13-m text-type-0">{plural(result.skipped.length, 'row')} skipped</p>
                    <ul className="max-h-[200px] divide-y divide-border overflow-y-auto">
                      {result.skipped.map((s) => (
                        <li key={s.line} className="flex items-baseline gap-3 px-3 py-2 text-13-r">
                          <span className="w-12 shrink-0 tabular-nums text-type-3">Row {s.line}</span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-type-0">{s.name}</span>
                            <span className="block text-12-r text-type-2">{s.reason}</span>
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </div>
    </Dialog>
  )
}
