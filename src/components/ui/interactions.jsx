import { cloneElement, isValidElement } from 'react'
import { cn } from '../../lib/utils'

// Icon interaction library, shared by Button and IconButton.
// Each interaction is the motion an icon makes when its button is hovered or keyboard-focused.
// The button carries `group`; the icon reacts with `group-hover:` / `group-focus-visible:`.
// Disabled buttons have no pointer events, so they never play. Reduced motion turns them all off.
// Spec: design-system/components/primitives/Button.md › Interactions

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
