import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowSquareOut, Check, Copy, DotsThreeVertical, Funnel, LinkSimple, ListChecks, MagnifyingGlass, Plus, PencilSimple, Rows, SquaresFour, Storefront, Trash, X } from '@phosphor-icons/react'
import { Button, Field, IconButton } from '../../components/ui'
import { cn, plural } from '../../lib/utils'
import { persisted, readJSON } from '../../lib/persisted'
import { DEFAULT_CATALOG, LIMITS, useCatalogs } from '../../data/storeConfig'
import { useGalleries } from '../../data/galleries'
import { LABS, MARKUP, RETAIL_MARKUP, labById } from '../../data/labs'
import { notify } from '../../gallery/lib/actions'
import { Segmented, TextField } from '../../gallery/templates/cover/controls'
import Modal from '../components/Modal'
import { BottomCTA, Empty, Menu, PageHeader, Select } from '../components/ui'
import { usePhone } from '../lib/hooks'

/**
 * Store: the photographer's catalogs. Each gallery sells from one catalog, so a wedding and a
 * newborn shoot can offer different products, packages and prices. Opening one edits it.
 */
// Per viewer: whether the catalog list shows cards or a table. Not part of any catalog.
const VIEWS = [
  { id: 'grid', label: 'Grid', icon: SquaresFour },
  { id: 'table', label: 'Table', icon: Rows },
]
const viewPref = persisted('store-v3:dash-catalogs-view', (k) => (readJSON(k) === 'table' ? 'table' : 'grid'))

const FILTERS = [
  { id: 'all', label: 'All catalogs' },
  { id: 'self', label: 'Self-fulfilled' },
  { id: 'lab', label: 'Lab-fulfilled' },
]
/** Keeps menu labels aligned with the checked one. */
const Blank = () => <span className="w-4 shrink-0" />
const byOf = (c) => (c.fulfilment?.by === 'lab' && c.fulfilment.lab ? 'lab' : 'self')

export default function CatalogsPage() {
  const { catalogs, remove, summary } = useCatalogs()
  const { galleries, reassignCatalog } = useGalleries()
  const phone = usePhone()
  const [view, setView] = viewPref.use()
  const [filter, setFilter] = useState('all')
  const [q, setQ] = useState('')
  const [form, setForm] = useState(null) // null | { from }
  const [renaming, setRenaming] = useState(null)

  const del = (c, usedBy) => {
    const note = usedBy.length ? ` ${plural(usedBy.length, 'gallery', 'galleries')} using it will sell from the Main catalog instead.` : ''
    if (!window.confirm(`Delete “${c.name}”?${note}`)) return
    reassignCatalog(c.id, DEFAULT_CATALOG)
    remove(c.id)
    notify(`${c.name} deleted`)
  }

  const t = q.trim().toLowerCase()
  const rows = catalogs
    .filter((c) => (filter === 'all' || byOf(c) === filter) && (!t || c.name.toLowerCase().includes(t)))
    .map((c) => {
      const usedBy = galleries.filter((g) => g.catalogId === c.id)
      return {
        c,
        sum: summary(c),
        usedBy,
        actions: {
          onRename: () => setRenaming(c),
          onDuplicate: () => setForm({ from: c.id, name: `${c.name} copy`.slice(0, LIMITS.catalog) }),
          onDelete: () => del(c, usedBy),
        },
      }
    })
  const narrowed = filter !== 'all' || !!t

  return (
    <div className="mx-auto max-w-[1400px] px-4 pb-6 pt-6 sm:pb-24 md:px-8 md:pt-10">
      <PageHeader
        title="Store"
        actions={!phone && <Button size="xl" onClick={() => setForm({ from: 'all' })} icon={Plus}>New catalog</Button>}
      />

      <Toolbar view={view} setView={setView} filter={filter} setFilter={setFilter} q={q} setQ={setQ} count={rows.length} />

      {rows.length === 0 ? (
        <div className="mt-4">
          <Empty
            icon={narrowed ? MagnifyingGlass : Storefront}
            title={t ? `No catalogs match “${q.trim()}”` : 'No catalogs here'}
            action={<Button variant="outline" size="md" onClick={() => { setQ(''); setFilter('all') }}>Show all catalogs</Button>}
          >
            {t ? 'Search looks at catalog names.' : `None of your catalogs is ${FILTERS.find((f) => f.id === filter).label.toLowerCase()}.`}
          </Empty>
        </div>
      ) : view === 'table' ? (
        <CatalogTable rows={rows} />
      ) : (
        <ul className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {rows.map((r) => <li key={r.c.id}><CatalogCard {...r} /></li>)}
          {!phone && !narrowed && <li>
            <button
              onClick={() => setForm({ from: 'all' })}
              className="group flex h-full min-h-[260px] w-full flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border text-type-2 transition hover:border-type-2 hover:text-type-0"
            >
              <span className="grid h-12 w-12 place-items-center rounded-full bg-surface-2 transition group-hover:scale-105"><Plus size={20} /></span>
              <span className="text-14-m">New catalog</span>
            </button>
          </li>}
        </ul>
      )}

      <BottomCTA>
        <Button size="2xl" onClick={() => setForm({ from: 'all' })} icon={Plus}>New catalog</Button>
      </BottomCTA>

      <NewCatalog open={!!form} preset={form} onOpenChange={(o) => !o && setForm(null)} />
      <RenameCatalog catalog={renaming} onClose={() => setRenaming(null)} />
    </div>
  )
}

/** Grid / Table switch, the fulfilment filter (⋯ menu, a sheet on phones) and a search that opens from its icon. */
function Toolbar({ view, setView, filter, setFilter, q, setQ, count }) {
  const [searching, setSearching] = useState(false)
  const input = useRef(null)
  const open = searching || !!q
  useEffect(() => { if (searching) input.current?.focus() }, [searching])
  const close = () => { setQ(''); setSearching(false) }
  return (
    <div className="mt-8 flex items-center gap-2">
      <div className="w-[88px] shrink-0"><Segmented options={VIEWS} value={view} onChange={setView} /></div>
      <span className="mx-1 h-6 w-px shrink-0 bg-border" />
      <Menu
        label="Filter by fulfilment"
        align="left"
        trigger={({ toggle, open: o }) => (
          <IconButton variant="clear" size="lg" label="Filter by fulfilment" onClick={toggle} aria-expanded={o} className={cn('relative', (o || filter !== 'all') && 'bg-surface-2 text-type-0')}>
            <Funnel size={20} />
            {filter !== 'all' && <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-type-0" />}
          </IconButton>
        )}
        items={FILTERS.map((f) => ({ label: f.label, icon: filter === f.id ? Check : Blank, onClick: () => setFilter(f.id) }))}
      />
      <span className="mx-1 h-6 w-px shrink-0 bg-border" />
      {open ? (
        <label className="flex h-9 min-w-0 flex-1 items-center gap-2 rounded-full border border-input bg-surface-1 px-3.5 transition focus-within:border-type-0 sm:max-w-[320px]">
          <MagnifyingGlass size={16} className="shrink-0 text-type-3" />
          <input
            ref={input}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => e.key === 'Escape' && close()}
            onBlur={() => !q && setSearching(false)}
            placeholder="Search catalogs"
            aria-label="Search catalogs"
            className="h-full min-w-0 flex-1 bg-transparent text-14-r text-type-0 outline-none placeholder:text-type-3"
          />
          {q && <button onClick={close} aria-label="Clear search" className="text-type-3 hover:text-type-0"><X size={16} /></button>}
        </label>
      ) : (
        <IconButton variant="clear" size="lg" label="Search catalogs" onClick={() => setSearching(true)}><MagnifyingGlass size={20} /></IconButton>
      )}
      <p className="ml-auto hidden shrink-0 text-13-r tabular-nums text-type-3 sm:block">{plural(count, 'catalog')}</p>
    </div>
  )
}

/** The ⋯ menu on a card or row: Edit, Rename, Duplicate, Preview store, Delete (not Main). */
function CatalogMenu({ c, onRename, onDuplicate, onDelete }) {
  const navigate = useNavigate()
  const main = c.id === DEFAULT_CATALOG
  return (
    <Menu
      label={`${c.name} options`}
      trigger={({ toggle, open }) => (
        <button onClick={toggle} aria-label={`${c.name} options`} aria-expanded={open} className={cn('grid h-8 w-8 shrink-0 place-items-center rounded-full text-type-2 transition hover:bg-surface-2 hover:text-type-0', open && 'bg-surface-2 text-type-0')}>
          <DotsThreeVertical size={20} weight="bold" />
        </button>
      )}
      items={[
        { label: 'Edit catalog', icon: PencilSimple, onClick: () => navigate(`/dashboard/store/${c.id}`) },
        { label: 'Rename', icon: PencilSimple, onClick: onRename },
        { label: 'Duplicate', icon: Copy, onClick: onDuplicate },
        { label: 'Preview store', icon: ArrowSquareOut, onClick: () => window.open(`/store?catalog=${c.id}`, '_blank') },
        null,
        { label: main ? 'Main catalog can’t be deleted' : 'Delete', icon: Trash, danger: true, disabled: main, onClick: onDelete },
      ]}
    />
  )
}

/** Self (green) or Lab (blue) with an 8px dot. */
function FulfilmentDot({ c, className }) {
  const lab = byOf(c) === 'lab'
  return (
    <span className={cn('inline-flex items-center gap-2', className)}>
      <span className={cn('h-2 w-2 shrink-0 rounded-full', lab ? 'bg-info' : 'bg-success')} />
      {lab ? 'Lab' : 'Self'}
    </span>
  )
}

/** The catalog's mark: its lab's name as a wordmark, or a price-sheet icon for the photographer's own. */
function CatalogMark({ c, small }) {
  const lab = labById[c.fulfilment?.lab]
  if (lab) return <span className={cn('truncate px-2 text-type-0', small ? 'text-12-sb' : 'text-24-m')}>{lab.name}</span>
  return (
    <span className={cn('grid place-items-center rounded-full bg-surface-1 text-type-2', small ? 'h-7 w-7' : 'h-20 w-20')}>
      <ListChecks size={small ? 16 : 24} />
    </span>
  )
}

/** Outlined "Main" pill: 28px on cards, 22px in table rows. */
function MainPill({ small }) {
  return <span className={cn('inline-flex shrink-0 items-center rounded-full border border-border bg-surface-1 text-12-m text-type-1', small ? 'h-[22px] px-2' : 'h-7 px-2.5')}>Main</span>
}

function GalleriesPill({ usedBy }) {
  return (
    <span title={usedBy.map((g) => g.title).join(', ') || undefined} className="inline-flex h-7 items-center gap-1.5 rounded-full border border-border bg-surface-1 px-2.5 text-12-m text-type-1">
      <LinkSimple size={12} className="shrink-0" />
      {plural(usedBy.length, 'gallery', 'galleries')}
    </span>
  )
}

function CatalogCard({ c, sum, usedBy, actions }) {
  const to = `/dashboard/store/${c.id}`
  return (
    <div className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-surface-1 transition hover:border-type-3">
      <Link to={to} aria-label={`Edit ${c.name}`} className="relative grid aspect-[3/2] place-items-center bg-surface-2">
        <span className="absolute left-3 top-3 flex flex-wrap items-center gap-1.5">
          <GalleriesPill usedBy={usedBy} />
          {c.id === DEFAULT_CATALOG && <MainPill />}
        </span>
        <span className="transition duration-300 group-hover:scale-[1.03]"><CatalogMark c={c} /></span>
      </Link>
      <div className="flex items-center gap-2 border-t border-border py-3 pl-4 pr-2">
        <Link to={to} className="min-w-0 flex-1">
          <span className="block truncate text-16-m text-type-0">{c.name}</span>
          <span className="mt-0.5 flex items-center gap-1.5 truncate text-12-r text-type-2">
            <FulfilmentDot c={c} /> · {plural(sum.products, 'product')}
          </span>
        </Link>
        <CatalogMenu c={c} {...actions} />
      </div>
    </div>
  )
}

const COLS = 'md:grid-cols-[72px_minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_32px]'

/** Table: mark, catalog, fulfilment, status, galleries linked, products, ⋯. Phones: mark, name and a detail line. */
function CatalogTable({ rows }) {
  return (
    <div role="table" aria-label="Catalogs" className="mt-4 overflow-hidden rounded-2xl border border-border bg-surface-1">
      <div role="row" className={cn('hidden h-11 items-center gap-4 border-b border-border bg-surface-2-60 px-4 text-11-sb uppercase text-type-3 md:grid', COLS)}>
        <span />
        {['Catalog', 'Fulfilment', 'Status', 'Galleries linked', 'Products'].map((l) => (
          <span key={l} role="columnheader" className="truncate">
            {l === 'Galleries linked' ? <><span className="lg:hidden">Galleries</span><span className="hidden lg:inline">{l}</span></> : l}
          </span>
        ))}
        <span />
      </div>
      <div role="rowgroup">
        {rows.map(({ c, sum, usedBy, actions }) => {
          const to = `/dashboard/store/${c.id}`
          const live = usedBy.length > 0
          return (
            <div key={c.id} role="row" className={cn('flex items-center gap-3 border-b border-border px-3 py-3 transition last:border-b-0 hover:bg-surface-2-60 md:grid md:gap-4 md:px-4', COLS)}>
              <Link to={to} role="cell" aria-label={`Edit ${c.name}`} className="grid h-12 w-16 shrink-0 place-items-center overflow-hidden rounded-lg border border-border bg-surface-2 md:w-[72px]">
                <CatalogMark c={c} small />
              </Link>
              <Link to={to} role="cell" className="min-w-0 flex-1">
                <span className="flex min-w-0 items-center gap-1.5">
                  <span className="truncate text-14-m text-type-0 underline-offset-4 hover:underline">{c.name}</span>
                  {c.id === DEFAULT_CATALOG && <MainPill small />}
                </span>
                <span className="mt-0.5 flex items-center gap-1.5 truncate text-12-r text-type-2 md:hidden">
                  <FulfilmentDot c={c} /> · {plural(sum.products, 'product')} · {plural(usedBy.length, 'gallery', 'galleries')}
                </span>
              </Link>
              <span role="cell" className="hidden text-13-r text-type-1 md:block"><FulfilmentDot c={c} /></span>
              <span role="cell" className={cn('hidden truncate text-13-r md:block', live ? 'text-type-1' : 'text-type-3')}>{live ? 'Live' : 'Not linked'}</span>
              <span role="cell" className="hidden text-13-r tabular-nums text-type-1 md:block">{usedBy.length || '–'}</span>
              <span role="cell" className="hidden text-13-r tabular-nums text-type-1 md:block">{sum.products || '–'}</span>
              <span role="cell" className="flex justify-end"><CatalogMenu c={c} {...actions} /></span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

const FULFIL = [
  { value: 'lab', label: 'Lab' },
  { value: 'self', label: 'Self' },
]

const STARTS = [
  { value: 'all', label: 'Pre-configured products' },
  { value: 'blank', label: 'Start from scratch' },
]

/** A label over a dashboard `Select`, matching `Field`'s label. */
function SelectField({ label, ...props }) {
  return (
    <div>
      <p className="mb-1.5 text-13-m text-(--ui--text-field-label)">{label}</p>
      <Select size="lg" label={label.replace('*', '')} className="w-full" {...props} />
    </div>
  )
}

/**
 * New catalog: four plain fields. Name; who fulfils the order (Lab / Self); then the lab to use, or
 * (Self) what it starts with: pre-configured products (every product and package on) or from scratch (blank);
 * and a markup in % — on the lab's cost, or on the store's suggested prices for pre-configured products.
 * A catalog started from scratch has no markup to set.
 * Duplicate (preset `{ from: id, name }`) only asks for the name: the copy keeps everything, its fulfilment too.
 */
function NewCatalog({ open, preset, onOpenChange }) {
  const { catalogs, create } = useCatalogs()
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [by, setBy] = useState('lab')
  const [start, setStart] = useState('all')
  const [lab, setLab] = useState(LABS[0].id)
  const [markup, setMarkup] = useState('')
  const [seen, setSeen] = useState(null)
  const duplicate = preset?.from && !['all', 'none', 'blank'].includes(preset.from) ? catalogs.find((c) => c.id === preset.from) : null
  // Reset the form each time it opens.
  if (open && preset !== seen) {
    setSeen(preset)
    setName(preset?.name ?? '')
    setBy('lab')
    setStart('all')
    setLab(LABS[0].id)
    setMarkup('')
  }
  // A catalog started from scratch has no ready-made products to mark up.
  const askMarkup = !duplicate && (by === 'lab' || start === 'all')
  const range = by === 'lab' ? MARKUP : RETAIL_MARKUP
  const pct = markup === '' ? null : Number(markup)
  const tooHigh = pct != null && pct > range.max * 100
  const ready = name.trim() && (!askMarkup || (pct != null && !tooHigh))

  const submit = (e) => {
    e?.preventDefault()
    if (!ready) return
    const m = (pct ?? 0) / 100
    const c = duplicate ? create(name, duplicate.id)
      : by === 'lab' ? create(name, 'all', { by: 'lab', lab, markup: m })
      : askMarkup ? create(name, start, { by: 'self', lab: null, priceMarkup: m })
      : create(name, start)
    onOpenChange(false)
    notify(`${c.name} created`)
    navigate(`/dashboard/store/${c.id}`)
  }

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title={duplicate ? 'Duplicate catalog' : 'New catalog'}
      footer={
        <>
          <Button variant="secondary" size="md" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button size="md" onClick={submit} disabled={!ready}>{duplicate ? 'Duplicate' : 'Create'}</Button>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-4">
        <Field label="Name*" value={name} onChange={(e) => setName(e.target.value.slice(0, LIMITS.catalog))} placeholder="Ex. Wedding catalog" autoFocus />
        {!duplicate && (
          <>
            <SelectField label="Who fulfils the order*" value={by} onChange={setBy} options={FULFIL} />
            {by === 'lab' ? (
              <SelectField label="Choose lab*" value={lab} onChange={setLab} options={LABS.map((l) => ({ value: l.id, label: l.name }))} />
            ) : (
              <SelectField label="Start with*" value={start} onChange={setStart} options={STARTS} />
            )}
            {askMarkup && (
              <Field
                label={by === 'lab' ? 'Set markup on lab cost*' : 'Set markup on suggested prices*'}
                inputMode="numeric"
                placeholder="Ex. 25"
                suffix="%"
                value={markup}
                onChange={(e) => setMarkup(e.target.value.replace(/\D/g, '').slice(0, 3))}
                error={tooHigh ? `Up to ${range.max * 100}%` : undefined}
              />
            )}
          </>
        )}
        <button type="submit" hidden />
      </form>
    </Modal>
  )
}

function RenameCatalog({ catalog, onClose }) {
  const { rename } = useCatalogs()
  const [name, setName] = useState('')
  const [seen, setSeen] = useState(null)
  if (catalog && catalog !== seen) { setSeen(catalog); setName(catalog.name) }
  const submit = (e) => {
    e?.preventDefault()
    if (!name.trim()) return
    rename(catalog.id, name.trim())
    notify('Catalog renamed')
    onClose()
  }
  return (
    <Modal
      open={!!catalog}
      onOpenChange={(o) => !o && onClose()}
      title="Rename catalog"
      footer={
        <>
          <Button variant="ghost" size="md" onClick={onClose}>Cancel</Button>
          <Button size="md" onClick={submit} disabled={!name.trim()}>Save</Button>
        </>
      }
    >
      <form onSubmit={submit}>
        <TextField label="Name" value={name} onChange={setName} limit={LIMITS.catalog} />
      </form>
    </Modal>
  )
}
