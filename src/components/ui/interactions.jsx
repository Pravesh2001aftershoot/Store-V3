import { cloneElement, isValidElement, useRef } from 'react'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { cn } from '../../lib/utils'

// Interaction library: icon interactions (hover motion, shared by Button and IconButton) and, below,
// reveals (entrance motion, used by Reveal and the gallery grid). Storybook: Foundations/Interactions.
//
// Icon interactions.
// Each interaction is the motion an icon makes when its button is hovered or keyboard-focused.
// The button carries `group`; the icon reacts with `group-hover:` / `group-focus-visible:`.
// Disabled buttons have no pointer events, so they never play. Reduced motion turns them all off.
// Spec: design-system/components/primitives/Button.md › Interactions

export const APP_EASE = [0.22, 1, 0.36, 1]

const EASE = 'transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none motion-reduce:translate-none motion-reduce:scale-none motion-reduce:rotate-none motion-reduce:animate-none'

/**
 * `none` turns interactions off. The rest:
 * - `slide`: the icon slides out and a copy slides in behind it (arrows: Continue, Checkout, View work).
 * - `nudge`: moves 2px towards its side (left icon left, right icon right).
 * - `lift`: rises 2px (upload, send).
 * - `pop`: grows to 115% (heart, sparkle, add).
 * - `rotate`: turns 90° (plus, settings, refresh).
 * - `wiggle`: a short shake, once per hover (bell, trash).
 */
export const INTERACTIONS = {
  none: { label: 'None' },
  slide: { label: 'Slide through' },
  nudge: {
    label: 'Nudge',
    left: 'group-hover:-translate-x-0.5 group-focus-visible:-translate-x-0.5',
    right: 'group-hover:translate-x-0.5 group-focus-visible:translate-x-0.5',
  },
  lift: { label: 'Lift', both: 'group-hover:-translate-y-0.5 group-focus-visible:-translate-y-0.5' },
  pop: { label: 'Pop', both: 'group-hover:scale-[1.15] group-focus-visible:scale-[1.15]' },
  rotate: { label: 'Rotate', both: 'group-hover:rotate-90 group-focus-visible:rotate-90' },
  wiggle: { label: 'Wiggle', both: 'group-hover:animate-wiggle group-focus-visible:animate-wiggle' },
}

export const INTERACTION_NAMES = Object.keys(INTERACTIONS)

/** Renders a swappable icon: a Phosphor component (`Plus`) or an element (`<Check weight="bold" />`). */
export function renderIcon(icon, className) {
  if (!icon) return null
  // Colour follows the button's text (currentColor) and the size comes from the button's icon box,
  // whatever the icon element was given.
  if (isValidElement(icon)) return cloneElement(icon, { 'aria-hidden': true, color: 'currentColor', size: undefined, className: cn('shrink-0', icon.props.className, className) })
  const Icon = icon
  return <Icon aria-hidden color="currentColor" className={cn('shrink-0', className)} />
}

/**
 * One icon with its interaction. `slot` is the icon box size class (`size-4`); the button binds the icon
 * size, so callers never pass one. `side` is which side of the label it sits on (`left`, `right`, or
 * `center` for icon-only buttons).
 */
export function IconSlot({ icon, interaction = 'none', side = 'left', slot }) {
  if (!icon) return null
  if (interaction === 'slide') {
    const out = side === 'left' ? 'group-hover:-translate-x-full group-focus-visible:-translate-x-full' : 'group-hover:translate-x-full group-focus-visible:translate-x-full'
    const back = side === 'left' ? 'translate-x-full' : '-translate-x-full'
    return (
      <span aria-hidden className={cn('relative inline-flex shrink-0 overflow-hidden', slot)}>
        {renderIcon(icon, cn('absolute inset-0', EASE, out))}
        {renderIcon(icon, cn('absolute inset-0', EASE, back, 'group-hover:translate-x-0 group-focus-visible:translate-x-0'))}
      </span>
    )
  }
  const it = INTERACTIONS[interaction] ?? INTERACTIONS.none
  const motion = it.both ?? (side === 'left' ? it.left : side === 'right' ? it.right : it.left)
  return renderIcon(icon, cn(slot, motion && EASE, motion))
}

// ─── Reveals ────────────────────────────────────────────────────────────────────────────────────
// Entrance motion for content as it scrolls into view: the second half of the interaction library.
// `Reveal` (ui/index.jsx) plays `box` on its wrapper; a `RevealMedia` inside it plays `media` on the
// picture alone (it inherits the wrapper's `hidden` → `show`), so a photo can zoom inside its frame.
// `stagger` is the delay, in seconds, between neighbours in a row (a grid passes each tile its place).
// Every reveal plays once per mount, on the app curve, and not at all under reduced motion.
// Spec: design-system/components/primitives/Reveal.md › Effects

const blurOut = 'blur(16px)'
/**
 * - `none`: no entrance; the content is simply there.
 * - `fade`: fades in and rises `y` px (28 by default). The website and portfolio sections.
 * - `blur` (Basic - Blur): fades in out of a 16px blur.
 * - `color` (Basic - Color): starts faded and black-and-white, and gains its colour.
 * - `pop`: grows from 85% to full size as it fades in.
 * - `align`: rises 64px, each tile in a row a beat after the last, so the row settles into line.
 * - `zoom`: the frame fades in while the picture inside settles from 130% to 100%.
 * - `parallax`: fades in, then the picture drifts inside its frame as the page scrolls.
 * - `unveil`: the frame wipes open from the bottom while the picture settles from 120%.
 */
export const REVEALS = {
  none: { label: 'None' },
  fade: { label: 'Fade up', duration: 0.9, stagger: 0.06, box: { hidden: { opacity: 0, y: 28 }, show: { opacity: 1, y: 0 } } },
  blur: { label: 'Basic - Blur', duration: 0.9, stagger: 0.06, box: { hidden: { opacity: 0, filter: blurOut }, show: { opacity: 1, filter: 'blur(0px)' } } },
  color: { label: 'Basic - Color', duration: 1.4, stagger: 0.06, box: { hidden: { opacity: 0.3, filter: 'grayscale(1)' }, show: { opacity: 1, filter: 'grayscale(0)' } } },
  pop: { label: 'Pop', duration: 0.7, stagger: 0.06, box: { hidden: { opacity: 0, scale: 0.85 }, show: { opacity: 1, scale: 1 } } },
  align: { label: 'Align', duration: 1, stagger: 0.12, box: { hidden: { opacity: 0, y: 64 }, show: { opacity: 1, y: 0 } } },
  zoom: {
    label: 'Zoom', duration: 1.2, stagger: 0.06,
    box: { hidden: { opacity: 0 }, show: { opacity: 1 } },
    media: { hidden: { scale: 1.3 }, show: { scale: 1 } },
  },
  parallax: { label: 'Parallax', duration: 0.9, stagger: 0.06, scroll: true, box: { hidden: { opacity: 0 }, show: { opacity: 1 } } },
  unveil: {
    label: 'Unveil', duration: 1.1, stagger: 0.08,
    box: { hidden: { clipPath: 'inset(100% 0% 0% 0%)' }, show: { clipPath: 'inset(0% 0% 0% 0%)' } },
    media: { hidden: { scale: 1.2 }, show: { scale: 1 } },
  },
}

export const REVEAL_NAMES = Object.keys(REVEALS)

/**
 * The picture layer of a reveal: put it round the image, inside the `Reveal` (whose element clips it with
 * `overflow-hidden`). It plays the effect's `media` part (`zoom`, `unveil`) and, for `parallax`, moves the
 * picture 8% up and down inside the frame as the page scrolls (scaled to 116% so the edges never show).
 * With any other effect, or under reduced motion, it is a plain wrapper.
 */
export function RevealMedia({ effect = 'none', className, children }) {
  const reduce = useReducedMotion()
  const fx = REVEALS[effect] ?? REVEALS.none
  if (reduce || (!fx.media && !fx.scroll)) return <div className={className}>{children}</div>
  if (fx.scroll) return <Parallax className={className}>{children}</Parallax>
  return (
    <motion.div className={className} variants={fx.media} transition={{ duration: fx.duration, ease: APP_EASE }}>
      {children}
    </motion.div>
  )
}

function Parallax({ className, children }) {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], ['-8%', '8%'])
  return (
    <div ref={ref} className={className}>
      <motion.div className="h-full w-full" style={{ y, scale: 1.16 }}>{children}</motion.div>
    </div>
  )
}
