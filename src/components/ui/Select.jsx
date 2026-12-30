import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { CaretDown, Check, X } from '@phosphor-icons/react'
import { cn } from '../../lib/utils'
import { IconButton } from './IconButton'
import { CORNER_NAMES, cornerClass, useCorner } from './corners'
import { Popover } from './Popover'

const ease = [0.22, 1, 0.36, 1]
const PHONE = '(max-width: 767px)'

function useIsPhone() {
  const [phone, setPhone] = useState(() => typeof window !== 'undefined' && window.matchMedia(PHONE).matches)
  useEffect(() => {
    const mq = window.matchMedia(PHONE)
    const on = () => setPhone(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  return phone
}

/**
 * Slides up from the bottom. Drag down, tap the backdrop or press Esc to close.
 * `container` (an element, `position: relative` and `overflow: hidden`) shows it inside that element instead of over
 * the whole screen, and leaves the page's scroll alone: a phone frame in a preview or a Storybook docs page.
 */
export function BottomSheet({ open, onClose, title, container, children }) {
  useEffect(() => {
    if (!open) return
    const prev = document.body.style.overflow
    if (!container) document.body.style.overflow = 'hidden'
    const esc = (e) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', esc)
    return () => {
      if (!container) document.body.style.overflow = prev
      document.removeEventListener('keydown', esc)
    }
  }, [open, onClose, container])

  return createPortal(
    <AnimatePresence>
      {open && (
        <div className={container ? 'absolute inset-0 z-10' : 'fixed inset-0 z-[80]'}>
          <motion.div
            className="absolute inset-0 bg-(--ui--surface-sheet-backdrop)"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={onClose}
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={title}
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ duration: 0.35, ease }}
            drag="y"
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.6 }}
            onDragEnd={(_, info) => (info.offset.y > 80 || info.velocity.y > 500) && onClose()}
            className={`absolute inset-x-0 bottom-0 ${container ? 'max-h-[85%]' : 'max-h-[85vh]'} overflow-y-auto rounded-t-2xl bg-(--ui--surface-sheet) px-4 pb-[calc(24px+env(safe-area-inset-bottom))] shadow-[0_-20px_50px_-20px_rgba(0,0,0,.25)]`}
          >
            <div className="flex justify-center pb-2 pt-3">
              <span className="h-1 w-10 rounded-full bg-(--ui--surface-sheet-handle)" />
            </div>
            {title && (
              <div className="mb-3 flex items-center justify-between">
                <p className="text-16-sb text-(--ui--text-sheet-title)">{title}</p>
                <IconButton variant="ghost" size="sm" icon={X} label="Close" onClick={onClose} />
              </div>
            )}
            {children}
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    container ?? document.body
  )
}

const SELECT_SIZES = {
  // Dense rows and editor side panels.
  sm: { box: 'h-9 pl-3 pr-8 text-13-r', caret: 12, at: 'right-3' },
  // Default: sort and filter controls.
  md: { box: 'h-10 pl-4 pr-10 text-14-r', caret: 16, at: 'right-4' },
  // Forms, next to a 44px Field.
  lg: { box: 'h-11 pl-3.5 pr-9 text-14-r', caret: 16, at: 'right-3' },
}
// Fill and edge per variant. Every one reads an L1 select token (src/index.css).
const SELECT_VARIANTS = {
  outline: 'bg-(--ui--surface-select) border-(color:--ui--border-select)',
  muted: 'bg-(--ui--surface-select-muted) border-(color:--ui--border-select-muted)',
  subtle: 'bg-(--ui--surface-select-subtle) border-(color:--ui--border-select)',
}

export const SELECT_SIZE_NAMES = Object.keys(SELECT_SIZES)
export const SELECT_CORNER_NAMES = CORNER_NAMES
export const SELECT_VARIANT_NAMES = Object.keys(SELECT_VARIANTS)

/**
 * Dropdown: a popover list of options on tablet/desktop (never the browser's native <select> menu), a bottom sheet on phones (< 768).
 * options: [{ value, label, disabled? }] · label names it (aria-label and the sheet title) ·
 * placeholder shows while `value` matches no option · size sm 36px / md 40px / lg 44px ·
 * corner pill | rounded (4px; 6px at lg) | sharp · variant outline (white) | muted (grey fill, no edge) | subtle (page fill).
 * action: { label, icon?, onClick } puts one action row (e.g. "New preset") at the top of the list, above a divider;
 * picking it closes the list and calls onClick without changing the value.
 * className is for layout only (width, margin): the select is as wide as its wrapper.
 */
export function Select({ value, onChange, options, label, placeholder, size = 'md', corner: cornerProp, variant = 'outline', action, className }) {
  const corner = useCorner(cornerProp)
  const isPhone = useIsPhone()
  const [open, setOpen] = useState(false)
  const current = options.find((o) => o.value === value)
  const s = SELECT_SIZES[size]
  const trigger = cn(
    'w-full min-w-0 truncate border-(length:--stroke) outline-none transition hover:border-(color:--ui--border-select-hover) focus-visible:border-(color:--ui--border-select-focus)',
    s.box,
    cornerClass(corner, size === 'lg'),
    SELECT_VARIANTS[variant],
    current || !placeholder ? 'text-(--ui--text-select)' : 'text-(--ui--text-select-placeholder)'
  )

  const outer = useRef(null)
  const [w, setW] = useState(240)
  const pick = (v, close) => { onChange(v); close?.() }
  const rowBox = (h) => (h === 'desktop' ? 'min-h-9 py-1.5' : 'h-12')
  const rows = (close, h) => (
    <div
      onKeyDown={(e) => {
        if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return
        e.preventDefault()
        const btns = [...e.currentTarget.querySelectorAll('button:not(:disabled)')]
        const i = btns.indexOf(document.activeElement)
        btns[(i + (e.key === 'ArrowDown' ? 1 : -1) + btns.length) % btns.length]?.focus()
      }}
    >
    {action && (
      <div className="mb-1 border-b-(length:--stroke) border-(color:--ui--border-select-divider) pb-1">
        <button
          type="button"
          onClick={() => { close?.(); action.onClick() }}
          className={cn(
            'flex w-full items-center gap-2 rounded-lg bg-(--ui--surface-select-action) px-3 text-left text-(--ui--text-select-action) outline-none transition hover:bg-(--ui--surface-select-action-hover) active:bg-(--ui--surface-select-action-active) focus-visible:bg-(--ui--surface-select-action-focus)',
            rowBox(h),
            h === 'desktop' ? 'text-14-m' : 'text-16-m'
          )}
        >
          {action.icon && <action.icon size={h === 'desktop' ? 16 : 20} className="shrink-0" />}
          <span className="min-w-0 truncate">{action.label}</span>
        </button>
      </div>
    )}
    <ul
      role="listbox"
      aria-label={label}
      className={cn('overflow-y-auto', h === 'desktop' ? 'max-h-72' : 'max-h-[60vh]')}
    >
      {options.map((o) => {
        const selected = o.value === value
        return (
          <li key={o.value}>
            <button
              type="button"
              role="option"
              aria-selected={selected}
              disabled={o.disabled}
              autoFocus={h === 'desktop' && (selected || (!current && o === options[0]))}
              onClick={() => pick(o.value, close)}
              className={cn(
                'flex w-full items-center justify-between gap-3 rounded-lg bg-(--ui--surface-select-option) px-3 text-left outline-none transition hover:bg-(--ui--surface-select-option-hover) active:bg-(--ui--surface-select-option-active) focus-visible:bg-(--ui--surface-select-option-focus) disabled:pointer-events-none',
                h === 'desktop' ? 'min-h-9 py-1.5 text-14-r' : 'h-12 text-16-r',
                o.disabled ? 'text-(--ui--text-select-option-disabled)' : selected ? 'text-(--ui--text-select-option-selected)' : 'text-(--ui--text-select-option)'
              )}
            >
              <span className="min-w-0 truncate">{o.label}</span>
              {selected && <Check size={h === 'desktop' ? 16 : 20} className="shrink-0" />}
            </button>
          </li>
        )
      })}
    </ul>
    </div>
  )

  return (
    <div ref={outer} className={cn('relative inline-flex items-center', className)}>
      {isPhone ? (
        <>
          <button type="button" onClick={() => setOpen(true)} aria-haspopup="dialog" aria-expanded={open} aria-label={label} className={cn(trigger, 'text-left')}>
            {current?.label ?? placeholder}
          </button>
          <BottomSheet open={open} onClose={() => setOpen(false)} title={label}>
            {rows(() => setOpen(false), 'phone')}
          </BottomSheet>
        </>
      ) : (
        // tablet / desktop: the design system's popover list, not the browser's native <select> menu
        <Popover
          label={label}
          width={w}
          className="w-full"
          onOpenChange={(o) => o && setW(outer.current?.offsetWidth || 240)}
          trigger={({ open: isOpen, toggle, id }) => (
            <button type="button" onClick={toggle} aria-haspopup="listbox" aria-expanded={isOpen} aria-controls={id} aria-label={label} className={cn(trigger, 'text-left')}>
              {current?.label ?? placeholder}
            </button>
          )}
        >
          {({ close }) => rows(close, 'desktop')}
        </Popover>
      )}
      <CaretDown size={s.caret} className={cn('pointer-events-none absolute top-1/2 -translate-y-1/2 text-(--ui--text-select-caret)', s.at)} />
    </div>
  )
}
