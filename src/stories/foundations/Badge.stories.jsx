import { Check, Sparkle } from '@phosphor-icons/react'
import { Badge, BADGE_ICON_POSITIONS, BADGE_SIZES, BADGE_TONES } from '../../components/ui'
import { iconControl } from './iconOptions'
import { CORNER_NAMES } from '../../components/ui/corners'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/primitives/Badge.md?raw'
import { ToneTokens } from './tokenTable'

const SIZE_NOTES = {
  xs: '16px · statuses and prices next to a title',
  sm: '18px · store labels (default)',
  md: '20px · dashboard rows and tiles',
  lg: '30px · store labels on phones',
}

export default {
  title: 'Foundations/Badge',
  component: Badge,
  parameters: specDocs(spec),
  args: { children: 'Bestseller', tone: 'neutral', corner: 'pill', size: 'sm', showIcon: false, icon: 'Sparkle', iconPosition: 'left' },
  // `showIcon` is a story switch: the badge shows `icon` only when it's given.
  render: ({ showIcon, icon, ...args }) => <Badge {...args} icon={showIcon ? icon : undefined} />,
  argTypes: {
    tone: { control: 'select', options: BADGE_TONES },
    corner: { control: 'inline-radio', options: CORNER_NAMES },
    size: { control: 'inline-radio', options: BADGE_SIZES, description: '`xs` 16px, `sm` 18px (default), `md` 20px, `lg` 30px (13px type, 14px icon).' },
    children: { control: 'text' },
    showIcon: { control: 'boolean', name: 'show icon', description: 'Story switch: shows `icon` (off by default).' },
    icon: { ...iconControl(), if: { arg: 'showIcon' }, description: 'A Phosphor icon, 12px bold (14px at `lg`).' },
    iconPosition: { control: 'inline-radio', options: BADGE_ICON_POSITIONS, if: { arg: 'showIcon' }, description: '`left` (default) or `right`.' },
  },
}

export const Playground = {}

export const Tones = {
  render: (args) => (
    <div className="flex flex-wrap items-center gap-2 bg-surface-2 p-4">
      {BADGE_TONES.map((t) => <Badge key={t} {...args} tone={t}>{t}</Badge>)}
    </div>
  ),
}

/** `xs` and `md` are compact (11px semibold, tabular numbers); `sm` and `lg` are the store sizes (medium weight). */
export const Sizes = {
  name: 'Sizes (xs · sm · md · lg)',
  render: () => (
    <div className="space-y-3 bg-surface-2 p-4">
      {BADGE_SIZES.map((z) => (
        <div key={z} className="flex flex-wrap items-center gap-2">
          <span className="w-64 text-12-r text-type-2">{z} · {SIZE_NOTES[z]}</span>
          {['neutral', 'dark', 'success', 'muted', 'overlay'].map((t) => <Badge key={t} size={z} tone={t}>{t}</Badge>)}
        </div>
      ))}
    </div>
  ),
}

/** `pill` (default), `rounded` (4px) or `sharp`, the same corners as Button. */
export const Corners = {
  render: () => (
    <div className="space-y-3 bg-surface-2 p-4">
      {CORNER_NAMES.map((c) => (
        <div key={c} className="flex items-center gap-2"><span className="w-20 text-12-r text-type-2">{c}</span><Badge corner={c} size="xs">Free</Badge><Badge corner={c} size="xs" tone="dark">$15</Badge><Badge corner={c} size="md" tone="success">Delivered</Badge><Badge corner={c} tone="overlay">Bestseller</Badge></div>
      ))}
    </div>
  ),
}

/** `icon` with `iconPosition` `left` or `right`. */
export const WithIcon = {
  name: 'With icon (left · right)',
  render: () => (
    <div className="space-y-3 bg-surface-2 p-4">
      <div className="flex flex-wrap items-center gap-2">{BADGE_TONES.map((t) => <Badge key={t} tone={t} icon={Check}>Great quality</Badge>)}</div>
      <div className="flex flex-wrap items-center gap-2">{BADGE_TONES.map((t) => <Badge key={t} tone={t} icon={Sparkle} iconPosition="right">New</Badge>)}</div>
    </div>
  ),
}

/** At `sm` and `lg` every tone carries the 0.5px stroke (in its own fill), so swapping tones never moves anything. */
export const SameHeight = {
  name: 'Same height in every tone',
  render: () => (
    <div className="space-y-3 bg-surface-2 p-4">
      {BADGE_SIZES.map((z) => <div key={z} className="flex items-start gap-2">{BADGE_TONES.map((t) => <Badge key={t} size={z} tone={t}>{t}</Badge>)}</div>)}
    </div>
  ),
}

export const Statuses = {
  name: 'Order statuses',
  render: () => (
    <div className="flex flex-wrap items-center gap-2">
      <Badge size="xs" tone="warn">Pending</Badge>
      <Badge size="xs" tone="success">Confirmed</Badge>
      <Badge size="xs" tone="neutral">Cancelled</Badge>
      <Badge size="xs" tone="danger">Failed</Badge>
      <Badge size="xs" tone="info">Shipped</Badge>
    </div>
  ),
}

export const NextToALabel = {
  name: 'Next to a label',
  render: () => (
    <div className="max-w-[360px] space-y-2">
      {[['Web size', 'Free', 'neutral'], ['High res', 'from $9', 'dark'], ['Original', 'Yours', 'success']].map(([l, t, tone]) => (
        <div key={l} className="flex items-center gap-2 rounded-xl border border-border px-3.5 py-3">
          <span className="text-14-m text-type-0">{l}</span><Badge size="xs" tone={tone}>{t}</Badge>
        </div>
      ))}
    </div>
  ),
}

/** Store labels in a row: muted facts and a success saving. */
export const StoreFacts = {
  name: 'Store facts',
  render: () => (
    <div className="flex flex-wrap items-center gap-2">
      <Badge tone="muted">Qty 2</Badge>
      <Badge tone="muted">12 photos</Badge>
      <Badge tone="muted">$45 each</Badge>
      <Badge tone="success">Save 20%</Badge>
      <Badge tone="dark">Most loved</Badge>
    </div>
  ),
}

export const OnPhoto = {
  name: 'On a photo (overlay)',
  args: { tone: 'overlay' },
  render: (args) => (
    <div className="relative h-48 w-72 overflow-hidden rounded-xl">
      <img src="https://picsum.photos/id/1011/600/400" alt="" className="absolute inset-0 h-full w-full object-cover" />
      <Badge {...args} className="absolute left-3 top-3">New</Badge>
    </div>
  ),
}

/** The L1 badge tokens: --ui--{surface|text|border}-badge-{tone}. No states; only `neutral` and `overlay` have a border. */
export const Tokens = {
  name: 'Tokens (L1)',
  render: () => (
    <div className="space-y-4">
      <p className="max-w-[720px] text-13-r text-type-2"><code>--ui--{'{surface|text|border}'}-badge-{'{tone}'}</code>, each pointing at a semantic token. <code>overlay</code> sits on photos, so it uses <code>static-white-90</code> / <code>static-black</code>.</p>
      <div className="flex flex-wrap gap-2">{BADGE_TONES.map((t) => <Badge key={t} tone={t}>{t}</Badge>)}</div>
      <ToneTokens component="badge" tones={BADGE_TONES} />
    </div>
  ),
}
