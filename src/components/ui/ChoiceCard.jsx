import { forwardRef } from 'react'
import { ArrowRight, CaretRight } from '@phosphor-icons/react'
import { cn } from '../../lib/utils'
import { Checkbox, Radio } from './atoms'
import { Button } from './Button'
import { IconButton } from './IconButton'

// One choice from a list (a radio card), and the radiogroup around a set of them. Read the L1 choice tokens
// (--ui--{surface|text|border}-choice-*, src/index.css). Spec: design-system/components/primitives/ChoiceCard.md

// Padding, gap, type, icon and radio size per size.
const SIZES = {
  // Compact lists in side panels (DownloadPane file versions).
  sm: { box: 'gap-3 px-3 py-2', title: 'text-13-m', icon: 16, radio: 'sm', thumb: 'size-8' },
  // Default: download sizes, option cards, dashboard tiles.
  md: { box: 'gap-3 px-3.5 py-3', title: 'text-14-m', icon: 20, radio: 'md', thumb: 'size-10' },
  // Roomy forms (Payment method).
  lg: { box: 'gap-3 p-4', title: 'text-14-m', icon: 20, radio: 'md', thumb: 'size-12' },
}
// Where a separately clickable CTA sits: the card's right padding per size.
const CTA_RIGHT = { sm: 'right-3', md: 'right-3.5', lg: 'right-4' }
export const CHOICE_SIZES = Object.keys(SIZES)
export const CHOICE_VARIANTS = ['card', 'row', 'plain']
export const CHOICE_CONTROLS = ['radio', 'checkbox', 'action']
export const CHOICE_LAYOUTS = ['row', 'tile']
// What an action card shows on its right: the › (default), an icon CTA or a text CTA.
export const CHOICE_TRAILING = ['caret', 'icon', 'text']
// `titleSize`: the title's type, apart from the size's own. `lg` for a row whose name should carry as much weight as its
// price (Quick buy's package rows).
const TITLE_SIZES = { sm: 'text-13-m', md: 'text-14-m', lg: 'text-16-sb' }
export const CHOICE_TITLE_SIZES = Object.keys(TITLE_SIZES)
// `titleTone`: `default` (the title token) or `soft` (one step quieter: Quick buy's product names).
const TITLE_TONES = { default: 'text-(--ui--text-choice-title)', soft: 'text-(--ui--text-choice-title-soft)' }
export const CHOICE_TITLE_TONES = Object.keys(TITLE_TONES)

const CARD = cn(
  'rounded-xl border-(length:--stroke) bg-(--ui--surface-choice) border-(color:--ui--border-choice)',
  'hover:bg-(--ui--surface-choice-hover) hover:border-(color:--ui--border-choice-hover)',
  'aria-checked:bg-(--ui--surface-choice-selected) aria-checked:border-(color:--ui--border-choice-selected) aria-checked:hover:border-(color:--ui--border-choice-selected)',
  'disabled:border-(color:--ui--border-choice-disabled) disabled:aria-checked:border-(color:--ui--border-choice-selected-disabled)',
  'focus-visible:ring-2 focus-visible:ring-(color:--ui--border-choice-focus)'
)

// No edge: a list row that fills on hover and while it's ticked (DownloadPane sources, SizePrompt checks).
const ROW = cn(
  'rounded-xl hover:bg-(--ui--surface-choice-hover) aria-checked:bg-(--ui--surface-choice-selected)',
  'focus-visible:ring-2 focus-visible:ring-(color:--ui--border-choice-focus)'
)

/**
 * A choice card. `control` says what kind:
 * - `radio` (default): `role="radio"` with `aria-checked`, picked from a `ChoiceGroup`.
 * - `checkbox`: `role="checkbox"` with `aria-checked` and a checkbox for its indicator; toggles on its own.
 * - `action`: a plain button that moves on when tapped (SignIn's role picker, Quick buy's products); a › takes
 *   the indicator's place and nudges on hover. `selected` doesn't apply.
 * - `title` (node; put a `Badge` or ⓘ in it if needed), `description` (a quieter line), `icon` (a Phosphor component;
 *   filled while selected), `media` (any visual, e.g. a size glyph, in place of the icon), `aside` (right-hand
 *   content: a price), `children` (extra content under the description).
 * - `thumbnail`: an image URL shown as a rounded square on the left (32 / 40 / 48px for sm / md / lg; 48px on a
 *   tile), in place of the icon. Off unless given; `media` still wins over it.
 * - `trailing` (action only): what sits on the right. `caret` (default, the ›), `icon` (an icon CTA: a muted 32px
 *   `IconButton` showing `trailingIcon`, default →) or `text` (a text CTA: an outline `sm` `Button` reading
 *   `trailingText`, default "Select"), or any node. `aside` still sits before it.
 *   - With `onTrailingClick`, the icon or text CTA is its own button, clickable apart from the card: it runs
 *     `onTrailingClick` and the card's `onClick` doesn't fire. `trailingLabel` names an icon CTA (its tooltip
 *     too; default "Open"). Row layout with the indicator at the end only.
 *   - Without it, the CTA is only drawn and the whole card is the one action.
 * - `indicator`: where the radio dot / checkbox / › sits, `start`, `end` (default) or `none`.
 * - `layout`: `row` (default) or `tile` (icon or media on top, for 2–4 across); `center` centres a tile.
 * - `variant`: `card` (default, bordered), `row` (no edge; fills on hover and while selected: a list row in a
 *   pane) or `plain` (no box: a radio list row, as in the dashboard's settings).
 * - `size`: `sm` · `md` (default) · `lg`. `disabled`: the edge, text, icon and indicator take their solid `-disabled`
 *   tokens; a `thumbnail` photo fades to 50%.
 * - `titleSize`: `sm` (13-M) · `md` (14-M) · `lg` (16-SB) sets the title's type on its own; by default it follows `size`.
 * - `titleTone`: `default` · `soft` (`--ui--text-choice-title-soft`, a quieter title). Not for `plain`, which has its own.
 */
export const ChoiceCard = forwardRef(function ChoiceCard(
  { selected = false, control = 'radio', title, description, icon: Icon, media, thumbnail, aside, trailing = 'caret', trailingIcon = ArrowRight, trailingText = 'Select', trailingLabel = 'Open', onTrailingClick, indicator = 'end', layout = 'row', center = false, variant = 'card', size = 'md', titleSize, titleTone = 'default', disabled, className, children, ...props },
  ref
) {
  const s = SIZES[size] ?? SIZES.md
  const plain = variant === 'plain'
  const tile = layout === 'tile'
  const action = control === 'action'
  // A CTA of its own: a real button laid over the drawn one, which stays (invisible) to keep the layout.
  const split = action && onTrailingClick && (trailing === 'icon' || trailing === 'text') && indicator === 'end' && !tile
  const ghost = split ? 'invisible' : undefined
  const radio = indicator !== 'none' && (
    action ? (
      trailing === 'icon' ? <IconButton as="span" aria-hidden aria-disabled={disabled || undefined} variant="muted" size="sm" icon={trailingIcon} tooltip={false} className={ghost} />
      : trailing === 'text' ? <Button as="span" aria-hidden aria-disabled={disabled || undefined} variant="outline" size="sm" className={cn('shrink-0', ghost)}>{trailingText}</Button>
      : trailing === 'caret' || trailing == null ? <CaretRight size={16} className={cn('shrink-0 transition', disabled ? 'text-(--ui--text-choice-disabled)' : 'text-(--ui--text-choice-description) group-hover:translate-x-0.5 group-hover:text-(--ui--text-choice-title)')} />
      : trailing
    )
    : control === 'checkbox' ? <Checkbox checked={selected} disabled={disabled} className={plain ? 'mt-0.5' : undefined} />
    : <Radio checked={selected} disabled={disabled} size={plain ? 'md' : s.radio} className={plain ? 'mt-0.5' : undefined} />
  )
  const thumb = thumbnail && (
    <img src={thumbnail} alt="" draggable={false} className={cn('shrink-0 rounded-lg bg-(--ui--surface-choice-thumb) object-cover', tile ? 'size-12' : s.thumb, disabled && 'opacity-50')} />
  )
  const visual = media ?? thumb ?? (Icon && <Icon size={tile ? 20 : s.icon} weight={selected ? 'fill' : 'regular'} className={cn('shrink-0', disabled ? 'text-(--ui--text-choice-disabled)' : 'text-(--ui--text-choice-title)')} />)
  const card = (
    <button
      ref={ref}
      type="button"
      role={action ? undefined : control}
      aria-checked={action ? undefined : selected}
      disabled={disabled}
      className={cn(
        'group flex w-full text-left outline-none transition disabled:pointer-events-none',
        plain ? 'items-start gap-2.5 rounded-lg focus-visible:ring-2 focus-visible:ring-(color:--ui--border-choice-focus) focus-visible:ring-offset-2 ring-offset-(color:--ui--ring-choice-offset)' : cn(variant === 'row' ? ROW : CARD, s.box),
        tile ? cn('flex-col gap-2', center ? 'items-center text-center' : 'items-start') : !plain && 'items-center',
        !split && className
      )}
      {...props}
    >
      {indicator === 'start' && radio}
      {visual}
      <span className={cn('min-w-0', !tile && 'flex-1')}>
        {title != null && (
          <span
            className={cn(
              'flex flex-wrap items-center gap-1.5',
              plain ? cn('text-14-r', disabled ? 'text-(--ui--text-choice-disabled)' : selected ? 'text-(--ui--text-choice-title)' : 'text-(--ui--text-choice-title-plain)') : cn(TITLE_SIZES[titleSize] ?? (tile ? 'text-13-m' : s.title), disabled ? 'text-(--ui--text-choice-disabled)' : TITLE_TONES[titleTone] ?? TITLE_TONES.default),
              tile && center && 'justify-center'
            )}
          >
            {title}
          </span>
        )}
        {description != null && <span className={cn('block text-12-r', disabled ? 'text-(--ui--text-choice-disabled)' : 'text-(--ui--text-choice-description)', plain && 'mt-0.5')}>{description}</span>}
        {children}
      </span>
      {aside != null && <span className={cn('shrink-0 text-13-m tabular-nums', disabled ? 'text-(--ui--text-choice-disabled)' : 'text-(--ui--text-choice-aside)')}>{aside}</span>}
      {indicator === 'end' && radio}
    </button>
  )
  if (!split) return card
  const at = cn('absolute top-1/2 -translate-y-1/2', CTA_RIGHT[size] ?? CTA_RIGHT.md)
  return (
    <div className={cn('relative w-full', className)}>
      {card}
      {trailing === 'icon' ? (
        <IconButton variant="muted" size="sm" icon={trailingIcon} label={trailingLabel} disabled={disabled} onClick={onTrailingClick} className={at} />
      ) : (
        <Button variant="outline" size="sm" disabled={disabled} onClick={onTrailingClick} className={cn(at, 'shrink-0')}>{trailingText}</Button>
      )}
    </div>
  )
})

/**
 * The `role="radiogroup"` around `ChoiceCard`s (or any `role="radio"` buttons): named by `label`, laid out as a
 * grid (`gap-2`; pass grid columns in `className`), and ←/→/↑/↓ move to the next choice and pick it.
 */
export function ChoiceGroup({ label, className, style, children }) {
  const onKeyDown = (e) => {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]
    if (!step) return
    const radios = [...e.currentTarget.querySelectorAll('[role="radio"]:not(:disabled)')]
    const at = radios.indexOf(document.activeElement)
    if (at < 0) return
    e.preventDefault()
    const next = radios[(at + step + radios.length) % radios.length]
    next.focus()
    next.click()
  }
  return (
    <div role="radiogroup" aria-label={label} onKeyDown={onKeyDown} className={cn('grid gap-2', className)} style={style}>
      {children}
    </div>
  )
}
