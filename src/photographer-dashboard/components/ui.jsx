import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { cn } from '../../lib/utils'
import { CaretDown, Check } from '@phosphor-icons/react'
import { BottomSheet } from '../../components/ui/Select'
import { usePhone, useTopOffset } from '../lib/hooks'

// Small building blocks used across the dashboard tabs. Everything is built from the app's tokens
// (surface-*, type-*, border, type tokens) and the gallery's editor controls, so the dashboard reads
// as the same product as the client gallery.

export const ease = [0.22, 1, 0.36, 1]

/**
 * Rail tooltip: a name (and an optional hint under it) beside an icon, on hover or keyboard focus.
 * Put it inside a `group relative` trigger; `side` is the way it opens ('right' from a left-hand rail,
 * 'left' from a right-hand one). Hidden on phones. Used by the step and parts rails and the
 * collapsed sidebar.
 */
export function Tip({ title, detail, side = 'right' }) {
  return (
    <span
      className={cn(
        'pointer-events-none absolute top-1/2 z-10 -translate-y-1/2 whitespace-nowrap rounded-lg bg-(--ui--surface-dash-tip) px-2.5 py-1.5 text-left opacity-0 transition duration-200 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100 max-sm:hidden',
        side === 'right' ? 'left-full ml-3 -translate-x-1' : 'right-full mr-3 translate-x-1'
      )}
    >
      <span className="block text-12-sb text-(--ui--text-dash-tip-title)">{title}</span>
      {detail && <span className="block text-12-r text-(--ui--text-dash-tip-detail)">{detail}</span>}
    </span>
  )
}

/** Page title block: the title, and actions on the right. */
export function PageHeader({ title, actions, className }) {
  return (
    <div className={cn('flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between', className)}>
      <div className="min-w-0 flex-1">
        <h1 className="truncate text-30-m text-(--ui--text-dash-page-title) max-sm:text-24-m">{title}</h1>
      </div>
      {/* Phones: actions stack full width (primary on top). A page's primary action belongs in `BottomCTA` instead. */}
      {actions && <div className={cn('flex shrink-0 items-center gap-2 sm:flex-wrap', PHONE_STACK)}>{actions}</div>}
    </div>
  )
}

/**
 * Phones (< 640px): two or more actions stack vertically, each full width and 48px tall. Write them
 * in desktop order (secondary first, primary last); the column is reversed so the primary sits on
 * top. Used by `BottomCTA`, `PageHeader`, `Modal` and editor footers.
 */
export const PHONE_STACK = 'max-sm:w-full max-sm:flex-col-reverse max-sm:items-stretch max-sm:[&>*]:h-12 max-sm:[&>*]:w-full'

/**
 * Phones only (< 640px): the page's primary action(s) in a bar fixed to the bottom of the screen,
 * within thumb reach. Renders nothing on tablet and desktop, where the actions stay in the
 * `PageHeader` (pass them there only when `!phone`). One action fills the bar; two stack (primary on
 * top, see `PHONE_STACK`). A spacer the bar's height stays in the flow so the last row of content
 * can scroll clear of it.
 */
export function BottomCTA({ children, className }) {
  const phone = usePhone()
  const bar = useRef(null)
  const [h, setH] = useState(72)
  useEffect(() => {
    if (!phone || !bar.current) return
    const ro = new ResizeObserver(([e]) => setH(e.target.offsetHeight))
    ro.observe(bar.current)
    return () => ro.disconnect()
  }, [phone])
  if (!phone) return null
  return (
    <>
      <div aria-hidden style={{ height: h }} />
      <motion.div
        ref={bar}
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        transition={{ duration: 0.45, ease }}
        className={cn(
          'fixed inset-x-0 bottom-0 z-40 flex gap-2 border-t border-(color:--ui--border-dash-bottom-cta) bg-(--ui--surface-dash-bottom-cta) px-4 pt-3 backdrop-blur-md',
          'pb-[max(12px,env(safe-area-inset-bottom))]',
          PHONE_STACK,
          className
        )}
      >
        {children}
      </motion.div>
    </>
  )
}

/**
 * Keeps a row (a page's tabs) pinned to the top while the page scrolls: under the phone top bar on
 * phones, at the very top from 640px. It bleeds into the page's side padding (16px, 32px from
 * `md`) so content scrolls under a full-width `surface-0/90` blurred band, and keeps the same padding
 * inside so the row doesn't move. Pass margins through `className`.
 */
export function StickyBar({ children, className }) {
  const top = useTopOffset()
  return (
    <div style={{ top }} className={cn('sticky z-30 -mx-4 bg-(--ui--surface-dash-sticky-bar) px-4 backdrop-blur-md md:-mx-8 md:px-8', className)}>
      {children}
    </div>
  )
}

/** A quiet number + label, for summary strips. */
export function Stat({ label, value, hint }) {
  return (
    <div className="min-w-0">
      <p className="text-11-sb uppercase text-(--ui--text-dash-stat-label)">{label}</p>
      <p className="mt-1 truncate text-20-m tabular-nums text-(--ui--text-dash-stat-value)">{value}</p>
      {hint && <p className="mt-0.5 truncate text-12-r text-(--ui--text-dash-stat-hint)">{hint}</p>}
    </div>
  )
}

/** Pill chip used for filters. `count` shows after the label. */
export function Chip({ active, count, children, className, ...props }) {
  return (
    <button
      {...props}
      className={cn(
        'flex h-9 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-13-m transition',
        active ? 'bg-(--ui--surface-dash-chip-active) text-(--ui--text-dash-chip-active)' : 'bg-(--ui--surface-dash-chip) text-(--ui--text-dash-chip) hover:bg-(--ui--surface-dash-chip-hover) hover:text-(--ui--text-dash-chip-hover)',
        className
      )}
    >
      {children}
      {count != null && <span className={cn('tabular-nums', active ? 'text-(--ui--text-dash-chip-count-active)' : 'text-(--ui--text-dash-chip-count)')}>{count}</span>}
    </button>
  )
}

/** 20px checkbox with its label: `type-0` fill and a bold check when ticked. */
export function Checkbox({ checked, onChange, children }) {
  return (
    <button type="button" role="checkbox" aria-checked={checked} onClick={() => onChange(!checked)} className="group flex items-center gap-2 text-left text-14-r text-(--ui--text-dash-checkbox-label)">
      <span className={cn('grid h-5 w-5 shrink-0 place-items-center rounded-md border transition', checked ? 'border-(color:--ui--border-dash-checkbox-checked) bg-(--ui--surface-dash-checkbox-checked) text-(--ui--text-dash-checkbox-tick)' : 'border-(color:--ui--border-dash-checkbox) bg-(--ui--surface-dash-checkbox) group-hover:border-(color:--ui--border-dash-checkbox-hover)')}>
        {checked && <Check size={12} weight="bold" />}
      </span>
      <span className={cn('flex items-center', checked && 'text-(--ui--text-dash-checkbox-label-checked)')}>{children}</span>
    </button>
  )
}

/** Small tag inside rows: Hidden, Edited, Uploaded… */
export function Tag({ tone = 'muted', children, className }) {
  const tones = {
    muted: 'bg-(--ui--surface-dash-tag-muted) text-(--ui--text-dash-tag-muted)',
    dark: 'bg-(--ui--surface-dash-tag-dark) text-(--ui--text-dash-tag-dark)',
    success: 'bg-(--ui--surface-dash-tag-success) text-(--ui--text-dash-tag-success)',
    warn: 'bg-(--ui--surface-dash-tag-warn) text-(--ui--text-dash-tag-warn)',
  }
  return <span className={cn('inline-flex h-5 shrink-0 items-center rounded-full px-2 text-11-m', tones[tone], className)}>{children}</span>
}

/** Dashed empty state. */
export function Empty({ icon: Icon, title, children, action }) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-(color:--ui--border-dash-empty) px-6 py-14 text-center">
      {Icon && (
        <span className="grid h-12 w-12 place-items-center rounded-full bg-(--ui--surface-dash-empty-icon) text-(--ui--text-dash-empty-icon)">
          <Icon size={22} />
        </span>
      )}
      <p className="mt-4 text-16-m text-(--ui--text-dash-empty-title)">{title}</p>
      {children && <p className="mt-1 max-w-[380px] text-14-r-p text-(--ui--text-dash-empty-body)">{children}</p>}
      {action && <div className="mt-5 max-sm:w-full max-sm:[&>*]:h-10 max-sm:[&>*]:w-full">{action}</div>}
    </div>
  )
}

const AVATAR_SIZES = { md: 'h-8 w-8 text-12-sb', lg: 'h-12 w-12 text-16-m', xl: 'h-14 w-14 text-16-m' }

/** The photographer's initials in a dark circle: 32px (sidebar row), 48px (account menu), 56px (Account page). */
export function Avatar({ initials, size = 'md', className }) {
  return <span className={cn('grid shrink-0 place-items-center rounded-full bg-(--ui--surface-dash-avatar) text-(--ui--text-dash-avatar)', AVATAR_SIZES[size], className)}>{initials}</span>
}

/** Round icon button (40px, or 32px with `small`). */
export function IconButton({ label, small, className, children, ...props }) {
  return (
    <button
      aria-label={label}
      title={label}
      {...props}
      className={cn(
        'grid shrink-0 place-items-center rounded-full text-(--ui--text-dash-icon-button) transition hover:bg-(--ui--surface-dash-icon-button-hover) hover:text-(--ui--text-dash-icon-button-hover) disabled:pointer-events-none disabled:text-(--ui--text-dash-icon-button-disabled)',
        small ? 'h-8 w-8' : 'h-10 w-10',
        className
      )}
    >
      {children}
    </button>
  )
}

/**
 * A small popover menu anchored to its trigger. `items`: [{ label, icon, onClick, danger, disabled }]
 * or null for a divider. Closes on outside click and Esc. `header`: content above the items (the
 * account menu's avatar, name and email), followed by a divider; the popover is then 264px wide.
 */
export function Menu({ trigger, items, align = 'right', side = 'bottom', label, header, className }) {
  const phone = usePhone()
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  useEffect(() => {
    if (!open || phone) return
    const close = (e) => !ref.current?.contains(e.target) && setOpen(false)
    const esc = (e) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('pointerdown', close)
    document.addEventListener('keydown', esc)
    return () => {
      document.removeEventListener('pointerdown', close)
      document.removeEventListener('keydown', esc)
    }
  }, [open, phone])

  // Phones: the options open as a bottom sheet titled with the menu's label.
  if (phone) {
    return (
      <div className={cn('relative', className)}>
        {trigger({ open, toggle: () => setOpen((o) => !o) })}
        <BottomSheet open={open} onClose={() => setOpen(false)} title={label}>
          {header && <div className="border-b border-(color:--ui--border-dash-menu) pb-3 mb-1">{header}</div>}
          <div role="menu" aria-label={label}>
            {items.map((it, i) =>
              it === null ? (
                <div key={`d${i}`} className="my-1 h-px bg-(--ui--surface-dash-menu-divider)" />
              ) : (
                <SheetItem key={it.label} role="menuitem" icon={it.icon} danger={it.danger} disabled={it.disabled} onClick={() => { setOpen(false); it.onClick() }}>
                  {it.label}
                </SheetItem>
              )
            )}
          </div>
        </BottomSheet>
      </div>
    )
  }

  return (
    <div ref={ref} className={cn('relative', className)}>
      {trigger({ open, toggle: () => setOpen((o) => !o) })}
      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            aria-label={label}
            initial={{ opacity: 0, y: side === 'top' ? 4 : -4, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: side === 'top' ? 4 : -4, scale: 0.98 }}
            transition={{ duration: 0.16, ease }}
            className={cn(
              'absolute z-50 max-h-[420px] min-w-[200px] overflow-y-auto rounded-xl border border-(color:--ui--border-dash-menu) bg-(--ui--surface-dash-menu) p-1 text-(--ui--text-dash-menu-item) shadow-[0_20px_50px_-20px_rgba(0,0,0,.3)]',
              header && 'w-[264px]',
              side === 'top' ? 'bottom-full mb-2' : 'top-full mt-1.5',
              align === 'right' ? 'right-0' : 'left-0'
            )}
          >
            {header && <div className="mb-1 border-b border-(color:--ui--border-dash-menu) px-2.5 pb-3 pt-2.5">{header}</div>}
            {items.map((it, i) =>
              it === null ? (
                <div key={`d${i}`} className="my-1 h-px bg-(--ui--surface-dash-menu-divider)" />
              ) : (
                <button
                  key={it.label}
                  role="menuitem"
                  disabled={it.disabled}
                  onClick={() => { setOpen(false); it.onClick() }}
                  className={cn(
                    'flex h-9 w-full items-center gap-2.5 rounded-lg px-2.5 text-left text-13-r transition hover:bg-(--ui--surface-dash-menu-item-hover) disabled:pointer-events-none disabled:opacity-40',
                    it.danger ? 'text-(--ui--text-dash-menu-item-danger)' : 'text-(--ui--text-dash-menu-item)'
                  )}
                >
                  {it.icon && <it.icon size={16} className="shrink-0" />}
                  <span className="truncate">{it.label}</span>
                </button>
              )
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

/**
 * Money input: a $ prefix, whole or cents. Empty clears the override (`onChange(null)`).
 * `pill`: the rounded, filled look of the store editors' side panel. `blankZero`: 0 shows as an
 * empty field (its `placeholder`, no prefix) rather than "0".
 */
export function PriceInput({ value, onChange, original, label, prefix = '$', placeholder, blankZero = false, pill = false, className }) {
  const show = (n) => (blankZero && !n ? '' : String(n))
  const [text, setText] = useState(show(value))
  useEffect(() => { setText(show(value)) }, [value]) // eslint-disable-line react-hooks/exhaustive-deps
  const changed = original != null && value !== original
  return (
    <label
      className={cn(
        'relative flex h-9 w-[104px] shrink-0 items-center border transition focus-within:border-(color:--ui--border-dash-price-input-focus) focus-within:ring-4 focus-within:ring-(color:--ui--ring-dash-price-input-focus)',
        pill ? 'rounded-full bg-(--ui--surface-dash-price-input-pill)' : 'rounded-lg bg-(--ui--surface-dash-price-input)',
        changed ? 'border-(color:--ui--border-dash-price-input-changed)' : 'border-(color:--ui--border-dash-price-input)',
        className
      )}
    >
      {(!blankZero || text !== '') && <span className={cn('shrink-0 text-13-r text-(--ui--text-dash-price-input-prefix)', pill ? 'pl-3.5' : 'pl-2.5')}>{prefix}</span>}
      <input
        inputMode="decimal"
        aria-label={label}
        placeholder={placeholder}
        value={text}
        onChange={(e) => {
          const t = e.target.value.replace(/[^\d.]/g, '').slice(0, 7)
          setText(t)
          if (t === '') return
          const n = Math.round(parseFloat(t) * 100) / 100
          if (Number.isFinite(n)) onChange(n)
        }}
        onBlur={() => { if (text === '') onChange(null) }}
        className={cn('h-full w-full min-w-0 bg-transparent pr-2.5 text-14-r tabular-nums text-(--ui--text-dash-price-input) outline-none placeholder:text-(--ui--text-dash-price-input-placeholder)', blankZero && text === '' ? (pill ? 'pl-3.5' : 'pl-2.5') : 'pl-1')}
      />
    </label>
  )
}

/**
 * A select styled like the dashboard's fields: native on tablet and desktop, a bottom sheet of
 * options on phones (never the OS picker). options: [{ value, label, disabled }].
 */
export function Select({ value, onChange, options, label, pill = false, size = 'md', placeholder, className }) {
  const phone = usePhone()
  const [open, setOpen] = useState(false)
  const current = options.find((o) => o.value === value)
  // `pill`: the rounded, filled look of the store editors' side panel. `size="lg"`: 44px, matching
  // `Field` in forms (white fill, 14px text). `placeholder`: shown while `value` matches no option.
  const field = cn(
    'w-full min-w-0 truncate border pr-8 outline-none transition hover:border-(color:--ui--border-dash-select-hover) focus-visible:border-(color:--ui--border-dash-select-focus)',
    size === 'lg' ? 'h-11 text-14-r' : 'h-9 text-13-r',
    pill ? 'rounded-full border-(color:--ui--border-dash-select) bg-(--ui--surface-dash-select-pill) pl-3.5' : cn('rounded-lg border-(color:--ui--border-dash-select)', size === 'lg' ? 'bg-(--ui--surface-dash-select-lg) pl-3.5' : 'bg-(--ui--surface-dash-select) pl-3'),
    current || !placeholder ? 'text-(--ui--text-dash-select)' : 'text-(--ui--text-dash-select-placeholder)'
  )
  return (
    <span className={cn('relative inline-flex', className)}>
      {phone ? (
        <>
          <button type="button" onClick={() => setOpen(true)} aria-haspopup="dialog" aria-expanded={open} aria-label={label} className={cn(field, 'text-left')}>
            {current?.label ?? placeholder}
          </button>
          <BottomSheet open={open} onClose={() => setOpen(false)} title={label}>
            <ul role="listbox" aria-label={label}>
              {options.map((o) => (
                <li key={o.value}>
                  <SheetItem
                    role="option"
                    selected={o.value === value}
                    disabled={o.disabled}
                    onClick={() => { onChange(o.value); setOpen(false) }}
                  >
                    {o.label}
                  </SheetItem>
                </li>
              ))}
            </ul>
          </BottomSheet>
        </>
      ) : (
        <select value={current ? value : ''} onChange={(e) => onChange(e.target.value)} aria-label={label} className={cn(field, 'appearance-none')}>
          {!current && placeholder && <option value="" disabled>{placeholder}</option>}
          {options.map((o) => <option key={o.value} value={o.value} disabled={o.disabled}>{o.label}</option>)}
        </select>
      )}
      <CaretDown size={size === 'lg' ? 14 : 12} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-(--ui--text-dash-select-caret)" />
    </span>
  )
}

/** One 48px row in a phone bottom sheet (Select options, Menu items). */
function SheetItem({ icon: Icon, selected, danger, disabled, onClick, role, children }) {
  return (
    <button
      type="button"
      role={role}
      aria-selected={role === 'option' ? selected : undefined}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        'flex h-12 w-full items-center gap-3 rounded-lg px-3 text-left text-16-r transition hover:bg-(--ui--surface-dash-sheet-item-hover) disabled:pointer-events-none disabled:opacity-40',
        danger ? 'text-(--ui--text-dash-sheet-item-danger)' : selected ? 'text-(--ui--text-dash-sheet-item-selected)' : 'text-(--ui--text-dash-sheet-item)'
      )}
    >
      {Icon && <Icon size={20} className="shrink-0" />}
      <span className="min-w-0 flex-1 truncate">{children}</span>
      {selected && <Check size={18} className="shrink-0" />}
    </button>
  )
}
