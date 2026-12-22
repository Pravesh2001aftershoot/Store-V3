import { useState } from 'react'
import { ArrowRight, DownloadSimple, Plus, ShoppingBag, Trash, UploadSimple, Bell, Heart, ArrowCounterClockwise, EyeSlash, SlidersHorizontal, PencilSimple, Handbag, CaretDown } from '@phosphor-icons/react'
import { Button, BUTTON_VARIANTS, BUTTON_SIZES, BUTTON_CORNERS, ICON_POSITIONS, INTERACTION_NAMES } from '../../components/ui'
import { ALL_ICONS, ICON_NAMES, PREFERRED_ICONS } from '../../components/ui/icons'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/primitives/Button.md?raw'
import { StateTokens } from './tokenTable'
import { HIDE_THEME } from '../../../.storybook/theme'

// With the icon on (Icon position left / right), every story uses the picked icon there; off, each story
// shows its own sample icon.
const on = (args) => args.iconPosition && args.iconPosition !== 'none'
const ic = (args, sample, position = 'left') => (on(args) ? { icon: args.icon, iconRight: args.iconRight, iconPosition: args.iconPosition } : { icon: sample, iconPosition: position })
const HEIGHTS = { xs: 24, sm: 28, md: 32, lg: 36, xl: 40, '2xl': 48 }

export default {
  title: 'Foundations/Button',
  component: Button,
  parameters: specDocs(spec),
  args: { children: 'Add to cart', variant: 'default', size: 'md', corner: 'pill', iconPosition: 'none', icon: 'Plus', iconRight: 'ArrowRight', count: undefined, countMax: 99, interaction: 'none', status: 'none', active: false, showText: true, disabled: false },
  argTypes: {
    variant: { control: 'inline-radio', options: BUTTON_VARIANTS },
    size: { control: 'inline-radio', options: BUTTON_SIZES },
    corner: { name: 'Corner', control: 'inline-radio', options: BUTTON_CORNERS, description: '`pill`: fully rounded (default). `rounded`: the spec\'s 4px radius (6px at 2XL). `sharp`: square corners.' },
    iconPosition: { name: 'Icon position', control: 'inline-radio', options: ICON_POSITIONS, description: 'Turns the icon on, on the left or right, on both sides (`both`), or off (`none`), like Figma\'s Icon = Text only / Left / Right.' },
    icon: { control: 'select', options: ICON_NAMES, mapping: ALL_ICONS, if: { arg: 'iconPosition', neq: 'none' }, description: 'Swap the icon for any Phosphor icon (preferred ones first, then A–Z). Shows once an icon position is on; starts as Plus. Colour and size stay the button\'s.' },
    iconRight: { name: 'Right icon', control: 'select', options: ICON_NAMES, mapping: ALL_ICONS, if: { arg: 'iconPosition', eq: 'both' }, description: 'The right slot\'s icon when Icon position is `both` (ArrowRight by default). A `count` takes its place.' },
    count: { name: 'Count', control: 'number', description: 'A number badge in the right slot (`CountBadge`), in place of a right icon. Pair it with a left icon for a two-slot button. Clear it to remove.' },
    countMax: { name: 'Count max', control: 'number', if: { arg: 'count', exists: true }, description: 'Above this the badge reads "99+".' },
    showText: { name: 'Show text', control: 'boolean', description: 'Off: the label goes, leaving only the left and right slots with even padding. The left icon comes on if no slot is. A string label becomes the `aria-label`.' },
    interaction: { control: 'select', options: INTERACTION_NAMES, description: 'Icon hover motion. `none` turns interactions off.' },
    status: { control: 'inline-radio', options: ['none', 'loading', 'done'], mapping: { none: undefined } },
    disabled: { control: 'boolean' },
    children: { control: 'text' },
    as: { control: false },
  },
}

/** Every prop is a control: turn the icon on (left / right) and swap it, pick an interaction (or `none`), change size, variant and status. */
export const Playground = {}

export const Variants = {
  name: 'Variants (Primary · Secondary · Tertiary · Clear · Negative · Negative secondary · Negative tertiary · Light · Glass · Text)',
  render: (args) => (
    <div className="flex flex-wrap items-center gap-3">
      {BUTTON_VARIANTS.map((v) => (
        v === 'glass' ? (
          <div key={v} className="relative overflow-hidden rounded-xl p-3">
            <img src="https://picsum.photos/id/1011/300/200" alt="" className="absolute inset-0 h-full w-full object-cover" />
            <Button {...args} variant={v} className="relative">{v}</Button>
          </div>
        ) : (
          <div key={v} className={v === 'light' ? 'rounded-xl bg-static-black p-3' : 'p-3'}>
            <Button {...args} variant={v}>{v}</Button>
          </div>
        )
      ))}
    </div>
  ),
}

export const Sizes = {
  name: 'Sizes (XS · S · M · L · XL · 2XL)',
  render: (args) => (
    <div className="space-y-4">
      {[{ label: 'Text only', position: 'none' }, { label: 'Left icon', position: 'left' }, { label: 'Right icon', position: 'right' }, { label: 'Both icons', position: 'both' }, { label: 'Icon + count', position: 'left', count: 3 }].map((row) => (
        <div key={row.label} className="flex flex-wrap items-center gap-3">
          <span className="w-20 text-12-r text-type-2">{row.label}</span>
          {BUTTON_SIZES.map((s) => (
            <Button key={s} {...args} iconPosition={row.position} icon={on(args) ? args.icon : row.position === 'right' ? ArrowRight : Plus} iconRight={args.iconRight} count={row.count ?? args.count} size={s}>{`${s} · ${HEIGHTS[s]}`}</Button>
          ))}
        </div>
      ))}
      <p className="text-12-r text-type-2">Icons are bound to the size: 12px at XS, 16px from S to XL, 20px at 2XL. 2XL is ours (phone CTAs), not in the spec.</p>
    </div>
  ),
}

/** The three corner styles at every size. `rounded` is the spec's 4px (Figma Corner Radius, XS–XL); 2XL, ours, uses 6px. */
export const Corners = {
  render: (args) => (
    <div className="space-y-4">
      {BUTTON_CORNERS.map((c) => (
        <div key={c} className="flex flex-wrap items-center gap-3">
          <span className="w-20 text-12-r text-type-2">{c}</span>
          {BUTTON_SIZES.map((s) => (
            <Button key={s} {...args} corner={c} size={s} {...ic(args, Plus)}>{`${s} · ${HEIGHTS[s]}`}</Button>
          ))}
        </div>
      ))}
      <div className="flex flex-wrap items-center gap-3">
        <span className="w-20 text-12-r text-type-2">variants</span>
        {['secondary', 'outline', 'negative'].map((v) => <Button key={v} {...args} variant={v} corner="rounded" size="xl">{`${v} · rounded`}</Button>)}
        {['secondary', 'outline', 'negative'].map((v) => <Button key={v + 's'} {...args} variant={v} corner="sharp" size="xl">{`${v} · sharp`}</Button>)}
      </div>
    </div>
  ),
}

/** Each interaction from the library on a matching icon (or the icon picked in the controls). Hover or Tab onto a button to play it. */
export const Interactions = {
  render: (args) => (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <Button {...args} {...ic(args, ArrowRight, 'right')} interaction="slide">Slide</Button>
        <Button {...args} variant="outline" {...ic(args, ArrowRight, 'right')} interaction="nudge">Nudge</Button>
        <Button {...args} variant="secondary" {...ic(args, UploadSimple)} interaction="lift">Lift</Button>
        <Button {...args} variant="outline" {...ic(args, Heart)} interaction="pop">Pop</Button>
        <Button {...args} variant="ghost" {...ic(args, ArrowCounterClockwise)} interaction="rotate">Rotate</Button>
        <Button {...args} variant="negative" {...ic(args, Trash)} interaction="wiggle">Wiggle</Button>
        <Button {...args} variant="link" {...ic(args, Bell)} interaction="wiggle">Text variant</Button>
        <Button {...args} variant="outline" {...ic(args, Bell)} interaction="none">None (off)</Button>
      </div>
      <p className="text-12-r text-type-2">Plays on hover and keyboard focus. Off for disabled buttons and when the system asks for reduced motion.</p>
    </div>
  ),
}

/** The `link` variant underlines on hover by default; `underline="always"` keeps the line at rest, for a name in a table or list that opens something. */
export const LinkUnderline = {
  name: 'Link underline',
  render: (args) => (
    <div className="flex flex-wrap items-center gap-6">
      <Button {...args} variant="link">Hover (default)</Button>
      <Button {...args} variant="link" underline="always">Always</Button>
    </div>
  ),
}

export const States = {
  render: (args) => (
    <div className="space-y-4">
      <p className="text-12-r text-type-2">Hover and press each one. Tab to see the focus ring.</p>
      {BUTTON_VARIANTS.filter((v) => v !== 'light' && v !== 'glass').map((v) => (
        <div key={v} className="flex flex-wrap items-center gap-3">
          <span className="w-32 text-12-r text-type-2">{v}</span>
          <Button {...args} variant={v} {...ic(args, Plus)}>Default</Button>
          <Button {...args} variant={v} {...ic(args, Plus)} disabled>Disabled</Button>
          <Button {...args} variant={v} {...ic(args, Plus)} status="loading">Loading</Button>
          <Button {...args} variant={v} {...ic(args, Plus)} status="done">Done</Button>
        </div>
      ))}
    </div>
  ),
}

/** The three negative levels, like the neutral ones: `negative` (solid red, the destructive action in a confirm dialog), `negative-secondary` (red on a red tint) and `negative-outline` (tertiary: red text and edge on `surface-1`, tinting on hover). */
export const Negative = {
  name: 'Negative (Primary · Secondary · Tertiary)',
  render: (args) => (
    <div className="space-y-4">
      {['negative', 'negative-secondary', 'negative-outline'].map((v) => (
        <div key={v} className="flex flex-wrap items-center gap-3">
          <span className="w-32 text-12-r text-type-2">{v}</span>
          <Button {...args} variant={v} {...ic(args, Trash)}>Delete gallery</Button>
          <Button {...args} variant={v} {...ic(args, Trash)} disabled>Disabled</Button>
          <Button {...args} variant={v} {...ic(args, Trash)} status="loading">Deleting…</Button>
        </div>
      ))}
      <div className="flex gap-2 max-sm:flex-col-reverse">
        <Button {...args} variant="outline" size="xl" className="max-sm:w-full">Cancel</Button>
        <Button {...args} variant="negative" size="xl" icon={Trash} className="max-sm:w-full">Delete</Button>
      </div>
      <p className="text-12-r text-type-2">Solid <code>negative</code> for the confirming action; <code>negative-secondary</code> or <code>negative-outline</code> for a destructive action that opens that confirm (Delete gallery in a settings pane, Remove in a row).</p>
    </div>
  ),
}

function LoadingDemo(args) {
  const [status, setStatus] = useState()
  const run = () => {
    setStatus('loading')
    setTimeout(() => setStatus('done'), 1200)
    setTimeout(() => setStatus(undefined), 2600)
  }
  return (
    <Button {...args} {...ic(args, DownloadSimple)} status={status} onClick={run}>
      {status === 'loading' ? 'Downloading…' : status === 'done' ? 'Downloaded' : 'Download'}
    </Button>
  )
}
/** `status="loading"` swaps the icon for a spinner and blocks clicks; `done` swaps it for a check. Click it. */
export const Loading = { name: 'Loading and done', render: (args) => <LoadingDemo {...args} /> }

/** Both slots on: a left icon with a right icon (`iconPosition="both"`), or a left icon with a number badge (`count`). Both sides use the tighter icon padding. The badge's tone follows the variant: light on `default`, `negative` and `glass`, dark on the rest. */
export const BothSlots = {
  name: 'Both slots (icon + icon · icon + count)',
  render: (args) => (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <span className="w-20 text-12-r text-type-2">icon + icon</span>
        <Button {...args} iconPosition="both" icon={ShoppingBag} iconRight={ArrowRight} interaction="slide">Buy package</Button>
        <Button {...args} variant="outline" iconPosition="both" icon={DownloadSimple} iconRight={CaretDown}>Download</Button>
      </div>
      {['default', 'secondary', 'outline', 'ghost', 'negative'].map((v) => (
        <div key={v} className="flex flex-wrap items-center gap-3">
          <span className="w-20 text-12-r text-type-2">{v}</span>
          <Button {...args} variant={v} icon={Handbag} iconPosition="left" count={3}>Cart</Button>
          <Button {...args} variant={v} icon={EyeSlash} iconPosition="left" count={12}>Hidden</Button>
          <Button {...args} variant={v} icon={Heart} iconPosition="left" count={240}>Favourites</Button>
          <Button {...args} variant={v} icon={Handbag} iconPosition="left" count={3} status="loading">Cart</Button>
          <Button {...args} variant={v} icon={Handbag} iconPosition="left" count={3} disabled>Cart</Button>
        </div>
      ))}
      <p className="text-12-r text-type-2">The badge is hidden from screen readers: put the count in the button's name too (<code>aria-label=&quot;Cart, 3 items&quot;</code>).</p>
    </div>
  ),
}

/** `showText={false}`: the label goes and only the left and right slots stay (icon + icon, icon + count, or one icon), with the `both` padding on each side. The string label becomes the `aria-label`. For a single icon on its own, prefer `IconButton`. */
export const SlotsOnly = {
  name: 'Slots only (text off)',
  render: (args) => (
    <div className="space-y-4">
      {[{ label: 'icon + icon', props: { iconPosition: 'both', icon: DownloadSimple, iconRight: CaretDown } }, { label: 'icon + count', props: { icon: Handbag, iconPosition: 'left', count: 3 } }, { label: 'left icon', props: { icon: Heart, iconPosition: 'left' } }, { label: 'right icon', props: { icon: ArrowRight, iconPosition: 'right' } }].map((row) => (
        <div key={row.label} className="flex flex-wrap items-center gap-3">
          <span className="w-24 text-12-r text-type-2">{row.label}</span>
          {BUTTON_SIZES.map((s) => (
            <Button key={s} {...args} variant={row.label === 'icon + count' ? 'secondary' : args.variant} {...row.props} size={s} showText={false}>{row.label}</Button>
          ))}
        </div>
      ))}
      <div className="flex flex-wrap items-center gap-3">
        <span className="w-24 text-12-r text-type-2">toggle</span>
        <Button {...args} iconPosition="both" icon={DownloadSimple} iconRight={CaretDown}>Download</Button>
        <Button {...args} iconPosition="both" icon={DownloadSimple} iconRight={CaretDown} showText={false}>Download</Button>
      </div>
    </div>
  ),
}

function ActiveDemo() {
  const [hidden, setHidden] = useState(false)
  const [open, setOpen] = useState(true)
  return (
    <div className="flex items-center gap-1">
      <Button variant="ghost" size="xl" icon={SlidersHorizontal} active={open} aria-expanded={open} onClick={() => setOpen((o) => !o)}>Layout</Button>
      <Button variant="ghost" size="xl" icon={EyeSlash} active={hidden} aria-pressed={hidden} onClick={() => setHidden((h) => !h)}>Hidden 3</Button>
    </div>
  )
}
/** `active` holds the variant's pressed look: a toolbar toggle that's on (Hidden) or a trigger whose popover is open (Layout). The gallery nav's top-bar actions. It sets no ARIA. */
export const Active = { name: 'Active (toolbar toggle)', render: () => <ActiveDemo /> }

export const Truncation = {
  name: 'Long label (truncates)',
  render: (args) => (
    <div className="w-[220px] space-y-3 rounded-xl border border-dashed border-input p-3">
      <Button {...args} {...ic(args, ShoppingBag)} className="w-full">Choose photos for this package and continue</Button>
      <p className="text-12-r text-type-2">One line, ellipsis. Keep labels to 1–3 words, 24 characters at most.</p>
    </div>
  ),
}

export const FullWidth = {
  name: 'Full width',
  render: (args) => (
    <div className="w-[360px] space-y-2">
      <Button {...args} size="xl" {...ic(args, DownloadSimple)} className="w-full">Download 3 photos</Button>
      <Button {...args} size="xl" variant="outline" className="w-full">Cancel</Button>
    </div>
  ),
}

// L1 button tokens: --ui--{surface|text|border}-{variant}[-{state}] (src/index.css).
const TOKEN_VARIANTS = [['primary', 'default'], ['secondary', 'secondary'], ['tertiary', 'outline'], ['clear', 'ghost'], ['negative', 'negative'], ['negative-secondary', 'negative-secondary'], ['negative-tertiary', 'negative-outline'], ['light', 'light'], ['glass', 'glass'], ['link', 'link']]
/** The L1 button tokens behind every variant and state. Swatches read the live tokens; the checker shows transparency. */
export const Tokens = {
  name: 'Tokens (L1)',
  render: () => (
    <div className="space-y-6">
      <p className="max-w-[720px] text-13-r text-type-2">
        <code>--ui--{'{surface|text|border}'}-{'{variant}'}[-{'{state}'}]</code>. Active (pressed) keeps the hover colour, focus equals default with <code>border-*-focus</code> as the focus ring, disabled uses the shared disabled tokens (<code>type-disabled</code>, <code>surface-disabled</code> and their <code>-inverse</code> pairs). Each cell shows the token and the semantic token it points at.
      </p>
      {TOKEN_VARIANTS.map(([name, code]) => (
        <section key={name} className="space-y-2">
          <div className="flex items-center gap-3">
            <div className={code === 'glass' || code === 'light' ? 'rounded-full bg-scrim-60 p-1' : ''}>
              <Button variant={code} size="md">{name}</Button>
            </div>
            <span className="text-12-r text-type-3">variant=&quot;{code}&quot;</span>
          </div>
          <StateTokens prefix={name} />
        </section>
      ))}
    </div>
  ),
}

/** Every variant in the light and the dark theme, side by side, with a disabled row. The dark panel sets `data-theme="dark"`: the L1 tokens re-point to dark L0 greys and the Button's tokens follow (src/index.css, L1 · Dark). Hover, press and Tab each one. */
export const Themes = {
  name: 'Light and dark theme',
  args: { theme: 'light' },
  argTypes: HIDE_THEME,
  render: ({ theme, ...args }) => (
    <div className="grid gap-4 lg:grid-cols-2">
      {['light', 'dark'].map((t) => (
        <div key={t} data-theme={t} className="space-y-3 rounded-xl border border-border bg-surface-0 p-4">
          <span className="text-12-sb uppercase text-type-2">{t}</span>
          {[false, true].map((disabled) => (
            <div key={String(disabled)} className="flex flex-wrap items-center gap-2">
              {BUTTON_VARIANTS.filter((v) => v !== 'glass').map((v) => (
                <div key={v} className={v === 'light' ? 'rounded-full bg-static-black p-1' : ''}>
                  <Button {...args} variant={v} disabled={disabled}>{v}</Button>
                </div>
              ))}
            </div>
          ))}
        </div>
      ))}
    </div>
  ),
}

/** Over a photo: `glass` on a full photo cover, `light` where the pill may sit over a plain backdrop (composed covers). */
export const OverPhoto = {
  name: 'Over a photo (Glass · Light)',
  render: () => (
    <div className="relative flex h-48 w-[480px] max-w-full items-start justify-end gap-2 overflow-hidden rounded-xl p-4">
      <img src="https://picsum.photos/id/1011/900/400" alt="" className="absolute inset-0 h-full w-full object-cover" />
      <Button variant="glass" size="lg" icon={PencilSimple} className="relative">Edit cover</Button>
      <Button variant="glass" size="lg" icon={Handbag} className="relative">Print store</Button>
      <div className="absolute bottom-4 right-4 flex gap-2">
        <Button variant="light" size="lg" icon={PencilSimple}>Edit cover</Button>
        <Button variant="light" size="lg" icon={Handbag}>Print store</Button>
      </div>
    </div>
  ),
}

export const PhoneStack = {
  name: 'Phone: stacked, full width',
  globals: { viewport: { value: 'phone' } },
  render: () => (
    <div className="flex gap-2 max-sm:flex-col-reverse">
      <Button variant="outline" size="2xl" className="max-sm:w-full">View cart</Button>
      <Button size="2xl" icon={ArrowRight} iconPosition="right" interaction="slide" className="max-sm:w-full">Checkout</Button>
    </div>
  ),
}
