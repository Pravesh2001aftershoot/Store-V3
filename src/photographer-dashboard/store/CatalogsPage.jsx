import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowSquareOut, Check, Copy, DotsThreeVertical, File as FileIcon, Funnel, HandHeart, LinkSimple, ListChecks, MagnifyingGlass, Plus, PencilSimple, Rows, SquaresFour, Storefront, Trash, Truck, X } from '@phosphor-icons/react'
import { Button } from '../../components/ui'
import { cn, plural } from '../../lib/utils'
import { persisted, readJSON } from '../../lib/persisted'
import { DEFAULT_CATALOG, LIMITS, useCatalogs } from '../../data/storeConfig'
import { useGalleries } from '../../data/galleries'
import { LABS, MARKUP, RETAIL_MARKUP, fulfilmentLabel, labById } from '../../data/labs'
import { InfoTip, LabPicker, MarkupField, RadioCard } from './LabFields'
import { notify } from '../../gallery/lib/actions'
import { Segmented, TextField } from '../../gallery/templates/cover/controls'
import Modal from '../components/Modal'
import { BottomCTA, Empty, IconButton, Menu, PageHeader, Select } from '../components/ui'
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
        actions={!phone && <Button size="md" onClick={() => setForm({ from: 'all' })}><Plus size={16} /> New catalog</Button>}
      />

      <Toolbar view={view} setView={setView} filter={filter} setFilter={setFilter} q={q} setQ={setQ} count={rows.length} />

      {rows.length === 0 ? (
        <div className="mt-4">
          <Empty
            icon={narrowed ? MagnifyingGlass : Storefront}
            title={t ? `No catalogs match “${q.trim()}”` : 'No catalogs here'}
            action={<Button variant="outline" size="sm" onClick={() => { setQ(''); setFilter('all') }}>Show all catalogs</Button>}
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
        <Button size="lg" onClick={() => setForm({ from: 'all' })}><Plus size={18} /> New catalog</Button>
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
          <IconButton label="Filter by fulfilment" onClick={toggle} aria-expanded={o} className={cn('relative', (o || filter !== 'all') && 'bg-surface-2 text-type-0')}>
            <Funnel size={18} />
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
          {q && <button onClick={close} aria-label="Clear search" className="text-type-3 hover:text-type-0"><X size={14} /></button>}
        </label>
      ) : (
        <IconButton label="Search catalogs" onClick={() => setSearching(true)}><MagnifyingGlass size={18} /></IconButton>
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
      <ListChecks size={small ? 14 : 32} />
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
      <LinkSimple size={13} className="shrink-0" />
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
      <div role="row" className={cn('hidden h-11 items-center gap-4 border-b border-border bg-surface-2/60 px-4 text-11-sb uppercase text-type-3 md:grid', COLS)}>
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
            <div key={c.id} role="row" className={cn('flex items-center gap-3 border-b border-border px-3 py-3 transition last:border-b-0 hover:bg-surface-2/50 md:grid md:gap-4 md:px-4', COLS)}>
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
  { id: 'lab', icon: Truck, title: 'A print lab', body: 'The lab prints, packs and ships every order. You set a markup.' },
  { id: 'self', icon: HandHeart, title: 'You (self-fulfilled)', body: 'You print and deliver orders, and set your prices.' },
]

const STARTS = [
  { id: 'all', icon: SquaresFour, title: 'Everything', body: 'Every product on, then switch off what you don’t sell' },
  { id: 'none', icon: Storefront, title: 'Nothing', body: 'Everything off, then switch on what you sell' },
  { id: 'blank', icon: FileIcon, title: 'A blank sheet', body: 'No ready-made products — build your own from scratch' },
  { id: 'copy', icon: Copy, title: 'A copy', body: 'Start from another catalog’s prices and packages' },
]

/**
 * New catalog: a name, who fulfils its orders, and what it starts with. A print lab: pick the lab and a
 * markup on its costs. Self-fulfilled: everything, nothing, a blank sheet or a copy, and (everything or
 * nothing) a markup on the store's suggested prices. Duplicate (preset `{ from: id, name }`) only asks for the name: the copy keeps
 * everything, its fulfilment too.
 */
function NewCatalog({ open, preset, onOpenChange }) {
  const { catalogs, create } = useCatalogs()
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [by, setBy] = useState('lab')
  const [start, setStart] = useState('all')
  const [source, setSource] = useState(DEFAULT_CATALOG)
  const [lab, setLab] = useState(LABS[0].id)
  const [markup, setMarkup] = useState(MARKUP.default)
  const [priceMarkup, setPriceMarkup] = useState(RETAIL_MARKUP.default)
  const [seen, setSeen] = useState(null)
  const duplicate = preset?.from && !['all', 'none', 'blank'].includes(preset.from) ? catalogs.find((c) => c.id === preset.from) : null
  // Reset the form each time it opens.
  if (open && preset !== seen) {
    setSeen(preset)
    setName(preset?.name ?? '')
    setBy('lab')
    setStart('all')
    setSource(DEFAULT_CATALOG)
    setLab(LABS[0].id)
    setMarkup(MARKUP.default)
    setPriceMarkup(RETAIL_MARKUP.default)
  }
  // A blank sheet has no ready-made products to mark up, and a copy keeps its source's markup.
  const selfMarkup = start === 'all' || start === 'none'

  const submit = (e) => {
    e?.preventDefault()
    if (!name.trim()) return
    const c = duplicate ? create(name, duplicate.id)
      : by === 'lab' ? create(name, 'all', { by: 'lab', lab, markup })
      : selfMarkup ? create(name, start, { by: 'self', lab: null, priceMarkup })
      : create(name, start === 'copy' ? source : start)
    onOpenChange(false)
    notify(`${c.name} created`)
    navigate(`/dashboard/store/${c.id}`)
  }

  const copyOf = catalogs.find((c) => c.id === source)
  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title={duplicate ? 'Duplicate catalog' : 'New catalog'}
      footer={
        <>
          <Button variant="ghost" size="sm" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button size="sm" onClick={submit} disabled={!name.trim()}>{duplicate ? 'Duplicate' : 'Create catalog'}</Button>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-5">
        <TextField label="Name" value={name} onChange={setName} limit={LIMITS.catalog} placeholder="Weddings" />
        {!duplicate && (
          <>
            <div>
              <p className="mb-1.5 text-13-m text-type-0">Who fulfils orders</p>
              <div className="grid gap-2 sm:grid-cols-2" role="radiogroup" aria-label="Who fulfils orders">
                {FULFIL.map((f) => <RadioCard key={f.id} checked={by === f.id} onClick={() => setBy(f.id)} icon={f.icon} title={f.title} body={f.body} />)}
              </div>
            </div>
            {by === 'lab' ? (
              <>
                <div>
                  <p className="mb-1.5 flex items-center gap-1 text-13-m text-type-0">
                    Lab
                    <InfoTip label="About lab products">The lab’s products and costs are already set up. Its products can’t take sizes or options of your own.</InfoTip>
                  </p>
                  <LabPicker value={lab} onChange={setLab} />
                </div>
                <MarkupField lab={labById[lab]} markup={markup} onChange={setMarkup} />
              </>
            ) : (
              <div>
                <p className="mb-1.5 text-13-m text-type-0">Start with</p>
                <div className="space-y-2" role="radiogroup" aria-label="Start with">
                  {STARTS.map((s) => <RadioCard key={s.id} checked={start === s.id} onClick={() => setStart(s.id)} icon={s.icon} title={s.title} body={s.body} />)}
                </div>
                {start === 'copy' && (
                  <>
                    <Select label="Catalog to copy" value={source} onChange={setSource} options={catalogs.map((c) => ({ value: c.id, label: c.name }))} className="mt-2 w-full" />
                    {copyOf && <p className="mt-1.5 text-12-r text-type-3">The copy keeps its fulfilment: {fulfilmentLabel(copyOf.fulfilment).toLowerCase()}.</p>}
                  </>
                )}
                {selfMarkup && (
                  <div className="mt-5">
                    <MarkupField markup={priceMarkup} onChange={setPriceMarkup} />
                    <p className="mt-1.5 text-12-r text-type-3">On every printed product’s sizes and add-ons. Change it or set your own prices any time.</p>
                  </div>
                )}
              </div>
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
          <Button variant="ghost" size="sm" onClick={onClose}>Cancel</Button>
          <Button size="sm" onClick={submit} disabled={!name.trim()}>Save</Button>
        </>
      }
    >
      <form onSubmit={submit}>
        <TextField label="Name" value={name} onChange={setName} limit={LIMITS.catalog} />
      </form>
    </Modal>
  )
}
