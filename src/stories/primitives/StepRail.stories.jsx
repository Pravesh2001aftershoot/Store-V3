import { useLocation } from 'react-router-dom'
import { fn } from 'storybook/test'
import { ChartBar, Images, PaintBrush, ShareNetwork, SlidersHorizontal } from '@phosphor-icons/react'
import StepRail from '../../photographer-dashboard/components/StepRail'
import { TourButton } from '../../photographer-dashboard/gallery/GalleryTour'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/primitives/StepRail.md?raw'
import { HIDE_THEME } from '../../../.storybook/theme'
import { PartTokens, TokenIntro } from '../foundations/tokenTable'

// The gallery editor's five steps (STEPS in gallery/GalleryTab.jsx).
const STEPS = [
  { id: 'photos', label: 'Photos', icon: Images, hint: 'Add and arrange' },
  { id: 'design', label: 'Design', icon: PaintBrush, hint: 'Cover, grid, headings, footer' },
  { id: 'settings', label: 'Settings', icon: SlidersHorizontal, hint: 'Access, engagement, privacy' },
  { id: 'share', label: 'Share', icon: ShareNetwork, hint: 'Send to your client' },
  { id: 'analytics', label: 'Analytics', icon: ChartBar, hint: 'Visitors, downloads, revenue' },
]
const BASE = '/dashboard/galleries/lexie-taylor'
const BACK = { to: '/dashboard/galleries', label: 'Back to galleries', title: 'Back', detail: 'All galleries' }

// The steps are links (Storybook runs in a MemoryRouter): the current step is read from the URL, so clicking one moves
// the pill. On the Phone 390 viewport the rail is 56px wide and sits 56px down, under where the dashboard's top bar is.
function Workspace({ footer, back = BACK, start = 'photos' }) {
  const { pathname } = useLocation()
  const step = STEPS.find((s) => pathname === `${BASE}/${s.id}`)?.id ?? start
  return (
    <div className="flex h-[560px] overflow-hidden bg-surface-0">
      <StepRail label="Gallery steps" layoutId="story-step" steps={STEPS} step={step} base={BASE} top={0} back={back} footer={footer} className="!h-full" />
      <div className="p-8">
        <p className="text-24-m text-type-0">{STEPS.find((s) => s.id === step).label}</p>
        <p className="mt-1 text-14-r text-type-2">Pick a step in the rail; hover one for its tooltip.</p>
      </div>
    </div>
  )
}

export default {
  argTypes: HIDE_THEME, // dashboard component: no dark theme
  title: 'Primitives/Step rail',
  component: StepRail,
  parameters: { ...specDocs(spec), layout: 'fullscreen' },
}

/** The gallery editor: Back, the five steps, and Take the tour pinned to the bottom. */
export const Gallery = { render: () => <Workspace footer={<TourButton onStart={fn()} />} /> }

/** The tour button while the gallery has no photos: `aria-disabled`, with "Add photos first" in its tooltip. */
export const TourDisabled = { name: 'Tour disabled (empty gallery)', render: () => <Workspace footer={<TourButton onStart={fn()} disabled />} /> }

/** Steps only: no Back, no footer. */
export const StepsOnly = { name: 'Steps only', render: () => <Workspace back={null} start="design" /> }

export const Tokens = {
  name: 'Tokens (L1)',
  parameters: { layout: 'padded' },
  render: () => (
    <div className="space-y-4">
      <TokenIntro><code>--ui--*-dash-step-rail-*</code>; the buttons are <code>IconButton</code> <code>clear</code> (Foundations/IconButton › Tokens).</TokenIntro>
      <PartTokens
        groups={[
          ['rail', ['surface-dash-step-rail', 'border-dash-step-rail', 'border-dash-step-rail-divider']],
          ['current step', ['surface-dash-step-rail-pill', 'text-dash-step-rail-pill']],
        ]}
      />
    </div>
  ),
}
