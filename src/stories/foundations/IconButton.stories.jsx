import { useState } from 'react'
import { X, ArrowLeft, PencilSimple, Heart, DownloadSimple, DotsThree, Lightning } from '@phosphor-icons/react'
import { IconButton, ICON_BUTTON_CORNERS, INTERACTION_NAMES } from '../../components/ui'
import { ALL_ICONS, ICON_NAMES, PREFERRED_ICONS } from '../../components/ui/icons'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/primitives/IconButton.md?raw'

const VARIANTS = ['muted', 'ghost', 'clear', 'outline', 'photo', 'dark']
const SIZES = ['sm', 'md', 'lg']

export default {
  title: 'Foundations/IconButton',
  component: IconButton,
  parameters: specDocs(spec),
  args: { variant: 'muted', size: 'md', corner: 'pill', icon: 'None', interaction: 'none', disabled: false, 'aria-label': 'Close' },
  argTypes: {
    variant: { control: 'inline-radio', options: VARIANTS },
    size: { control: 'inline-radio', options: SIZES },
    corner: { name: 'Corner', control: 'inline-radio', options: ICON_BUTTON_CORNERS, description: '`pill`: round (default). `rounded`: the spec\'s 4px radius. `sharp`: square corners.' },
    icon: { control: 'select', options: ['None', ...ICON_NAMES], mapping: { None: undefined, ...ALL_ICONS }, description: 'Swap the icon for any Phosphor icon (preferred ones first, then A–Z). Every story uses the one picked here; `None` shows each story\'s own sample icon. Colour and size stay the button\'s.' },
    interaction: { control: 'select', options: INTERACTION_NAMES, description: 'Icon hover motion. `none` turns interactions off.' },
    as: { control: false },
  },
}

/** Swap the icon and pick an interaction (or `none`). The size binds the icon: 16px at S and M, 20px at L. */

export const Playground = { render: (args) => <IconButton {...args} icon={args.icon ?? X} /> }

export const Variants = {
  render: (args) => (
    <div className="flex flex-wrap items-center gap-4">
      <IconButton {...args} icon={args.icon ?? X} variant="muted" aria-label="Close" />
      <IconButton {...args} icon={args.icon ?? DotsThree} variant="ghost" aria-label="More" />
      <IconButton {...args} icon={args.icon ?? PencilSimple} variant="outline" aria-label="Edit heading" />
      <div className="relative h-20 w-28 overflow-hidden rounded-lg">
        <img src="https://picsum.photos/id/1011/300/200" alt="" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute right-2 top-2 flex gap-1.5">
          <IconButton {...args} icon={args.icon ?? Heart} variant="photo" size="sm" aria-label="Favourite" />
          <IconButton {...args} icon={args.icon ?? DownloadSimple} variant="photo" size="sm" aria-label="Download" />
        </div>
      </div>
      <div className="flex gap-1 rounded-full bg-type-0 p-1">
        <IconButton {...args} icon={args.icon ?? Heart} variant="dark" size="lg" aria-label="Favourite" />
        <IconButton {...args} icon={args.icon ?? X} variant="dark" size="lg" aria-label="Close" />
      </div>
    </div>
  ),
}

export const Sizes = {
  name: 'Sizes (S · M · L)',
  render: (args) => (
    <div className="space-y-4">
      {VARIANTS.filter((v) => v !== 'photo' && v !== 'dark').map((v) => (
        <div key={v} className="flex items-center gap-4">
          {SIZES.map((s) => <IconButton key={s} {...args} variant={v} size={s} icon={args.icon ?? ArrowLeft} aria-label="Back" />)}
          <span className="text-12-r text-type-2">{v} · 32 / 36 / 40px · icon 16 / 16 / 20px</span>
        </div>
      ))}
    </div>
  ),
}

/** Round (`pill`), 4px (`rounded`) and square (`sharp`) at every size. */
export const Corners = {
  render: (args) => (
    <div className="space-y-4">
      {ICON_BUTTON_CORNERS.map((c) => (
        <div key={c} className="flex items-center gap-4">
          {SIZES.map((s) => <IconButton key={s} {...args} variant="outline" corner={c} size={s} icon={args.icon ?? X} aria-label="Close" />)}
          <span className="text-12-r text-type-2">{c}</span>
        </div>
      ))}
    </div>
  ),
}

export const Disabled = { args: { disabled: true }, render: (args) => <IconButton {...args} icon={args.icon ?? X} /> }

/** The same interaction library as Button, on hover and keyboard focus. */
export const Interactions = {
  render: (args) => (
    <div className="flex flex-wrap items-center gap-4">
      {[['slide', 'ArrowRight'], ['nudge', 'CaretRight'], ['lift', 'UploadSimple'], ['pop', 'Heart'], ['rotate', 'Plus'], ['wiggle', 'Bell'], ['none', 'X']].map(([it, name]) => (
        <div key={it} className="flex flex-col items-center gap-1.5">
          <IconButton {...args} variant="outline" icon={args.icon ?? PREFERRED_ICONS[name]} interaction={it} aria-label={it} />
          <span className="text-12-r text-type-2">{it}</span>
        </div>
      ))}
    </div>
  ),
}

/** A toggle: `pressed` sets aria-pressed and fills it dark when on (Quick buy on a catalog's product row and card). */
function PressedDemo(args) {
  const [on, setOn] = useState(true)
  return (
    <div className="flex items-center gap-4">
      <IconButton {...args} icon={args.icon ?? <Lightning weight={on ? 'fill' : 'regular'} />} variant="outline" size="sm" pressed={on} onClick={() => setOn(!on)} aria-label={on ? 'Remove from quick buy' : 'Add to quick buy'} />
      <IconButton {...args} icon={args.icon ?? Lightning} variant="outline" size="sm" pressed={false} disabled aria-label="Add to quick buy" />
      <span className="text-12-r text-type-2">On · off (disabled) · click the first to toggle</span>
    </div>
  )
}
export const Pressed = { name: 'Pressed (toggle)', render: (args) => <PressedDemo {...args} /> }

// L1 icon button tokens: --ui--{surface|text|border}-icon-{variant}[-{state}] (src/index.css).
const TOKEN_STATES = ['', 'hover', 'active', 'focus', 'disabled']
const TOKEN_ROWS = [...VARIANTS, 'pressed']

function TokenCell({ name }) {
  return (
    <div className="flex items-center gap-1.5">
      <span className="h-4 w-4 shrink-0 rounded-sm border border-focus-halo-strong bg-[conic-gradient(var(--surface-2)_25%,var(--surface-1)_0_50%,var(--surface-2)_0_75%,var(--surface-1)_0)] bg-[length:8px_8px]">
        <span className="block h-full w-full rounded-sm" style={{ background: `var(${name})` }} />
      </span>
      <code className="truncate text-11-r text-type-2">{name.replace('--ui--', '')}</code>
    </div>
  )
}

/** The L1 tokens behind every variant, the pressed toggle and each state. The checker shows transparency. */
export const Tokens = {
  name: 'Tokens (L1)',
  render: () => (
    <div className="space-y-6">
      <p className="max-w-[720px] text-13-r text-type-2">
        <code>--ui--{'{surface|text|border}'}-icon-{'{variant}'}[-{'{state}'}]</code>. <code>pressed</code> is the toggle when on, whatever the variant. Active keeps the hover colour, focus equals default with <code>border-icon-*-focus</code> as the focus ring, disabled uses the shared disabled greys (grey-500-40 text, grey-600-40 / grey-200-20 fills).
      </p>
      {TOKEN_ROWS.map((v) => (
        <section key={v} className="space-y-2">
          <div className="flex items-center gap-3">
            <div className={v === 'dark' ? 'rounded-full bg-static-black p-1' : ''}>
              <IconButton variant={v === 'pressed' ? 'outline' : v} pressed={v === 'pressed' ? true : undefined} icon={v === 'pressed' ? Lightning : X} aria-label={v} />
            </div>
            <span className="text-12-r text-type-3">{v === 'pressed' ? 'pressed (any variant)' : `variant="${v}"`}</span>
          </div>
          <div className="overflow-x-auto rounded-xl border border-border bg-surface-1">
            <table className="w-full min-w-[760px] text-left">
              <thead>
                <tr className="border-b border-border text-11-sb uppercase text-type-2">
                  <th className="w-20 px-3 py-2">Role</th>
                  {TOKEN_STATES.map((st) => <th key={st} className="px-3 py-2">{st || 'default'}</th>)}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {['surface', 'text', 'border'].map((role) => (
                  <tr key={role}>
                    <td className="px-3 py-2 text-12-m text-type-0">{role}</td>
                    {TOKEN_STATES.map((st) => <td key={st} className="px-3 py-2"><TokenCell name={`--ui--${role}-icon-${v}${st ? `-${st}` : ''}`} /></td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ))}
    </div>
  ),
}
