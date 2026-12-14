import { DownloadSimple, Heart, Images, ShareNetwork, SidebarSimple } from '@phosphor-icons/react'
import { Button, IconButton, Tabs, Tooltip, TOOLTIP_SIDES } from '../../components/ui'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/primitives/Tooltip.md?raw'
import { PartTokens, TokenIntro } from './tokenTable'

// A tooltip lives inside the control it describes. Stories pin it open with `open`; hover or tab to the
// others to see the real timing (400ms on hover, at once on keyboard focus).

const Trigger = ({ children, ...args }) => (
  <button type="button" aria-label={args.title} className="relative grid h-10 w-10 place-items-center rounded-full text-type-2 outline-none transition hover:bg-surface-2 hover:text-type-0 focus-visible:ring-2 focus-visible:ring-(color:--edge-0)">
    {children}
    <Tooltip {...args} />
  </button>
)

export default {
  title: 'Foundations/Tooltip',
  component: Tooltip,
  parameters: specDocs(spec),
  args: { title: 'Galleries', detail: '3 galleries', side: 'top', open: true },
  argTypes: { side: { control: 'inline-radio', options: TOOLTIP_SIDES } },
  render: (args) => (
    <div className="grid min-h-[220px] place-items-center">
      <Trigger {...args}><Images size={20} /></Trigger>
    </div>
  ),
}

export const Playground = {}
export const TitleOnly = { name: 'Title only', args: { title: 'Expand sidebar', detail: undefined, side: 'right' }, render: (args) => <div className="grid min-h-[160px] place-items-center"><Trigger {...args}><SidebarSimple size={20} /></Trigger></div> }

/** The four sides. Each flips to the opposite side when the window edge is in the way. */
export const Sides = {
  render: () => (
    <div className="grid min-h-[300px] grid-cols-2 place-items-center gap-16 p-10 sm:grid-cols-4">
      {TOOLTIP_SIDES.map((side) => (
        <Trigger key={side} title={`Opens ${side}`} side={side} open><Images size={20} /></Trigger>
      ))}
    </div>
  ),
}

/** `IconButton` shows its `label` as a tooltip by itself; `Button`, `Tab` and `Chip` show their `title`. Hover them. */
export const InComponents = {
  name: 'In components (hover)',
  render: () => (
    <div className="flex min-h-[200px] flex-wrap items-center justify-center gap-3">
      <IconButton variant="outline" label="Add to favourites" icon={Heart} />
      <IconButton variant="outline" label="Download" icon={DownloadSimple} />
      <IconButton variant="outline" label="Share photo" title="Share" icon={ShareNetwork} />
      <Button variant="outline" title="Change the order categories show in the store">Reorder</Button>
      <div className="w-56">
        <Tabs variant="fill" size="sm" label="View" value="grid" onChange={() => {}} items={[{ id: 'grid', label: 'Grid', hint: 'Photos in a grid' }, { id: 'list', label: 'List', hint: 'One photo per row' }]} />
      </div>
    </div>
  ),
}

export const Tokens = {
  name: 'Tokens (L1)',
  render: () => (
    <div className="space-y-4">
      <TokenIntro><code>--ui--{'{surface|text}'}-tooltip-*</code>. Dark on every background.</TokenIntro>
      <PartTokens groups={[['tooltip', ['surface-tooltip', 'text-tooltip-title', 'text-tooltip-detail']]]} />
    </div>
  ),
}
