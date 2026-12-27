import { useState } from 'react'
import { FileText, Info, Panorama, ShareNetwork, Signature, SquaresFour, Stamp, TextAa, Rows } from '@phosphor-icons/react'
import PartsRail from '../../photographer-dashboard/components/PartsRail'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/primitives/PartsRail.md?raw'
import { HIDE_THEME } from '../../../.storybook/theme'
import { PartTokens, TokenIntro } from '../foundations/tokenTable'

export default {
  argTypes: HIDE_THEME, // dashboard component: no dark theme
  title: 'Primitives/Parts rail',
  component: PartsRail,
  parameters: { ...specDocs(spec), layout: 'fullscreen' },
}

// Pick a part to watch the pill slide; hover for the tooltip (to the left).
const Rail = ({ groups, start, ...props }) => {
  const [part, setPart] = useState(start)
  return (
    <div className="flex h-[440px] justify-end bg-surface-2">
      <PartsRail groups={groups} part={part} onPick={setPart} {...props} />
    </div>
  )
}

/** The gallery Design rail: Gallery info, a divider, then the four looks. */
export const Design = {
  render: () => (
    <Rail
      label="Design parts"
      layoutId="story-design"
      start="cover"
      groups={[
        [{ id: 'info', title: 'Gallery info', icon: Info, detail: 'Name, date and cover photo' }],
        [
          { id: 'cover', title: 'Cover', icon: Panorama, detail: 'Centred' },
          { id: 'grid', title: 'Grid', icon: SquaresFour, detail: 'Vertical · Regular' },
          { id: 'headings', title: 'Collection headings', icon: TextAa, detail: 'Centred' },
          { id: 'footer', title: 'Footer', icon: Rows, detail: 'Logo and socials' },
        ],
      ]}
    />
  ),
}

/** Brand kit: one group, no divider. */
export const SingleGroup = {
  name: 'Single group',
  render: () => (
    <Rail
      label="Brand kit parts"
      layoutId="story-kit"
      start="logo"
      groups={[[
        { id: 'logo', title: 'Logo', icon: Signature },
        { id: 'watermark', title: 'Watermark', icon: Stamp },
        { id: 'terms', title: 'Terms & conditions', icon: FileText },
        { id: 'socials', title: 'Social links', icon: ShareNetwork },
      ]]}
    />
  ),
}

/** Markers: `dot` (a part that's on: a campaign channel) and `muted` (switched off: a hidden website section, 40% icon and a warning dot). */
export const Markers = {
  render: () => (
    <Rail
      label="Campaign parts"
      layoutId="story-markers"
      start="details"
      groups={[
        [{ id: 'details', title: 'Details', icon: Info }],
        [
          { id: 'email', title: 'Email', icon: FileText, dot: true, detail: 'On' },
          { id: 'banner', title: 'Gallery banner', icon: Panorama, dot: true, detail: 'On' },
          { id: 'store', title: 'Store banner', icon: SquaresFour, muted: true, detail: 'Off' },
        ],
      ]}
    />
  ),
}

export const Tokens = {
  name: 'Tokens (L1)',
  parameters: { layout: 'padded' },
  render: () => (
    <div className="space-y-4">
      <TokenIntro><code>--ui--*-dash-parts-rail-*</code>; the buttons are <code>IconButton</code> <code>clear</code> (Foundations/IconButton › Tokens).</TokenIntro>
      <PartTokens
        groups={[
          ['rail', ['surface-dash-parts-rail', 'border-dash-parts-rail', 'border-dash-parts-rail-divider']],
          ['open part', ['surface-dash-parts-rail-pill', 'text-icon-clear-active']],
          ['markers', ['surface-dash-parts-rail-dot', 'ring-dash-parts-rail-dot', 'surface-dash-parts-rail-muted-dot']],
        ]}
      />
    </div>
  ),
}
