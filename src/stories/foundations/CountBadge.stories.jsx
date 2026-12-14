import { DownloadSimple, Heart } from '@phosphor-icons/react'
import { CountBadge, IconButton } from '../../components/ui'
import { CORNER_NAMES } from '../../components/ui/corners'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/primitives/CountBadge.md?raw'
import { ToneTokens } from './tokenTable'

export default {
  title: 'Foundations/CountBadge',
  component: CountBadge,
  parameters: specDocs(spec),
  args: { count: 4, size: 'sm', tone: 'dark', corner: 'pill', max: 999 },
  argTypes: { size: { control: 'inline-radio', options: ['sm', 'md'] }, tone: { control: 'inline-radio', options: ['dark', 'light'] }, corner: { control: 'inline-radio', options: CORNER_NAMES } },
}

export const Playground = {}
/** `pill` (default), `rounded` (4px) or `sharp`, the same corners as Button. */
export const Corners = {
  render: () => (
    <div className="space-y-3">
      {CORNER_NAMES.map((c) => (
        <div key={c} className="flex items-center gap-2"><span className="w-20 text-12-r text-type-2">{c}</span><CountBadge corner={c} count={4} /><CountBadge corner={c} count={48} /><CountBadge corner={c} size="md" count={128} /></div>
      ))}
    </div>
  ),
}
export const Sizes = {
  name: 'Sizes (S · M)',
  render: () => (
    <div className="flex items-center gap-4">
      <CountBadge count={3} size="sm" /><CountBadge count={3} size="md" />
      <CountBadge count={42} size="sm" /><CountBadge count={42} size="md" />
      <span className="text-12-r text-type-2">S 16px · M 18px</span>
    </div>
  ),
}
export const Overflow = { name: 'Over the cap', args: { count: 1200 } }
export const Zero = { args: { count: 0 } }
export const OnAnIcon = {
  name: 'On an icon',
  render: () => (
    <div className="flex items-center gap-8">
      <span className="relative inline-flex">
        <IconButton variant="outline" aria-label="Download, 12 left"><DownloadSimple size={16} /></IconButton>
        <CountBadge count={12} className="absolute -right-1 -top-1" />
      </span>
      <span className="relative inline-flex text-destructive">
        <Heart size={24} weight="fill" />
        <CountBadge count={4} size="md" className="absolute -right-2.5 -top-1.5" />
      </span>
      <span className="relative inline-flex rounded-full bg-type-0 p-2 text-static-white">
        <DownloadSimple size={20} />
        <CountBadge count={3} tone="light" className="absolute -right-1 -top-1" />
      </span>
    </div>
  ),
}

/** The L1 count badge tokens: --ui--{surface|text}-count-badge-{tone}. No states and no border. */
export const Tokens = {
  name: 'Tokens (L1)',
  render: () => (
    <div className="space-y-4">
      <p className="max-w-[720px] text-13-r text-type-2"><code>--ui--{'{surface|text}'}-count-badge-{'{tone}'}</code>, each pointing at a semantic token. <code>light</code> sits on dark buttons, so it uses <code>static-white</code> / <code>static-black</code>.</p>
      <div className="flex gap-3"><CountBadge count={3} /><span className="rounded-full bg-static-black p-1"><CountBadge count={3} tone="light" /></span></div>
      <ToneTokens component="count-badge" tones={['dark', 'light']} roles={['surface', 'text']} />
    </div>
  ),
}
