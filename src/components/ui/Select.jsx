import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { CaretDown, Check, X } from '@phosphor-icons/react'
import { cn } from '../../lib/utils'
import { IconButton } from './IconButton'
import { CORNER_NAMES, cornerClass, useCorner } from './corners'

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
 * Dropdown: native <select> on tablet/desktop, a bottom sheet of options on phones (< 768).
 * options: [{ value, label, disabled? }] · label names it (aria-label and the sheet title) ·
 * placeholder shows while `value` matches no option · size sm 36px / md 40px / lg 44px ·
 * corner pill | rounded (4px; 6px at lg) | sharp · variant outline (white) | muted (grey fill, no edge) | subtle (page fill).
 * className is for layout only (width, margin): the select is as wide as its wrapper.
 */
export function Select({ value, onChange, options, label, placeholder, size = 'md', corner: cornerProp, variant = 'outline', className }) {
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

  return (
    <div className={cn('relative inline-flex items-center', className)}>
      {isPhone ? (
        <>
          <button type="button" onClick={() => setOpen(true)} aria-haspopup="dialog" aria-expanded={open} aria-label={label} className={cn(trigger, 'text-left')}>
            {current?.label ?? placeholder}
          </button>
          <BottomSheet open={open} onClose={() => setOpen(false)} title={label}>
            <ul role="listbox" aria-label={label}>
              {options.map((o) => {
                const selected = o.value === value
                return (
                  <li key={o.value}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={selected}
                      disabled={o.disabled}
                      onClick={() => { onChange(o.value); setOpen(false) }}
                      className={cn(
                        'flex h-12 w-full items-center justify-between gap-3 rounded-lg bg-(--ui--surface-select-option) px-3 text-left text-16-r outline-none transition hover:bg-(--ui--surface-select-option-hover) active:bg-(--ui--surface-select-option-active) focus-visible:bg-(--ui--surface-select-option-focus) disabled:pointer-events-none disabled:opacity-40',
                        selected ? 'text-(--ui--text-select-option-selected)' : 'text-(--ui--text-select-option)'
                      )}
                    >
                      <span className="min-w-0 truncate">{o.label}</span>
                      {selected && <Check size={20} className="shrink-0" />}
                    </button>
                  </li>
                )
              })}
            </ul>
          </BottomSheet>
        </>
      ) : (
        <select value={current ? value : ''} onChange={(e) => onChange(e.target.value)} aria-label={label} className={cn(trigger, 'appearance-none')}>
          {!current && placeholder && <option value="" disabled>{placeholder}</option>}
          {options.map((o) => <option key={o.value} value={o.value} disabled={o.disabled}>{o.label}</option>)}
        </select>
      )}
      <CaretDown size={s.caret} className={cn('pointer-events-none absolute top-1/2 -translate-y-1/2 text-(--ui--text-select-caret)', s.at)} />
    </div>
  )
}
