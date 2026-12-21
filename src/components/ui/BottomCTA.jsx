import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { motion } from 'framer-motion'
import { cn } from '../../lib/utils'
import { useIsPhone } from './Popover'

const ease = [0.22, 1, 0.36, 1]

/**
 * Phones (< 640px): two or more actions stack vertically, each full width and 48px tall. Write them
 * in desktop order (secondary first, primary last); the column is reversed so the primary sits on top.
 */
export const PHONE_STACK = 'max-sm:w-full max-sm:flex-col-reverse max-sm:items-stretch max-sm:[&>*]:h-12 max-sm:[&>*]:w-full'

/** CSS variable on <html> holding the bar's height in px while it's showing (unset otherwise), so
 *  other fixed bottom UI (the gallery's phone dock, toasts) can sit above it. */
export const BOTTOM_CTA_VAR = '--bottom-cta-h'

/**
 * Phones only (< 640px): a screen's primary action(s) in a bar fixed to the bottom of the screen,
 * within thumb reach. Renders nothing on tablet and desktop. One action fills the bar; two stack
 * (primary on top, see `PHONE_STACK`). A spacer the bar's height stays in the flow so the last row of
 * content can scroll clear of it. `portal` renders bar and spacer into `<body>` (for pages whose wrappers animate
 * a transform, which would trap a fixed bar; the spacer then lands after the page). Coloured by `--ui--surface-bottom-cta` / `--ui--border-bottom-cta`.
 */
export function BottomCTA({ children, className, portal = false }) {
  const phone = useIsPhone()
  const bar = useRef(null)
  const [h, setH] = useState(72)
  useEffect(() => {
    if (!phone || !bar.current) return
    const root = document.documentElement
    const ro = new ResizeObserver(([e]) => {
      setH(e.target.offsetHeight)
      root.style.setProperty(BOTTOM_CTA_VAR, `${e.target.offsetHeight}px`)
    })
    ro.observe(bar.current)
    return () => { ro.disconnect(); root.style.removeProperty(BOTTOM_CTA_VAR) }
  }, [phone])
  if (!phone) return null
  const node = (
    <>
      <div aria-hidden style={{ height: h }} />
      <motion.div
        ref={bar}
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        transition={{ duration: 0.45, ease }}
        className={cn(
          'fixed inset-x-0 bottom-0 z-40 flex gap-2 border-t-(length:--stroke) border-(color:--ui--border-bottom-cta) bg-(--ui--surface-bottom-cta) px-4 pt-3 backdrop-blur-md',
          'pb-[max(12px,env(safe-area-inset-bottom))]',
          PHONE_STACK,
          className
        )}
      >
        {children}
      </motion.div>
    </>
  )
  return portal ? createPortal(node, document.body) : node
}
