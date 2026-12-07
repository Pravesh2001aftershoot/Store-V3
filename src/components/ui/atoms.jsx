import { forwardRef, useId } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Check } from '@phosphor-icons/react'
import { cn } from '../../lib/utils'

// Small shared atoms. Each one is the pattern already hand-written in the gallery, store and portfolio,
// pulled into one component with the same classes, so screens can adopt it without a visual change.
// Specs: design-system/components/primitives/<Name>.md

const ease = [0.22, 1, 0.36, 1]
const focus = 'outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2'

/* ── IconButton ───────────────────────────────────────────────────────────── */

const ICON_VARIANTS = {
  // Pane headers: close / back (QuickBuy, FacePane, DownloadPane, SizePrompt, EditorPane).
  muted: 'bg-surface-2 text-type-0 hover:bg-[#ececec]',
  // Toolbars and nav rows.
  ghost: 'text-type-2 hover:bg-surface-2 hover:text-type-0',
  // On a light surface, needs an edge (collection heading pencil).
  outline: 'border border-input bg-surface-1 text-type-1 shadow-[0_1px_2px_rgba(0,0,0,.06)] hover:bg-surface-2 hover:text-type-0',
  // Over a photo (tile actions).
  photo: 'bg-surface-1/90 text-type-0 backdrop-blur hover:bg-surface-1',
  // On a dark surface (lightbox header and arrows, selection bar).
  dark: 'text-white/80 hover:bg-white/10 hover:text-white',
}
const ICON_SIZES = { sm: 'h-8 w-8', md: 'h-9 w-9', lg: 'h-10 w-10' }
// A toggle that is on (`pressed`): filled dark whatever the variant (Quick buy on a catalog's product).
const ICON_PRESSED = 'border-transparent bg-primary text-primary-foreground shadow-none hover:bg-primary hover:text-primary-foreground'

/**
 * Round icon-only button. Always pass `aria-label`. With `pressed` (true / false) it's a toggle: it sets
 * `aria-pressed`, and on, it fills dark.
 */
export const IconButton = forwardRef(function IconButton({ variant = 'muted', size = 'md', pressed, className, children, ...props }, ref) {
  return (
    <button
      ref={ref}
      type="button"
      aria-pressed={pressed == null ? undefined : !!pressed}
      className={cn('grid shrink-0 place-items-center rounded-full transition disabled:pointer-events-none disabled:opacity-40', focus, ICON_VARIANTS[variant], ICON_SIZES[size], pressed && ICON_PRESSED, className)}
      {...props}
    >
      {children}
    </button>
  )
})

/* ── Tabs (underline) ─────────────────────────────────────────────────────── */

const TAB_SIZES = {
  // Editor panes (EditorPane): 40px rows.
  sm: { row: 'h-10', tab: 'text-13-m' },
  // Page nav (gallery collections, portfolio genres): fills the bar's height.
  md: { row: 'h-12', tab: 'text-14-r' },
}

/**
 * One underline tab. Fills its row's height. Tabs that share a `group` slide one underline between them.
 * Use it on its own inside a `<nav>` (pass `aria-current`), or through `Tabs` for a tablist.
 */
export const Tab = forwardRef(function Tab({ selected = false, group, size = 'md', count, className, children, ...props }, ref) {
  return (
    <button
      ref={ref}
      type="button"
      className={cn('relative h-full shrink-0 text-type-2 transition hover:text-type-0 outline-none focus-visible:text-type-0 focus-visible:underline', TAB_SIZES[size].tab, selected && 'text-type-0', className)}
      {...props}
    >
      {selected && <motion.span layoutId={group} className="absolute inset-x-0 bottom-0 h-0.5 bg-type-0" transition={{ duration: 0.4, ease }} />}
      <span className="relative">
        {children}
        {count != null && <span className="tabular-nums text-type-3"> {count}</span>}
      </span>
    </button>
  )
})

/**
 * Text tabs with a 2px `type-0` underline that slides between tabs.
 * `items`: [{ id, label, count? }]. The row is a tablist; put it on a bottom border so the line sits on it.
 */
export function Tabs({ items, value, onChange, size = 'md', label, className }) {
  const id = useId()
  return (
    <div role="tablist" aria-label={label} className={cn('no-scrollbar flex gap-6 overflow-x-auto', TAB_SIZES[size].row, className)}>
      {items.map((t) => (
        <Tab key={t.id} role="tab" aria-selected={t.id === value} selected={t.id === value} group={`tabs-${id}`} size={size} count={t.count} onClick={() => onChange(t.id)}>
          {t.label}
        </Tab>
      ))}
    </div>
  )
}

/* ── Chip ─────────────────────────────────────────────────────────────────── */

const CHIP_SIZES = {
  // Filters in editor panes (cover photo picker collections).
  sm: 'h-8 px-3 text-12-m',
  // Category chips (QuickBuy).
  md: 'h-9 px-3.5 text-13-m',
}

/** Pill you pick from a row of options (filters, categories). Use `selected` and put the row in a `role="tablist"` or group. */
export const Chip = forwardRef(function Chip({ selected = false, size = 'md', className, children, ...props }, ref) {
  return (
    <button
      ref={ref}
      type="button"
      aria-pressed={selected}
      className={cn(
        'inline-flex shrink-0 items-center gap-1.5 rounded-full transition disabled:pointer-events-none disabled:opacity-40',
        focus,
        CHIP_SIZES[size],
        selected ? 'bg-primary text-primary-foreground' : 'bg-surface-2 text-type-1 hover:text-type-0',
        className
      )}
      {...props}
    >
      {children}
    </button>
  )
})

/* ── Tag ──────────────────────────────────────────────────────────────────── */

const TAG_TONES = {
  // "Free"
  neutral: 'bg-surface-1 text-type-1 ring-1 ring-border',
  // A price: "$15", "from $9"
  dark: 'bg-type-0 text-surface-1',
  // "Yours", "Confirmed", "Delivered"
  success: 'bg-success-bg text-success',
  // Needs attention: "Pending", "Awaiting payment"
  warn: 'bg-amber-50 text-amber-700',
  // Went wrong: "Failed", "Not charged"
  danger: 'bg-destructive/10 text-destructive',
  // On its way: "Shipped"
  info: 'bg-info/10 text-info',
}

/** Short status or price label next to a title (SizePrompt price tags, order statuses). Not interactive. */
export function Tag({ tone = 'neutral', className, children }) {
  return <span className={cn('inline-flex items-center rounded-full px-2 py-0.5 text-11-sb tabular-nums', TAG_TONES[tone], className)}>{children}</span>
}

/* ── CountBadge ───────────────────────────────────────────────────────────── */

const COUNT_SIZES = {
  // On a download button (LeftBadge).
  sm: 'h-4 min-w-4 px-1 text-11-sb',
  // On a dock icon (phone dock favourites / hidden).
  md: 'h-[18px] min-w-[18px] px-1 text-10-sb',
}

/** Number pinned to an icon's corner. Caps at `max` ("999+"). Position it with `className` (e.g. `absolute -right-1 -top-1`). */
export function CountBadge({ count, max = 999, size = 'sm', tone = 'dark', className }) {
  return (
    <span
      aria-hidden
      className={cn(
        'inline-grid place-items-center rounded-full leading-none tabular-nums',
        COUNT_SIZES[size],
        tone === 'dark' ? 'bg-type-0 text-surface-0' : 'bg-white text-type-0',
        className
      )}
    >
      {count > max ? `${max}+` : count}
    </span>
  )
}

/* ── Checkbox and Radio ───────────────────────────────────────────────────── */

/**
 * The 20px box drawn in DownloadPane and SizePrompt. Visual only: put it inside the element that has
 * `role="checkbox"` / `aria-checked` (a row or card), as those screens do.
 */
export function Checkbox({ checked, className }) {
  return (
    <span aria-hidden className={cn('grid h-5 w-5 shrink-0 place-items-center rounded-sm border transition', checked ? 'border-type-0 bg-type-0 text-surface-1' : 'border-type-3 bg-surface-1', className)}>
      <AnimatePresence>
        {checked && (
          <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} transition={{ duration: 0.2, ease }}>
            <Check size={12} weight="bold" />
          </motion.span>
        )}
      </AnimatePresence>
    </span>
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
    <span aria-hidden className={cn('grid shrink-0 place-items-center rounded-full border transition', s.ring, checked ? 'border-type-0' : 'border-type-3', className)}>
      <AnimatePresence>
        {checked && (
          <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} transition={{ duration: 0.2, ease }} className={cn('rounded-full bg-type-0', s.dot)} />
        )}
      </AnimatePresence>
    </span>
  )
}

/* ── Spinner ──────────────────────────────────────────────────────────────── */

const SPINNER_SIZES = { sm: 'h-4 w-4', md: 'h-5 w-5', lg: 'h-6 w-6' }

/** Ring spinner (GalleryGrid "loading more"). Pass `label` for screen readers. */
export function Spinner({ size = 'md', label = 'Loading', className }) {
  return <span role="status" aria-label={label} className={cn('inline-block animate-spin rounded-full border-2 border-type-3/30 border-t-type-2', SPINNER_SIZES[size], className)} />
}
