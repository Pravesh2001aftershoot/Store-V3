import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { cn } from '../../lib/utils'
import { cornerClass } from '../../components/ui/corners'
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

/** Dashed empty state. */
export function Empty({ icon: Icon, title, children, action }) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-(color:--ui--border-dash-empty) px-6 py-14 text-center">
      {Icon && (
        <span className="grid h-12 w-12 place-items-center rounded-full bg-(--ui--surface-dash-empty-icon) text-(--ui--text-dash-empty-icon)">
          <Icon size={24} />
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

/**
 * Money input: a $ prefix, whole or cents. Empty clears the override (`onChange(null)`).
 * `corner`: `rounded` (4px, default) or `pill`, the filled look of the store editors' side panel. `blankZero`: 0 shows as an
 * empty field (its `placeholder`, no prefix) rather than "0".
 */
export function PriceInput({ value, onChange, original, label, prefix = '$', placeholder, blankZero = false, corner = 'rounded', className }) {
  const pill = corner === 'pill'
  const show = (n) => (blankZero && !n ? '' : String(n))
  const [text, setText] = useState(show(value))
  useEffect(() => { setText(show(value)) }, [value]) // eslint-disable-line react-hooks/exhaustive-deps
  const changed = original != null && value !== original
  return (
    <label
      className={cn(
        'relative flex h-9 w-[104px] shrink-0 items-center border transition focus-within:border-(color:--ui--border-dash-price-input-focus) focus-within:ring-4 focus-within:ring-(color:--ui--ring-dash-price-input-focus)',
        cornerClass(corner),
        pill ? 'bg-(--ui--surface-dash-price-input-pill)' : 'bg-(--ui--surface-dash-price-input)',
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
