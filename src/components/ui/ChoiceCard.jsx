import { forwardRef } from 'react'
import { cn } from '../../lib/utils'
import { Radio } from './atoms'

// One choice from a list (a radio card), and the radiogroup around a set of them. Read the L1 choice tokens
// (--ui--{surface|text|border}-choice-*, src/index.css). Spec: design-system/components/primitives/ChoiceCard.md

// Padding, gap, type, icon and radio size per size.
const SIZES = {
  // Compact lists in side panels (DownloadPane file versions).
  sm: { box: 'gap-3 px-3 py-2', title: 'text-13-m', icon: 16, radio: 'sm' },
  // Default: download sizes, option cards, dashboard tiles.
  md: { box: 'gap-3 px-3.5 py-3', title: 'text-14-m', icon: 20, radio: 'md' },
  // Roomy forms (Payment method).
  lg: { box: 'gap-3 p-4', title: 'text-14-m', icon: 20, radio: 'md' },
}
export const CHOICE_SIZES = Object.keys(SIZES)
export const CHOICE_VARIANTS = ['card', 'plain']
export const CHOICE_LAYOUTS = ['row', 'tile']

const CARD = cn(
  'rounded-xl border-(length:--stroke) bg-(--ui--surface-choice) border-(color:--ui--border-choice)',
  'hover:bg-(--ui--surface-choice-hover) hover:border-(color:--ui--border-choice-hover)',
  'aria-checked:bg-(--ui--surface-choice-selected) aria-checked:border-(color:--ui--border-choice-selected) aria-checked:hover:border-(color:--ui--border-choice-selected)',
  'focus-visible:ring-2 focus-visible:ring-(color:--ui--border-choice-focus)'
)

/**
 * A radio card: `role="radio"` with `aria-checked`, picked from a `ChoiceGroup`.
 * - `title` (node; put a `Tag` or ⓘ in it if needed), `description` (a quieter line), `icon` (a Phosphor component;
 *   filled while selected), `media` (any visual, e.g. a size glyph, in place of the icon), `aside` (right-hand
 *   content: a price), `children` (extra content under the description).
 * - `indicator`: where the radio dot sits, `start`, `end` (default) or `none`.
 * - `layout`: `row` (default) or `tile` (icon or media on top, for 2–4 across); `center` centres a tile.
 * - `variant`: `card` (default, bordered) or `plain` (no box: a radio list row, as in the dashboard's settings).
 * - `size`: `sm` · `md` (default) · `lg`. `disabled` fades to 50%.
 */
export const ChoiceCard = forwardRef(function ChoiceCard(
  { selected = false, title, description, icon: Icon, media, aside, indicator = 'end', layout = 'row', center = false, variant = 'card', size = 'md', disabled, className, children, ...props },
  ref
) {
  const s = SIZES[size] ?? SIZES.md
  const plain = variant === 'plain'
  const tile = layout === 'tile'
  const radio = indicator !== 'none' && <Radio checked={selected} size={plain ? 'md' : s.radio} className={plain ? 'mt-0.5' : undefined} />
  const visual = media ?? (Icon && <Icon size={tile ? 20 : s.icon} weight={selected ? 'fill' : 'regular'} className="shrink-0 text-(--ui--text-choice-title)" />)
  return (
    <button
      ref={ref}
      type="button"
      role="radio"
      aria-checked={selected}
      disabled={disabled}
      className={cn(
        'group flex w-full text-left outline-none transition disabled:pointer-events-none disabled:opacity-50',
        plain ? 'items-start gap-2.5 rounded-lg focus-visible:ring-2 focus-visible:ring-(color:--ui--border-choice-focus) focus-visible:ring-offset-2' : cn(CARD, s.box),
        tile ? cn('flex-col gap-2', center ? 'items-center text-center' : 'items-start') : !plain && 'items-center',
        className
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
              plain ? cn('text-14-r', selected ? 'text-(--ui--text-choice-title)' : 'text-(--ui--text-choice-title-plain)') : cn(tile ? 'text-13-m' : s.title, 'text-(--ui--text-choice-title)'),
              tile && center && 'justify-center'
            )}
          >
            {title}
          </span>
        )}
        {description != null && <span className={cn('block text-12-r text-(--ui--text-choice-description)', plain && 'mt-0.5')}>{description}</span>}
        {children}
      </span>
      {aside != null && <span className="shrink-0 text-13-m tabular-nums text-(--ui--text-choice-aside)">{aside}</span>}
      {indicator === 'end' && radio}
    </button>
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
