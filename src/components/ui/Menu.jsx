import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { CaretDown } from '@phosphor-icons/react'
import { cn } from '../../lib/utils'
import { Button } from './Button'
import { BottomSheet } from './Select'
import { Tooltip } from './Tooltip'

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
      onClick={() => onPick(item)}
      className={cn(
        'flex w-full items-center gap-3 rounded-lg bg-(--ui--surface-menu-item) px-3 text-left outline-none transition hover:bg-(--ui--surface-menu-item-hover) active:bg-(--ui--surface-menu-item-active) focus-visible:bg-(--ui--surface-menu-item-focus) disabled:pointer-events-none disabled:opacity-40',
        item.danger ? 'text-(--ui--text-menu-item-danger)' : 'text-(--ui--text-menu-item)',
        sheet ? 'min-h-12 py-2 text-16-r' : 'min-h-10 py-1.5 text-14-r'
      )}
    >
      {Icon && <Icon size={20} weight={item.active ? 'fill' : 'regular'} className={cn('shrink-0', item.danger ? 'text-(--ui--text-menu-item-danger)' : item.active ? 'text-(--ui--text-menu-icon-active)' : 'text-(--ui--text-menu-icon)')} />}
      <span className="flex min-w-0 flex-col">
        <span className="truncate">{item.label}</span>
        {item.hint && <span className={cn('truncate text-(--ui--text-menu-hint)', sheet ? 'text-13-r' : 'text-12-r')}>{item.hint}</span>}
      </span>
      <Tooltip title={item.title} />
    </button>
  )
}

/** Items, with `null` drawn as a 1px divider. */
function Items({ items, sheet, onPick }) {
  return items.map((it, i) =>
    it === null ? <div key={`divider-${i}`} role="separator" className="my-1 h-(--stroke) bg-(--ui--surface-menu-divider)" /> : <Item key={it.id ?? it.label} item={it} sheet={sheet} onPick={onPick} />
  )
}

/**
 * A button that opens a list of actions: a popover on tablet and desktop, a bottom sheet on phones (< 640).
 * items: [{ id?, label, icon?, hint?, active?, danger?, disabled?, title?, onSelect }], `null` for a divider.
 * The trigger is a Button showing `label` (variant, size), or pass `trigger={({ open, toggle }) => …}`
 * to open it from your own IconButton or Button. `title` names the menu (aria-label and the sheet title).
 * `header`: content above the items (the account menu's avatar, name and email), then a divider; the
 * popover is 264px wide. side 'top' opens the popover above (bars docked at the bottom); align 'end'
 * lines it up on the right.
 */
export function Menu({ label, title, items, trigger, header, side = 'bottom', align = 'start', variant = 'outline', size = 'xl', disabled, onOpenChange, className }) {
  const isPhone = useIsPhone()
  const [open, setOpenState] = useState(false)
  const wrap = useRef(null)
  const pop = useRef(null)
  const [at, setAt] = useState(null)
  const id = useId()
  const setOpen = useCallback((v) => { setOpenState(v); onOpenChange?.(v) }, [onOpenChange])
  const close = useCallback(() => setOpen(false), [setOpen])
  const pick = (item) => { close(); item.onSelect?.() }

  useEffect(() => { if (disabled && open) close() }, [disabled, open, close])

  // Popover only: outside clicks and Esc close it (the sheet handles its own).
  useEffect(() => {
    if (!open || isPhone) return
    const down = (e) => !wrap.current?.contains(e.target) && !pop.current?.contains(e.target) && close()
    const key = (e) => { if (e.key === 'Escape') { e.preventDefault(); close() } }
    document.addEventListener('pointerdown', down)
    document.addEventListener('keydown', key)
    return () => {
      document.removeEventListener('pointerdown', down)
      document.removeEventListener('keydown', key)
    }
  }, [open, isPhone, close])

  // The popover renders in a portal (so a card or table with overflow-hidden can't clip it), fixed to
  // the trigger's edge. It follows the trigger on scroll and resize.
  useLayoutEffect(() => {
    if (!open || isPhone) return
    const place = () => {
      const r = wrap.current?.getBoundingClientRect()
      if (!r) return
      setAt({
        ...(side === 'top' ? { bottom: window.innerHeight - r.top + 8 } : { top: r.bottom + 8 }),
        ...(align === 'end' ? { right: window.innerWidth - r.right } : { left: r.left }),
      })
    }
    place()
    window.addEventListener('resize', place)
    window.addEventListener('scroll', place, true)
    return () => {
      window.removeEventListener('resize', place)
      window.removeEventListener('scroll', place, true)
    }
  }, [open, isPhone, side, align])

  return (
    <div ref={wrap} className={cn('relative inline-flex', className)}>
      {trigger ? (
        trigger({ open, toggle: () => setOpen(!open) })
      ) : (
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
      )}

      {isPhone ? (
        <BottomSheet open={open} onClose={close} title={title ?? label}>
          {header && <div className="mb-1 border-b-(length:--stroke) border-(color:--ui--border-menu) pb-3">{header}</div>}
          <div role="menu" aria-label={title ?? label}>
            <Items items={items} sheet onPick={pick} />
          </div>
        </BottomSheet>
      ) : (
        createPortal(
        <AnimatePresence>
          {open && at && (
            <motion.div
              ref={pop}
              id={id}
              role="menu"
              aria-label={title ?? label}
              initial={{ opacity: 0, y: side === 'top' ? 4 : -4, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: side === 'top' ? 4 : -4, scale: 0.98 }}
              transition={{ duration: 0.15, ease }}
              className={cn(
                'fixed z-[70] max-h-[420px] overflow-y-auto rounded-xl border-(length:--stroke) border-(color:--ui--border-menu) bg-(--ui--surface-menu) p-1 shadow-[0_20px_50px_-20px_rgba(0,0,0,.35)]',
                header ? 'w-[264px]' : 'w-max min-w-[220px] max-w-[320px]',
                side === 'top' ? 'origin-bottom' : 'origin-top'
              )}
              style={at}
            >
              {header && <div className="mb-1 border-b-(length:--stroke) border-(color:--ui--border-menu) px-3 pb-3 pt-2.5">{header}</div>}
              <Items items={items} onPick={pick} />
            </motion.div>
          )}
        </AnimatePresence>,
        document.body
        )
      )}
    </div>
  )
}
