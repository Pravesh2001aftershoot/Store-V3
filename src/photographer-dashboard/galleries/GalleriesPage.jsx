import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowSquareOut, Check, DotsThree, GearSix, Images, Info, MagnifyingGlass, PencilSimple, Plus, Trash, PencilSimpleLine, Palette, RocketLaunch, Rows, SquaresFour } from '@phosphor-icons/react'
import { Button, Checkbox, Field, IconButton, Menu, Popover, Tabs } from '../../components/ui'
import { cn, plural } from '../../lib/utils'
import { persisted, readJSON } from '../../lib/persisted'
import { galleryKey, galleryPath, useGalleries } from '../../data/galleries'
import { useBrandKits } from '../../data/brandKits'
import { purgeUploads } from '../../gallery/lib/library'
import { notify } from '../../gallery/lib/actions'
import { BottomCTA, Empty, PageHeader } from '../components/ui'
import { BarButton, SelectionBar } from '../components/SelectionBar'
import { usePublishing } from '../gallery/Publish'
import { usePhone } from '../lib/hooks'
import WithGallery, { CoverImage } from './GalleryCover'
import GalleriesTable from './GalleriesTable'
import GalleryDetails, { StatusTag, useGalleryMeta } from './GalleryDetails'
import GalleryForm, { useNewGallery } from './GalleryForm'

const VIEWS = [
  { id: 'grid', label: 'Grid view', icon: SquaresFour, iconOnly: true },
  { id: 'table', label: 'Table view', icon: Rows, iconOnly: true },
]
// The view is remembered: 'grid' (default) or 'table'.
const view = persisted('store-v3:dashboard-galleries-view', (k) => (readJSON(k, 'grid') === 'table' ? 'table' : 'grid'))

/**
 * Every client gallery, newest first, as a grid of cover cards or as a table (the toggle next to the search). Search by
 * title or client. A card shows just its name; the ⓘ on its cover (hover, or always on touch) opens its details. A table
 * row shows name, created on and files, and opens to the rest. Both can be multi-selected, to apply a brand kit or delete.
 */
export default function GalleriesPage() {
  const { galleries, remove } = useGalleries()
  const brand = useBrandKits()
  const navigate = useNavigate()
  const [mode, setMode] = view.use()
  const [selected, setSelected] = useState(() => new Set())
  const phone = usePhone()
  const [q, setQ] = useState('')
  const [form, setForm] = useState(null) // the gallery whose Settings are open
  const newGallery = useNewGallery()
  const shown = useMemo(() => {
    const t = q.trim().toLowerCase()
    return t ? galleries.filter((g) => `${g.title} ${g.client} ${g.date}`.toLowerCase().includes(t)) : galleries
  }, [galleries, q])

  // Selection follows what's shown: a gallery that's filtered out or deleted leaves it.
  const picked = useMemo(() => shown.filter((g) => selected.has(g.id)), [shown, selected])
  useEffect(() => {
    setSelected((s) => (picked.length === s.size ? s : new Set(picked.map((g) => g.id))))
  }, [picked])
  const toggle = (id) => setSelected((s) => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n })
  const toggleAll = (on) => setSelected(on ? new Set(shown.map((g) => g.id)) : new Set())
  const clear = () => setSelected(new Set())

  const applyKit = (kit) => {
    picked.forEach((g) => brand.link(g.id, kit.id))
    notify(`${kit.name} applied to ${plural(picked.length, 'gallery', 'galleries')}`)
    clear()
  }
  const delSelected = async () => {
    if (picked.length >= galleries.length) return notify('You need at least one gallery')
    if (!window.confirm(`Delete ${plural(picked.length, 'gallery', 'galleries')}? Their photos, designs and links are removed for good.`)) return
    for (const g of picked) {
      await purgeUploads(galleryKey(g.id, 'library'))
      remove(g.id)
    }
    notify(`${plural(picked.length, 'gallery', 'galleries')} deleted`)
    clear()
  }

  const del = async (g) => {
    if (galleries.length < 2) return notify('You need at least one gallery')
    if (!window.confirm(`Delete “${g.title}”? Its photos, design and link are removed for good.`)) return
    await purgeUploads(galleryKey(g.id, 'library'))
    remove(g.id)
    notify(`${g.title} deleted`)
  }

  return (
    <div className="mx-auto max-w-[1400px] px-4 pb-6 pt-6 sm:pb-24 md:px-8 md:pt-10">
      <PageHeader
        title="Galleries"
        actions={!phone && <Button size="xl" onClick={() => newGallery()} icon={Plus}>New gallery</Button>}
      />

      <div className="mt-8 flex items-center gap-3">
        <Field size="md" corner="pill" icon={MagnifyingGlass} type="search" value={q} onChange={(e) => setQ(e.target.value)} onClear={() => setQ('')} placeholder="Search galleries" aria-label="Search galleries" className="w-full max-w-[360px]" />
        <p className="ml-auto shrink-0 text-13-r text-type-3 tabular-nums max-sm:hidden">{plural(shown.length, 'gallery', 'galleries')}</p>
        <Tabs variant="fill" size="sm" role="radiogroup" label="View" items={VIEWS} value={mode} onChange={setMode} className="ml-auto w-[88px] shrink-0 sm:ml-0" />
      </div>

      {shown.length === 0 ? (
        <div className="mt-6">
          <Empty icon={Images} title={`No galleries match “${q}”`} action={<Button variant="outline" size="md" onClick={() => setQ('')}>Clear search</Button>}>
            Search looks at the title, client and date.
          </Empty>
        </div>
      ) : (
        mode === 'table' ? (
          <div className="mt-6">
            <GalleriesTable
              items={shown}
              selected={selected}
              onToggle={toggle}
              onToggleAll={toggleAll}
              onOpen={(g) => navigate(`/dashboard/galleries/${g.id}`)}
              renderMenu={(g) => <GalleryMenu g={g} onSettings={() => setForm(g)} onDelete={() => del(g)} canDelete={galleries.length > 1} />}
            />
          </div>
        ) : (
          <ul className="mt-6 grid gap-x-4 gap-y-6 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
            {!q && !phone && (
              <li>
                <button
                  onClick={() => newGallery()}
                  className="group flex aspect-[4/3] w-full flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border text-type-2 transition hover:border-edge-2 hover:text-type-0"
                >
                  <span className="grid h-12 w-12 place-items-center rounded-full bg-surface-2 transition group-hover:scale-105"><Plus size={20} /></span>
                  <span className="text-14-m">New gallery</span>
                </button>
              </li>
            )}
            {shown.map((g) => (
              <li key={g.id}>
                <GalleryCard g={g} selected={selected.has(g.id)} selecting={selected.size > 0} onToggle={() => toggle(g.id)} onSettings={() => setForm(g)} onDelete={() => del(g)} canDelete={galleries.length > 1} />
              </li>
            ))}
          </ul>
        )
      )}

      {picked.length === 0 && (
        <BottomCTA>
          <Button size="2xl" onClick={() => newGallery()} icon={Plus}>New gallery</Button>
        </BottomCTA>
      )}

      <SelectionBar count={picked.length} total={shown.length} onAll={() => toggleAll(true)} onClear={clear}>
        <Menu
          title="Apply brand kit"
          align="end"
          side="top"
          trigger={({ toggle }) => <BarButton icon={Palette} label="Apply brand kit" onClick={toggle} />}
          items={brand.kits.map((k) => ({ label: k.name, hint: k.id === brand.defaultId ? 'Default' : undefined, icon: Check, onSelect: () => applyKit(k) }))}
        />
        <BarButton icon={Trash} label="Delete" onClick={delSelected} danger />
      </SelectionBar>

      <GalleryForm open={!!form} onOpenChange={(o) => !o && setForm(null)} gallery={form} />
    </div>
  )
}

/** ⋯ menu for a gallery: Edit, Settings, View as client, Publish / Move to draft, Delete. */
function GalleryMenu({ g, onSettings, onDelete, canDelete, variant = 'ghost', className }) {
  const navigate = useNavigate()
  const pub = usePublishing(g)
  const to = `/dashboard/galleries/${g.id}`
  return (
    <Menu
      align="end"
      title={`${g.title} options`}
      trigger={({ toggle, open }) => (
        <IconButton variant={variant} size="sm" icon={DotsThree} label={`${g.title} options`} aria-expanded={open} onClick={toggle} className={className} />
      )}
      items={[
        { label: 'Edit gallery', icon: PencilSimple, onSelect: () => navigate(to) },
        { label: 'Settings', icon: GearSix, onSelect: onSettings },
        { label: 'View as client', icon: ArrowSquareOut, onSelect: () => window.open(galleryPath(g.id), '_blank') },
        pub.published
          ? { label: 'Move to draft', icon: PencilSimpleLine, onSelect: pub.unpublish }
          : { label: 'Publish', icon: RocketLaunch, onSelect: pub.publish },
        null,
        { label: 'Delete', icon: Trash, danger: true, disabled: !canDelete, onSelect: onDelete },
      ]}
    />
  )
}

/**
 * A cover and the gallery's name, nothing else. On the cover: a checkbox (top left) and, top right, the ⓘ that opens its
 * details and the ⋯ menu. They show on hover or focus, and always on touch screens; the checkbox also stays once anything is
 * selected, and then a click on the cover selects instead of opening.
 */
function GalleryCard({ g, selected, selecting, onToggle, onSettings, onDelete, canDelete }) {
  const meta = useGalleryMeta()(g)
  const to = `/dashboard/galleries/${g.id}`
  const reveal = 'transition-opacity group-hover:opacity-100 group-focus-within:opacity-100 [@media(hover:none)]:opacity-100'
  return (
    <WithGallery id={g.id}>
      {({ photo, count, empty }) => (
        <div className="group relative">
          <Link
            to={to}
            onClick={(e) => { if (selecting) { e.preventDefault(); onToggle() } }}
            className={cn('block overflow-hidden rounded-2xl bg-surface-2 transition', selected && 'ring-2 ring-edge-0 ring-offset-2 ring-offset-surface-0')}
          >
            <div className="relative aspect-[4/3]">
              {empty ? (
                <div className="grid h-full place-items-center text-type-3">
                  <span className="flex flex-col items-center gap-2">
                    <Images size={24} />
                    <span className="text-12-r">No photos yet</span>
                  </span>
                </div>
              ) : (
                <CoverImage photo={photo} className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]" />
              )}
              <span className={cn('pointer-events-none absolute inset-0 bg-scrim-35 opacity-0', reveal, selecting && 'opacity-100')} />
              {/* The status, always shown, bottom left of the cover. */}
              <span className="pointer-events-none absolute bottom-3 left-3"><StatusTag published={meta.published} /></span>
            </div>
          </Link>
          <div className={cn('absolute left-3 top-3 opacity-0', reveal, selecting && 'opacity-100')}>
            <Checkbox checked={selected} onChange={onToggle} />
          </div>
          <div className={cn('absolute right-2 top-2 flex gap-1.5 opacity-0', reveal)}>
            <Popover
              label={`${g.title} details`}
              padded
              width={300}
              align="end"
              trigger={({ toggle, open, id }) => (
                <IconButton variant="dark" size="lg" icon={Info} label="Details" aria-expanded={open} aria-controls={id} onClick={toggle} className="text-static-white hover:text-static-white" />
              )}
            >
              <GalleryDetails meta={meta} count={count} fields={['catalog', 'kit', 'files', 'genre', 'created']} />
            </Popover>
          </div>
          <div className="mt-3 flex items-center gap-2">
            <Link to={to} className="min-w-0 flex-1">
              <p className="truncate text-14-m text-type-0">{g.title}</p>
            </Link>
            <GalleryMenu g={g} onSettings={onSettings} onDelete={onDelete} canDelete={canDelete} className="-mr-1 shrink-0" />
          </div>
        </div>
      )}
    </WithGallery>
  )
}
