import { Check, Sparkle } from '@phosphor-icons/react'
import { Badge, BADGE_ICON_POSITIONS, BADGE_SIZES } from '../../components/ui'
import { iconControl } from './iconOptions'
import { CORNER_NAMES } from '../../components/ui/corners'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/primitives/Badge.md?raw'
import { ToneTokens } from './tokenTable'

const TONES = ['default', 'dark', 'success', 'muted']

export default {
  title: 'Foundations/Badge',
  component: Badge,
  parameters: specDocs(spec),
  args: { children: 'Bestseller', tone: 'default', corner: 'pill', size: 'sm', showIcon: false, icon: 'Sparkle', iconPosition: 'left' },
  // `showIcon` is a story switch: the badge shows `icon` only when it's given.
  render: ({ showIcon, icon, ...args }) => <Badge {...args} icon={showIcon ? icon : undefined} />,
  argTypes: {
    tone: { control: 'inline-radio', options: TONES },
    corner: { control: 'inline-radio', options: CORNER_NAMES },
    size: { control: 'inline-radio', options: BADGE_SIZES, description: '`sm` (default, 11px type) or `md` (13px type, 14px icon). Callers pick `md` on phones.' },
    children: { control: 'text' },
    showIcon: { control: 'boolean', name: 'show icon', description: 'Story switch: shows `icon` (off by default).' },
    icon: { ...iconControl(), if: { arg: 'showIcon' }, description: 'A Phosphor icon, 12px bold.' },
    iconPosition: { control: 'inline-radio', options: BADGE_ICON_POSITIONS, if: { arg: 'showIcon' }, description: '`left` (default) or `right`.' },
  },
}

export const Playground = {}
/** `pill` (default), `rounded` (4px) or `sharp`, the same corners as Button. */
export const Corners = {
  render: () => (
    <div className="space-y-3 bg-surface-2 p-4">
      {CORNER_NAMES.map((c) => (
        <div key={c} className="flex items-center gap-2"><span className="w-20 text-12-r text-type-2">{c}</span>{TONES.map((t) => <Badge key={t} corner={c} tone={t}>{t}</Badge>)}</div>
      ))}
    </div>
  ),
}

/** `sm` (default) and `md`, the larger one callers use on phones. */
export const Sizes = {
  render: () => (
    <div className="space-y-3 bg-surface-2 p-4">
      {BADGE_SIZES.map((z) => (
        <div key={z} className="flex items-center gap-2"><span className="w-20 text-12-r text-type-2">{z}</span>{TONES.map((t) => <Badge key={t} size={z} tone={t} icon={Check}>{t}</Badge>)}</div>
      ))}
    </div>
  ),
}

export const Tones = {
  render: (args) => (
    <div className="flex flex-wrap items-center gap-3">
      {TONES.map((t) => <Badge key={t} {...args} tone={t}>{t}</Badge>)}
    </div>
  ),
}

/** `icon` with `iconPosition` `left` or `right`, in every tone. */
export const WithIcon = {
  name: 'With icon (left · right)',
  render: () => (
    <div className="space-y-3 bg-surface-2 p-4">
      <div className="flex flex-wrap items-center gap-2">{TONES.map((t) => <Badge key={t} tone={t} icon={Check}>Great quality</Badge>)}</div>
      <div className="flex flex-wrap items-center gap-2">{TONES.map((t) => <Badge key={t} tone={t} icon={Sparkle} iconPosition="right">New</Badge>)}</div>
    </div>
  ),
}

/** Every tone is the same height: the stroke is on all of them, drawn only on `default`, so swapping tones doesn't move anything. */
export const SameHeight = {
  name: 'Same height in every tone',
  render: () => (
    <div className="flex items-start gap-2 bg-surface-2 p-4">
      {TONES.map((t) => <Badge key={t} tone={t}>{t}</Badge>)}
    </div>
  ),
}

export const OnPhoto = {
  name: 'On a photo',
  render: (args) => (
    <div className="relative h-48 w-72 overflow-hidden rounded-xl">
      <img src="https://picsum.photos/id/1011/600/400" alt="" className="absolute inset-0 h-full w-full object-cover" />
      <Badge {...args} className="absolute left-3 top-3">New</Badge>
    </div>
  ),
}

/** The L1 badge tokens: --ui--{surface|text|border}-badge-{tone}. No states; only `default` has a border. */
export const Tokens = {
  name: 'Tokens (L1)',
  render: () => (
    <div className="space-y-4">
      <p className="max-w-[720px] text-13-r text-type-2"><code>--ui--{'{surface|text|border}'}-badge-{'{tone}'}</code>, each pointing at a semantic token. <code>default</code> sits on photos, so it uses <code>static-white-90</code> / <code>static-black</code>.</p>
      <div className="flex flex-wrap gap-2">{TONES.map((t) => <Badge key={t} tone={t}>{t}</Badge>)}</div>
      <ToneTokens component="badge" tones={TONES} />
    </div>
  ),
}
