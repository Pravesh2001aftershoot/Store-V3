import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { BookOpen, Copy, DotsThree, PencilSimple, Plus, Sparkle, SquaresFour, Trash } from '@phosphor-icons/react'
import { Button } from '../../components/ui'
import { cn, plural } from '../../lib/utils'
import { COVERS, LIMITS, SIZES, STATUS, openComments, sizeOf, useAlbums } from '../../data/albums'
import { GalleryProvider, useGalleries } from '../../data/galleries'
import { useGalleryLibrary } from '../../gallery/lib/library'
import { useGalleryData } from '../../gallery/lib/useGalleryData'
import { notify } from '../../gallery/lib/actions'
import { Switch, TextField } from '../../gallery/templates/cover/controls'
import Modal from '../components/Modal'
import { BottomCTA, Chip, Empty, Menu, PageHeader, Select, Tag } from '../components/ui'
import { usePhone } from '../lib/hooks'
import Spread, { WithAlbumPhotos } from './Spread'

const FILTERS = ['all', 'draft', 'review', 'approved', 'ordered']

/**
 * Album designer home: every album, newest first, as cards showing its opening spread. Filter by
 * status; each card opens the designer, and its menu has Open, Duplicate and Delete.
 */
export default function AlbumsPage() {
  const { albums, duplicate, remove } = useAlbums()
  const { galleries } = useGalleries()
  const phone = usePhone()
  const navigate = useNavigate()
  const [filter, setFilter] = useState('all')
  const [form, setForm] = useState(false)
  const shown = useMemo(() => (filter === 'all' ? albums : albums.filter((a) => a.status === filter)), [albums, filter])
  const galleryName = (id) => galleries.find((g) => g.id === id)?.title ?? 'Deleted gallery'

  const del = (a) => {
    if (!window.confirm(`Delete “${a.title}”? Its spreads and client comments are removed for good.`)) return
    remove(a.id)
    notify(`${a.title} deleted`)
  }
  const dup = (a) => {
    const copy = duplicate(a.id)
    if (copy) notify(`${copy.title} created`)
  }

  return (
    <div className="mx-auto max-w-[1400px] px-4 pb-6 pt-6 sm:pb-24 md:px-8 md:pt-10">
      <PageHeader
        title="Album designer"
        description="Design heirloom albums from a gallery’s photos, send them to your client for review, then on to the lab."
        actions={!phone && <Button size="md" onClick={() => setForm(true)}><Plus size={16} /> New album</Button>}
      />

      <div className="no-scrollbar -mx-4 mt-8 flex gap-2 overflow-x-auto px-4 md:mx-0 md:px-0">
        {FILTERS.map((f) => (
          <Chip key={f} active={filter === f} count={f === 'all' ? albums.length : albums.filter((a) => a.status === f).length} onClick={() => setFilter(f)}>
            {f === 'all' ? 'All' : STATUS[f].label}
          </Chip>
        ))}
      </div>

      {albums.length === 0 ? (
        <div className="mt-6">
          <Empty icon={BookOpen} title="No albums yet" action={<Button size="sm" onClick={() => setForm(true)}><Plus size={14} /> New album</Button>}>
            Pick a gallery and auto design lays out a first draft in seconds. You fine-tune it from there.
          </Empty>
        </div>
      ) : shown.length === 0 ? (
        <div className="mt-6">
          <Empty icon={BookOpen} title={`No ${STATUS[filter].label.toLowerCase()} albums`} action={<Button variant="outline" size="sm" onClick={() => setFilter('all')}>Show all albums</Button>} />
        </div>
      ) : (
        <ul className="mt-6 grid gap-x-4 gap-y-6 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
          {filter === 'all' && !phone && (
            <li>
              <button
                onClick={() => setForm(true)}
                className="group block w-full rounded-2xl border border-dashed border-border p-4 text-type-2 transition hover:border-type-2 hover:text-type-0"
              >
                <span className="flex aspect-[2/1] flex-col items-center justify-center gap-3">
                  <span className="grid h-12 w-12 place-items-center rounded-full bg-surface-2 transition group-hover:scale-105"><Plus size={20} /></span>
                  <span className="text-14-m">New album</span>
                </span>
              </button>
            </li>
          )}
          {shown.map((a) => (
            <li key={a.id}>
              <AlbumCard
                a={a}
                gallery={galleryName(a.galleryId)}
                onOpen={() => navigate(`/dashboard/albums/${a.id}`)}
                onDuplicate={() => dup(a)}
                onDelete={() => del(a)}
              />
            </li>
          ))}
        </ul>
      )}

      <BottomCTA>
        <Button size="lg" onClick={() => setForm(true)}><Plus size={18} /> New album</Button>
      </BottomCTA>

      <AlbumForm open={form} onOpenChange={setForm} />
    </div>
  )
}

function AlbumCard({ a, gallery, onOpen, onDuplicate, onDelete }) {
  const to = `/dashboard/albums/${a.id}`
  const notes = openComments(a)
  const st = STATUS[a.status]
  return (
    <div className="group relative">
      <Link to={to} className="block overflow-hidden rounded-2xl bg-surface-2 p-4">
        <div className="relative shadow-[0_10px_30px_-12px_rgba(0,0,0,.35)] transition duration-500 group-hover:scale-[1.02]">
          <WithAlbumPhotos galleryId={a.galleryId}>
            {({ byId }) => (a.spreads[0] ? <Spread spread={a.spreads[0]} size={a.size} byId={byId} /> : <div className="aspect-[2/1] bg-white" />)}
          </WithAlbumPhotos>
        </div>
        <div className="absolute left-3 top-3 flex gap-1.5">
          <Tag tone={st.tone} className={st.tone === 'muted' ? 'bg-surface-1 text-type-1' : undefined}>{st.label}</Tag>
          {notes > 0 && <Tag className="bg-surface-1 text-type-1">{plural(notes, 'comment')}</Tag>}
        </div>
      </Link>
      <div className="mt-3 flex items-start gap-2">
        <Link to={to} className="min-w-0 flex-1">
          <p className="truncate text-14-m text-type-0">{a.title}</p>
          <p className="mt-0.5 truncate text-12-r text-type-2">
            {sizeOf(a.size).label} · {plural(a.spreads.length, 'spread')}
          </p>
          <p className="mt-1 flex items-center gap-1 truncate text-12-r text-type-3">
            <SquaresFour size={12} className="shrink-0" /> {gallery}
          </p>
        </Link>
        <Menu
          label={`${a.title} options`}
          trigger={({ toggle, open }) => (
            <button onClick={toggle} aria-label={`${a.title} options`} aria-expanded={open} className={cn('-mr-1 grid h-8 w-8 shrink-0 place-items-center rounded-full text-type-2 transition hover:bg-surface-2 hover:text-type-0', open && 'bg-surface-2 text-type-0')}>
              <DotsThree size={20} weight="bold" />
            </button>
          )}
          items={[
            { label: 'Open designer', icon: PencilSimple, onClick: onOpen },
            { label: 'Duplicate', icon: Copy, onClick: onDuplicate },
            null,
            { label: 'Delete', icon: Trash, danger: true, onClick: onDelete },
          ]}
        />
      </div>
    </div>
  )
}

const SPREAD_COUNTS = [6, 10, 15, 20, 30]

/** New album: title, source gallery, page size, cover, and whether auto design lays it out. */
export function AlbumForm({ open, onOpenChange }) {
  const { galleries } = useGalleries()
  const [f, setF] = useState(null)

  useEffect(() => {
    if (!open) return
    setF({ title: '', galleryId: galleries[0]?.id, size: '12x12', cover: 'linen', auto: true, spreads: 15 })
  }, [open]) // eslint-disable-line react-hooks/exhaustive-deps

  if (!f) return null
  const set = (patch) => setF((x) => ({ ...x, ...patch }))
  const gallery = galleries.find((g) => g.id === f.galleryId)

  return (
    <GalleryProvider id={f.galleryId}>
      <FormBody f={f} set={set} gallery={gallery} galleries={galleries} open={open} onOpenChange={onOpenChange} />
    </GalleryProvider>
  )
}

const NONE = []
function FormBody({ f, set, gallery, galleries, open, onOpenChange }) {
  const { create } = useAlbums()
  const navigate = useNavigate()
  const data = useGalleryData(f.galleryId)
  const lib = useGalleryLibrary(data?.base ?? NONE, data?.baseCollections ?? ['Highlights'])
  const count = lib.photos.length
  const title = f.title.trim() || (gallery ? `${gallery.title} — Album` : '')
  const valid = !!title && !!gallery

  const submit = (e) => {
    e?.preventDefault()
    if (!valid) return
    const a = create({ title, galleryId: f.galleryId, size: f.size, cover: f.cover, spreads: f.spreads, photos: f.auto ? lib.photos : null })
    onOpenChange(false)
    notify(f.auto && count ? `${a.title} designed — ${plural(a.spreads.length, 'spread')}` : `${a.title} created`)
    navigate(`/dashboard/albums/${a.id}`)
  }

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title="New album"
      description="Choose the gallery it’s made from. You can change the size and cover later."
      footer={
        <>
          <Button variant="ghost" size="sm" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button size="sm" onClick={submit} disabled={!valid}>{f.auto && count ? <><Sparkle size={14} /> Design album</> : 'Create album'}</Button>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-4">
        <div>
          <p className="mb-1.5 text-13-m text-type-0">Gallery</p>
          <Select label="Gallery" value={f.galleryId} onChange={(v) => set({ galleryId: v })} options={galleries.map((g) => ({ value: g.id, label: g.title }))} className="w-full" />
          <p className="mt-1.5 text-12-r text-type-3">{count ? `${plural(count, 'photo')} to design with` : 'This gallery has no photos yet — upload some first, or start with empty spreads.'}</p>
        </div>
        <TextField label="Album title" value={f.title} onChange={(v) => set({ title: v })} limit={LIMITS.title} placeholder={gallery ? `${gallery.title} — Album` : 'Sam & Alex — Album'} hint="Only you see this" />
        <div>
          <p className="mb-1.5 text-13-m text-type-0">Page size</p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4" role="radiogroup" aria-label="Page size">
            {SIZES.map((s) => (
              <button
                key={s.id}
                type="button"
                role="radio"
                aria-checked={f.size === s.id}
                onClick={() => set({ size: s.id })}
                className={cn('flex flex-col items-center gap-2 rounded-xl border px-2 py-3 transition', f.size === s.id ? 'border-type-0 ring-4 ring-black/5' : 'border-border hover:border-type-3')}
              >
                <span className="flex h-7 items-end">
                  <span className={cn('block rounded-[2px] border', f.size === s.id ? 'border-type-0 bg-surface-2' : 'border-type-3')} style={{ width: s.w * 2, height: s.h * 2 }} />
                </span>
                <span className="text-12-m text-type-0">{s.label}</span>
              </button>
            ))}
          </div>
        </div>
        <div>
          <p className="mb-1.5 text-13-m text-type-0">Cover</p>
          <Select label="Cover" value={f.cover} onChange={(v) => set({ cover: v })} options={COVERS.map((c) => ({ value: c.id, label: c.label }))} className="w-full" />
        </div>
        <div className="rounded-xl border border-border p-3">
          <div className="flex items-start gap-3">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-surface-2 text-type-0"><Sparkle size={16} weight={f.auto ? 'fill' : 'regular'} /></span>
            <div className="min-w-0 flex-1">
              <p className="text-13-m text-type-0">Auto design</p>
              <p className="text-12-r text-type-2">Lays the gallery’s photos out in order, matching each frame to landscape or portrait shots.</p>
            </div>
            <span className="mt-1"><Switch checked={f.auto} onChange={(v) => set({ auto: v })} label="Auto design" /></span>
          </div>
          <div className="mt-3 flex items-center gap-3 border-t border-border pt-3">
            <p className="flex-1 text-13-r text-type-1">Spreads to start with</p>
            <Select label="Spreads to start with" value={String(f.spreads)} onChange={(v) => set({ spreads: Number(v) })} options={SPREAD_COUNTS.map((n) => ({ value: String(n), label: `${n} spreads` }))} className="w-[132px]" />
          </div>
        </div>
        <button type="submit" hidden />
      </form>
    </Modal>
  )
}
