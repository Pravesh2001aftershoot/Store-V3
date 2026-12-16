import { useState } from 'react'
import { ArrowsDownUp, Rectangle, Desktop, DeviceMobile, DeviceTablet, Lightning } from '@phosphor-icons/react'
import { Button, Tab, Tabs, TAB_SIZE_NAMES, TAB_VARIANTS } from '../../components/ui'
import { CORNER_NAMES } from '../../components/ui/corners'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/primitives/Tabs.md?raw'
import { StateTokens, TokenCell } from './tokenTable'

const collections = ['Golden Hour', 'Portraits', 'Details', 'Adventures'].map((c) => ({ id: c, label: c }))
const genres = [
  { id: 'all', label: 'All', count: 42 },
  { id: 'wedding', label: 'Weddings', count: 18 },
  { id: 'couple', label: 'Couples', count: 11 },
  { id: 'family', label: 'Families', count: 8 },
  { id: 'portraits', label: 'Portraits', count: 5 },
]

function Controlled(args) {
  const [value, setValue] = useState(args.value)
  const tabs = <Tabs {...args} value={value} onChange={setValue} />
  return args.variant === 'fill' ? <div className="max-w-[400px]">{tabs}</div> : <div className="border-b border-border">{tabs}</div>
}

const Portrait = (props) => <Rectangle {...props} className={`${props.className ?? ''} rotate-90`} />
const orientations = [{ id: 'portrait', label: 'Portrait', icon: Portrait }, { id: 'landscape', label: 'Landscape', icon: Rectangle }]
const textSizes = [{ id: 's', label: 'Small' }, { id: 'm', label: 'Medium' }, { id: 'l', label: 'Large' }]

export default {
  title: 'Foundations/Tabs',
  component: Tabs,
  parameters: specDocs(spec),
  args: { items: collections, value: 'Golden Hour', variant: 'underline', size: 'md', corner: 'pill', label: 'Collections' },
  argTypes: {
    variant: { control: 'inline-radio', options: TAB_VARIANTS },
    size: { control: 'inline-radio', options: TAB_SIZE_NAMES },
    corner: { control: 'inline-radio', options: CORNER_NAMES, if: { arg: 'variant', eq: 'fill' } },
    role: { control: 'inline-radio', options: ['tablist', 'radiogroup'] },
    onChange: { control: false },
    value: { control: false },
  },
  render: (args) => <Controlled {...args} />,
}

export const Page = { name: 'Page nav (M)' }
export const WithCounts = { name: 'With counts', args: { items: genres, value: 'all', label: 'Genres' } }
export const Editor = {
  name: 'Editor pane (S)',
  args: { size: 'sm', items: [{ id: 'templates', label: 'Templates' }, { id: 'layout', label: 'Layout' }, { id: 'text', label: 'Text' }, { id: 'photo', label: 'Photo' }], value: 'layout', label: 'Cover settings' },
  decorators: [(Story) => <div className="max-w-[400px] rounded-2xl bg-surface-1 px-5"><Story /></div>],
}
/** QuickBuy's category tabs (S) on the panel's hairline: the row bleeds to the panel edges and scrolls sideways. */
export const QuickBuyCategories = {
  name: 'QuickBuy categories (S)',
  args: { size: 'sm', items: ['Wall Art', 'Fine Prints', 'Desk & Gifts', 'Digital Downloads'].map((c) => ({ id: c, label: c })), value: 'Wall Art', label: 'Categories' },
  render: function QuickBuyCategoriesDemo(args) {
    const [value, setValue] = useState(args.value)
    return (
      <div className="max-w-[460px] overflow-hidden rounded-2xl bg-surface-1 px-5 py-4">
        <p className="mb-3 text-13-m text-type-0">What would you like to make?</p>
        <div className="-mx-5 border-b border-border px-5">
          <Tabs {...args} value={value} onChange={setValue} className="-mb-px" />
        </div>
      </div>
    )
  },
}
/** Dashboard Analytics person dialog: activity kinds with counts (S) on the dialog's hairline. */
export const AnalyticsActivity = {
  name: 'Analytics activity (S, counts)',
  args: {
    size: 'sm',
    items: [['downloads', 'Downloads', 12], ['favourites', 'Favourites', 8], ['shares', 'Shares', 3], ['comments', 'Comments', 0], ['orders', 'Orders', 1]].map(([id, label, count]) => ({ id, label, count })),
    value: 'downloads',
    label: 'Activity',
  },
  decorators: [(Story) => <div className="max-w-[480px] overflow-hidden rounded-2xl bg-surface-1 px-5 py-4"><div className="-mx-5 border-b border-border px-5 [&>[role=tablist]]:-mb-px"><Story /></div></div>],
  render: function AnalyticsActivityDemo(args) {
    const [value, setValue] = useState(args.value)
    return <Tabs {...args} value={value} onChange={setValue} />
  },
}
const QuickBuyMark = (props) => <Lightning {...props} weight="fill" />
/** Dashboard store categories (M, counts): quick-buy categories carry a filled lightning `icon` and a hint; Reorder sits at the end of the row on the same hairline. */
export const StoreCategories = {
  name: 'Store categories (M, counts, end button)',
  args: {
    items: [
      { id: 'all', label: 'All', count: 24 },
      { id: 'wall', label: 'Wall Art', count: 9, icon: QuickBuyMark, hint: 'In quick buy' },
      { id: 'fine', label: 'Fine Prints', count: 4, icon: QuickBuyMark, hint: 'In quick buy' },
      { id: 'desk', label: 'Desk & Gifts', count: 6 },
      { id: 'albums', label: 'Albums', count: 5 },
    ],
    value: 'all',
    label: 'Categories',
  },
  render: function StoreCategoriesDemo(args) {
    const [value, setValue] = useState(args.value)
    return (
      <div className="flex items-center gap-3 border-b border-border">
        <Tabs {...args} value={value} onChange={setValue} className="-mb-px min-w-0 flex-1" />
        <Button variant="outline" size="md" icon={ArrowsDownUp} className="shrink-0">Reorder</Button>
      </div>
    )
  },
}
export const Overflow = {
  name: 'Phone (scrolls sideways)',
  globals: { viewport: { value: 'phone' } },
  args: { items: genres },
}

/** `Tab` on its own inside a `<nav>`, as the gallery collections and portfolio genres use it (`aria-current`, no tablist). */
export const SingleTab = {
  name: 'Tab in a <nav>',
  render: function NavDemo() {
    const [value, setValue] = useState('wedding')
    return (
      <nav aria-label="Genres" className="no-scrollbar flex h-12 gap-6 overflow-x-auto border-b border-border">
        {genres.map((g) => (
          <Tab key={g.id} group="story-nav-underline" selected={value === g.id} aria-current={value === g.id} count={g.count} onClick={() => setValue(g.id)}>
            {g.label}
          </Tab>
        ))}
      </nav>
    )
  },
}

/* ── Fill variant ─────────────────────────────────────────────────────────── */

/** `variant="fill"`: equal options on a `surface-2` track, the chosen one on a sliding white thumb. */
export const Fill = { name: 'Fill', args: { variant: 'fill', items: textSizes, value: 'm', label: 'Text size', role: 'radiogroup' } }
export const FillSizes = {
  name: 'Fill sizes (S · M · L)',
  render: () => (
    <div className="max-w-[400px] space-y-4">
      {TAB_SIZE_NAMES.map((s, i) => (
        <div key={s} className="space-y-1.5"><span className="text-12-r text-type-2">{s} · {[32, 36, 40][i]}px options, {[40, 44, 48][i]}px track</span><Controlled variant="fill" size={s} items={textSizes} value="m" label={`Text size ${s}`} role="radiogroup" /></div>
      ))}
    </div>
  ),
}
export const FillCorners = {
  name: 'Fill corners',
  render: () => (
    <div className="max-w-[400px] space-y-3">
      {CORNER_NAMES.map((c) => (
        <div key={c} className="space-y-1.5"><span className="text-12-r text-type-2">{c}</span><Controlled variant="fill" corner={c} items={textSizes} value="s" label={`Corner ${c}`} role="radiogroup" /></div>
      ))}
    </div>
  ),
}
/** QuickBuy crop orientation: icon and label (M). */
export const FillWithIcons = { name: 'Fill with icons (QuickBuy orientation)', args: { variant: 'fill', items: orientations, value: 'portrait', label: 'Orientation', role: 'radiogroup' } }
/** Dashboard preview device toggle: `iconOnly`, the label becomes the aria-label and title. */
export const FillIconOnly = {
  name: 'Fill, icon only',
  args: {
    variant: 'fill',
    size: 'sm',
    items: [{ id: 'desktop', label: 'Desktop', icon: Desktop, iconOnly: true }, { id: 'tablet', label: 'Tablet', icon: DeviceTablet, iconOnly: true }, { id: 'phone', label: 'Phone', icon: DeviceMobile, iconOnly: true }],
    value: 'desktop',
    label: 'Preview device',
    role: 'radiogroup',
  },
  decorators: [(Story) => <div className="w-[132px]"><Story /></div>],
}
export const FillDisabled = {
  name: 'Fill with a disabled option',
  args: { variant: 'fill', items: [{ id: 'web', label: 'Web size' }, { id: 'hi', label: 'High res', disabled: true }], value: 'web', label: 'Size' },
}

/** The L1 tab tokens: --ui--text-{tab|tab-selected}[-{state}], plus the count and the underline. */
export const Tokens = {
  name: 'Tokens (L1)',
  render: () => (
    <div className="space-y-6">
      <p className="max-w-[720px] text-13-r text-type-2">
        <code>--ui--text-{'{tab|tab-selected}'}[-{'{state}'}]</code> for the label, in both variants. Underline tabs paint no fill or border of their own; fill tabs add a track, a thumb and an inset focus ring. Active keeps the hover colour, focus equals hover plus an underline on the label, disabled uses <code>type-disabled</code>. Each cell shows the token and the semantic token it points at.
      </p>
      {[['tab', 'unselected'], ['tab-selected', 'selected']].map(([prefix, label]) => (
        <section key={prefix} className="space-y-2">
          <span className="text-12-r text-type-3">{label}</span>
          <StateTokens prefix={prefix} roles={['text']} />
        </section>
      ))}
      <section className="space-y-2">
        <span className="text-12-r text-type-3">parts</span>
        <div className="flex flex-wrap gap-6 rounded-xl border border-border bg-surface-1 p-3">
          <TokenCell name="--ui--text-tab-count" />
          <TokenCell name="--ui--surface-tab-indicator" />
        </div>
      </section>
      <section className="space-y-2">
        <span className="text-12-r text-type-3">fill variant (the label uses the text tokens above)</span>
        <div className="flex flex-wrap gap-6 rounded-xl border border-border bg-surface-1 p-3">
          <TokenCell name="--ui--surface-tab-fill-track" />
          <TokenCell name="--ui--surface-tab-fill-thumb" />
          <TokenCell name="--ui--border-tab-fill-focus" />
        </div>
      </section>
    </div>
  ),
}
