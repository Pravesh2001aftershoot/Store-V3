import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, Navigate, useLocation, useNavigate, useParams } from 'react-router-dom'
import { Reorder, motion, useDragControls } from 'framer-motion'
import { ArrowDown, ArrowLeft, ArrowUp, CaretDown, Copy, DesktopTower, DeviceMobile, DotsSixVertical, DotsThree, DownloadSimple, Eye, EyeSlash, FileHtml, Moon, PencilSimple, Plus, Printer, SidebarSimple, Sun, Trash } from '@phosphor-icons/react'
import { cn } from '../../lib/utils'
import { notify } from '../../gallery/lib/actions'
import EditorPane from '../../gallery/templates/editor/EditorPane'
import { Segmented } from '../../gallery/templates/cover/controls'
import { BottomCTA, Button, Field, IconButton, Menu, Section, Swatches, Switch, Badge, Tooltip } from '../../components/ui'
import { InlineName } from '../components/InlineName'
import { ease } from '../components/ui'
import { useDocked, useTopOffset } from '../lib/hooks'
import BlockFields from './BlockFields'
import { EmailFrame } from './EmailPreview'
import { B, BLOCK_KINDS, BLOCK_LABELS, cloneBlock, createBlock, summary } from './core/blocks'
import { ACCENTS, BUTTON_SHAPES, FONT_PAIRS } from './core/tokens'
import { useEmailBrand, useEmailDrafts } from './emails'
import { createDoc } from './core/doc'
import { copyHtml, downloadHtml, printEmail } from './exportEmail'
import { TRIGGER_PURPOSES, purposeLabel, templateById } from './templates'

/**
 * Route `/dashboard/emails/:id` — `id` is a template (a new email) or a saved email. The email is saved on its
 * first edit and the address then swaps to the saved email's id; `key` is held through that swap so the editor
 * (and the field being typed in) isn't remounted.
 */
export default function EmailEditorRoute() {
  const { id } = useParams()
  const { state } = useLocation()
  const { drafts } = useEmailDrafts()
  const key = useRef(id)
  if (!state?.keep) key.current = id
  const initial = useMemo(() => drafts.find((d) => d.id === key.current) ?? createDoc(key.current), [key.current]) // eslint-disable-line react-hooks/exhaustive-deps
  if (!initial) return <Navigate to="/dashboard/emails" replace />
  return <EmailEditor key={key.current} initial={initial} isNew={!drafts.some((d) => d.id === initial.id)} />
}

/**
 * Email editor, laid out like the gallery's Design step: a live preview with its toolbar, and the editor docked
 * on the right in `EditorPane` (tabs: Content, Brand). Content is the subject, preheader and the blocks; Brand
 * is the studio's kit, shared by every email. Clicking a block in the preview opens it in the panel. Narrower
 * than 960px: a full-width preview, and the editor opens as the gallery's bottom sheet from "Edit email".
 */
function EmailEditor({ initial, isNew }) {
  const docked = useDocked()
  const top = useTopOffset()
  const navigate = useNavigate()
  const { brand, setBrand } = useEmailBrand()
  const { upsert } = useEmailDrafts()
  const [doc, setDoc] = useState(initial)
  const saved = useRef(!isNew)
  const [tab, setTab] = useState('content')
  const [selected, setSelected] = useState(null)
  const [device, setDevice] = useState('desktop')
  const [panel, setPanel] = useState(true)
  const [sheet, setSheet] = useState(false)
  const [peek, setPeek] = useState(false)

  // Every edit saves. The first one makes the email a saved email and moves the address to it.
  const change = (patch) => {
    const next = { ...doc, ...(typeof patch === 'function' ? patch(doc) : patch) }
    setDoc(next)
    upsert(next)
    if (!saved.current) {
      saved.current = true
      navigate(`/dashboard/emails/${next.id}`, { replace: true, state: { keep: true } })
    }
  }
  const setBlocks = (fn) => change((d) => ({ blocks: fn(d.blocks) }))
  const patchBlock = (id, patch) => setBlocks((bs) => bs.map((b) => (b.id === id ? { ...b, ...patch } : b)))

  const pick = (id) => { setTab('content'); setSelected(id); setPanel(true); if (!docked) { setSheet(true); setPeek(false) } }

  const template = templateById(doc.templateId)
  const reset = () => {
    if (!template || !window.confirm('Reset this email to the template? Your changes to its content are lost.')) return
    change({ subject: template.subject, preheader: template.preheader, blocks: template.blocks() })
    setSelected(null)
    notify('Email reset')
  }

  const exportItems = [
    { label: 'Download HTML', icon: FileHtml, hint: 'Paste it into your email service', onSelect: () => { downloadHtml(doc, brand); notify('HTML downloaded') } },
    { label: 'Copy HTML', icon: Copy, onSelect: async () => notify((await copyHtml(doc, brand)) ? 'HTML copied' : 'Couldn’t copy. Download it instead') },
    { label: 'Print or save as PDF', icon: Printer, onSelect: () => printEmail(doc, brand) },
  ]

  const toolbar = (
    <div className="flex h-14 shrink-0 items-center gap-2 border-b-(length:--stroke) border-(color:--ui--border-dash-preview-toolbar) bg-(--ui--surface-dash-preview-toolbar) px-3">
      <IconButton variant="clear" size="sm" label="Back to email editor" onClick={() => navigate('/dashboard/emails')}><ArrowLeft size={16} /></IconButton>
      <div className="min-w-0 flex-1 text-14-m">
        <InlineName value={doc.name} onSave={(name) => change({ name })} label="Email name" limit={60} />
      </div>
      <Badge tone="muted" size="md" className="max-sm:hidden">{purposeLabel(doc.purpose)}</Badge>
      {docked && (
        <div className="w-[132px] shrink-0">
          <Segmented options={[{ id: 'desktop', label: 'Desktop', icon: DesktopTower }, { id: 'phone', label: 'Phone', icon: DeviceMobile }]} value={device} onChange={setDevice} />
        </div>
      )}
      <IconButton variant="clear" size="sm" label={doc.theme === 'dark' ? 'Light email' : 'Dark email'} aria-pressed={doc.theme === 'dark'} onClick={() => change({ theme: doc.theme === 'dark' ? 'light' : 'dark' })}>
        {doc.theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
      </IconButton>
      <Menu align="end" title="Export" variant="outline" size="sm" label="Export" items={exportItems} />
      {docked && (
        <IconButton variant="clear" size="sm" label={panel ? 'Hide editor panel' : 'Show editor panel'} aria-pressed={panel} onClick={() => setPanel((v) => !v)}>
          <SidebarSimple size={16} weight={panel ? 'fill' : 'regular'} className="-scale-x-100" />
        </IconButton>
      )}
    </div>
  )

  const stage = (
    <div className="min-h-0 flex-1 overflow-y-auto">
      <div className={cn('mx-auto', docked ? 'px-6 py-6' : 'px-0 py-0')} style={{ maxWidth: docked ? (device === 'phone' ? 438 : 712) : undefined }}>
        <div className={cn('overflow-hidden bg-(--ui--surface-dash-preview-page)', docked && 'rounded-xl shadow-[0_1px_2px_rgba(0,0,0,.06),0_24px_60px_-30px_rgba(0,0,0,.35)] ring-(length:--stroke) ring-(color:--ui--ring-dash-preview-page)')}>
          <EmailFrame doc={doc} brand={brand} selectedId={selected} onSelect={pick} width="100%" />
        </div>
      </div>
    </div>
  )

  const editor = (
    <EditorPane
      open={docked || sheet}
      inline={docked}
      modal={false}
      phone={!docked}
      peek={peek}
      onPeek={setPeek}
      onClose={docked ? undefined : () => setSheet(false)}
      title="Edit email"
      previewLabel="Preview email"
      tabs={[{ id: 'content', label: 'Content' }, { id: 'brand', label: 'Brand' }]}
      tab={tab}
      onTab={setTab}
      resetLabel="Reset email"
      onReset={template ? reset : undefined}
    >
      {tab === 'content'
        ? <ContentTab doc={doc} change={change} selected={selected} setSelected={setSelected} setBlocks={setBlocks} patchBlock={patchBlock} />
        : <BrandTab brand={brand} setBrand={setBrand} />}
    </EditorPane>
  )

  if (docked) {
    return (
      <div className="flex" style={{ height: `calc(100svh - ${top}px)` }}>
        <div className="flex min-w-0 flex-1 flex-col bg-(--ui--surface-dash-preview)">
          {toolbar}
          {stage}
        </div>
        <motion.div className="shrink-0 overflow-hidden" initial={false} animate={{ width: panel ? 'auto' : 0 }} transition={{ duration: 0.3, ease }} aria-hidden={!panel || undefined} inert={!panel || undefined}>
          <aside className="flex h-full w-[380px] flex-col border-l border-border bg-surface-1 xl:w-[400px]">{editor}</aside>
        </motion.div>
      </div>
    )
  }

  return (
    <div className="flex flex-col bg-(--ui--surface-dash-preview)" style={{ height: `calc(100svh - ${top}px)` }}>
      {toolbar}
      {stage}
      {!sheet && <BottomCTA><Button size="2xl" icon={PencilSimple} onClick={() => { setSheet(true); setPeek(false) }}>Edit email</Button></BottomCTA>}
      {editor}
    </div>
  )
}

// ── Content ─────────────────────────────────────────────────────────────────

function ContentTab({ doc, change, selected, setSelected, setBlocks, patchBlock }) {
  const move = (i, d) => setBlocks((bs) => { const next = bs.slice(); const [b] = next.splice(i, 1); next.splice(i + d, 0, b); return next })
  // Drag a block by its grip to move it; the preview follows. Move up / down in the ⋯ menu does the same without dragging.
  const reorder = (ids) => setBlocks((bs) => ids.map((id) => bs.find((b) => b.id === id)))
  const add = (kind) => {
    const b = createBlock(kind)
    setBlocks((bs) => { const at = bs.findIndex((x) => x.id === selected); return at < 0 ? [...bs.slice(0, bs.length && bs[bs.length - 1].kind === 'footer' ? -1 : bs.length), b, ...bs.slice(bs.length && bs[bs.length - 1].kind === 'footer' ? -1 : bs.length)] : [...bs.slice(0, at + 1), b, ...bs.slice(at + 1)] })
    setSelected(b.id)
  }
  return (
    <div>
      <Section title="Message" hint={TRIGGER_PURPOSES.includes(doc.purpose) && doc.trigger ? `${doc.purpose === 'campaign' ? 'Send' : 'Sends'}: ${doc.trigger}. For your reference only; it isn’t in the email.` : undefined}>
        <Field size="md" label="Subject" value={doc.subject} onChange={(e) => change({ subject: e.target.value })} limit={120} placeholder="What the inbox shows" />
        <Field size="md" label="Preheader" value={doc.preheader} onChange={(e) => change({ preheader: e.target.value })} limit={140} placeholder="The line after the subject" hint="Shown beside the subject in most inboxes." />
      </Section>
      <Section title="Blocks" hint="Click a block here or in the preview to edit it.">
        {doc.blocks.length === 0 && <p className="text-center text-13-r text-type-2">No blocks yet. Add one below.</p>}
        <Reorder.Group axis="y" values={doc.blocks.map((b) => b.id)} onReorder={reorder} className="space-y-2">
          {doc.blocks.map((b, i) => (
            <BlockRow
              key={b.id}
              block={b}
              open={selected === b.id}
              onToggle={() => setSelected(selected === b.id ? null : b.id)}
              set={(patch) => patchBlock(b.id, patch)}
              menu={[
                { label: b.hidden ? 'Show in email' : 'Hide from email', icon: b.hidden ? Eye : EyeSlash, onSelect: () => patchBlock(b.id, { hidden: !b.hidden }) },
                { label: 'Move up', icon: ArrowUp, disabled: i === 0, onSelect: () => move(i, -1) },
                { label: 'Move down', icon: ArrowDown, disabled: i === doc.blocks.length - 1, onSelect: () => move(i, 1) },
                { label: 'Duplicate', icon: Copy, onSelect: () => setBlocks((bs) => { const c = cloneBlock(b); const next = bs.slice(); next.splice(i + 1, 0, c); return next }) },
                null,
                { label: 'Delete', icon: Trash, danger: true, onSelect: () => { setBlocks((bs) => bs.filter((x) => x.id !== b.id)); if (selected === b.id) setSelected(null) } },
              ]}
            />
          ))}
        </Reorder.Group>
        <Menu title="Add block" label="Add block" variant="outline" size="md" items={BLOCK_KINDS.map((k) => ({ label: BLOCK_LABELS[k], onSelect: () => add(k) }))} className="max-sm:w-full" />
      </Section>
    </div>
  )
}

function BlockRow({ block: b, open, onToggle, set, menu }) {
  const ref = useRef(null)
  const controls = useDragControls()
  useEffect(() => { if (open) ref.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }) }, [open])
  return (
    <Reorder.Item
      ref={ref}
      value={b.id}
      dragListener={false}
      dragControls={controls}
      whileDrag={{ scale: 1.01, boxShadow: '0 20px 40px -20px rgba(0,0,0,.35)', zIndex: 10 }}
      className={cn('relative rounded-xl border bg-surface-1 transition-colors', open ? 'border-edge-0' : 'border-border')}
    >
      <div className="flex items-center gap-1 pr-1">
        <button
          type="button"
          onPointerDown={(e) => controls.start(e)}
          aria-label={`Drag ${BLOCK_LABELS[b.kind]} to reorder`}
          className="ml-1 grid h-9 w-6 shrink-0 cursor-grab touch-none place-items-center rounded-md text-type-3 transition hover:bg-surface-2 hover:text-type-0 active:cursor-grabbing"
        >
          <DotsSixVertical size={16} weight="bold" />
          <Tooltip title="Drag to reorder" />
        </button>
        <button type="button" onClick={onToggle} aria-expanded={open} className={cn('flex min-w-0 flex-1 items-center gap-2 rounded-xl py-2.5 pl-1 text-left', b.hidden && 'opacity-50')}>
          <span className="min-w-0 flex-1">
            <span className="block text-13-m text-type-0">{BLOCK_LABELS[b.kind]}{b.hidden && <span className="ml-2 text-12-r text-type-3">Hidden</span>}</span>
            <span className="block truncate text-12-r text-type-2">{summary(b)}</span>
          </span>
          <CaretDown size={14} className={cn('shrink-0 text-type-3 transition-transform duration-300', open && 'rotate-180')} />
        </button>
        <Menu
          align="end"
          title={`${BLOCK_LABELS[b.kind]} options`}
          items={menu}
          trigger={({ toggle, open: o }) => <IconButton variant="ghost" size="sm" icon={DotsThree} label={`${BLOCK_LABELS[b.kind]} options`} aria-expanded={o} onClick={toggle} />}
        />
      </div>
      {open && <div className="border-t border-border px-3 pb-4 pt-3"><BlockFields block={b} set={set} /></div>}
    </Reorder.Item>
  )
}

// ── Brand ───────────────────────────────────────────────────────────────────

function BrandTab({ brand, setBrand }) {
  return (
    <div>
      <Section title="Studio" hint="Applied to every email, in the header and footer.">
        <Field size="md" label="Studio name" value={brand.name} onChange={(e) => setBrand({ name: e.target.value })} limit={40} />
        <Field size="md" label="Address" value={brand.address} onChange={(e) => setBrand({ address: e.target.value })} limit={120} placeholder="Shown in the footer" />
        <div className="flex items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-13-m text-type-0">Logo mark</p>
            <p className="text-12-r text-type-2">A round monogram before the studio name.</p>
          </div>
          <Switch checked={brand.showLogo} onChange={(v) => setBrand({ showLogo: v })} label="Logo mark" />
        </div>
      </Section>
      <Section title="Colour" hint="Buttons, links and the quote bar. The illustrations keep their own colours.">
        <Swatches label="Accent" options={ACCENTS.map((a) => ({ id: a.id, label: a.label, bg: a.light.fill }))} value={brand.accent} onChange={(v) => setBrand({ accent: v })} columns={3} />
      </Section>
      <Section title="Type and buttons">
        <Segmented label="Fonts" options={FONT_PAIRS.map((f) => ({ id: f.id, label: f.label, hint: f.hint }))} value={brand.fonts} onChange={(v) => setBrand({ fonts: v })} />
        <Segmented label="Button shape" options={BUTTON_SHAPES.map((s) => ({ id: s.id, label: s.label }))} value={brand.buttonShape} onChange={(v) => setBrand({ buttonShape: v })} />
      </Section>
    </div>
  )
}
