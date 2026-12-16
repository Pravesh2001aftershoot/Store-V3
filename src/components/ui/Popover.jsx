import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { X } from '@phosphor-icons/react'
import { cn } from '../../lib/utils'
import { IconButton } from './IconButton'
import { BottomSheet } from './Select'

const ease = [0.22, 1, 0.36, 1]
const PHONE = '(max-width: 639px)'

export function useIsPhone() {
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
 * A panel that opens from a trigger: a popover on tablet and desktop, a `BottomSheet` on phones (< 640).
 * `trigger({ open, toggle })` renders the control that opens it (an `IconButton` or `Button`; pass it
 * `active={open}` and `aria-expanded={open}`). `label` names it (aria-label and the sheet's title).
 * `children` is the content, or `({ close, sheet }) => …` to close it from inside or lay out the sheet differently.
 * - `heading`: the popover shows `label` as a title with a ✕ (the sheet always has both).
 * - `width`: the popover's width in px (kept inside the screen); without it, it fits its content (220–320px).
 * - `padded`: 16px inside (a panel of controls); off (default), 4px for a list of rows.
 * - `side` `bottom` (default) | `top` (bars docked at the bottom); `align` `start` (default) | `end`.
 * - `role`: `dialog` (default) or `menu`.
 * - `open`: set it to hold the panel open (or shut) from outside, e.g. a guided tour showing a menu; leave it
 *   out (default) and the trigger opens and closes it. Closing calls `onOpenChange(false)` either way.
 * The popover is portalled (a card with overflow-hidden can't clip it) and follows the trigger on scroll and
 * resize; outside clicks and Esc close it. className is for layout only (on the wrapper round the trigger).
 */
export function Popover({ label, trigger, heading = false, width, padded = false, side = 'bottom', align = 'start', role = 'dialog', open: openProp, disabled, onOpenChange, className, children }) {
  const isPhone = useIsPhone()
  const [openState, setOpenState] = useState(false)
  const open = openProp ?? openState
  const wrap = useRef(null)
  const pop = useRef(null)
  const [at, setAt] = useState(null)
  const id = useId()
  const setOpen = useCallback((v) => { setOpenState(v); onOpenChange?.(v) }, [onOpenChange])
  const close = useCallback(() => setOpen(false), [setOpen])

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

  // Fixed to the trigger's edge; follows it on scroll and resize.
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

  const content = (sheet) => (typeof children === 'function' ? children({ close, sheet }) : children)

  return (
    <div ref={wrap} className={cn('relative inline-flex', className)}>
      {trigger({ open, toggle: () => !disabled && setOpen(!open), id: open && !isPhone ? id : undefined })}

      {isPhone ? (
        <BottomSheet open={open} onClose={close} title={label}>
          {content(true)}
        </BottomSheet>
      ) : (
        createPortal(
          <AnimatePresence>
            {open && at && (
              <motion.div
                ref={pop}
                id={id}
                role={role}
                aria-label={label}
                initial={{ opacity: 0, y: side === 'top' ? 4 : -4, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: side === 'top' ? 4 : -4, scale: 0.98 }}
                transition={{ duration: 0.15, ease }}
                className={cn(
                  'fixed z-[70] max-h-[min(520px,calc(100vh-96px))] overflow-y-auto rounded-xl border-(length:--stroke) border-(color:--ui--border-menu) bg-(--ui--surface-menu) shadow-[0_20px_50px_-20px_rgba(0,0,0,.35)]',
                  padded ? 'p-4' : 'p-1',
                  !width && 'w-max min-w-[220px] max-w-[320px]',
                  side === 'top' ? 'origin-bottom' : 'origin-top',
                  align === 'end' ? (side === 'top' ? 'origin-bottom-right' : 'origin-top-right') : null
                )}
                style={{ ...at, ...(width ? { width: `min(${width}px, calc(100vw - 32px))` } : null) }}
              >
                {heading && (
                  <div className={cn('flex items-center justify-between gap-3', padded ? 'mb-4' : 'px-3 pb-1 pt-2')}>
                    <p className="text-14-sb text-(--ui--text-sheet-title)">{label}</p>
                    <IconButton variant="ghost" size="sm" icon={X} label="Close" tooltip={false} onClick={close} />
                  </div>
                )}
                {content(false)}
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )
      )}
    </div>
  )
}
