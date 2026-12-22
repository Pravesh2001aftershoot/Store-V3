import { useEffect, useState } from 'react'
import { Link, Navigate, useParams, useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, FileText, ShareNetwork, Signature, SidebarSimple, Stamp } from '@phosphor-icons/react'
import { Chip, IconButton } from '../../components/ui'
import { ease } from '../components/ui'
import PreviewFrame from '../components/PreviewFrame'
import PartsRail from '../components/PartsRail'
import { useDocked, usePhone, useTopOffset } from '../lib/hooks'
import { GalleryProvider, galleryPath } from '../../data/galleries'
import { kitScope, useBrandKits } from '../../data/brandKits'
import { useGalleryData } from '../../gallery/lib/useGalleryData'
import { useGalleryWorkspace } from '../gallery/useGalleryWorkspace'
import { notify } from '../../gallery/lib/actions'
import { LogoEditor, SocialsEditor, TermsEditor, WatermarkEditor } from './KitEditors'

/**
 * The parts of a brand kit: Logo, Watermark, Terms & conditions and Social links. `target` is the part of the client gallery the
 * preview scrolls to.
 */
function socialsDetail(k) {
  if (!k.socials) return 'From your profile'
  const n = k.socials.filter((s) => s.value.trim()).length
  return n ? `${n} filled in` : 'None yet'
}

export const PARTS = [
  { id: 'logo', title: 'Logo', icon: Signature, target: 'cover', detail: (k) => (k.logo.mode === 'text' ? 'Text logo' : [k.logo.dark && 'dark', k.logo.light && 'light'].filter(Boolean).join(' + ') || 'Studio logo') },
  { id: 'watermark', title: 'Watermark', icon: Stamp, target: 'grid', detail: (k) => (k.watermark.on ? `${k.watermark.kind === 'image' ? 'Image' : 'Text'} · ${k.watermark.opacity}%` : 'Off') },
  { id: 'terms', title: 'Terms & conditions', icon: FileText, target: 'footer', detail: (k) => (k.terms.on ? 'Shown in the footer' : 'Off') },
  { id: 'socials', title: 'Social links', icon: ShareNetwork, target: 'footer', detail: socialsDetail },
]
const PART_IDS = PARTS.map((p) => p.id)

/**
 * Brand kit editor (`/dashboard/brand-kit/:kitId`) — one kit's settings: Logo (light and dark images, or a
 * text logo, and its size), Watermark, Terms & conditions and Social links (the footer's socials in galleries on the kit). Built like the gallery's Design step: a live preview of a sample gallery wearing the kit, the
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
  const [panel, setPanel] = useState(true)
  useEffect(() => { setPanel(true) }, [picked])

  const target = PARTS.find((p) => p.id === editing)?.target ?? 'cover'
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
      <SocialsEditor {...shared} open={editing === 'socials'} kit={kit} onEdit={onEdit} />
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
        <PartsRail
          label="Brand kit parts"
          layoutId="brand-part"
          groups={[PARTS.map((p) => ({ ...p, detail: p.detail(kit) }))]}
          part={editing}
          onPick={setEditing}
        />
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
          <Chip key={p.id} icon={p.icon} selected={editing === p.id} onClick={() => setEditing(p.id)}>
            {p.title}
          </Chip>
        ))}
      </div>
      <PreviewFrame src={galleryPath(kitScope(kit.id))} target={target} fit={phone} label="Brand kit preview" className="min-h-0 flex-1" />
      {editors}
    </div>
  )
}
