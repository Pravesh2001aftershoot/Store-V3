import { DownloadSimple, Handbag, Heart } from '@phosphor-icons/react'
import { Button, CountBadge, COUNT_BADGE_TONES, IconButton } from '../../components/ui'
import { CORNER_NAMES } from '../../components/ui/corners'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/primitives/CountBadge.md?raw'
import { ToneTokens } from './tokenTable'
import { THEME_ARGS, THEME_ARG_TYPES, withTheme } from '../../../.storybook/theme'

export default {
  title: 'Foundations/CountBadge',
  component: CountBadge,
  parameters: specDocs(spec),
  decorators: [withTheme],
  args: { ...THEME_ARGS, count: 4, size: 'sm', tone: 'dark', corner: 'pill', max: 999 },
  argTypes: {
    size: { control: 'inline-radio', options: ['sm', 'md'] },
    tone: { control: 'inline-radio', options: COUNT_BADGE_TONES, description: '`dark`: contrasts with the page (follows `primary`). `inverse`: on a `primary` fill (the primary Button). `light`: on photos, red and see-through fills, white in any theme.' },
    corner: { control: 'inline-radio', options: CORNER_NAMES },
    ...THEME_ARG_TYPES,
  },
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
      <span className="relative inline-flex rounded-full bg-static-black p-2 text-static-white">
        <DownloadSimple size={20} />
        <CountBadge count={3} tone="light" className="absolute -right-1 -top-1" />
      </span>
    </div>
  ),
}

/** Each tone where it's used, in the light and the dark theme: `dark` on the page and on secondary / outline / ghost buttons, `inverse` on the primary button, `light` on negative and glass buttons and over a photo. */
export const Themes = {
  name: 'Light and dark theme',
  argTypes: { theme: { table: { disable: true } } },
  render: () => (
    <div className="grid gap-4 lg:grid-cols-2">
      {['light', 'dark'].map((t) => (
        <div key={t} data-theme={t} className="space-y-3 rounded-xl border border-border bg-surface-0 p-4">
          <span className="text-12-sb uppercase text-type-2">{t}</span>
          <div className="flex flex-wrap items-center gap-3">
            {COUNT_BADGE_TONES.map((tone) => (
              <span key={tone} className="flex items-center gap-1.5 text-12-r text-type-2">
                <span className={tone === 'light' ? 'rounded-full bg-static-black p-1' : tone === 'inverse' ? 'rounded-full bg-primary p-1' : ''}><CountBadge count={4} tone={tone} /></span>
                {tone}
              </span>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {['default', 'secondary', 'outline', 'ghost', 'negative'].map((v) => <Button key={v} variant={v} icon={Handbag} iconPosition="left" count={3}>{v}</Button>)}
          </div>
          <div className="relative flex h-14 items-center overflow-hidden rounded-xl px-3">
            <img src="https://picsum.photos/id/1011/600/120" alt="" className="absolute inset-0 h-full w-full object-cover" />
            <Button variant="glass" icon={Handbag} iconPosition="left" count={3} className="relative">glass</Button>
          </div>
        </div>
      ))}
    </div>
  ),
}

/** The L1 count badge tokens: --ui--{surface|text}-count-badge-{tone}. No states and no border. */
export const Tokens = {
  name: 'Tokens (L1)',
  render: () => (
    <div className="space-y-4">
      <p className="max-w-[720px] text-13-r text-type-2"><code>--ui--{'{surface|text}'}-count-badge-{'{tone}'}</code>, each pointing at a semantic token. <code>dark</code> follows <code>primary</code>; <code>inverse</code> is <code>primary-foreground</code> on <code>primary</code>, so it flips with the theme; <code>light</code> sits on photos, red and see-through fills, so it uses <code>static-white</code> / <code>static-black</code> in any theme.</p>
      <div className="flex gap-3"><CountBadge count={3} /><span className="rounded-full bg-primary p-1"><CountBadge count={3} tone="inverse" /></span><span className="rounded-full bg-static-black p-1"><CountBadge count={3} tone="light" /></span></div>
      <ToneTokens component="count-badge" tones={COUNT_BADGE_TONES} roles={['surface', 'text']} />
    </div>
  ),
}
