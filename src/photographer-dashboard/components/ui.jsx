import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { UploadSimple } from '@phosphor-icons/react'
import { cn } from '../../lib/utils'
import { Field } from '../../components/ui'
import { usePhone, useTopOffset } from '../lib/hooks'

// Small building blocks used across the dashboard tabs. Everything is built from the app's tokens
// (surface-*, type-*, border, type tokens) and the gallery's editor controls, so the dashboard reads
// as the same product as the client gallery.

export const ease = [0.22, 1, 0.36, 1]

/** Page title block: the title, and actions on the right. */
export function PageHeader({ title, actions, className }) {
  return (
    <div className={cn('flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between', className)}>
      <div className="min-w-0 flex-1">
        {/* Plain text truncates here; a component title (InlineName) truncates itself, so its rename field and focus ring aren't clipped. */}
        <h1 className={cn('text-30-m text-(--ui--text-dash-page-title) max-sm:text-24-m', typeof title === 'string' && 'truncate')}>{title}</h1>
      </div>
      {/* Phones: actions stack full width (primary on top). A page's primary action belongs in `BottomCTA` instead. */}
      {actions && <div className={cn('flex shrink-0 items-center gap-2 sm:flex-wrap', PHONE_STACK)}>{actions}</div>}
    </div>
  )
}

/**
 * Phones (< 640px): two or more actions stack vertically, each full width and 48px tall. Write them
 * in desktop order (secondary first, primary last); the column is reversed so the primary sits on
 * top. Used by `BottomCTA`, `PageHeader` and editor footers (the shared `Dialog` has its own copy).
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
          'fixed inset-x-0 bottom-0 z-40 flex gap-2 border-t-(length:--stroke) border-(color:--ui--border-dash-bottom-cta) bg-(--ui--surface-dash-bottom-cta) px-4 pt-3 backdrop-blur-md',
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
    <div className="flex flex-col items-center rounded-2xl border-(length:--stroke) border-dashed border-(color:--ui--border-dash-empty) px-6 py-14 text-center">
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

/**
 * Files dragged in from the computer: spread `zone` on the element that takes the drop, show
 * `FileDropOverlay` while `dragging`. Drags of anything else (photos inside the page) are ignored.
 */
export function useFileDrop(onFiles) {
  const [dragging, setDragging] = useState(false)
  const depth = useRef(0)
  const isFiles = (e) => [...(e.dataTransfer?.types ?? [])].includes('Files')
  const zone = {
    onDragEnter: (e) => { if (!isFiles(e)) return; e.preventDefault(); depth.current++; setDragging(true) },
    onDragOver: (e) => { if (isFiles(e)) e.preventDefault() },
    onDragLeave: (e) => { if (!isFiles(e)) return; if (--depth.current <= 0) { depth.current = 0; setDragging(false) } },
    onDrop: (e) => {
      if (!isFiles(e)) return
      e.preventDefault()
      depth.current = 0
      setDragging(false)
      onFiles(e.dataTransfer.files)
    },
  }
  return { dragging, zone }
}

/** Full-screen "drop to add" card shown while files are dragged over a `useFileDrop` zone. */
export function FileDropOverlay({ open, title }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          className="pointer-events-none fixed inset-0 z-50 grid place-items-center bg-surface-0-90 p-6 backdrop-blur-sm"
        >
          <div className="flex flex-col items-center rounded-3xl border-2 border-dashed border-edge-0 bg-surface-1 px-12 py-10 text-center shadow-xl">
            <UploadSimple size={24} />
            <p className="mt-3 text-20-m text-type-0">{title}</p>
            <p className="mt-1 text-13-r text-type-2">{UPLOAD_FORMATS}</p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

/** What uploads accept, as shown to the photographer. */
export const UPLOAD_FORMATS = 'JPEG, PNG, WebP or AVIF · resized to 2400px'

/**
 * Money input on the shared `Field`: a `$` / `+$` prefix, whole or cents. Empty clears the override (`onChange(null)`).
 * The edge darkens (`modified`) while the value differs from `original`. It's an outlined pill (the dashboard's
 * corner); `corner="pill"` passed explicitly gives the filled (`muted`) look of the store editors' side panel. `blankZero`: 0 shows as an empty field (its
 * `placeholder`, no prefix) rather than "0". className is for layout (width; 104px by default).
 */
export function PriceInput({ value, onChange, original, label, prefix = '$', placeholder, blankZero = false, corner, className }) {
  const show = (n) => (blankZero && !n ? '' : String(n))
  const [text, setText] = useState(show(value))
  useEffect(() => { setText(show(value)) }, [value]) // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <Field
      size="sm"
      corner={corner}
      variant={corner === 'pill' ? 'muted' : 'outline'}
      numeric
      modified={original != null && value !== original}
      prefix={!blankZero || text !== '' ? prefix : null}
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
      className={cn('w-[104px] shrink-0', className)}
    />
  )
}
