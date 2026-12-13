import { useEffect, useMemo, useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowArcLeft, ArrowLeft, CaretLeft, CaretRight, ChatCircle, Check, Copy, DotsThree, Images, Lock,
  PaperPlaneTilt, Plus, SealCheck, Sparkle, SquaresFour, Trash, Truck,
} from '@phosphor-icons/react'
import { Button, IconButton, Menu, Select, Tag } from '../../components/ui'
import { cn, plural, uid } from '../../lib/utils'
import {
  BACKGROUNDS, COVERS, LAYOUTS, LIMITS, SIZES, STATUS, autoDesign, spreadRatio, bgClass, canMove, emptyFrames, isLocked, moveBlocker,
  newSpread, openComments, relayout, useAlbums,
} from '../../data/albums'
import { notify } from '../../gallery/lib/actions'
import { Section, Segmented } from '../../gallery/templates/cover/controls'
import { InlineName } from '../components/InlineName'
import { BottomCTA, ease } from '../components/ui'
import { useDocked, usePhone, useTopOffset } from '../lib/hooks'
import Spread, { LayoutThumb, WithAlbumPhotos } from './Spread'

/**
 * Album designer: one album, spread by spread. Route: /dashboard/albums/<id>.
 *
 * Docked (≥ 960px): photo tray on the left, the current spread in the middle with the spread strip
 * under it, and a Design / Comments panel on the right. Narrower: the spread and strip on top, and
 * Photos / Design / Comments as tabs under them.
 *
 * Placing photos: drag a photo from the tray onto a frame, or tap a frame and then a photo (tapping a
 * photo with no frame picked fills the spread's first empty frame). Drag one frame onto another to
 * swap them. ← / → change spread, Delete clears the picked frame.
 */
export default function AlbumDesigner() {
  const { albumId } = useParams()
  const { albums } = useAlbums()
  const album = albums.find((a) => a.id === albumId)
  if (!album) return <Navigate to="/dashboard/albums" replace />
  return (
    <WithAlbumPhotos galleryId={album.galleryId}>
      {(src) => <Designer key={album.id} album={album} {...src} />}
    </WithAlbumPhotos>
  )
}

function Designer({ album, photos, byId, gallery }) {
  const docked = useDocked()
  const phone = usePhone()
  const top = useTopOffset()
  const navigate = useNavigate()
  const api = useAlbums()
  const [idx, setIdx] = useState(0)
  const [sel, setSel] = useState(null)
  const [tab, setTab] = useState('photos') // narrow layouts: photos | design | comments
  const [side, setSide] = useState('design') // docked right panel: design | comments

  const locked = isLocked(album)
  const spreads = album.spreads
  const at = Math.min(idx, spreads.length - 1)
  const spread = spreads[at]
  useEffect(() => { setSel(null) }, [at])

  const used = useMemo(() => {
    const m = new Map()
    spreads.forEach((s) => s.photos.forEach((p) => p && m.set(p, (m.get(p) ?? 0) + 1)))
    return m
  }, [spreads])
  const empty = emptyFrames(album)
  const open = openComments(album)

  // ── Editing ──────────────────────────────────────────────────────────────
  const setSpreads = (fn) => api.patch(album.id, (a) => ({ ...a, spreads: fn(a.spreads) }))
  const editSpread = (fn) => setSpreads((list) => list.map((s, k) => (k === at ? fn(s) : s)))
  const guard = () => {
    if (!locked) return true
    notify(album.status === 'ordered' ? 'Sent to the lab — duplicate the album to make changes' : 'Approved — reopen the album to make changes')
    return false
  }

  const place = (frame, photoId) => {
    if (!guard()) return
    editSpread((s) => ({ ...s, photos: s.photos.map((p, k) => (k === frame ? photoId : p)) }))
    setSel(null)
  }
  const pickPhoto = (photoId) => {
    if (!guard()) return
    const frame = sel ?? spread.photos.findIndex((p) => !p)
    if (frame < 0) return notify('Pick a frame to replace, or add a spread')
    place(frame, photoId)
  }
  const swap = (a, b) => {
    if (!guard()) return
    editSpread((s) => {
      const p = [...s.photos];
      [p[a], p[b]] = [p[b], p[a]]
      return { ...s, photos: p }
    })
  }
  const clear = (frame) => place(frame, null)
  const onFrame = (i) => setSel((s) => (s === i ? null : i))

  const addSpread = (after = spreads.length - 1) => {
    if (!guard()) return
    if (spreads.length >= LIMITS.spreads) return notify(`Albums can have up to ${LIMITS.spreads} spreads`)
    setSpreads((l) => [...l.slice(0, after + 1), newSpread(), ...l.slice(after + 1)])
    setIdx(after + 1)
  }
  const duplicateSpread = () => {
    if (!guard()) return
    if (spreads.length >= LIMITS.spreads) return notify(`Albums can have up to ${LIMITS.spreads} spreads`)
    setSpreads((l) => [...l.slice(0, at + 1), { ...spread, id: uid() }, ...l.slice(at + 1)])
    setIdx(at + 1)
  }
  const moveSpread = (d) => {
    if (!guard()) return
    const to = at + d
    if (to < 0 || to >= spreads.length) return
    setSpreads((l) => { const n = [...l]; [n[at], n[to]] = [n[to], n[at]]; return n })
    setIdx(to)
  }
  const deleteSpread = () => {
    if (!guard()) return
    if (spreads.length < 2) return notify('An album needs at least one spread')
    const removed = spread
    setSpreads((l) => l.filter((_, k) => k !== at))
    setIdx(Math.max(0, at - 1))
    notify(`Spread ${at + 1} deleted`, { label: 'Undo', onClick: () => setSpreads((l) => [...l.slice(0, at), removed, ...l.slice(at)]) })
  }

  const redesign = () => {
    if (!guard()) return
    if (!photos.length) return notify('This gallery has no photos to design with')
    if (!window.confirm(`Auto design all ${spreads.length} spreads? Your layouts and photo choices are replaced.`)) return
    const next = autoDesign(photos, spreads.length)
    // Keep each spread's id so client comments stay on the same spread.
    setSpreads((l) => next.map((s, k) => ({ ...s, id: l[k]?.id ?? s.id })))
    notify('Album redesigned')
  }

  // ── Status ───────────────────────────────────────────────────────────────
  // The rules (which move from which status, what blocks it) live in MOVES in data/albums.js.
  const run = (name, done) => {
    const blocked = api.move(album.id, name)
    if (blocked) return notify(blocked)
    notify(done)
  }
  const MOVE_UI = {
    sendForReview: { label: 'Send for review', icon: PaperPlaneTilt, onClick: () => run('sendForReview', `Sent to ${gallery?.client ?? 'your client'} for review`) },
    approve: { label: 'Mark approved', icon: SealCheck, onClick: () => run('approve', 'Album approved') },
    sendToLab: { label: 'Send to lab', icon: Truck, onClick: () => {
      const blocked = moveBlocker(album, 'sendToLab')
      if (blocked) return notify(blocked)
      if (!window.confirm(`Send “${album.title}” to the lab? The album is locked once it’s sent.`)) return
      run('sendToLab', 'Sent to the lab')
    } },
  }
  const next = STATUS[album.status].next
  const primary = next && MOVE_UI[next]
  const primaryBlocked = next && moveBlocker(album, next)

  const menu = [
    !docked && !locked && { label: 'Auto design', icon: Sparkle, onSelect: redesign },
    canMove(album, 'reopen') && { label: 'Reopen for edits', icon: ArrowArcLeft, onSelect: () => run('reopen', 'Album is a draft again') },
    { label: 'Duplicate album', icon: Copy, onSelect: () => { const c = api.duplicate(album.id); if (c) { notify(`${c.title} created`); navigate(`/dashboard/albums/${c.id}`) } } },
    null,
    { label: 'Delete album', icon: Trash, danger: true, onSelect: () => {
      if (!window.confirm(`Delete “${album.title}”? Its spreads and client comments are removed for good.`)) return
      api.remove(album.id)
      notify(`${album.title} deleted`)
      navigate('/dashboard/albums')
    } },
  ].filter((x) => x !== false)

  // ← / → between spreads; Delete / Backspace clears the picked frame.
  useEffect(() => {
    const onKey = (e) => {
      if (e.target.closest?.('input, textarea, select, [contenteditable="true"]')) return
      if (e.key === 'ArrowRight') setIdx((i) => Math.min(spreads.length - 1, i + 1))
      else if (e.key === 'ArrowLeft') setIdx((i) => Math.max(0, i - 1))
      else if ((e.key === 'Delete' || e.key === 'Backspace') && sel != null && !locked) clear(sel)
      else return
      e.preventDefault()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const spreadActions = { addSpread: () => addSpread(at), duplicateSpread, moveSpread, deleteSpread }

  // ── Pieces ───────────────────────────────────────────────────────────────
  const header = (
    <header className="flex h-14 shrink-0 items-center gap-2 border-b border-border bg-surface-1 px-2 md:px-3">
      <Link to="/dashboard/albums" aria-label="Back to albums" className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-type-1 transition hover:bg-surface-2 hover:text-type-0">
        <ArrowLeft size={20} />
      </Link>
      <div className="min-w-0 flex-1">
        <div className="flex min-w-0 items-center gap-2">
          <InlineName value={album.title} onSave={(v) => api.update(album.id, { title: v })} limit={LIMITS.title} label="Album title" className="h-8 min-w-0 text-14-m text-type-0" />
          <Tag size="md" tone={STATUS[album.status].tone} className="max-sm:hidden">{STATUS[album.status].label}</Tag>
        </div>
      </div>
      {docked && !locked && <Button variant="outline" size="md" onClick={redesign} icon={Sparkle}>Auto design</Button>}
      {!phone && primary && (
        <Button size="md" onClick={primary.onClick} title={primaryBlocked || undefined}>
          <primary.icon size={16} /> {primary.label}
        </Button>
      )}
      <Menu
        align="end"
        title="Album options"
        trigger={({ toggle, open: o }) => (
          <IconButton variant="clear" size="lg" label="Album options" onClick={toggle} aria-expanded={o} >
            <DotsThree size={20} weight="bold" />
          </IconButton>
        )}
        items={menu}
      />
    </header>
  )

  const banner = locked ? (
    <div className="flex items-center gap-2 rounded-xl bg-surface-2 px-3 py-2 text-12-r text-type-1">
      <Lock size={16} className="shrink-0" />
      {album.status === 'ordered'
        ? `Sent to the lab ${new Date(album.sentAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}. Duplicate the album to make changes.`
        : 'Approved by your client. Reopen it from ⋯ to make changes.'}
    </div>
  ) : album.status === 'review' ? (
    <div className="flex items-center gap-2 rounded-xl bg-warning-bg px-3 py-2 text-12-r text-type-warning">
      <ChatCircle size={16} className="shrink-0" />
      {open ? `${gallery?.client ?? 'Your client'} left ${plural(open, 'comment')} to resolve.` : 'All comments resolved. Mark the album approved when your client signs off.'}
    </div>
  ) : null

  const canvas = (
    <div className={cn('flex min-h-0 min-w-0 flex-col', docked ? 'flex-1 bg-surface-0' : '')}>
      <div className={cn('flex flex-col items-center justify-center gap-3', docked ? 'min-h-0 flex-1 px-6 py-5' : 'px-4 py-4')}>
        {banner && <div className="w-full max-w-[1000px]">{banner}</div>}
        <div className="flex w-full max-w-[1000px] items-center gap-2" style={docked ? { maxWidth: `min(1000px, calc((100svh - ${top + 260}px) * ${spreadRatio(album.size).toFixed(3)} + 96px))` } : undefined}>
          {!phone && <IconButton variant="clear" size="lg" label="Previous spread" disabled={at === 0} onClick={() => setIdx(at - 1)}><CaretLeft size={20} /></IconButton>}
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={spread.id}
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -12 }}
              transition={{ duration: 0.25, ease }}
              className="min-w-0 flex-1 shadow-[0_18px_50px_-20px_rgba(0,0,0,.35)]"
            >
              <Spread spread={spread} size={album.size} byId={byId} interactive locked={locked} selected={sel} onFrame={onFrame} onDropPhoto={place} onSwap={swap} onClear={clear} />
            </motion.div>
          </AnimatePresence>
          {!phone && <IconButton variant="clear" size="lg" label="Next spread" disabled={at === spreads.length - 1} onClick={() => setIdx(at + 1)}><CaretRight size={20} /></IconButton>}
        </div>
        <div className="flex w-full max-w-[1000px] items-center justify-between gap-3 px-1 text-12-r text-type-2">
          <span className="tabular-nums">Spread {at + 1} of {spreads.length} · {LAYOUTS.find((l) => l.id === spread.layout)?.label}</span>
          <span className="truncate text-right">
            {locked ? 'Locked' : sel != null ? 'Frame picked — choose a photo, or press Delete to clear it' : phone ? 'Tap a frame, then a photo' : 'Drag photos onto frames · drag a frame onto another to swap'}
          </span>
        </div>
      </div>
      <SpreadStrip album={album} at={at} byId={byId} onPick={setIdx} onAdd={() => addSpread()} locked={locked} />
    </div>
  )

  const tray = <PhotoTray photos={photos} used={used} onPick={pickPhoto} locked={locked} picked={sel != null} gallery={gallery} />
  const design = <DesignPanel album={album} spread={spread} at={at} locked={locked} editSpread={(fn) => guard() && editSpread(fn)} update={(f) => guard() && api.update(album.id, f)} actions={spreadActions} count={spreads.length} empty={empty} usedCount={used.size} />
  const comments = <CommentsPanel album={album} spread={spread} at={at} onJump={setIdx} api={api} />

  if (docked) {
    return (
      <div className="flex flex-col" style={{ height: `calc(100svh - ${top}px)` }}>
        {header}
        <div className="flex min-h-0 flex-1">
          <aside className="flex w-[264px] shrink-0 flex-col border-r border-border bg-surface-1 xl:w-[300px]">{tray}</aside>
          {canvas}
          <aside className="flex w-[300px] shrink-0 flex-col border-l border-border bg-surface-1 xl:w-[320px]">
            <div className="shrink-0 px-4 pt-3">
              <Segmented options={[{ id: 'design', label: 'Design' }, { id: 'comments', label: open ? `Comments · ${open}` : 'Comments' }]} value={side} onChange={setSide} />
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto px-4">{side === 'design' ? design : comments}</div>
          </aside>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col">
      {header}
      {canvas}
      <div className="sticky z-20 border-b border-border bg-surface-1 px-4 py-3" style={{ top }}>
        <Segmented
          options={[{ id: 'photos', label: 'Photos' }, { id: 'design', label: 'Design' }, { id: 'comments', label: open ? `Comments · ${open}` : 'Comments' }]}
          value={tab}
          onChange={setTab}
        />
      </div>
      <div className="px-4 pb-6">
        {tab === 'photos' && <div className="-mx-4">{tray}</div>}
        {tab === 'design' && design}
        {tab === 'comments' && comments}
      </div>
      {primary && (
        <BottomCTA>
          <Button size="2xl" onClick={primary.onClick}><primary.icon size={20} /> {primary.label}</Button>
        </BottomCTA>
      )}
    </div>
  )
}

/** Thumbnails of every spread, in order. Click to open one; the last tile adds a spread. */
function SpreadStrip({ album, at, byId, onPick, onAdd, locked }) {
  const notes = (id) => album.comments.some((c) => c.spreadId === id && !c.resolved && c.author === 'client')
  return (
    <div className="no-scrollbar flex shrink-0 gap-2 overflow-x-auto border-t border-border bg-surface-1 px-4 py-3">
      {album.spreads.map((s, k) => (
        <button
          key={s.id}
          onClick={() => onPick(k)}
          aria-label={`Spread ${k + 1}`}
          aria-current={k === at ? 'true' : undefined}
          className={cn('group relative w-[104px] shrink-0 rounded-md p-1 text-left transition', k === at ? 'bg-surface-2' : 'hover:bg-surface-2-60')}
        >
          <span className={cn('block overflow-hidden rounded-[3px] ring-1 transition', k === at ? 'ring-2 ring-edge-0' : 'ring-border')}>
            <Spread spread={s} size={album.size} byId={byId} />
          </span>
          <span className="mt-1 flex items-center gap-1 px-0.5 text-11-m tabular-nums text-type-2">
            {k + 1}
            {notes(s.id) && <span className="h-1.5 w-1.5 rounded-full bg-warning" aria-label="Has open comments" />}
          </span>
        </button>
      ))}
      {!locked && (
        <button onClick={onAdd} aria-label="Add spread" className="grid w-[104px] shrink-0 place-items-center rounded-md border border-dashed border-border text-type-2 transition hover:border-edge-2 hover:text-type-0" style={{ minHeight: 60 }}>
          <span className="flex flex-col items-center gap-1 text-11-m"><Plus size={16} /> Add spread</span>
        </button>
      )}
    </div>
  )
}

/** The gallery's photos. Drag onto a frame or tap to place; used photos show how many times. */
function PhotoTray({ photos, used, onPick, locked, picked, gallery }) {
  const [show, setShow] = useState('all')
  const list = show === 'unused' ? photos.filter((p) => !used.has(p.id)) : photos
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="shrink-0 space-y-3 px-4 pb-3 pt-4">
        <div className="flex items-baseline justify-between gap-2">
          <p className="truncate text-13-m text-type-0">{gallery?.title ?? 'Gallery deleted'}</p>
          <p className="shrink-0 text-12-r tabular-nums text-type-3">{used.size} of {photos.length} used</p>
        </div>
        <Segmented options={[{ id: 'all', label: 'All photos' }, { id: 'unused', label: 'Unused' }]} value={show} onChange={setShow} />
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-4">
        {list.length === 0 ? (
          <div className="flex flex-col items-center gap-2 py-10 text-center text-type-3">
            <Images size={24} />
            <p className="text-12-r">{photos.length ? 'Every photo is in the album.' : 'This gallery has no photos yet.'}</p>
          </div>
        ) : (
          <ul className="grid grid-cols-3 gap-1.5 sm:grid-cols-6 lg:grid-cols-3">
            {list.map((p) => {
              const n = used.get(p.id) ?? 0
              return (
                <li key={p.id}>
                  <button
                    type="button"
                    draggable={!locked}
                    onDragStart={(e) => { e.dataTransfer.setData('text/album-photo', p.id); e.dataTransfer.effectAllowed = 'copy' }}
                    onClick={() => onPick(p.id)}
                    aria-label={`${picked ? 'Place' : 'Add'} ${p.name ?? 'photo'}${n ? `, used ${n}×` : ''}`}
                    className={cn('group relative block aspect-square w-full overflow-hidden rounded-md bg-surface-2', locked ? 'cursor-default' : 'cursor-grab active:cursor-grabbing')}
                  >
                    <img src={p.thumb ?? p.src} alt="" loading="lazy" draggable={false} className={cn('h-full w-full object-cover transition', n && 'opacity-50')} />
                    {n > 0 && (
                      <span className="absolute bottom-1 right-1 flex h-4 items-center gap-0.5 rounded-full bg-scrim-70 px-1 text-10-m text-static-white">
                        <Check size={12} weight="bold" />{n > 1 && n}
                      </span>
                    )}
                    <span className="pointer-events-none absolute inset-0 bg-transparent transition group-hover:bg-scrim-10" />
                  </button>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </div>
  )
}

/** The current spread's layout and background, spread actions, and the album's size and cover. */
function DesignPanel({ album, spread, at, locked, editSpread, update, actions, count, empty, usedCount }) {
  return (
    <div className={cn(locked && 'pointer-events-none opacity-50')} aria-disabled={locked || undefined}>
      <Section title={`Spread ${at + 1} layout`} hint="Photos that don’t fit the new layout are taken out.">
        <div className="grid grid-cols-2 gap-2">
          {LAYOUTS.map((l) => {
            const on = l.id === spread.layout
            return (
              <button key={l.id} onClick={() => editSpread((s) => relayout(s, l.id))} aria-pressed={on} className="group flex flex-col gap-1.5 text-left">
                <LayoutThumb layout={l} active={on} />
                <span className={cn('text-12-m', on ? 'text-type-0' : 'text-type-2 group-hover:text-type-0')}>{l.label}</span>
              </button>
            )
          })}
        </div>
      </Section>
      <Section title="Background">
        <div role="radiogroup" aria-label="Background" className="grid grid-cols-3 gap-2">
          {BACKGROUNDS.map((b) => (
            <button key={b.id} role="radio" aria-checked={spread.bg === b.id} onClick={() => editSpread((s) => ({ ...s, bg: b.id }))} className="group flex flex-col items-center gap-1.5">
              <span className={cn('h-9 w-full rounded-lg ring-1 ring-inset ring-scrim-10', bgClass(b.id), spread.bg === b.id ? 'outline outline-2 outline-offset-2 outline-edge-0' : 'group-hover:ring-scrim-20')} />
              <span className={cn('text-12-m', spread.bg === b.id ? 'text-type-0' : 'text-type-2')}>{b.label}</span>
            </button>
          ))}
        </div>
      </Section>
      <Section title="Spread">
        <div className="grid grid-cols-2 gap-2">
          <Button variant="outline" size="md" onClick={actions.addSpread} disabled={count >= LIMITS.spreads} icon={Plus}>Add after</Button>
          <Button variant="outline" size="md" onClick={actions.duplicateSpread} disabled={count >= LIMITS.spreads} icon={Copy}>Duplicate</Button>
          <Button variant="outline" size="md" onClick={() => actions.moveSpread(-1)} disabled={at === 0} icon={CaretLeft}>Move left</Button>
          <Button variant="outline" size="md" onClick={() => actions.moveSpread(1)} disabled={at === count - 1} icon={CaretRight} iconPosition="right">Move right</Button>
        </div>
        <Button variant="ghost" size="md" className="w-full text-type-error" onClick={actions.deleteSpread} disabled={count < 2} icon={Trash}>Delete spread</Button>
      </Section>
      <Section title="Album" hint={`${plural(count, 'spread')} · ${count * 2} pages · ${plural(usedCount, 'photo')}${empty ? ` · ${plural(empty, 'empty frame')}` : ''}`}>
        <div>
          <p className="mb-1.5 text-13-m text-type-0">Page size</p>
          <Select size="sm" corner="rounded" variant="subtle" label="Page size" value={album.size} onChange={(v) => update({ size: v })} options={SIZES.map((s) => ({ value: s.id, label: s.label }))} className="w-full" />
        </div>
        <div>
          <p className="mb-1.5 text-13-m text-type-0">Cover</p>
          <Select size="sm" corner="rounded" variant="subtle" label="Cover" value={album.cover} onChange={(v) => update({ cover: v })} options={COVERS.map((c) => ({ value: c.id, label: c.label }))} className="w-full" />
        </div>
      </Section>
    </div>
  )
}

/** Client comments on the current spread (resolve / reopen), your own notes, and jumps to other spreads with comments. */
function CommentsPanel({ album, spread, at, onJump, api }) {
  const [text, setText] = useState('')
  const here = album.comments.filter((c) => c.spreadId === spread.id)
  const others = album.spreads
    .map((s, k) => ({ k, n: album.comments.filter((c) => c.spreadId === s.id && !c.resolved && c.author === 'client').length }))
    .filter((x) => x.n && x.k !== at)

  const setComments = (fn) => api.patch(album.id, (a) => ({ ...a, comments: fn(a.comments) }))
  const toggle = (id) => setComments((l) => l.map((c) => (c.id === id ? { ...c, resolved: !c.resolved } : c)))
  const add = (e) => {
    e.preventDefault()
    const t = text.trim()
    if (!t) return
    setComments((l) => [...l, { id: uid(), spreadId: spread.id, author: 'you', text: t.slice(0, LIMITS.comment), at: Date.now(), resolved: false }])
    setText('')
  }

  return (
    <div className="py-4">
      {album.status === 'draft' && !album.comments.length && (
        <p className="mb-4 rounded-xl bg-surface-2 px-3 py-2.5 text-12-r-p text-type-2">
          Send the album for review and your client can comment on each spread. Their comments show up here.
        </p>
      )}
      <p className="text-11-sb uppercase text-type-2">Spread {at + 1}</p>
      {here.length === 0 ? (
        <p className="mt-2 text-13-r text-type-3">No comments on this spread.</p>
      ) : (
        <ul className="mt-3 space-y-2">
          {here.map((c) => (
            <li key={c.id} className={cn('rounded-xl border border-border p-3 transition', c.resolved && 'opacity-60')}>
              <div className="flex items-center gap-2">
                <span className={cn('grid h-6 w-6 shrink-0 place-items-center rounded-full text-11-sb', c.author === 'client' ? 'bg-warning-bg text-type-warning' : 'bg-primary text-primary-foreground')}>
                  {c.author === 'client' ? 'C' : 'Y'}
                </span>
                <span className="flex-1 text-12-m text-type-0">{c.author === 'client' ? 'Client' : 'You'}</span>
                <span className="text-11-r text-type-3">{new Date(c.at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
              </div>
              <p className={cn('mt-2 text-13-r-p text-type-1', c.resolved && 'line-through')}>{c.text}</p>
              {c.author === 'client' && (
                <button onClick={() => toggle(c.id)} className="mt-2 flex items-center gap-1 text-12-m text-type-2 transition hover:text-type-0">
                  {c.resolved ? <><ArrowArcLeft size={12} /> Reopen</> : <><Check size={12} /> Resolve</>}
                </button>
              )}
            </li>
          ))}
        </ul>
      )}

      <form onSubmit={add} className="mt-4 flex gap-2">
        <input
          value={text}
          onChange={(e) => setText(e.target.value.slice(0, LIMITS.comment))}
          placeholder="Add a note to this spread"
          aria-label="Add a note to this spread"
          className="h-9 min-w-0 flex-1 rounded-lg border border-input bg-surface-0 px-3 text-13-r text-type-0 outline-none transition placeholder:text-type-3 focus:border-edge-0"
        />
        <Button size="md" type="submit" disabled={!text.trim()} className="h-9">Add</Button>
      </form>

      {others.length > 0 && (
        <div className="mt-6 border-t border-border pt-4">
          <p className="text-11-sb uppercase text-type-2">Other spreads to check</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {others.map(({ k, n }) => (
              <button key={k} onClick={() => onJump(k)} className="flex h-8 items-center gap-1.5 rounded-full bg-surface-2 px-3 text-12-m text-type-1 transition hover:text-type-0">
                <SquaresFour size={12} /> Spread {k + 1} <span className="tabular-nums text-type-warning">{n}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
