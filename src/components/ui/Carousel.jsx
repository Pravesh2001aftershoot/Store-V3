import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { CaretLeft, CaretRight } from '@phosphor-icons/react'
import { cn } from '../../lib/utils'
import { IconButton } from './IconButton'

// Slides shown one at a time, with dots and ← / → under them. Coloured by --ui--surface-carousel-dot-*
// (src/index.css). Spec: design-system/components/primitives/Carousel.md

const ease = [0.22, 1, 0.36, 1]
const SWIPE = 40 // px of horizontal drag that turns the slide

/**
 * A carousel: `items` (any nodes, one per slide), `label` (its name), `interval` (ms between slides while
 * nothing is pointing at or focused in it; 0 = no autoplay; off with reduced motion), `index` /
 * `onIndexChange` to control it (otherwise it keeps its own), `controls` (`true`: dots and ← / → under the
 * slides). Every slide shares one grid cell, so the carousel is as tall as its tallest slide and doesn't
 * jump. The current slide fades and slides in 24px over 0.4s (app curve), clipped at the carousel's sides. Arrow keys turn it while focus
 * is inside; a horizontal swipe does too. Wraps at both ends. className is for layout only.
 */
export function Carousel({ items, label, interval = 5000, index: controlled, onIndexChange, controls = true, className }) {
  const [own, setOwn] = useState(0)
  const index = controlled ?? own
  const n = items.length
  const go = (i) => { const next = (i + n) % n; setOwn(next); onIndexChange?.(next) }
  const [paused, setPaused] = useState(false)
  const down = useRef(null)

  useEffect(() => {
    if (!interval || paused || n < 2) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const t = setTimeout(() => go(index + 1), interval)
    return () => clearTimeout(t)
  }, [index, interval, paused, n]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
      className={cn('flex flex-col gap-3', className)}
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setPaused(false)}
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft') { e.preventDefault(); go(index - 1) }
        if (e.key === 'ArrowRight') { e.preventDefault(); go(index + 1) }
      }}
    >
      <div
        className="grid touch-pan-y select-none overflow-x-clip"
        onPointerDown={(e) => { down.current = e.clientX }}
        onPointerUp={(e) => {
          if (down.current == null) return
          const dx = e.clientX - down.current
          down.current = null
          if (Math.abs(dx) > SWIPE) go(index + (dx < 0 ? 1 : -1))
        }}
      >
        {items.map((item, i) => {
          const on = i === index
          return (
            <motion.div
              key={i}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${n}`}
              aria-hidden={!on || undefined}
              inert={!on || undefined}
              className="[grid-area:1/1]"
              initial={false}
              animate={{ opacity: on ? 1 : 0, x: on ? 0 : i < index ? -24 : 24 }}
              transition={{ duration: 0.4, ease }}
              style={{ pointerEvents: on ? 'auto' : 'none' }}
            >
              {item}
            </motion.div>
          )
        })}
      </div>

      {controls && n > 1 && (
        <div className="flex items-center gap-2">
          <div className="flex flex-1 items-center">
            {items.map((_, i) => (
              <button
                key={i}
                type="button"
                aria-label={`Slide ${i + 1}`}
                aria-current={i === index || undefined}
                onClick={() => go(i)}
                className="group grid h-6 place-items-center px-1 outline-none"
              >
                <span
                  className={cn(
                    'block h-1.5 rounded-full transition-all duration-300 group-focus-visible:outline-2 group-focus-visible:outline-offset-2 group-focus-visible:outline-(--ui--border-carousel-dot-focus)',
                    i === index ? 'w-5 bg-(--ui--surface-carousel-dot-active)' : 'w-1.5 bg-(--ui--surface-carousel-dot) group-hover:bg-(--ui--surface-carousel-dot-hover)'
                  )}
                />
              </button>
            ))}
          </div>
          <IconButton variant="ghost" size="sm" icon={CaretLeft} label="Previous slide" onClick={() => go(index - 1)} />
          <IconButton variant="ghost" size="sm" icon={CaretRight} label="Next slide" onClick={() => go(index + 1)} />
        </div>
      )}
    </div>
  )
}
