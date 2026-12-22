import { forwardRef, isValidElement, useId } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Check, Minus } from '@phosphor-icons/react'
import { cn } from '../../lib/utils'
import { withoutOverridden } from './colourOverride'
import { cornerClass, useCorner } from './corners'
import { Tooltip } from './Tooltip'

// Small shared atoms. Each one is the pattern already hand-written in the gallery, store and portfolio,
// pulled into one component with the same classes, so screens can adopt it without a visual change.
// Specs: design-system/components/primitives/<Name>.md

const ease = [0.22, 1, 0.36, 1]

// A Phosphor component or a ready element, at `size`.
const iconNode = (Icon, size) => (isValidElement(Icon) ? Icon : <Icon size={size} className="shrink-0" />)

/* ── Tabs (underline, fill) ───────────────────────────────────────────────── */

const TAB_SIZES = {
  // sm: editor panes and QuickBuy categories (underline, 40px rows); fill: editor settings (Segmented), 32px options.
  sm: { row: 'h-10', tab: 'text-13-m', fill: 'h-8 px-2 text-12-m' },
  // md: page nav (gallery collections, portfolio genres) fills the bar's height; fill: 36px options (QuickBuy orientation).
  md: { row: 'h-12', tab: 'text-14-r', fill: 'h-9 px-3 text-13-m' },
  // lg: touch size (store screens on phones): 48px underline rows with tabs at least 40px wide, 40px fill options.
  lg: { row: 'h-12', tab: 'min-w-10 text-14-r', fill: 'h-10 px-3 text-14-m' },
}
export const TAB_SIZE_NAMES = Object.keys(TAB_SIZES)
export const TAB_VARIANTS = ['underline', 'fill']

// Each state reads the L1 tab tokens (--ui--text-{tab|tab-selected}[-{state}], src/index.css). Both variants share them.
const TAB_COLOURS = {
  default: 'text-(--ui--text-tab) hover:text-(--ui--text-tab-hover) active:text-(--ui--text-tab-active) focus-visible:text-(--ui--text-tab-focus) disabled:text-(--ui--text-tab-disabled)',
  selected: 'text-(--ui--text-tab-selected) hover:text-(--ui--text-tab-selected-hover) active:text-(--ui--text-tab-selected-active) focus-visible:text-(--ui--text-tab-selected-focus) disabled:text-(--ui--text-tab-selected-disabled)',
}

/**
 * One tab. `variant`:
 * - `underline` (default): fills its row's height; tabs that share a `group` slide one 2px underline between them.
 * - `fill`: an equal-width option on a `surface-2` track (see `Tabs`); the chosen one sits on a white thumb
 *   that slides between tabs sharing a `group`. `corner`: `pill` (default), `rounded` (4px) or `sharp`.
 * `icon` (a Phosphor component) sits before the label; with `iconOnly` the label is dropped (pass `aria-label`).
 * Use it on its own inside a `<nav>` (pass `aria-current`), or through `Tabs` for a tablist or radiogroup.
 */
export const Tab = forwardRef(function Tab({ selected = false, group, variant = 'underline', size = 'md', corner: cornerProp, icon: Icon, iconOnly = false, count, title, className, children, ...props }, ref) {
  const corner = useCorner(cornerProp)
  const s = TAB_SIZES[size] ?? TAB_SIZES.md
  const fill = variant === 'fill'
  const content = (
    <span className={cn('relative', (Icon || fill) && 'flex min-w-0 items-center justify-center gap-1.5')}>
      {Icon && <Icon size={16} className="shrink-0" />}
      {!iconOnly && <span className={cn(fill && 'truncate')}>{children}</span>}
      {count != null && <span className="tabular-nums text-(--ui--text-tab-count)"> {count}</span>}
    </span>
  )
  if (fill) {
    return (
      <button
        ref={ref}
        type="button"
        className={cn(
          'relative flex min-w-0 items-center justify-center transition outline-none disabled:pointer-events-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-(color:--ui--border-tab-fill-focus)',
          cornerClass(corner),
          s.fill,
          TAB_COLOURS[selected ? 'selected' : 'default'],
          className
        )}
        {...props}
      >
        {selected && <motion.span layoutId={group} className={cn('absolute inset-0 bg-(--ui--surface-tab-fill-thumb) shadow-[0_1px_2px_rgba(0,0,0,.08)]', cornerClass(corner))} transition={{ duration: 0.35, ease }} />}
        {content}
        {title && <Tooltip title={title} />}
      </button>
    )
  }
  return (
    <button
      ref={ref}
      type="button"
      className={cn('relative h-full shrink-0 transition outline-none focus-visible:underline disabled:pointer-events-none', s.tab, TAB_COLOURS[selected ? 'selected' : 'default'], className)}
      {...props}
    >
      {selected && <motion.span layoutId={group} className="absolute inset-x-0 bottom-0 h-0.5 bg-(--ui--surface-tab-indicator)" transition={{ duration: 0.4, ease }} />}
      {content}
      {title && <Tooltip title={title} />}
    </button>
  )
})

/**
 * A row of tabs. `items`: [{ id, label, count?, icon?, iconOnly?, hint?, disabled? }].
 * - `variant="underline"` (default): text tabs with a 2px `edge-0` underline that slides between them. Put the
 *   row on a bottom border so the line sits on it. Scrolls sideways when it doesn't fit.
 * - `variant="fill"`: a `surface-2` track, one equal column per item, a white thumb behind the chosen one.
 *   Fills its container's width. `corner` shapes the track and thumb.
 * `role`: `tablist` (default, for panels) or `radiogroup` (a setting: items become `role="radio"` with `aria-checked`).
 * `hint` shows as the item's `Tooltip`; an `iconOnly` item uses its `label` as `aria-label` and tooltip.
 */
export function Tabs({ items, value, onChange, variant = 'underline', size = 'md', corner: cornerProp, role = 'tablist', label, className }) {
  const corner = useCorner(cornerProp)
  const id = useId()
  const fill = variant === 'fill'
  const radio = role === 'radiogroup'
  return (
    <div
      role={role}
      aria-label={label}
      className={cn(
        fill ? cn('grid gap-1 bg-(--ui--surface-tab-fill-track) p-1', cornerClass(corner, true)) : cn('no-scrollbar flex gap-6 overflow-x-auto', (TAB_SIZES[size] ?? TAB_SIZES.md).row),
        className
      )}
      style={fill ? { gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` } : undefined}
    >
      {items.map((t) => {
        const on = t.id === value
        return (
          <Tab
            key={t.id}
            role={radio ? 'radio' : 'tab'}
            aria-selected={radio ? undefined : on}
            aria-checked={radio ? on : undefined}
            aria-label={t.iconOnly ? t.label : undefined}
            title={t.hint ?? (t.iconOnly ? t.label : undefined)}
            disabled={t.disabled}
            selected={on}
            group={`tabs-${id}`}
            variant={variant}
            size={size}
            corner={corner}
            icon={t.icon}
            iconOnly={t.iconOnly}
            count={t.count}
            onClick={() => onChange(t.id)}
          >
            {t.label}
          </Tab>
        )
      })}
    </div>
  )
}

/* ── Chip ─────────────────────────────────────────────────────────────────── */

const CHIP_SIZES = {
  // Filters in editor panes (cover photo picker collections).
  sm: 'h-8 px-3 text-12-m',
  // Larger filter chips.
  md: 'h-9 px-3.5 text-13-m',
}
// Icon size per chip size; the side with an icon loses 2px of padding so it looks even.
const CHIP_ICON = { sm: { size: 14, left: 'pl-2.5', right: 'pr-2.5' }, md: { size: 16, left: 'pl-3', right: 'pr-3' } }
export const CHIP_ICON_POSITIONS = ['left', 'right']

// Each state reads the L1 chip tokens (--ui--{surface|text|border}-{chip|chip-selected}[-{state}], src/index.css).
const CHIP_COLOURS = {
  default: 'bg-(--ui--surface-chip) text-(--ui--text-chip) hover:bg-(--ui--surface-chip-hover) hover:text-(--ui--text-chip-hover) active:bg-(--ui--surface-chip-active) active:text-(--ui--text-chip-active) focus-visible:bg-(--ui--surface-chip-focus) focus-visible:text-(--ui--text-chip-focus) focus-visible:ring-(color:--ui--border-chip-focus) disabled:bg-(--ui--surface-chip-disabled) disabled:text-(--ui--text-chip-disabled)',
  selected: 'bg-(--ui--surface-chip-selected) text-(--ui--text-chip-selected) hover:bg-(--ui--surface-chip-selected-hover) hover:text-(--ui--text-chip-selected-hover) active:bg-(--ui--surface-chip-selected-active) active:text-(--ui--text-chip-selected-active) focus-visible:bg-(--ui--surface-chip-selected-focus) focus-visible:text-(--ui--text-chip-selected-focus) focus-visible:ring-(color:--ui--border-chip-selected-focus) disabled:bg-(--ui--surface-chip-selected-disabled) disabled:text-(--ui--text-chip-selected-disabled)',
}

/**
 * Pill you pick from a row of options (filters, categories). Use `selected` and put the row in a
 * `role="tablist"` or group. `count` shows a number after the label (filter totals).
 * `corner`: `pill` (default), `rounded` (4px) or `sharp`. `title` shows as its `Tooltip`.
 * `icon` (a Phosphor component or element; 14px at `sm`, 16px at `md`) with `iconPosition` `left` (default) or
 * `right` (after the label and count).
 */
export const Chip = forwardRef(function Chip({ selected = false, size = 'md', corner: cornerProp, count, icon, iconPosition = 'left', title, className, children, ...props }, ref) {
  const corner = useCorner(cornerProp)
  const ic = CHIP_ICON[size] ?? CHIP_ICON.md
  const right = iconPosition === 'right'
  const glyph = icon && iconNode(icon, ic.size)
  return (
    <button
      ref={ref}
      type="button"
      aria-pressed={selected}
      className={cn(
        'inline-flex shrink-0 items-center gap-1.5 transition disabled:pointer-events-none',
        cornerClass(corner),
        'outline-none ring-offset-(color:--ui--ring-chip-offset) focus-visible:ring-2 focus-visible:ring-offset-2',
        CHIP_SIZES[size],
        glyph && (right ? ic.right : ic.left),
        withoutOverridden(CHIP_COLOURS[selected ? 'selected' : 'default'], className),
        className
      )}
      {...props}
    >
      {glyph && !right && glyph}
      {children}
      {count != null && <span className={cn('tabular-nums', selected ? 'text-(--ui--text-chip-selected-count)' : 'text-(--ui--text-chip-count)')}>{count}</span>}
      {glyph && right && glyph}
      {title && <Tooltip title={title} />}
    </button>
  )
})

/* ── Tag ──────────────────────────────────────────────────────────────────── */

const TAG_TONES = {
  // Quiet labels in dashboard rows: "Hidden", "Edited", "Draft"
  muted: 'bg-(--ui--surface-tag-muted) text-(--ui--text-tag-muted)',
  // "Free"
  neutral: 'bg-(--ui--surface-tag-neutral) text-(--ui--text-tag-neutral) ring-(length:--stroke) ring-(color:--ui--border-tag-neutral)',
  // A price: "$15", "from $9"
  dark: 'bg-(--ui--surface-tag-dark) text-(--ui--text-tag-dark)',
  // "Yours", "Confirmed", "Delivered"
  success: 'bg-(--ui--surface-tag-success) text-(--ui--text-tag-success)',
  // Needs attention: "Pending", "Awaiting payment"
  warn: 'bg-(--ui--surface-tag-warn) text-(--ui--text-tag-warn)',
  // Went wrong: "Failed", "Not charged"
  danger: 'bg-(--ui--surface-tag-danger) text-(--ui--text-tag-danger)',
  // On its way: "Shipped"
  info: 'bg-(--ui--surface-tag-info) text-(--ui--text-tag-info)',
}

const TAG_SIZES = {
  // 16px: next to titles and prices.
  sm: 'py-0.5',
  // 20px: inside dashboard list rows and tiles.
  md: 'h-5',
}

/**
 * Short status or price label next to a title (SizePrompt price tags, order statuses, dashboard rows). Not interactive.
 * `corner`: `pill` (default), `rounded` (4px) or `sharp`.
 */
export function Tag({ tone = 'neutral', size = 'sm', corner: cornerProp, className, children }) {
  const corner = useCorner(cornerProp)
  return <span className={cn('inline-flex shrink-0 items-center px-2 text-11-sb tabular-nums', cornerClass(corner), TAG_SIZES[size], TAG_TONES[tone], className)}>{children}</span>
}

/* ── CountBadge ───────────────────────────────────────────────────────────── */

const COUNT_SIZES = {
  // On a download button (LeftBadge).
  sm: 'h-4 min-w-4 px-1 text-11-sb',
  // On a dock icon (phone dock favourites / hidden).
  md: 'h-[18px] min-w-[18px] px-1 text-10-sb',
}

const COUNT_TONES = {
  dark: 'bg-(--ui--surface-count-badge-dark) text-(--ui--text-count-badge-dark)',
  inverse: 'bg-(--ui--surface-count-badge-inverse) text-(--ui--text-count-badge-inverse)',
  light: 'bg-(--ui--surface-count-badge-light) text-(--ui--text-count-badge-light)',
}
export const COUNT_BADGE_TONES = Object.keys(COUNT_TONES)

/**
 * Number pinned to an icon's corner. Caps at `max` ("999+"). Position it with `className` (e.g. `absolute -right-1 -top-1`).
 * `corner`: `pill` (default), `rounded` (4px) or `sharp`. `tone`: `dark` (contrasts with the page, follows `primary`),
 * `inverse` (on a `primary` fill: the primary Button), `light` (on photos, red and see-through fills; white in any theme).
 */
export function CountBadge({ count, max = 999, size = 'sm', tone = 'dark', corner: cornerProp, className }) {
  const corner = useCorner(cornerProp)
  return (
    <span
      aria-hidden
      className={cn(
        'inline-grid place-items-center leading-none tabular-nums',
        cornerClass(corner),
        COUNT_SIZES[size],
        COUNT_TONES[tone] ?? COUNT_TONES.dark,
        className
      )}
    >
      {count > max ? `${max}+` : count}
    </span>
  )
}

/* ── Switch ───────────────────────────────────────────────────────────────── */

/**
 * On/off toggle: a 40 × 24px track with a 20px knob that slides right when on. `label` names it (aria-label);
 * put the visible label beside it. Disabled fades to 40%. Reads the L1 switch tokens (src/index.css).
 */
export function Switch({ checked, onChange, label, disabled, className }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cn(
        'relative h-6 w-10 shrink-0 rounded-full transition-colors disabled:cursor-not-allowed disabled:opacity-40',
        'outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-(--ui--border-switch-focus)',
        checked ? 'bg-(--ui--surface-switch-checked)' : 'bg-(--ui--surface-switch)',
        className
      )}
    >
      <motion.span
        className={cn('absolute left-0.5 top-0.5 h-5 w-5 rounded-full shadow-[0_1px_2px_rgba(0,0,0,.2)] transition-colors', checked ? 'bg-(--ui--surface-switch-thumb-checked)' : 'bg-(--ui--surface-switch-thumb)')}
        initial={false}
        animate={{ x: checked ? 16 : 0 }}
        transition={{ duration: 0.25, ease }}
      />
    </button>
  )
}

/* ── Checkbox and Radio ───────────────────────────────────────────────────── */

/** The 20px box. `hover` darkens its edge while the row around it is hovered (a `group`). Indeterminate shows a dash in the checked colours. */
function CheckboxBox({ checked, indeterminate, hover, className }) {
  const on = checked || indeterminate
  return (
    <span aria-hidden className={cn('grid h-5 w-5 shrink-0 place-items-center rounded-sm border-(length:--stroke) transition', on ? 'border-(color:--ui--border-checkbox-checked) bg-(--ui--surface-checkbox-checked) text-(--ui--text-checkbox-checked)' : cn('border-(color:--ui--border-checkbox) bg-(--ui--surface-checkbox)', hover && 'group-hover:border-(color:--ui--border-checkbox-hover)'), className)}>
      <AnimatePresence>
        {on && (
          <motion.span key={indeterminate ? 'dash' : 'tick'} className="grid" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} transition={{ duration: 0.2, ease }}>
            {indeterminate ? <Minus size={12} weight="bold" /> : <Check size={12} weight="bold" />}
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  )
}

/**
 * Checkbox, two ways:
 * - With `onChange`: a complete control, the box plus its label (`children`), `role="checkbox"`. Clicking
 *   anywhere on it calls `onChange(!checked)` (dashboard settings and forms).
 * - Without: the 20px box alone, visual only. Put it inside the element that has `role="checkbox"` /
 *   `aria-checked` (a row or card), as DownloadPane and SizePrompt do.
 * - `indeterminate`: some but not all of a group are ticked ("Select all" over a partly picked list). Shows a
 *   dash in the checked colours and sets `aria-checked="mixed"`; clicking it calls `onChange(true)`. It wins
 *   over `checked`.
 */
export function Checkbox({ checked, indeterminate = false, onChange, disabled, className, children }) {
  if (!onChange) return <CheckboxBox checked={checked} indeterminate={indeterminate} className={className} />
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={indeterminate ? 'mixed' : !!checked}
      disabled={disabled}
      onClick={() => onChange(indeterminate ? true : !checked)}
      className={cn('group flex items-center gap-2 text-left text-14-r outline-none transition disabled:pointer-events-none disabled:opacity-40 focus-visible:[&>span:first-child]:ring-2 focus-visible:[&>span:first-child]:ring-(color:--ui--border-checkbox-focus) focus-visible:[&>span:first-child]:ring-offset-2 [&>span:first-child]:ring-offset-(color:--ui--ring-checkbox-offset)', checked || indeterminate ? 'text-(--ui--text-checkbox-label-checked)' : 'text-(--ui--text-checkbox-label)', className)}
    >
      <CheckboxBox checked={checked} indeterminate={indeterminate} hover />
      {children != null && <span className="flex items-center">{children}</span>}
    </button>
  )
}

const RADIO_SIZES = {
  // Compact lists (DownloadPane High res versions).
  sm: { ring: 'h-4 w-4', dot: 'h-2 w-2' },
  // Cards (SizePrompt).
  md: { ring: 'h-5 w-5', dot: 'h-2.5 w-2.5' },
}

/** The radio ring and dot (SizePrompt cards). Visual only, like `Checkbox`: the card carries `role="radio"`. */
export function Radio({ checked, size = 'md', className }) {
  const s = RADIO_SIZES[size]
  return (
    <span aria-hidden className={cn('grid shrink-0 place-items-center rounded-full border-(length:--stroke) transition', s.ring, checked ? 'border-(color:--ui--border-radio-checked)' : 'border-(color:--ui--border-radio)', className)}>
      <AnimatePresence>
        {checked && (
          <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} transition={{ duration: 0.2, ease }} className={cn('rounded-full bg-(--ui--surface-radio-dot)', s.dot)} />
        )}
      </AnimatePresence>
    </span>
  )
}

/* ── Spinner ──────────────────────────────────────────────────────────────── */

const SPINNER_SIZES = { xs: 'h-3 w-3', sm: 'h-4 w-4', md: 'h-5 w-5', lg: 'h-6 w-6' }
// `default` greys for surfaces; `current` follows the text colour (inside a Button's loading state).
const SPINNER_TONES = { default: 'border-(color:--ui--border-spinner-track) border-t-(color:--ui--border-spinner-arc)', current: 'border-current/30 border-t-current' }

/** Ring spinner (GalleryGrid "loading more"). Pass `label` for screen readers. */
export function Spinner({ size = 'md', tone = 'default', label = 'Loading', className }) {
  return <span role="status" aria-label={label} className={cn('inline-block animate-spin rounded-full border-2', SPINNER_TONES[tone], SPINNER_SIZES[size], className)} />
}
