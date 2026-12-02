import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AddressBook, ArrowsClockwise, CheckCircle, FolderPlus, DotsThree, DownloadSimple, EnvelopeSimple, FileCsv, Images, MagnifyingGlass,
  PencilSimple, Plus, Trash, UploadSimple, WarningCircle, X,
} from '@phosphor-icons/react'
import { Button, Checkbox, Field } from '../../components/ui'
import { cn, plural } from '../../lib/utils'
import { useGalleries } from '../../data/galleries'
import { notify } from '../../gallery/lib/actions'
import Modal from '../components/Modal'
import { BottomCTA, Chip, Empty, Menu, PageHeader, Select } from '../components/ui'
import { usePhone } from '../lib/hooks'
import { initials } from '../gallery/access'
import WithGallery, { CoverImage } from '../galleries/GalleryCover'
import {
  COLUMNS, EMAIL_RE, LIMITS, MAX_IMPORT_BYTES, TYPES, cleanPhone, downloadTemplate, parseCsv, phoneOk, typeLabel, useContacts,
} from './contacts'

const FILTERS = ['all', ...TYPES.map((t) => t.id)]

/**
 * Contacts: everyone the photographer works with: contacts added by hand, imported from a CSV
 * (made from the template), and the people on every gallery's approved lists. Search by name, email
 * or company; filter by type; each row's menu has Edit, Email and Delete.
 */
export default function ContactsPage() {
  const { contacts, remove } = useContacts()
  const { galleries } = useGalleries()
  const phone = usePhone()
  const [q, setQ] = useState('')
  const [filter, setFilter] = useState('all')
  const [form, setForm] = useState(null) // null | 'new' | contact
  const [importing, setImporting] = useState(null) // null | { file: File | null }
  const [linking, setLinking] = useState(null) // null | contact (Add to gallery)

  const byType = useMemo(() => (filter === 'all' ? contacts : contacts.filter((c) => c.type === filter)), [contacts, filter])
  const shown = useMemo(() => {
    const t = q.trim().toLowerCase()
    return t ? byType.filter((c) => `${c.name} ${c.email} ${c.company}`.toLowerCase().includes(t)) : byType
  }, [byType, q])
  const galleryTitle = (id) => galleries.find((g) => g.id === id)?.title ?? ''

  const del = (c) => {
    const where = c.approved.map(galleryTitle).filter(Boolean)
    const msg = where.length
      ? `Remove ${c.name} from Contacts? They stay on the approved list of ${where.join(', ')}.`
      : `Delete ${c.name}? This can’t be undone.`
    if (!window.confirm(msg)) return
    remove(c)
    notify(`${c.name} removed`)
  }

  const newContact = <Button size={phone ? 'lg' : 'md'} onClick={() => setForm('new')}><Plus size={phone ? 18 : 16} /> New contact</Button>
  const importBtn = <Button variant="secondary" size={phone ? 'lg' : 'md'} onClick={() => setImporting({ file: null })}><UploadSimple size={phone ? 18 : 16} /> Import contacts</Button>

  return (
    <div className="mx-auto flex min-h-[calc(100svh-56px)] max-w-[1400px] flex-col px-4 pb-6 pt-6 sm:min-h-svh sm:pb-24 md:px-8 md:pt-10">
      <PageHeader
        title="Contacts"
        actions={!phone && contacts.length > 0 && <>{importBtn}{newContact}</>}
      />

      {contacts.length === 0 ? (
        <div className="mt-8 flex flex-1 flex-col">
          <UploadZone onFile={(file) => setImporting({ file })} className="flex-1" big />
          <p className="mt-4 text-center text-13-r text-type-2">
            Clients you add to a gallery’s approved list show up here too.
            {!phone && <> <button onClick={() => setForm('new')} className="text-13-m text-type-0 underline-offset-4 hover:underline">Add a contact</button></>}
          </p>
        </div>
      ) : (
        <>
          <div className="mt-8 flex flex-col gap-3 lg:flex-row lg:items-center">
            <label className="flex h-10 w-full items-center gap-2 rounded-full border border-input bg-surface-1 px-3.5 transition focus-within:border-type-0 lg:max-w-[360px]">
              <MagnifyingGlass size={16} className="shrink-0 text-type-3" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name, email or company" aria-label="Search contacts" className="h-full min-w-0 flex-1 bg-transparent text-14-r text-type-0 outline-none placeholder:text-type-3" />
              {q && <button onClick={() => setQ('')} aria-label="Clear search" className="text-type-3 hover:text-type-0"><X size={14} /></button>}
            </label>
            <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 md:mx-0 md:px-0 lg:min-w-0">
              {FILTERS.map((f) => (
                <Chip key={f} active={filter === f} count={f === 'all' ? contacts.length : contacts.filter((c) => c.type === f).length} onClick={() => setFilter(f)}>
                  {f === 'all' ? 'All' : TYPES.find((t) => t.id === f).plural}
                </Chip>
              ))}
            </div>
            <p className="shrink-0 text-13-r tabular-nums text-type-3 max-lg:hidden lg:ml-auto">{plural(shown.length, 'contact')}</p>
          </div>

          {shown.length === 0 ? (
            <div className="mt-6">
              <Empty
                icon={AddressBook}
                title={q ? `No contacts match “${q}”` : `No ${TYPES.find((t) => t.id === filter)?.plural.toLowerCase()} yet`}
                action={<Button variant="outline" size="sm" onClick={() => { setQ(''); setFilter('all') }}>Show all contacts</Button>}
              >
                {q ? 'Search looks at the name, email and company.' : 'Add one, or set the contact type in your import file.'}
              </Empty>
            </div>
          ) : phone ? (
            <ul className="mt-5 divide-y divide-border rounded-2xl border border-border bg-surface-1">
              {shown.map((c) => (
                <li key={c.id} className="flex items-center gap-3 py-3 pl-4 pr-2">
                  <Avatar name={c.name} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-14-m text-type-0">{c.name}</p>
                    <p className="truncate text-12-r text-type-2">{typeLabel(c.type)}{c.company && ` · ${c.company}`}</p>
                    <p className="truncate text-12-r text-type-3">{c.email}</p>
                    {c.galleries.length > 0 && <GalleryNote ids={c.galleries} title={galleryTitle} />}
                  </div>
                  <RowMenu c={c} onEdit={() => setForm(c)} onLink={galleries.length ? () => setLinking(c) : null} onDelete={() => del(c)} />
                </li>
              ))}
            </ul>
          ) : (
            <div className="mt-5 overflow-hidden rounded-2xl border border-border bg-surface-1">
              <table className="w-full table-fixed text-left">
                <thead>
                  <tr className="border-b border-border text-11-sb uppercase text-type-3">
                    <th className="xl:w-[24%] px-4 py-3 font-[inherit]">Name</th>
                    <th className="xl:w-[25%] px-4 py-3 font-[inherit]">Email</th>
                    <th className="xl:w-[15%] px-4 py-3 font-[inherit]">Phone no.</th>
                    <th className="hidden px-4 py-3 font-[inherit] lg:table-cell">Business</th>
                    <th className="hidden px-4 py-3 font-[inherit] xl:table-cell">Galleries</th>
                    <th className="w-14 px-2 py-3"><span className="sr-only">Options</span></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {shown.map((c) => (
                    <tr key={c.id} className="transition hover:bg-surface-2/40">
                      <td className="px-4 py-3">
                        <button onClick={() => setForm(c)} className="flex min-w-0 max-w-full items-center gap-3 text-left">
                          <Avatar name={c.name} />
                          <span className="min-w-0">
                            <span className="block truncate text-14-m text-type-0">{c.name}</span>
                            <span className="block truncate text-12-r text-type-3">{typeLabel(c.type)}</span>
                          </span>
                        </button>
                      </td>
                      <td className="truncate px-4 py-3 text-14-r text-type-1" title={c.email}>{c.email}</td>
                      <td className="truncate px-4 py-3 text-14-r tabular-nums text-type-1">{c.phone || <Dash />}</td>
                      <td className="hidden truncate px-4 py-3 text-14-r text-type-1 lg:table-cell">{c.company || <Dash />}</td>
                      <td className="hidden px-4 py-3 xl:table-cell">{c.galleries.length ? <GalleryNote ids={c.galleries} title={galleryTitle} /> : <Dash />}</td>
                      <td className="px-2 py-3 text-right"><RowMenu c={c} onEdit={() => setForm(c)} onLink={galleries.length ? () => setLinking(c) : null} onDelete={() => del(c)} /></td>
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
          {contacts.length > 0 && importBtn}
          {newContact}
        </BottomCTA>
      )}

      <ContactForm open={!!form} onOpenChange={(o) => !o && setForm(null)} contact={form === 'new' ? null : form} galleryTitle={galleryTitle} />
      <LinkModal open={!!linking} contact={linking} onOpenChange={(o) => !o && setLinking(null)} />
      <ImportModal open={!!importing} file={importing?.file ?? null} onOpenChange={(o) => !o && setImporting(null)} />
    </div>
  )
}

const Dash = () => <span className="text-type-3">—</span>

function Avatar({ name }) {
  return <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-surface-2 text-12-sb text-type-1">{initials(name)}</span>
}

/** "Lexie & Taylor" (+ how many more), linking to the first gallery. */
function GalleryNote({ ids, title }) {
  const first = title(ids[0])
  return (
    <Link
      to={`/dashboard/galleries/${ids[0]}`}
      title={ids.map(title).join(', ')}
      className="mt-0.5 flex min-w-0 items-center gap-1 text-12-r text-type-2 hover:text-type-0"
    >
      <Images size={12} className="shrink-0" />
      <span className="truncate">{first}</span>
      {ids.length > 1 && <span className="shrink-0 tabular-nums text-type-3">+{ids.length - 1}</span>}
    </Link>
  )
}

function RowMenu({ c, onEdit, onLink, onDelete }) {
  return (
    <Menu
      label={`${c.name} options`}
      trigger={({ toggle, open }) => (
        <button onClick={toggle} aria-label={`${c.name} options`} aria-expanded={open} className={cn('grid h-8 w-8 place-items-center rounded-full text-type-2 transition hover:bg-surface-2 hover:text-type-0', open && 'bg-surface-2 text-type-0')}>
          <DotsThree size={20} weight="bold" />
        </button>
      )}
      items={[
        { label: 'Edit', icon: PencilSimple, onClick: onEdit },
        ...(onLink ? [{ label: 'Add to gallery', icon: FolderPlus, onClick: onLink }] : []),
        { label: 'Email', icon: EnvelopeSimple, onClick: () => { window.location.href = `mailto:${c.email}` } },
        null,
        { label: c.approved.length ? 'Remove from contacts' : 'Delete', icon: Trash, danger: true, onClick: onDelete },
      ]}
    />
  )
}

// ---- Add / edit ----

const BLANK = { type: 'client', name: '', email: '', phone: '', company: '' }

/**
 * Add contact / Edit contact: type, name, email, phone (all required) and company.
 * Adding has an optional second step, Add to a gallery: pick galleries, or Skip. Closing the dialog
 * on that step counts as Skip (the contact is already saved). No galleries: the step is left out.
 */
function ContactForm({ open, onOpenChange, contact, galleryTitle }) {
  const { add, update, link, emailTaken } = useContacts()
  const { galleries } = useGalleries()
  const [f, setF] = useState(BLANK)
  const [tried, setTried] = useState(false)
  const [added, setAdded] = useState(null) // the new contact, on the Add to a gallery step
  const [picked, setPicked] = useState([])
  useEffect(() => {
    if (!open) return
    setF(contact ? { type: contact.type, name: contact.name, email: contact.email, phone: contact.phone, company: contact.company } : BLANK)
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
    if (contact) { update(contact, fields); notify('Contact saved'); return onOpenChange(false) }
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

  if (added) {
    return (
      <Modal
        open={open}
        onOpenChange={close}
        title="Add to a gallery"
        footer={(
          <>
            <Button variant="outline" size="md" onClick={() => close(false)}>Skip</Button>
            <Button size="md" disabled={!picked.length} onClick={attach}>
              {picked.length > 1 ? `Add to ${plural(picked.length, 'gallery', 'galleries')}` : 'Add to gallery'}
            </Button>
          </>
        )}
      >
        <p className="-mt-1 mb-3 text-14-r text-type-2">
          {added.name} is saved. Pick the galleries they belong to, or skip and do it later from their ⋯ menu.
        </p>
        <GalleryPicker value={picked} onChange={setPicked} />
      </Modal>
    )
  }

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title={contact ? 'Edit contact' : 'Add contact'}
      footer={(
        <>
          <Button variant="outline" size="md" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button size="md" onClick={submit}>{contact ? 'Save' : 'Add contact'}</Button>
        </>
      )}
    >
      <form onSubmit={submit} className="space-y-4 pb-1" noValidate>
        <div>
          <p className="mb-1.5 text-13-m text-type-1">Contact type</p>
          <Select label="Contact type" value={f.type} onChange={(v) => set({ type: v })} options={TYPES.map((t) => ({ value: t.id, label: t.label }))} className="w-full [&>*:first-child]:h-11 [&>*:first-child]:bg-surface-1 [&>*:first-child]:text-14-r" />
        </div>
        <Field label="Name" value={f.name} onChange={(e) => set({ name: e.target.value.slice(0, LIMITS.name) })} placeholder="Alex Turner" autoFocus error={show('name')} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Email" type="email" value={f.email} onChange={(e) => set({ email: e.target.value.slice(0, LIMITS.email) })} placeholder="alex@example.com" error={show('email')} />
          <Field label="Phone number" type="tel" inputMode="tel" value={f.phone} onChange={(e) => set({ phone: cleanPhone(e.target.value) })} placeholder="+1 555 010 0199" error={show('phone')} />
        </div>
        <Field label="Company (optional)" value={f.company} onChange={(e) => set({ company: e.target.value.slice(0, LIMITS.company) })} placeholder="Turner Printing Company" />
        {fromGalleries.length > 0 && (
          <p className="flex items-start gap-2 rounded-xl bg-surface-2 px-3 py-2.5 text-12-r text-type-2">
            <Images size={14} className="mt-px shrink-0" />
            <span>On the approved list of {fromGalleries.join(', ')}. Changes here don’t change who can open {fromGalleries.length > 1 ? 'those galleries' : 'that gallery'}.</span>
          </p>
        )}
        <button type="submit" hidden />
      </form>
    </Modal>
  )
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
  if (!contact) return <Modal open={false} onOpenChange={onOpenChange} title="" />
  const same = picked.length === contact.linked.length && picked.every((g) => contact.linked.includes(g))
  const save = () => {
    const fresh = link(contact, picked)
    const title = (id) => galleries.find((g) => g.id === id)?.title
    notify(fresh.length === 1 && picked.length === contact.linked.length + 1 ? `${contact.name} added to ${title(fresh[0])}` : 'Galleries saved')
    onOpenChange(false)
  }
  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title={`Add ${contact.name} to a gallery`}
      footer={(
        <>
          <Button variant="outline" size="md" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button size="md" disabled={same} onClick={save}>Save</Button>
        </>
      )}
    >
      <GalleryPicker value={picked} onChange={setPicked} locked={contact.approved} />
    </Modal>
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
                  {({ photo }) => (photo ? <CoverImage photo={photo} className="h-full w-full object-cover" /> : <span className="grid h-full w-full place-items-center text-type-3"><Images size={18} /></span>)}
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
        over ? 'border-type-0 bg-surface-2' : 'border-border bg-surface-2/40',
        className
      )}
    >
      <span className={cn('grid place-items-center rounded-full bg-surface-2 text-type-1 transition', big ? 'h-20 w-20' : 'h-16 w-16', over && 'scale-105 bg-surface-1')}>
        <FileCsv size={big ? 36 : 30} />
      </span>
      <p className={cn('mt-5 text-type-0', big ? 'text-20-m' : 'text-16-m')}>{over ? 'Drop to upload' : 'Drag your CSV here to upload'}</p>
      <p className="mt-1 max-w-[380px] text-14-r-p text-type-2">Fill in our template, save it as a CSV, then upload it here.</p>
      <div className="mt-6 flex items-center gap-2 max-sm:w-full max-sm:flex-col-reverse max-sm:[&>*]:h-12 max-sm:[&>*]:w-full">
        <Button variant="outline" size="md" onClick={downloadTemplate}><DownloadSimple size={16} /> Download template</Button>
        <Button size="md" onClick={() => input.current?.click()}><UploadSimple size={16} /> Browse files</Button>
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
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title="Import contacts"
      footer={file && (
        <>
          <Button variant="outline" size="md" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button size="md" disabled={!n} onClick={submit}>{n ? `Import ${plural(n, 'contact')}` : 'Import'}</Button>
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
              <Button variant="ghost" size="sm" onClick={reset}><ArrowsClockwise size={14} /> Change file</Button>
            </div>

            {result?.error && (
              <p className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/5 px-3 py-2.5 text-13-r text-destructive">
                <WarningCircle size={16} className="mt-px shrink-0" />
                <span>{result.error}</span>
              </p>
            )}
            {result?.ready && (
              <>
                <p className={cn('flex items-center gap-2 rounded-xl px-3 py-2.5 text-13-m', n ? 'bg-success-bg text-success' : 'bg-surface-2 text-type-1')}>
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
    </Modal>
  )
}
