import { useEffect, useState } from 'react'
import { Link, Navigate, useParams, useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, FileText, Panorama, Rows, Signature, SidebarSimple, SquaresFour, Stamp, TextAa } from '@phosphor-icons/react'
import { cn } from '../../lib/utils'
import { IconButton, Tooltip } from '../../components/ui'
import { ease } from '../components/ui'
import PreviewFrame from '../components/PreviewFrame'
import { useDocked, usePhone, useTopOffset } from '../lib/hooks'
import { GalleryProvider, galleryPath } from '../../data/galleries'
import { kitScope, pushKitTemplate, useBrandKits, watchKitTemplate } from '../../data/brandKits'
import { useGalleryData } from '../../gallery/lib/useGalleryData'
import { useGalleryWorkspace } from '../gallery/useGalleryWorkspace'
import CoverEditor from '../../gallery/templates/cover/CoverEditor'
import FooterEditor from '../../gallery/templates/footer/FooterEditor'
import SectionEditor from '../../gallery/templates/set-header/SectionEditor'
import GridEditor from '../gallery/GridEditor'
import { notify } from '../../gallery/lib/actions'
import { LogoEditor, TermsEditor, WatermarkEditor } from './KitEditors'

/**
 * The parts of a brand kit. Logo, Watermark and Terms are the kit's own; Cover, Grid, Collection headings and Footer are the
 * gallery template — the same editors a gallery's Design step has, saved to the kit. `target` is the
 * part of the client gallery the preview scrolls to.
 */
export const PARTS = [
  { id: 'logo', title: 'Logo', icon: Signature, target: 'cover', detail: (k) => (k.logo.mode === 'text' ? 'Text logo' : [k.logo.dark && 'dark', k.logo.light && 'light'].filter(Boolean).join(' + ') || 'Studio logo') },
  { id: 'watermark', title: 'Watermark', icon: Stamp, target: 'grid', detail: (k) => (k.watermark.on ? `${k.watermark.kind === 'image' ? 'Image' : 'Text'} · ${k.watermark.opacity}%` : 'Off') },
  { id: 'terms', title: 'Terms & conditions', icon: FileText, target: 'footer', detail: (k) => (k.terms.on ? 'Shown in the footer' : 'Off') },
  { id: 'cover', title: 'Cover', icon: Panorama, target: 'cover', detail: () => 'Style, layout, text' },
  { id: 'grid', title: 'Grid', icon: SquaresFour, target: 'grid', detail: () => 'Arrangement, size, spacing' },
  { id: 'headings', title: 'Collection headings', icon: TextAa, target: 'section', detail: () => 'Template, type, details' },
  { id: 'footer', title: 'Footer', icon: Rows, target: 'footer', detail: () => 'Template, content, socials' },
]
const PART_IDS = PARTS.map((p) => p.id)
const BRAND = PARTS.slice(0, 3)
const TEMPLATE = PARTS.slice(3)

/**
 * Brand kit editor (`/dashboard/brand-kit/:kitId`) — one kit's settings: Logo (light and dark images, or a
 * text logo, and its size), Watermark, Terms & conditions and a gallery template (cover style, grid style,
 * footer). Built like the gallery's Design step: a live preview of a sample gallery wearing the kit, the
 * picked part's editor docked on its right and an icon rail of parts at the far right (`?part=`). The
 * sidebar is hidden; the preview toolbar starts with ← back to the Brand kit home and the kit's name.
 * Making, renaming, duplicating, defaulting and deleting kits is on the home (`BrandKitsPage`).
 * Narrower than 960px the editors open as bottom sheets over a full-width preview, with the parts as chips.
 */
export default function BrandKitTab() {
  const { kitId } = useParams()
  const brand = useBrandKits()
  const [params, setParams] = useSearchParams()
  const kit = brand.kits.find((k) => k.id === kitId)
  if (!kit) return <Navigate to="/dashboard/brand-kit" replace />
  return (
    <GalleryProvider id={kitScope(kit.id)}>
      <Workspace key={kit.id} kit={kit} brand={brand} params={params} setParams={setParams} />
    </GalleryProvider>
  )
}

function Workspace({ kit, brand, params, setParams }) {
  const docked = useDocked()
  const phone = usePhone()
  const top = useTopOffset()
  const data = useGalleryData(kitScope(kit.id))
  const ws = useGalleryWorkspace(data)
  const onEdit = (area, patch) => brand.edit(kit.id, area, patch)

  // Editing the kit's cover, grid, headings or footer reaches every gallery on the kit.
  useEffect(() => watchKitTemplate(kit.id, () => pushKitTemplate(kit.id)), [kit.id])
  // Storage full while saving a logo or watermark image.
  useEffect(() => {
    const full = () => notify('Couldn’t save: this browser’s storage is full. Try a smaller image.')
    window.addEventListener('store-v3:brand-kit-full', full)
    return () => window.removeEventListener('store-v3:brand-kit-full', full)
  }, [])

  const picked = PART_IDS.includes(params.get('part')) ? params.get('part') : null
  const setEditing = (id) => setParams((prev) => {
    const next = new URLSearchParams(prev)
    if (id) next.set('part', id); else next.delete('part')
    return next
  }, { replace: true })
  // Docked, one editor is always open (Logo to start); as a sheet, none until a part is picked.
  const editing = docked ? picked ?? 'logo' : picked
  const [peek, setPeek] = useState(false)
  useEffect(() => { setPeek(false) }, [editing])
  const [heading, setHeading] = useState(ws.sections[0]?.title)
  useEffect(() => {
    if (!ws.sections.some((s) => s.title === heading)) setHeading(ws.sections[0]?.title)
  }, [ws.sections, heading])
  const [panel, setPanel] = useState(true)
  useEffect(() => { setPanel(true) }, [picked])

  const part = PARTS.find((p) => p.id === editing)?.target ?? 'cover'
  const target = part === 'section' ? (heading ? `section:${heading}` : 'grid') : part
  const shared = { onClose: docked ? undefined : () => setEditing(null), phone: !docked, peek, onPeek: setPeek, inline: docked }

  const back = (
    <Link to="/dashboard/brand-kit" aria-label="Back to brand kits" className="flex min-w-0 items-center gap-2 rounded-lg text-type-2 transition hover:text-type-0">
      <ArrowLeft size={16} className="shrink-0" />
      <span className="truncate text-14-m text-type-0">{kit.name}</span>
    </Link>
  )

  const editors = (
    <>
      <LogoEditor {...shared} open={editing === 'logo'} kit={kit} onEdit={onEdit} />
      <WatermarkEditor {...shared} open={editing === 'watermark'} kit={kit} onEdit={onEdit} photo={ws.media.photo} />
      <TermsEditor {...shared} open={editing === 'terms'} kit={kit} onEdit={onEdit} />
      <CoverEditor {...shared} open={editing === 'cover'} gallery={ws.gallery} photo={ws.media.photo} cover={ws.cover} media={ws.media} photos={ws.photos} collections={ws.sections.map((s) => s.title)} />
      <GridEditor {...shared} open={editing === 'grid'} grid={ws.grid} setGrid={ws.setGrid} resetGrid={ws.resetGrid} />
      <SectionEditor open={editing === 'headings'} onClose={shared.onClose} inline={docked} collection={heading} onCollection={setHeading} sections={ws.sections} headings={ws.headings} photos={ws.photos} cover={ws.cover.config} />
      <FooterEditor {...shared} open={editing === 'footer'} gallery={ws.gallery} footer={ws.footer} photo={ws.footerPhoto} photos={ws.photos} />
    </>
  )

  if (docked) {
    return (
      <div className="flex" style={{ height: `calc(100svh - ${top}px)` }}>
        <PreviewFrame
          src={galleryPath(kitScope(kit.id))}
          target={target}
          label="Brand kit preview"
          heading={back}
          actions={
            <>
              <IconButton variant="clear" size="sm" label={panel ? 'Hide editor panel' : 'Show editor panel'} aria-pressed={panel} onClick={() => setPanel((v) => !v)}>
                <SidebarSimple size={16} weight={panel ? 'fill' : 'regular'} className="-scale-x-100" />
              </IconButton>
            </>
          }
          className="min-w-0 flex-1"
        />
        <motion.div
          className="shrink-0 overflow-hidden"
          initial={false}
          animate={{ width: panel ? 'auto' : 0 }}
          transition={{ duration: 0.3, ease }}
          aria-hidden={!panel || undefined}
          inert={!panel || undefined}
        >
          <aside className="flex h-full w-[380px] flex-col border-l border-border bg-surface-1 xl:w-[400px]">{editors}</aside>
        </motion.div>
        <PartsRail kit={kit} part={editing} onPick={setEditing} />
      </div>
    )
  }

  return (
    <div className="flex flex-col" style={{ height: `calc(100svh - ${top}px)` }}>
      <div className="flex shrink-0 items-center gap-2 border-b border-border bg-surface-1 px-4 py-3">
        {back}
      </div>
      <div className="no-scrollbar flex shrink-0 gap-2 overflow-x-auto border-b border-border bg-surface-1 px-4 py-3">
        {PARTS.map((p) => (
          <button
            key={p.id}
            onClick={() => setEditing(p.id)}
            className={cn('flex h-9 shrink-0 items-center gap-2 rounded-full pl-1.5 pr-3.5 text-13-m transition', editing === p.id ? 'bg-primary text-primary-foreground' : 'bg-surface-2 text-type-1 hover:text-type-0')}
          >
            <span className="grid h-6 w-6 place-items-center rounded-full bg-surface-1 text-type-0"><p.icon size={16} /></span>
            {p.title}
          </button>
        ))}
      </div>
      <PreviewFrame src={galleryPath(kitScope(kit.id))} target={target} fit={phone} label="Brand kit preview" className="min-h-0 flex-1" />
      {editors}
    </div>
  )
}

/** Docked only: the icon rail on the right edge — the kit's own parts, a divider, then the gallery template's. */
function PartsRail({ kit, part, onPick }) {
  const link = (p) => {
    const on = p.id === part
    return (
      <li key={p.id}>
        <button
          onClick={() => onPick(p.id)}
          aria-label={p.title}
          aria-current={on ? 'true' : undefined}
          className={cn('group relative grid h-11 w-11 place-items-center rounded-xl transition-colors', on ? 'text-type-0' : 'text-type-2 hover:bg-surface-2 hover:text-type-0')}
        >
          {on && <motion.span layoutId="brand-part" className="absolute inset-0 rounded-xl bg-surface-2" transition={{ duration: 0.3, ease }} />}
          <p.icon size={20} weight={on ? 'fill' : 'regular'} className="relative" />
          <Tooltip side="left" title={p.title} detail={p.detail(kit)} />
        </button>
      </li>
    )
  }
  return (
    <nav aria-label="Brand kit parts" className="w-16 shrink-0 border-l border-border bg-surface-1">
      <ul className="flex flex-col items-center gap-2 py-3">
        {BRAND.map(link)}
        <li aria-hidden className="block h-px w-8 bg-border" />
        {TEMPLATE.map(link)}
      </ul>
    </nav>
  )
}
