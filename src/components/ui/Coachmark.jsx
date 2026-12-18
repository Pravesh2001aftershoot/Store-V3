import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { X } from '@phosphor-icons/react'
import { cn } from '../../lib/utils'
import { Button } from './Button'
import { IconButton } from './IconButton'
import { PHONE_STACK } from './BottomCTA'
import { useIsPhone } from './Popover'

// One step of a guided tour: the page dims, the control it explains is cut out of the dim and ringed, and a
// card beside it says what it does, with the step count, Back / Next and Skip. Coloured by the
// --ui--{surface|text|border}-coachmark-* tokens (src/index.css). Spec: design-system/components/primitives/Coachmark.md

const ease = [0.22, 1, 0.36, 1]
const GAP = 12 // between the spotlight and the card
const EDGE = 12 // the closest the card comes to the window edge
const PAD = 6 // the spotlight's margin round its target
const WIDTH = 320
const OPPOSITE = { top: 'bottom', bottom: 'top', left: 'right', right: 'left' }
export const COACHMARK_SIDES = ['top', 'bottom', 'left', 'right']

/** The target element: an element, or a CSS selector looked up in the page. */
const find = (target) => (typeof target === 'string' ? document.querySelector(target) : target ?? null)

function place(side, r, w, h) {
  if (side === 'top') return { x: r.left + r.width / 2 - w / 2, y: r.top - GAP - h }
  if (side === 'bottom') return { x: r.left + r.width / 2 - w / 2, y: r.bottom + GAP }
  if (side === 'left') return { x: r.left - GAP - w, y: r.top + r.height / 2 - h / 2 }
  return { x: r.right + GAP, y: r.top + r.height / 2 - h / 2 }
}
function fits(side, p, w, h) {
  if (side === 'top') return p.y >= EDGE
  if (side === 'bottom') return p.y + h <= window.innerHeight - EDGE
  if (side === 'left') return p.x >= EDGE
  return p.x + w <= window.innerWidth - EDGE
}

/**
 * A guided-tour step pointing at one control.
 * - `open`, `target` (an element or a CSS selector such as `[data-tour="publish"]`). The target is looked up
 *   every frame while open, so it can mount after the step starts (a page that is still loading). It's scrolled
 *   into view once per step. With no target in the page the card sits in the middle of the screen.
 * - `title`, `children` (the body), `step` (1-based) and `total` for the "2 of 6" count.
 * - `side`: `bottom` (default) · `top` · `left` · `right`. Flips when there's no room, then stays 12px inside the
 *   window; if neither side fits it sits at the bottom of the screen.
 * - `onNext`, `onBack` (no Back without it), `onSkip` (Skip tour, ✕ and Esc). `nextLabel` (`Next`; the last step
 *   says `Done`), `skipLabel` (`Skip tour`).
 * - `interactive`: the target takes clicks through the spotlight (a tab to open, a button to press); the rest of the
 *   page stays blocked. The tour decides what a click on it does.
 * Phones (< 640px): the card is docked at the bottom of the screen (at the top when the target is under it), full
 * width, its buttons stacked (Next on top), and Skip is the ✕. The dim blocks the page underneath: the tour moves only
 * through its own buttons, or through the target when `interactive`.
 */
export function Coachmark({
  open, target, title, children, step, total, side = 'bottom',
  onNext, onBack, onSkip, nextLabel = 'Next', skipLabel = 'Skip tour', interactive = false, className,
}) {
  const phone = useIsPhone()
  const card = useRef(null)
  const next = useRef(null)
  const [rect, setRect] = useState(null) // the target's box, padded
  const [pos, setPos] = useState(null) // the card's { x, y }
  const [high, setHigh] = useState(false) // phones: docked at the top, because the target is low on the screen
  const id = useId()

  // Follow the target every frame: it can mount late, move on scroll, or resize.
  useEffect(() => {
    if (!open) return setRect(null)
    let frame
    let scrolled = false
    const tick = () => {
      const el = find(target)
      if (el && !scrolled) { el.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'smooth' }); scrolled = true }
      const r = el?.getBoundingClientRect()
      const next = r && r.width + r.height > 0 ? { left: r.left - PAD, top: r.top - PAD, width: r.width + PAD * 2, height: r.height + PAD * 2 } : null
      setRect((old) => (old && next && ['left', 'top', 'width', 'height'].every((k) => Math.abs(old[k] - next[k]) < 0.5) ? old : next))
      frame = requestAnimationFrame(tick)
    }
    tick()
    return () => cancelAnimationFrame(frame)
  }, [open, target, step])

  // Place the card on `side`, or the opposite side, else at the bottom of the screen.
  const measure = useCallback(() => {
    if (!card.current) return setPos(null)
    const w = card.current.offsetWidth
    const h = card.current.offsetHeight
    if (phone) {
      setHigh(!!rect && rect.top + rect.height > window.innerHeight - h - EDGE * 2)
      return setPos(null)
    }
    if (!rect) return setPos({ x: (window.innerWidth - w) / 2, y: (window.innerHeight - h) / 2 })
    const r = { ...rect, right: rect.left + rect.width, bottom: rect.top + rect.height }
    let p = null
    for (const s of [side, OPPOSITE[side]]) {
      const q = place(s, r, w, h)
      if (fits(s, q, w, h)) { p = q; break }
    }
    p ??= { x: r.left + r.width / 2 - w / 2, y: window.innerHeight - EDGE - h }
    p.x = Math.min(Math.max(p.x, EDGE), window.innerWidth - EDGE - w)
    p.y = Math.min(Math.max(p.y, EDGE), window.innerHeight - EDGE - h)
    setPos((old) => (old && Math.abs(old.x - p.x) < 0.5 && Math.abs(old.y - p.y) < 0.5 ? old : p))
  }, [rect, side, phone])
  useLayoutEffect(() => { if (open) measure() }, [open, measure, title, children])

  // Esc skips; focus goes to Next at every step, so Enter moves on.
  useEffect(() => {
    if (!open) return
    const key = (e) => { if (e.key === 'Escape') { e.preventDefault(); onSkip?.() } }
    document.addEventListener('keydown', key)
    return () => document.removeEventListener('keydown', key)
  }, [open, onSkip])
  useEffect(() => { if (open) next.current?.focus({ preventScroll: true }) }, [open, step])

  if (typeof document === 'undefined') return null
  const last = step === total
  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div key="coachmark" className="pointer-events-none fixed inset-0 z-[90]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2, ease }}>
          {/* The dim, with the target cut out: one box whose huge shadow is the dim. Blocks clicks on the page,
              round the target too unless `interactive`, when four blockers frame the spotlight instead. */}
          {interactive && rect ? (
            [
              { left: 0, top: 0, right: 0, height: Math.max(rect.top, 0) },
              { left: 0, right: 0, bottom: 0, top: rect.top + rect.height },
              { left: 0, top: rect.top, height: rect.height, width: Math.max(rect.left, 0) },
              { right: 0, top: rect.top, height: rect.height, left: rect.left + rect.width },
            ].map((style, i) => <div key={i} aria-hidden className="pointer-events-auto absolute" style={style} />)
          ) : (
            <div className="pointer-events-auto absolute inset-0" aria-hidden />
          )}
          {rect ? (
            <motion.div
              aria-hidden
              className="pointer-events-none absolute rounded-xl border-2 border-(color:--ui--border-coachmark-spotlight) shadow-[0_0_0_9999px_var(--ui--surface-coachmark-scrim)]"
              initial={false}
              animate={rect}
              transition={{ duration: 0.35, ease }}
            />
          ) : (
            <div aria-hidden className="absolute inset-0 bg-(--ui--surface-coachmark-scrim)" />
          )}

          <motion.div
            ref={card}
            key={step}
            role="dialog"
            aria-modal="true"
            aria-labelledby={`${id}-title`}
            aria-describedby={`${id}-body`}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: pos || phone ? 1 : 0, y: 0 }}
            transition={{ duration: 0.25, ease }}
            style={phone ? undefined : { left: pos?.x ?? 0, top: pos?.y ?? 0, width: `min(${WIDTH}px, calc(100vw - ${EDGE * 2}px))` }}
            className={cn(
              'pointer-events-auto absolute rounded-2xl border-(length:--stroke) border-(color:--ui--border-coachmark) bg-(--ui--surface-coachmark) p-4 shadow-[0_20px_50px_-20px_rgba(0,0,0,.35)]',
              phone && (high ? 'inset-x-3 top-3 pt-[max(16px,env(safe-area-inset-top))]' : 'inset-x-3 bottom-3 pb-[max(16px,env(safe-area-inset-bottom))]'),
              className
            )}
          >
            <div className="flex items-center justify-between gap-3">
              {total > 1 ? (
                <p className="text-12-m tabular-nums text-(--ui--text-coachmark-count)">{step} of {total}</p>
              ) : <span />}
              {phone && onSkip && <IconButton variant="ghost" size="sm" icon={X} label={skipLabel} tooltip={false} onClick={onSkip} className="-my-1 -mr-1" />}
            </div>
            <p id={`${id}-title`} className="mt-1.5 text-16-m text-(--ui--text-coachmark-title)">{title}</p>
            {children && <div id={`${id}-body`} className="mt-1 text-14-r-p text-(--ui--text-coachmark-body)">{children}</div>}
            <div className="mt-4 flex items-center gap-2 max-sm:flex-col">
              {!phone && onSkip && !last && <Button variant="ghost" size="sm" onClick={onSkip} className="-ml-2 mr-auto">{skipLabel}</Button>}
              <div className={cn('flex items-center gap-2', phone ? PHONE_STACK : 'ml-auto')}>
                {onBack && step > 1 && <Button variant="outline" size={phone ? 'xl' : 'sm'} onClick={onBack}>Back</Button>}
                <Button ref={next} size={phone ? 'xl' : 'sm'} onClick={onNext}>{last && nextLabel === 'Next' ? 'Done' : nextLabel}</Button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  )
}
