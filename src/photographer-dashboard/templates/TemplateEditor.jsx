import { useEffect, useState } from 'react'
import { Link, Navigate, useParams, useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, Panorama, PencilSimple, Rows, SidebarSimple, SquaresFour, TextAa } from '@phosphor-icons/react'
import { cn } from '../../lib/utils'
import { IconButton } from '../../components/ui'
import { ease } from '../components/ui'
import PreviewFrame from '../components/PreviewFrame'
import PartsRail from '../components/PartsRail'
import { useDocked, usePhone, useTopOffset } from '../lib/hooks'
import { GalleryProvider, galleryPath } from '../../data/galleries'
import { templateScope, useGalleryTemplates } from '../../data/galleryTemplates'
import { useGalleryData } from '../../gallery/lib/useGalleryData'
import { useGalleryWorkspace } from '../gallery/useGalleryWorkspace'
import CoverEditor from '../../gallery/templates/cover/CoverEditor'
import FooterEditor from '../../gallery/templates/footer/FooterEditor'
import SectionEditor from '../../gallery/templates/set-header/SectionEditor'
import GridEditor from '../gallery/GridEditor'
import RenameKitDialog from '../brand/RenameKitDialog'

/**
 * The parts of a gallery template: the same editors a gallery's Design step has, saved to the template. Colour is the cover's
 * and the footer's background, fonts are the collection headings' type. `target` is the part of the client gallery the
 * preview scrolls to.
 */
export const PARTS = [
  { id: 'cover', title: 'Cover', icon: Panorama, target: 'cover', detail: 'Style, layout, colour, text' },
  { id: 'grid', title: 'Grid', icon: SquaresFour, target: 'grid', detail: 'Arrangement, size, spacing' },
  { id: 'headings', title: 'Collection headings', icon: TextAa, target: 'section', detail: 'Template, fonts, details' },
  { id: 'footer', title: 'Footer', icon: Rows, target: 'footer', detail: 'Template, colour, content' },
]
const PART_IDS = PARTS.map((p) => p.id)

/**
 * Template editor (`/dashboard/templates/:templateId`, custom templates only): a live preview of a sample gallery wearing the
 * template, the picked part's editor docked on its right and an icon rail of parts at the far right (`?part=`). The sidebar is
 * hidden; the preview toolbar starts with ← back to Templates, the template's name and a rename button. Edits save as you go
 * and reach a gallery only when it's set to the template again (Gallery info › Template). Narrower than 960px the editors open
 * as bottom sheets over a full-width preview, with the parts as chips.
 */
export default function TemplateEditor() {
  const { templateId } = useParams()
  const tpl = useGalleryTemplates()
  const template = tpl.all.find((t) => t.id === templateId && t.kind === 'custom')
  if (!template) return <Navigate to="/dashboard/templates" replace />
  return (
    <GalleryProvider id={templateScope(template.id)}>
      <Workspace key={template.id} template={template} tpl={tpl} />
    </GalleryProvider>
  )
}

function Workspace({ template, tpl }) {
  const docked = useDocked()
  const phone = usePhone()
  const top = useTopOffset()
  const [params, setParams] = useSearchParams()
  const scope = templateScope(template.id)
  const ws = useGalleryWorkspace(useGalleryData(scope))
  const [renaming, setRenaming] = useState(false)

  const picked = PART_IDS.includes(params.get('part')) ? params.get('part') : null
  const setEditing = (id) => setParams((prev) => {
    const next = new URLSearchParams(prev)
    if (id) next.set('part', id); else next.delete('part')
    return next
  }, { replace: true })
  // Docked, one editor is always open (Cover to start); as a sheet, none until a part is picked.
  const editing = docked ? picked ?? 'cover' : picked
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
    <div className="flex min-w-0 items-center gap-1">
      <Link to="/dashboard/templates" aria-label="Back to templates" className="flex min-w-0 items-center gap-2 rounded-lg text-type-2 transition hover:text-type-0">
        <ArrowLeft size={16} className="shrink-0" />
        <span className="truncate text-14-m text-type-0">{template.name}</span>
      </Link>
      <IconButton variant="clear" size="sm" icon={PencilSimple} label="Rename template" onClick={() => setRenaming(true)} />
    </div>
  )

  const editors = (
    <>
      <CoverEditor {...shared} open={editing === 'cover'} gallery={ws.gallery} photo={ws.media.photo} cover={ws.cover} media={ws.media} photos={ws.photos} collections={ws.sections.map((s) => s.title)} resettable={false} />
      <GridEditor {...shared} open={editing === 'grid'} grid={ws.grid} setGrid={ws.setGrid} />
      <SectionEditor open={editing === 'headings'} onClose={shared.onClose} inline={docked} collection={heading} onCollection={setHeading} sections={ws.sections} headings={ws.headings} photos={ws.photos} cover={ws.cover.config} />
      <FooterEditor {...shared} open={editing === 'footer'} gallery={ws.gallery} footer={ws.footer} photo={ws.footerPhoto} photos={ws.photos} resettable={false} />
    </>
  )
  const rename = <RenameKitDialog title="Rename template" open={renaming} onClose={() => setRenaming(false)} kit={template} onSave={(name) => tpl.rename(template.id, name)} />

  if (docked) {
    return (
      <div className="flex" style={{ height: `calc(100svh - ${top}px)` }}>
        <PreviewFrame
          src={galleryPath(scope)}
          target={target}
          label="Template preview"
          heading={back}
          actions={
            <IconButton variant="clear" size="sm" label={panel ? 'Hide editor panel' : 'Show editor panel'} aria-pressed={panel} onClick={() => setPanel((v) => !v)}>
              <SidebarSimple size={16} weight={panel ? 'fill' : 'regular'} className="-scale-x-100" />
            </IconButton>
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
        <PartsRail label="Template parts" layoutId="template-part" groups={[PARTS]} part={editing} onPick={setEditing} />
        {rename}
      </div>
    )
  }

  return (
    <div className="flex flex-col" style={{ height: `calc(100svh - ${top}px)` }}>
      <div className="flex shrink-0 items-center gap-2 border-b border-border bg-surface-1 px-4 py-3">{back}</div>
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
      <PreviewFrame src={galleryPath(scope)} target={target} fit={phone} label="Template preview" className="min-h-0 flex-1" />
      {editors}
      {rename}
    </div>
  )
}
