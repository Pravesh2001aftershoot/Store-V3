import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { cn } from '../../lib/utils'

// A short label for a control, shown on mouse hover (after `delay`) or keyboard focus (at once). Reads the
// L1 tooltip tokens (--ui--{surface|text}-tooltip-*, src/index.css). Spec: design-system/components/primitives/Tooltip.md

const ease = [0.22, 1, 0.36, 1]
const GAP = 8 // between the trigger and the tooltip
const EDGE = 8 // the closest it comes to the window edge
const OPPOSITE = { top: 'bottom', bottom: 'top', left: 'right', right: 'left' }
const NUDGE = { top: { y: 4 }, bottom: { y: -4 }, left: { x: 4 }, right: { x: -4 } }
export const TOOLTIP_SIDES = ['top', 'bottom', 'left', 'right']

// Once a tooltip has closed, the next one opens without the delay for a moment, so moving along a row of
// icons reads each one straight away.
let warmUntil = 0

function place(side, a, w, h) {
  if (side === 'top') return { x: a.left + a.width / 2 - w / 2, y: a.top - GAP - h }
  if (side === 'bottom') return { x: a.left + a.width / 2 - w / 2, y: a.bottom + GAP }
  if (side === 'left') return { x: a.left - GAP - w, y: a.top + a.height / 2 - h / 2 }
  return { x: a.right + GAP, y: a.top + a.height / 2 - h / 2 }
}
function fits(side, p, w, h) {
  if (side === 'top') return p.y >= EDGE
  if (side === 'bottom') return p.y + h <= window.innerHeight - EDGE
  if (side === 'left') return p.x >= EDGE
  return p.x + w <= window.innerWidth - EDGE
}

/**
 * Put `<Tooltip>` inside the control it describes, as its last child: it listens to its parent element, so the
 * trigger needs no wrapper. It renders into `document.body`, so `overflow: hidden` never clips it.
 * - `title`: the label (`12-SB`). `detail`: an optional second line (`12-R`, dimmer).
 * - `side`: `top` (default) · `bottom` · `left` · `right`. Flips to the other side when there's no room, and
 *   stays 8px inside the window.
 * - Mouse hover opens it after `delay` (400ms); keyboard focus opens it at once. Leaving, a click, Esc or
 *   scrolling closes it. Never on touch or under 640px: the control's own name has to make sense there.
 * - The tooltip is hidden from screen readers. If the trigger has no name (no `aria-label` and no text), the
 *   title becomes its `aria-label`; a text `detail` becomes its `aria-description`.
 * - `disabled` turns it off. A disabled button takes no pointer events, so it shows no tooltip: put the button
 *   in a `span` and the Tooltip in the span (the quick buy toggle does this).
 * - `open` keeps it shown (stories and docs only).
 */
export function Tooltip({ title, detail, side = 'top', delay = 400, disabled = false, open: forced = false, className }) {
  const probe = useRef(null)
  const tip = useRef(null)
  const shown = useRef(false)
  const [anchor, setAnchor] = useState(null)
  const [hovered, setOpen] = useState(false)
  const [pos, setPos] = useState(null)
  const id = useId()
  const open = (forced || hovered) && !!anchor

  useEffect(() => {
    const el = probe.current?.parentElement
    if (!el || disabled || !title) return
    setAnchor(el)
    let timer
    const phone = () => window.matchMedia('(max-width: 639px)').matches
    const show = (instant) => {
      clearTimeout(timer)
      if (phone()) return
      if (instant || Date.now() < warmUntil) { shown.current = true; setOpen(true) }
      else timer = setTimeout(() => { shown.current = true; setOpen(true) }, delay)
    }
    const hide = () => {
      clearTimeout(timer)
      if (shown.current) warmUntil = Date.now() + 600
      shown.current = false
      setOpen(false)
    }
    const enter = (e) => e.pointerType === 'mouse' && show(false)
    const focus = (e) => (e.target.matches?.(':focus-visible') ? show(true) : null)
    const key = (e) => e.key === 'Escape' && hide()

    // A name for an unnamed trigger, and the detail as its description: only what this component added.
    const named = el.getAttribute('aria-label') || el.getAttribute('aria-labelledby') || el.textContent.trim()
    const addName = !named && typeof title === 'string'
    const addDesc = typeof detail === 'string' && !el.hasAttribute('aria-description')
    if (addName) el.setAttribute('aria-label', title)
    if (addDesc) el.setAttribute('aria-description', detail)

    el.addEventListener('pointerenter', enter)
    el.addEventListener('pointerleave', hide)
    el.addEventListener('pointerdown', hide)
    el.addEventListener('focusin', focus)
    el.addEventListener('focusout', hide)
    el.addEventListener('keydown', key)
    return () => {
      clearTimeout(timer)
      el.removeEventListener('pointerenter', enter)
      el.removeEventListener('pointerleave', hide)
      el.removeEventListener('pointerdown', hide)
      el.removeEventListener('focusin', focus)
      el.removeEventListener('focusout', hide)
      el.removeEventListener('keydown', key)
      if (addName) el.removeAttribute('aria-label')
      if (addDesc) el.removeAttribute('aria-description')
      shown.current = false
      setOpen(false)
    }
  }, [title, detail, delay, disabled])

  // Measure once it's in the page, then place it on `side`, or the opposite side when that doesn't fit.
  const measure = useCallback(() => {
    if (!anchor || !tip.current) return
    const a = anchor.getBoundingClientRect()
    const { offsetWidth: w, offsetHeight: h } = tip.current
    let s = side
    let p = place(s, a, w, h)
    if (!fits(s, p, w, h)) {
      const q = place(OPPOSITE[s], a, w, h)
      if (fits(OPPOSITE[s], q, w, h)) { s = OPPOSITE[s]; p = q }
    }
    // Kept 8px inside the window, unless the trigger itself is out of view (a pinned tooltip on a long docs
    // page): then it stays with the trigger instead of piling up at the window's edge.
    const inView = a.bottom > 0 && a.top < window.innerHeight && a.right > 0 && a.left < window.innerWidth
    if (inView) {
      p.x = Math.min(Math.max(p.x, EDGE), window.innerWidth - EDGE - w)
      p.y = Math.min(Math.max(p.y, EDGE), window.innerHeight - EDGE - h)
    }
    setPos((old) => (old && old.x === p.x && old.y === p.y && old.side === s ? old : { ...p, side: s }))
  }, [anchor, side])

  useLayoutEffect(() => {
    if (!open || !anchor || !tip.current) return setPos(null)
    measure()
  }, [open, anchor, measure, title, detail])

  // A pinned tooltip (`open`, stories and docs) stays, so it follows its trigger: on scroll, resize and any
  // layout change around it (a docs page fills in above it after the first paint).
  useEffect(() => {
    if (!forced || !anchor) return
    let frame
    const again = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(measure) }
    const ro = new ResizeObserver(again)
    ro.observe(document.body)
    ro.observe(anchor)
    window.addEventListener('scroll', again, true)
    window.addEventListener('resize', again)
    return () => {
      cancelAnimationFrame(frame)
      ro.disconnect()
      window.removeEventListener('scroll', again, true)
      window.removeEventListener('resize', again)
    }
  }, [forced, anchor, measure])

  // The trigger may move away under it: a hover or focus tooltip closes on scroll and resize.
  useEffect(() => {
    if (!open || forced) return
    const close = () => { shown.current = false; setOpen(false) }
    window.addEventListener('scroll', close, true)
    window.addEventListener('resize', close)
    return () => {
      window.removeEventListener('scroll', close, true)
      window.removeEventListener('resize', close)
    }
  }, [open, forced])

  return (
    <>
      <span ref={probe} hidden />
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {open && (
              <motion.div
                key={id}
                ref={tip}
                aria-hidden
                initial={{ opacity: 0, ...NUDGE[pos?.side ?? side] }}
                animate={{ opacity: pos ? 1 : 0, x: 0, y: 0 }}
                exit={{ opacity: 0, transition: { duration: 0.12 } }}
                transition={{ duration: 0.2, ease }}
                style={{ left: pos?.x ?? 0, top: pos?.y ?? 0 }}
                className={cn(
                  'pointer-events-none fixed z-[1000] w-max max-w-60 rounded-lg bg-(--ui--surface-tooltip) px-2.5 py-1.5 text-left shadow-[0_4px_12px_rgba(0,0,0,.16)]',
                  className
                )}
              >
                <span className="block text-12-sb text-(--ui--text-tooltip-title)">{title}</span>
                {detail && <span className="block text-12-r text-(--ui--text-tooltip-detail)">{detail}</span>}
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </>
  )
}
