import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { CaretDown } from '@phosphor-icons/react'
import { cn } from '../../lib/utils'
import { Button } from './Button'
import { BottomSheet } from './Select'

const ease = [0.22, 1, 0.36, 1]
const PHONE = '(max-width: 639px)'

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

/** One action row: icon, label and an optional hint under it. 40px in the popover, 48px in the sheet. */
function Item({ item, sheet, onPick }) {
  const Icon = item.icon
  return (
    <button
      type="button"
      role="menuitem"
      disabled={item.disabled}
      title={item.title}
      onClick={() => onPick(item)}
      className={cn(
        'flex w-full items-center gap-3 rounded-lg px-3 text-left text-(--ui--text-menu-item) outline-none transition hover:bg-(--ui--surface-menu-item-hover) focus-visible:bg-(--ui--surface-menu-item-focus) disabled:pointer-events-none disabled:opacity-40',
        sheet ? 'min-h-12 py-2 text-16-r' : 'min-h-10 py-1.5 text-14-r'
      )}
    >
      {Icon && <Icon size={sheet ? 20 : 18} weight={item.active ? 'fill' : 'regular'} className={cn('shrink-0', item.active ? 'text-(--ui--text-menu-icon-active)' : 'text-(--ui--text-menu-icon)')} />}
      <span className="flex min-w-0 flex-col">
        <span className="truncate">{item.label}</span>
        {item.hint && <span className={cn('truncate text-(--ui--text-menu-hint)', sheet ? 'text-13-r' : 'text-12-r')}>{item.hint}</span>}
      </span>
    </button>
  )
}

/**
 * A button that opens a list of actions: a popover on tablet and desktop, a bottom sheet on phones (< 640).
 * items: [{ id, label, icon?, hint?, active?, disabled?, title?, onSelect }]
 * side 'top' opens the popover above the button (for bars docked at the bottom); align 'end' lines it up on the right.
 */
export function Menu({ label, title, items, side = 'bottom', align = 'start', variant = 'outline', size = 'xl', disabled, onOpenChange, className }) {
  const isPhone = useIsPhone()
  const [open, setOpenState] = useState(false)
  const wrap = useRef(null)
  const id = useId()
  const setOpen = useCallback((v) => { setOpenState(v); onOpenChange?.(v) }, [onOpenChange])
  const close = useCallback(() => setOpen(false), [setOpen])
  const pick = (item) => { close(); item.onSelect?.() }

  useEffect(() => { if (disabled && open) close() }, [disabled, open, close])

  // Popover only: outside clicks and Esc close it (the sheet handles its own).
  useEffect(() => {
    if (!open || isPhone) return
    const down = (e) => !wrap.current?.contains(e.target) && close()
    const key = (e) => { if (e.key === 'Escape') { e.preventDefault(); close() } }
    document.addEventListener('pointerdown', down)
    document.addEventListener('keydown', key)
    return () => {
      document.removeEventListener('pointerdown', down)
      document.removeEventListener('keydown', key)
    }
  }, [open, isPhone, close])

  return (
    <div ref={wrap} className={cn('relative inline-flex', className)}>
      <Button
        type="button"
        variant={variant}
        size={size}
        disabled={disabled}
        aria-haspopup={isPhone ? 'dialog' : 'menu'}
        aria-expanded={open}
        aria-controls={open && !isPhone ? id : undefined}
        onClick={() => setOpen(!open)}
        className="w-full"
        iconPosition="right"
        icon={<CaretDown className={cn('transition-transform duration-200', open && 'rotate-180')} />}
      >
        {label}
      </Button>

      {isPhone ? (
        <BottomSheet open={open} onClose={close} title={title ?? label}>
          <div role="menu" aria-label={title ?? label}>
            {items.map((it) => <Item key={it.id} item={it} sheet onPick={pick} />)}
          </div>
        </BottomSheet>
      ) : (
        <AnimatePresence>
          {open && (
            <motion.div
              id={id}
              role="menu"
              aria-label={title ?? label}
              initial={{ opacity: 0, y: side === 'top' ? 4 : -4, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: side === 'top' ? 4 : -4, scale: 0.98 }}
              transition={{ duration: 0.15, ease }}
              className={cn(
                'absolute z-[70] w-max min-w-[220px] max-w-[320px] rounded-xl border border-(color:--ui--border-menu) bg-(--ui--surface-menu) p-1 shadow-[0_20px_50px_-20px_rgba(0,0,0,.35)]',
                side === 'top' ? 'bottom-full mb-2 origin-bottom' : 'top-full mt-2 origin-top',
                align === 'end' ? 'right-0' : 'left-0'
              )}
            >
              {items.map((it) => <Item key={it.id} item={it} onPick={pick} />)}
            </motion.div>
          )}
        </AnimatePresence>
      )}
    </div>
  )
}
