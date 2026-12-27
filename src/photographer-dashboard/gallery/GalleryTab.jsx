import { useState } from 'react'
import { Navigate, useParams, useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ChartBar, Images, PaintBrush, ShareNetwork, SidebarSimple, SlidersHorizontal } from '@phosphor-icons/react'
import { GalleryProvider } from '../../data/galleries'
import { useGalleryData } from '../../gallery/lib/useGalleryData'
import { cn } from '../../lib/utils'
import { ease } from '../components/ui'
import PartsRail from '../components/PartsRail'
import StepRail from '../components/StepRail'
import { IconButton } from '../../components/ui'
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
      <StepRail
        label="Gallery steps"
        layoutId="gallery-step"
        steps={STEPS}
        step={step}
        base={ws.base}
        top={top}
        back={{ to: '/dashboard/galleries', label: 'Back to galleries', title: 'Back', detail: 'All galleries' }}
        footer={<TourButton onStart={tour.start} disabled={empty} />}
      />
      <ImagePanel open={panel && design && !empty} onClose={() => setPanel(false)} ws={ws} top={top} />
      <div className={cn('min-w-0 flex-1', design && 'flex flex-col')}>
        {/* Design's preview toolbar starts with the image panel toggle. */}
        {step === 'photos' && <PhotosStep ws={ws} />}
        {design && <DesignStep empty={empty} ws={ws} title={empty ? null : <PanelToggle open={panel} onToggle={() => setPanel((o) => !o)} />} actions={<span data-tour="publish" className="inline-flex"><PublishControl meta={ws.meta} /></span>} />}
        {step === 'settings' && <SettingsStep ws={ws} />}
        {step === 'share' && <ShareStep ws={ws} />}
        {step === 'analytics' && <AnalyticsStep ws={ws} />}
      </div>
      <DesignPartsRail step={step} ws={ws} top={top} empty={empty} />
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
 * Design only, when its editor is docked (≥ 960px): the shared parts rail on the right edge, beside the
 * editor column. Gallery info first, a divider, then the four looks (Cover, Grid, Headings, Footer),
 * grouped for the guided tour (`design-looks`); each is a link that switches the open editor (`?part=`).
 * Slides in and out with the step; tooltips open to the left.
 */
function DesignPartsRail({ step, ws, top, empty }) {
  const docked = useDocked()
  const [params] = useSearchParams()
  const parts = step === 'design' && docked ? designParts(ws) : null
  const part = parts?.some((p) => p.id === params.get('part')) ? params.get('part') : empty ? 'info' : 'cover'
  return (
    <AnimatePresence initial={false}>
      {parts && (
        // Clipped only while it opens or closes, so the tooltips can spill out to the left.
        <motion.div
          key="parts"
          className="sticky z-30 shrink-0 self-start"
          style={{ top, height: `calc(100svh - ${top}px)` }}
          initial={{ width: 0, opacity: 0, overflow: 'hidden' }}
          animate={{ width: 64, opacity: 1, transitionEnd: { overflow: 'visible' } }}
          exit={{ width: 0, opacity: 0, overflow: 'hidden' }}
          transition={{ duration: 0.3, ease }}
        >
          <PartsRail
            label="Design parts"
            layoutId="design-part"
            groups={[parts.slice(0, 1), parts.slice(1)]}
            tours={[null, 'design-looks']}
            part={part}
            linkTo={(p) => `${ws.base}/design?part=${p.id}`}
            className="h-full"
          />
        </motion.div>
      )}
    </AnimatePresence>
  )
}
