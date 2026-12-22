import { useState } from 'react'
import { X, ArrowLeft, PencilSimple, Heart, DownloadSimple, DotsThree, Lightning, UserCircle, Trash } from '@phosphor-icons/react'
import { IconButton, ICON_BUTTON_CORNERS, INTERACTION_NAMES } from '../../components/ui'
import { ALL_ICONS, ICON_NAMES, PREFERRED_ICONS } from '../../components/ui/icons'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/primitives/IconButton.md?raw'
import { StateTokens } from './tokenTable'

const VARIANTS = ['muted', 'ghost', 'clear', 'outline', 'photo', 'glass', 'dark', 'negative', 'negative-secondary', 'negative-outline']
const NEGATIVE = ['negative', 'negative-secondary', 'negative-outline']
const SIZES = ['xs', 'sm', 'md', 'lg']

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

/** Swap the icon and pick an interaction (or `none`). The size binds the icon: 14px at XS, 16px at S and M, 20px at L. */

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
      <div className="relative h-20 w-28 overflow-hidden rounded-lg">
        <img src="https://picsum.photos/id/1011/300/200" alt="" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute right-2 top-2">
          <IconButton {...args} icon={args.icon ?? PencilSimple} variant="glass" aria-label="Edit cover" />
        </div>
      </div>
      <div className="flex gap-1 rounded-full bg-static-black p-1">
        <IconButton {...args} icon={args.icon ?? Heart} variant="dark" size="lg" aria-label="Favourite" />
        <IconButton {...args} icon={args.icon ?? X} variant="dark" size="lg" aria-label="Close" />
      </div>
      {NEGATIVE.map((v) => <IconButton key={v} {...args} icon={args.icon ?? Trash} variant={v} aria-label="Delete" />)}
    </div>
  ),
}

/** The three destructive levels, as on Button: `negative` (solid red), `negative-secondary` (red icon on a red tint) and `negative-outline` (tertiary: red icon and edge, tinting on hover), with disabled. */
export const Negative = {
  name: 'Negative (Primary · Secondary · Tertiary)',
  render: (args) => (
    <div className="space-y-4">
      {NEGATIVE.map((v) => (
        <div key={v} className="flex items-center gap-4">
          {SIZES.map((s) => <IconButton key={s} {...args} variant={v} size={s} icon={args.icon ?? Trash} aria-label="Delete" />)}
          <IconButton {...args} variant={v} icon={args.icon ?? Trash} aria-label="Delete" disabled />
          <span className="text-12-r text-type-2">{v} · S / M / L · disabled</span>
        </div>
      ))}
    </div>
  ),
}

export const Sizes = {
  name: 'Sizes (XS · S · M · L)',
  render: (args) => (
    <div className="space-y-4">
      {VARIANTS.filter((v) => v !== 'photo' && v !== 'glass' && v !== 'dark').map((v) => (
        <div key={v} className="flex items-center gap-4">
          {SIZES.map((s) => <IconButton key={s} {...args} variant={v} size={s} icon={args.icon ?? ArrowLeft} aria-label="Back" />)}
          <span className="text-12-r text-type-2">{v} · 24 / 32 / 36 / 40px · icon 14 / 16 / 16 / 20px</span>
        </div>
      ))}
    </div>
  ),
}

/** XS (24px, 14px icon) is only a corner badge on a small thumbnail: the Builder's selected photos (56px, square corners) carry a `photo` ✕ that removes the photo. It's under the 40px phone tap size, so never use it as a standalone control. */
export const OnThumbnail = {
  name: 'On a thumbnail (XS)',
  render: (args) => (
    <div className="flex gap-2">
      {[1011, 1015, 1016].map((id) => (
        <div key={id} className="relative h-14 w-14 shrink-0">
          <img src={`https://picsum.photos/id/${id}/112/112`} alt="" className="h-full w-full object-cover" />
          <IconButton {...args} icon={args.icon ?? X} variant="photo" size="xs" aria-label="Remove photo" className="absolute right-1 top-1" />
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
const TOKEN_ROWS = [...VARIANTS.filter((v) => v !== 'glass'), 'pressed'] // glass shares Button's --ui--*-glass tokens
// negative-outline reads the icon-negative-tertiary tokens (the spec's name, as on Button).
const TOKEN_PREFIX = { 'negative-outline': 'negative-tertiary' }

/** The L1 tokens behind every variant, the pressed toggle and each state. The checker shows transparency. */
/** `active`: the variant's own pressed look held on, with no ARIA. A trigger whose popover is open (the gallery nav's account menu); pass `aria-expanded`. */
export const Active = {
  name: 'Active (popover open)',
  render: () => (
    <div className="flex items-center gap-2">
      <IconButton variant="ghost" size="lg" icon={UserCircle} label="Your account" aria-expanded={false} />
      <IconButton variant="ghost" size="lg" icon={UserCircle} label="Your account" aria-expanded active />
    </div>
  ),
}

export const Tokens = {
  name: 'Tokens (L1)',
  render: () => (
    <div className="space-y-6">
      <p className="max-w-[720px] text-13-r text-type-2">
        <code>--ui--{'{surface|text|border}'}-icon-{'{variant}'}[-{'{state}'}]</code>. <code>pressed</code> is the toggle when on, whatever the variant. Active keeps the hover colour, focus equals default with <code>border-icon-*-focus</code> as the focus ring, disabled uses the shared disabled tokens (<code>type-disabled</code>, <code>surface-disabled</code> and their <code>-inverse</code> pairs). Each cell shows the token and the semantic token it points at.
      </p>
      {TOKEN_ROWS.map((v) => (
        <section key={v} className="space-y-2">
          <div className="flex items-center gap-3">
            <div className={v === 'dark' ? 'rounded-full bg-static-black p-1' : ''}>
              <IconButton variant={v === 'pressed' ? 'outline' : v} pressed={v === 'pressed' ? true : undefined} icon={v === 'pressed' ? Lightning : X} aria-label={v} />
            </div>
            <span className="text-12-r text-type-3">{v === 'pressed' ? 'pressed (any variant)' : `variant="${v}"`}</span>
          </div>
          <StateTokens prefix={`icon-${TOKEN_PREFIX[v] ?? v}`} />
        </section>
      ))}
    </div>
  ),
}
