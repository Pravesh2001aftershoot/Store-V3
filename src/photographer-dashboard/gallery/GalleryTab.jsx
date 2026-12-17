import { useState } from 'react'
import { Link, Navigate, useParams, useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ChartBar, Images, PaintBrush, ShareNetwork, SidebarSimple, SlidersHorizontal } from '@phosphor-icons/react'
import { GalleryProvider } from '../../data/galleries'
import { useGalleryData } from '../../gallery/lib/useGalleryData'
import { cn } from '../../lib/utils'
import { ease } from '../components/ui'
import { IconButton, Tooltip } from '../../components/ui'
import { useDocked, useTopOffset } from '../lib/hooks'
import { useGalleryWorkspace } from './useGalleryWorkspace'
import PhotosStep from './PhotosStep'
import DesignStep, { designParts } from './DesignStep'
import SettingsStep from './SettingsStep'
import ShareStep from './ShareStep'
import AnalyticsStep from './AnalyticsStep'
import PublishControl, { usePublishing } from './Publish'
import ImagePanel from './ImagePanel'
import GalleryTour, { TourButton, useGalleryTour } from './GalleryTour'

export const STEPS = [
  { id: 'photos', label: 'Photos', icon: Images, hint: 'Add and arrange' },
  { id: 'design', label: 'Design', icon: PaintBrush, hint: 'Cover, grid, headings, footer' },
  { id: 'settings', label: 'Settings', icon: SlidersHorizontal, hint: 'Access, engagement, privacy' },
  { id: 'share', label: 'Share', icon: ShareNetwork, hint: 'Send to your client' },
  { id: 'analytics', label: 'Analytics', icon: ChartBar, hint: 'Visitors, downloads, revenue' },
]

/**
 * Gallery editor: one client gallery in five tabs — Photos, Design, Settings, Share and Analytics.
 * The gallery and step are in the URL (/dashboard/galleries/<id>/<step>), so each one can be
 * linked to and Back works. Everything inside reads that gallery's settings (GalleryProvider).
 */
export default function GalleryTab() {
  const { galleryId, step = 'photos' } = useParams()
  const data = useGalleryData(galleryId)
  if (!data) return <Navigate to="/dashboard/galleries" replace />
  if (!STEPS.some((s) => s.id === step)) return <Navigate to={`/dashboard/galleries/${galleryId}`} replace />
  return (
    <GalleryProvider id={galleryId}>
      <Workspace key={galleryId} data={data} step={step} />
    </GalleryProvider>
  )
}

function Workspace({ data, step }) {
  const top = useTopOffset()
  const ws = { ...useGalleryWorkspace(data), base: `/dashboard/galleries/${data.meta.id}` }
  const design = step === 'design'
  // A gallery with no photos yet: Design shows the drop zone (FirstPhotos) in place of the preview,
  // with Gallery info open first; the image panel stays shut.
  const empty = ws.library.photos.length === 0
  const [panel, setPanel] = useState(false) // image management panel beside the rail
  // The guided tour: starts once when the first photos arrive; the rail's last button replays it.
  const publishing = usePublishing(ws.meta)
  const tour = useGalleryTour({ id: data.meta.id, base: ws.base, screen: step, empty, template: !!data.meta.template, published: publishing.everPublished, onPublish: publishing.publish })

  return (
    // Step rail on the left, then the content; on Design (docked) the parts rail on the right.
    // Design is a workspace: it fills the screen instead of scrolling.
    <div className="flex" style={design ? { height: `calc(100svh - ${top}px)` } : undefined}>
      <StepRail step={step} ws={ws} top={top} tour={tour} empty={empty} />
      <ImagePanel open={panel && design && !empty} onClose={() => setPanel(false)} ws={ws} top={top} />
      <div className={cn('min-w-0 flex-1', design && 'flex flex-col')}>
        {/* Design's preview toolbar starts with the image panel toggle. */}
        {step === 'photos' && <PhotosStep ws={ws} />}
        {design && <DesignStep empty={empty} ws={ws} title={empty ? null : <PanelToggle open={panel} onToggle={() => setPanel((o) => !o)} />} actions={<span data-tour="publish" className="inline-flex"><PublishControl meta={ws.meta} /></span>} />}
        {step === 'settings' && <SettingsStep ws={ws} />}
        {step === 'share' && <ShareStep ws={ws} />}
        {step === 'analytics' && <AnalyticsStep ws={ws} />}
      </div>
      <PartsRail step={step} ws={ws} top={top} empty={empty} />
      <GalleryTour tour={tour} />
    </div>
  )
}

/** Opens or closes the image panel; sits at the left of Design's preview toolbar. */
function PanelToggle({ open, onToggle }) {
  return (
    <IconButton variant="clear" size="sm" label={open ? 'Hide images panel' : 'Show images panel'} aria-pressed={open} onClick={onToggle}>
      <SidebarSimple size={16} weight={open ? 'fill' : 'regular'} />
    </IconButton>
  )
}

/**
 * Icon-only rail docked on the left edge: Back (to the Galleries grid), then the five steps —
 * Photos, Design, Settings, Share, Analytics — stacked vertically, and at the bottom the tour's replay
 * button (`TourButton`). Sticks under the top bar while the page scrolls. Hovering or focusing an icon
 * shows its name and hint in a tooltip to the right (not on phones).
 */
function StepRail({ step, ws, top, tour, empty }) {
  return (
    <nav
      aria-label="Gallery steps"
      className="sticky z-30 flex w-14 shrink-0 flex-col self-start border-r border-border bg-surface-1 md:w-16"
      style={{ top, height: `calc(100svh - ${top}px)` }}
    >
      <div className="flex justify-center pt-3">
        <Link
          to="/dashboard/galleries"
          aria-label="Back to galleries"
          className="group relative grid h-11 w-11 place-items-center rounded-xl text-type-2 transition-colors hover:bg-surface-2 hover:text-type-0"
        >
          <ArrowLeft size={20} />
          <Tooltip side="right" title="Back" detail="All galleries" />
        </Link>
      </div>
      <span aria-hidden className="mx-auto my-2 block h-px w-8 bg-border" />
      <ul className="flex flex-col items-center gap-2 pb-3">
        {STEPS.map((s) => {
          const active = s.id === step
          const Icon = s.icon
          return (
            <li key={s.id}>
              <Link
                to={`${ws.base}/${s.id}`}
                data-tour={`step-${s.id}`}
                aria-label={s.label}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'group relative grid h-11 w-11 place-items-center rounded-xl transition-colors',
                  active ? 'text-primary-foreground' : 'text-type-2 hover:bg-surface-2 hover:text-type-0'
                )}
              >
                {active && <motion.span layoutId="gallery-step" className="absolute inset-0 rounded-xl bg-primary" transition={{ duration: 0.35, ease }} />}
                <Icon size={20} weight={active ? 'fill' : 'regular'} className="relative" />
                <Tooltip side="right" title={s.label} detail={s.hint} />
              </Link>
            </li>
          )
        })}
      </ul>
      <div className="mt-auto flex justify-center pb-3">
        <TourButton onStart={tour.start} disabled={empty} />
      </div>
    </nav>
  )
}

/**
 * Design only, when its editor is docked (≥ 960px): an icon rail on the right edge, beside the
 * editor column. Gallery info first, a divider, then the four looks (Cover, Grid, Headings,
 * Footer); picking one switches the open editor (`?part=`). Slides in and out with the step;
 * tooltips open to the left.
 */
function PartsRail({ step, ws, top, empty }) {
  const docked = useDocked()
  const [params] = useSearchParams()
  const parts = step === 'design' && docked ? designParts(ws) : null
  const part = parts?.some((p) => p.id === params.get('part')) ? params.get('part') : empty ? 'info' : 'cover'
  return (
    <AnimatePresence initial={false}>
      {parts && (
        // Clipped only while it opens or closes, so the tooltips can spill out to the left.
        <motion.nav
          key="parts"
          aria-label="Design parts"
          className="sticky z-30 shrink-0 self-start border-l border-border bg-surface-1"
          style={{ top, height: `calc(100svh - ${top}px)` }}
          initial={{ width: 0, opacity: 0, overflow: 'hidden' }}
          animate={{ width: 64, opacity: 1, transitionEnd: { overflow: 'visible' } }}
          exit={{ width: 0, opacity: 0, overflow: 'hidden' }}
          transition={{ duration: 0.3, ease }}
        >
          <ul className="flex w-16 flex-col items-center gap-2 py-3">
            {/* Gallery info, a divider, then the gallery's look: the four are grouped so the guided tour can
                point at them together (`design-looks`). */}
            <li className="flex flex-col items-center gap-2">
              <PartLink p={parts[0]} on={parts[0].id === part} base={ws.base} />
              <span aria-hidden className="block h-px w-8 bg-border" />
            </li>
            <li>
              <ul data-tour="design-looks" className="flex flex-col items-center gap-2">
                {parts.slice(1).map((p) => <li key={p.id}><PartLink p={p} on={p.id === part} base={ws.base} /></li>)}
              </ul>
            </li>
          </ul>
        </motion.nav>
      )}
    </AnimatePresence>
  )
}

/** One part in the Design parts rail: its icon, the picked one on a sliding `surface-2` fill, a tooltip to the left. */
function PartLink({ p, on, base }) {
  const PartIcon = p.icon
  return (
    <Link
      to={`${base}/design?part=${p.id}`}
      replace
      aria-label={p.title}
      aria-current={on ? 'true' : undefined}
      className={cn(
        'group relative grid h-11 w-11 place-items-center rounded-xl transition-colors',
        on ? 'text-type-0' : 'text-type-2 hover:bg-surface-2 hover:text-type-0'
      )}
    >
      {on && <motion.span layoutId="design-part" className="absolute inset-0 rounded-xl bg-surface-2" transition={{ duration: 0.3, ease }} />}
      <PartIcon size={20} weight={on ? 'fill' : 'regular'} className="relative" />
      <Tooltip side="left" title={p.title} detail={p.detail} />
    </Link>
  )
}
