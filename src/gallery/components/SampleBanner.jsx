import { useLayoutEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowRight, Sparkle } from '@phosphor-icons/react'
import { BottomCTA, Button, useIsPhone } from '../../components/ui'

// Set for this browser tab when a gallery opens with `?tour=sample` (a dashboard welcome sample card).
export const SAMPLE_TOUR = 'store-v3:sample-tour'
export const SAMPLE_TOUR_PARAM = 'tour'

/** Whether this tab is on the sample-gallery tour. Reading `?tour=sample` starts it for the tab. */
export function sampleTourOn() {
  try {
    if (new URLSearchParams(window.location.search).get(SAMPLE_TOUR_PARAM) === 'sample') sessionStorage.setItem(SAMPLE_TOUR, '1')
    return sessionStorage.getItem(SAMPLE_TOUR) === '1'
  } catch { return false }
}
export const endSampleTour = () => { try { sessionStorage.removeItem(SAMPLE_TOUR) } catch { /* ignore */ } }

// The banner's height, in px, as a CSS variable on <html>: the sticky NavBar sits below it, and tab jumps
// and the phone dock's "stuck" check allow for it. Unset (0) when there's no banner.
export const STICKY_TOP_VAR = '--gallery-sticky-top'
export const stickyTop = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue(STICKY_TOP_VAR)) || 0

/**
 * Sticky bar at the very top of a gallery opened as the photographer's sample: a dark `primary` strip
 * (`type-inverse` text) with one line: "A sample gallery, as your clients see it", or "A sample wedding gallery, …"
 * for a built-in genre sample (`kind`: wedding, couple, family, portrait).
 * From 640px a second line says what the action does, and the action sits on the right, large and white:
 * **Use this as a template** (`light` `xl`, Sparkle left, an arrow right that nudges on hover), which starts
 * a new gallery with this sample's cover, grid and footer design. It pulses twice, once, a moment after the
 * page opens, to draw the eye (not with reduced motion). On phones the bar keeps only the title, and
 * the action moves to the Foundations `BottomCTA` (full width), slid away while `hidden`: the page passes
 * it while multi-selecting or while the phone dock is showing, so only one bar holds the bottom at a time. Its height is published as `--gallery-sticky-top` so the NavBar sticks just under it.
 */
export default function SampleBanner({ kind, onUseTemplate, hidden = false }) {
  const phone = useIsPhone()
  const reduced = useReducedMotion()
  // Two soft pulses, 1.2s after the page opens, so the action is noticed.
  const pulse = reduced ? {} : { animate: { scale: [1, 1.06, 1, 1.06, 1] }, transition: { duration: 1.4, delay: 1.2, ease: [0.22, 1, 0.36, 1] } }
  const ref = useRef(null)

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const root = document.documentElement
    const set = () => root.style.setProperty(STICKY_TOP_VAR, `${el.offsetHeight}px`)
    set()
    const ro = new ResizeObserver(set)
    ro.observe(el)
    return () => { ro.disconnect(); root.style.removeProperty(STICKY_TOP_VAR) }
  }, [])

  return (
    <>
      <div ref={ref} role="region" aria-label="Sample gallery" className="sticky top-0 z-[45] bg-primary pt-[env(safe-area-inset-top)] text-type-inverse">
        <div className="mx-auto flex min-h-12 max-w-[1800px] items-center gap-4 px-4 py-2 sm:min-h-16 sm:py-3 md:px-8">
          <div className="min-w-0 flex-1">
            <p className="truncate text-14-sb sm:text-16-sb">{kind ? `A sample ${kind} gallery` : 'A sample gallery'}, as your clients see it</p>
            {!phone && (
              <p className="mt-0.5 truncate text-13-r text-static-white-60">Like this look? Start your own gallery with its cover, grid and footer, then add your photos.</p>
            )}
          </div>
          {!phone && (
            <motion.div className="shrink-0" {...pulse}>
              <Button variant="light" size="xl" iconPosition="both" icon={Sparkle} iconRight={ArrowRight} interaction="nudge" onClick={onUseTemplate}>Use this as a template</Button>
            </motion.div>
          )}
        </div>
      </div>
      {/* Portalled to the end of <body>, so BottomCTA's spacer lands after the page, not above the cover. */}
      {phone && createPortal(
        <AnimatePresence>
          {!hidden && (
            <BottomCTA key="sample-cta">
              <Button size="2xl" iconPosition="both" icon={Sparkle} iconRight={ArrowRight} interaction="nudge" onClick={onUseTemplate}>Use this as a template</Button>
            </BottomCTA>
          )}
        </AnimatePresence>,
        document.body
      )}
    </>
  )
}
