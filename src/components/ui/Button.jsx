import { forwardRef, useEffect, useRef } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { cva } from 'class-variance-authority'
import { ArrowRight, Check, Plus } from '@phosphor-icons/react'
import { cn } from '../../lib/utils'
import { CountBadge, Spinner } from './atoms'
import { IconSlot } from './interactions'
import { withoutOverridden } from './colourOverride'
import { CORNERS, CORNER_NAMES, useCorner } from './corners'
import { Tooltip } from './Tooltip'

// Button. Dimensions (sizes, padding, icon sizes, type) follow the Confluence spec "Button: Specifications,
// States, and Change Log" and the Figma "Button - Suggested" set (sizes XS–XL). Colours come from the L1 button
// tokens (--ui--*). Spec: design-system/components/primitives/Button.md

// Each variant reads its L1 button tokens (--ui--{surface|text|border}-{variant}[-{state}], src/index.css)
// for every state. Spec names: default = primary, outline = tertiary, ghost = clear; negative-outline = negative tertiary.
const VARIANTS = {
  // Primary
  default: 'bg-(--ui--surface-primary) text-(--ui--text-primary) hover:bg-(--ui--surface-primary-hover) hover:text-(--ui--text-primary-hover) active:bg-(--ui--surface-primary-active) active:text-(--ui--text-primary-active) focus-visible:bg-(--ui--surface-primary-focus) focus-visible:text-(--ui--text-primary-focus) focus-visible:outline-(--ui--border-primary-focus) disabled:bg-(--ui--surface-primary-disabled) disabled:text-(--ui--text-primary-disabled) aria-disabled:bg-(--ui--surface-primary-disabled) aria-disabled:text-(--ui--text-primary-disabled)',
  // Secondary
  secondary: 'bg-(--ui--surface-secondary) text-(--ui--text-secondary) hover:bg-(--ui--surface-secondary-hover) hover:text-(--ui--text-secondary-hover) active:bg-(--ui--surface-secondary-active) active:text-(--ui--text-secondary-active) focus-visible:bg-(--ui--surface-secondary-focus) focus-visible:text-(--ui--text-secondary-focus) focus-visible:outline-(--ui--border-secondary-focus) disabled:bg-(--ui--surface-secondary-disabled) disabled:text-(--ui--text-secondary-disabled) aria-disabled:bg-(--ui--surface-secondary-disabled) aria-disabled:text-(--ui--text-secondary-disabled)',
  // Tertiary: the border tokens set its edge (the --stroke width, 0.5px)
  outline: 'border-(length:--stroke) bg-(--ui--surface-tertiary) text-(--ui--text-tertiary) border-(--ui--border-tertiary) hover:bg-(--ui--surface-tertiary-hover) hover:text-(--ui--text-tertiary-hover) hover:border-(--ui--border-tertiary-hover) active:bg-(--ui--surface-tertiary-active) active:text-(--ui--text-tertiary-active) active:border-(--ui--border-tertiary-active) focus-visible:bg-(--ui--surface-tertiary-focus) focus-visible:text-(--ui--text-tertiary-focus) focus-visible:outline-(--ui--border-tertiary-focus) disabled:bg-(--ui--surface-tertiary-disabled) disabled:text-(--ui--text-tertiary-disabled) aria-disabled:bg-(--ui--surface-tertiary-disabled) aria-disabled:text-(--ui--text-tertiary-disabled) disabled:border-(--ui--border-tertiary-disabled) aria-disabled:border-(--ui--border-tertiary-disabled)',
  // Clear
  ghost: 'bg-(--ui--surface-clear) text-(--ui--text-clear) hover:bg-(--ui--surface-clear-hover) hover:text-(--ui--text-clear-hover) active:bg-(--ui--surface-clear-active) active:text-(--ui--text-clear-active) focus-visible:bg-(--ui--surface-clear-focus) focus-visible:text-(--ui--text-clear-focus) focus-visible:outline-(--ui--border-clear-focus) disabled:bg-(--ui--surface-clear-disabled) disabled:text-(--ui--text-clear-disabled) aria-disabled:bg-(--ui--surface-clear-disabled) aria-disabled:text-(--ui--text-clear-disabled)',
  // Negative
  negative: 'bg-(--ui--surface-negative) text-(--ui--text-negative) hover:bg-(--ui--surface-negative-hover) hover:text-(--ui--text-negative-hover) active:bg-(--ui--surface-negative-active) active:text-(--ui--text-negative-active) focus-visible:bg-(--ui--surface-negative-focus) focus-visible:text-(--ui--text-negative-focus) focus-visible:outline-(--ui--border-negative-focus) disabled:bg-(--ui--surface-negative-disabled) disabled:text-(--ui--text-negative-disabled) aria-disabled:bg-(--ui--surface-negative-disabled) aria-disabled:text-(--ui--text-negative-disabled)',
  // Negative secondary: red text on a red tint
  'negative-secondary': 'bg-(--ui--surface-negative-secondary) text-(--ui--text-negative-secondary) hover:bg-(--ui--surface-negative-secondary-hover) hover:text-(--ui--text-negative-secondary-hover) active:bg-(--ui--surface-negative-secondary-active) active:text-(--ui--text-negative-secondary-active) focus-visible:bg-(--ui--surface-negative-secondary-focus) focus-visible:text-(--ui--text-negative-secondary-focus) focus-visible:outline-(--ui--border-negative-secondary-focus) disabled:bg-(--ui--surface-negative-secondary-disabled) disabled:text-(--ui--text-negative-secondary-disabled) aria-disabled:bg-(--ui--surface-negative-secondary-disabled) aria-disabled:text-(--ui--text-negative-secondary-disabled)',
  // Negative tertiary: red text and a red edge (the --stroke width, 0.5px), tinting red on hover
  'negative-outline': 'border-(length:--stroke) bg-(--ui--surface-negative-tertiary) text-(--ui--text-negative-tertiary) border-(--ui--border-negative-tertiary) hover:bg-(--ui--surface-negative-tertiary-hover) hover:text-(--ui--text-negative-tertiary-hover) hover:border-(--ui--border-negative-tertiary-hover) active:bg-(--ui--surface-negative-tertiary-active) active:text-(--ui--text-negative-tertiary-active) active:border-(--ui--border-negative-tertiary-active) focus-visible:bg-(--ui--surface-negative-tertiary-focus) focus-visible:text-(--ui--text-negative-tertiary-focus) focus-visible:outline-(--ui--border-negative-tertiary-focus) disabled:bg-(--ui--surface-negative-tertiary-disabled) disabled:text-(--ui--text-negative-tertiary-disabled) aria-disabled:bg-(--ui--surface-negative-tertiary-disabled) aria-disabled:text-(--ui--text-negative-tertiary-disabled) disabled:border-(--ui--border-negative-tertiary-disabled) aria-disabled:border-(--ui--border-negative-tertiary-disabled)',
  // Light: white on photos and dark surfaces
  light: 'bg-(--ui--surface-light) text-(--ui--text-light) hover:bg-(--ui--surface-light-hover) hover:text-(--ui--text-light-hover) active:bg-(--ui--surface-light-active) active:text-(--ui--text-light-active) focus-visible:bg-(--ui--surface-light-focus) focus-visible:text-(--ui--text-light-focus) focus-visible:outline-(--ui--border-light-focus) disabled:bg-(--ui--surface-light-disabled) disabled:text-(--ui--text-light-disabled) aria-disabled:bg-(--ui--surface-light-disabled) aria-disabled:text-(--ui--text-light-disabled)',
  // Glass: see-through white with a blur, for a button over a photo (photo cover pills)
  glass: 'border-(length:--stroke) border-(--ui--border-glass) backdrop-blur-md bg-(--ui--surface-glass) text-(--ui--text-glass) hover:bg-(--ui--surface-glass-hover) hover:text-(--ui--text-glass-hover) hover:border-(--ui--border-glass-hover) active:bg-(--ui--surface-glass-active) active:text-(--ui--text-glass-active) focus-visible:bg-(--ui--surface-glass-focus) focus-visible:text-(--ui--text-glass-focus) focus-visible:outline-(--ui--border-glass-focus) disabled:bg-(--ui--surface-glass-disabled) disabled:text-(--ui--text-glass-disabled) aria-disabled:bg-(--ui--surface-glass-disabled) aria-disabled:text-(--ui--text-glass-disabled) disabled:border-(--ui--border-glass-disabled)',
  // Text / hyperlink
  link: 'bg-(--ui--surface-link) text-(--ui--text-link) hover:bg-(--ui--surface-link-hover) hover:text-(--ui--text-link-hover) active:bg-(--ui--surface-link-active) active:text-(--ui--text-link-active) focus-visible:bg-(--ui--surface-link-focus) focus-visible:text-(--ui--text-link-focus) focus-visible:outline-(--ui--border-link-focus) disabled:bg-(--ui--surface-link-disabled) disabled:text-(--ui--text-link-disabled) aria-disabled:bg-(--ui--surface-link-disabled) aria-disabled:text-(--ui--text-link-disabled) underline-offset-4',
}

const buttonVariants = cva(
  [
    'group relative inline-flex max-w-full select-none items-center justify-center gap-1 whitespace-nowrap',
    'transition-[background-color,border-color,color,box-shadow,scale] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:active:scale-[0.98]',
    'outline-none focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2',
    'disabled:pointer-events-none aria-disabled:pointer-events-none aria-busy:pointer-events-none',
  ],
  {
    variants: {
      size: {
        xs: 'h-6 text-11-m [&_svg]:size-3',
        sm: 'h-7 text-12-m [&_svg]:size-4',
        md: 'h-8 text-12-m [&_svg]:size-4',
        lg: 'h-9 text-14-m [&_svg]:size-4',
        xl: 'h-10 text-14-m [&_svg]:size-4',
        // Not in the spec: the 48px touch size our phone CTAs, panes and checkout use.
        '2xl': 'h-12 text-16-m [&_svg]:size-5',
      },
      // Corner style. `rounded` is the spec's Corner Radius (Figma: 4px at every size, XS–XL).
      corner: CORNERS,
    },
    // 2XL (48px) isn't in the spec: 6px keeps the corner in proportion (4px reads almost square at 48px).
    compoundVariants: [{ size: '2xl', corner: 'rounded', class: 'rounded-[6px]' }],
    defaultVariants: { size: 'md', corner: 'pill' },
  }
)

// `active`: the variant's pressed look held on, for a toolbar toggle that's on or a trigger whose popover is open.
const ACTIVE = {
  default: 'bg-(--ui--surface-primary-active) text-(--ui--text-primary-active)',
  secondary: 'bg-(--ui--surface-secondary-active) text-(--ui--text-secondary-active)',
  outline: 'bg-(--ui--surface-tertiary-active) text-(--ui--text-tertiary-active)',
  ghost: 'bg-(--ui--surface-clear-active) text-(--ui--text-clear-active)',
  negative: 'bg-(--ui--surface-negative-active) text-(--ui--text-negative-active)',
  'negative-secondary': 'bg-(--ui--surface-negative-secondary-active) text-(--ui--text-negative-secondary-active)',
  'negative-outline': 'bg-(--ui--surface-negative-tertiary-active) text-(--ui--text-negative-tertiary-active)',
  light: 'bg-(--ui--surface-light-active) text-(--ui--text-light-active)',
  glass: 'bg-(--ui--surface-glass-active) text-(--ui--text-glass-active)',
  link: 'bg-(--ui--surface-link-active) text-(--ui--text-link-active)',
}

// A caller that sets a colour through `className` takes that property over (see colourOverride.js).
const variantClasses = (variant, className) => withoutOverridden(VARIANTS[variant] ?? VARIANTS.default, className)

// Figma padding per size: text only, with one slot filled, and with both (each filled side is tighter).
// With the text off (`showText={false}`) the slots alone use the `both` padding on each side, so it stays even.
const PADDING = {
  xs: { text: 'px-2', left: 'pl-1.5 pr-2', right: 'pl-2 pr-1.5', both: 'px-1.5' },
  sm: { text: 'px-3', left: 'pl-2 pr-3', right: 'pl-3 pr-2', both: 'px-2' },
  md: { text: 'px-3', left: 'pl-2 pr-3', right: 'pl-3 pr-2', both: 'px-2' },
  lg: { text: 'px-4', left: 'pl-3 pr-4', right: 'pl-4 pr-3', both: 'px-3' },
  xl: { text: 'px-5', left: 'pl-4 pr-5', right: 'pl-5 pr-4', both: 'px-4' },
  '2xl': { text: 'px-6', left: 'pl-4 pr-6', right: 'pl-6 pr-4', both: 'px-4' },
}
// Icon box per size, bound here so callers never pass an icon size.
const ICON_SLOT = { xs: 'size-3', sm: 'size-4', md: 'size-4', lg: 'size-4', xl: 'size-4', '2xl': 'size-5' }
const SPINNER = { xs: 'xs', sm: 'sm', md: 'sm', lg: 'sm', xl: 'sm', '2xl': 'md' }
// Count badge in the right slot: 16px tall up to XL, 18px at 2XL.
const COUNT_SIZE = { xs: 'sm', sm: 'sm', md: 'sm', lg: 'sm', xl: 'sm', '2xl': 'md' }
// Primary takes the inverse badge (the colour that reads on `primary`, so it flips with the theme); red and
// see-through fills take the light one (white in any theme); the rest take the dark one.
const COUNT_TONE = { default: 'inverse', negative: 'light', glass: 'light' }
const POP = { duration: 0.3, ease: [0.22, 1, 0.36, 1] }

export const BUTTON_VARIANTS = Object.keys(VARIANTS)
export const BUTTON_SIZES = ['xs', 'sm', 'md', 'lg', 'xl', '2xl']
export const BUTTON_CORNERS = CORNER_NAMES

export const ICON_POSITIONS = ['none', 'left', 'right', 'both']

/**
 * Pill button. `iconPosition` turns the icon on (`left` / `right` / `both`) or off (`none`), like Figma's Icon =
 * Text only / Left / Right. `icon` swaps it (a Phosphor component or element) and defaults to Plus once a
 * position is on; passing an `icon` alone puts it on the left. `both` fills the left and right slots: `icon` on
 * the left, `iconRight` on the right (ArrowRight by default). `count` puts a `CountBadge` in the right slot (in
 * place of a right icon), capped at `countMax` ("99+"), with its tone picked from the variant; `0` still shows. It pops when the count changes. The size binds its box (12px at XS, 16px
 * S–XL, 20px at 2XL; icons only come in 12 / 16 / 20 / 24px). `interaction` picks the icon's hover motion from the library in `interactions.jsx`
 * (`none` is off). `status`: `loading` swaps the icon for a spinner and blocks clicks; `done` swaps it for
 * a check. Long labels truncate with an ellipsis. `corner`: `pill` (default), `rounded` (4px; 6px at 2XL) or
 * `sharp` (square). `title` shows as a `Tooltip` above it (not the browser's own). `active` holds the variant's
 * pressed look (a ghost fills `surface-2`): a toolbar toggle that's on, or a trigger whose popover is open. It
 * sets no ARIA: pass `aria-pressed` or `aria-expanded` yourself. `showText={false}` turns the label off, leaving only
 * the left and right slots (icon + icon, icon + count, or one icon; the left icon comes on if no slot is) with even
 * padding; a string `children` becomes the `aria-label`. `underline` (`link` only): `hover` (default) or `always`, for a
 * link that must read as one at rest, such as a name in a table.
 */
export const Button = forwardRef(function Button(
  { className, variant = 'default', size = 'md', corner: cornerProp, iconPosition, icon, iconRight, count, countMax = 99, interaction = 'none', status, title, active = false, showText = true, underline = 'hover', children, as: Comp = 'button', disabled, ...props },
  ref
) {
  const corner = useCorner(cornerProp)
  const s = PADDING[size] ? size : 'md'
  const hasCount = count != null && count !== false
  // The badge pops (scale 0.6 → 1) when the count changes, not on first render or with reduced motion.
  const reduced = useReducedMotion()
  const mounted = useRef(false)
  useEffect(() => { mounted.current = true }, [])
  const loading = status === 'loading'
  const done = status === 'done'
  const textOn = showText !== false
  // With the text off, a slot must show: the left icon comes on when nothing else would.
  const asked = iconPosition ?? (icon ? 'left' : 'none')
  const position = !textOn && asked === 'none' && !hasCount ? 'left' : asked
  // A status takes the icon's place (on the left when the icon is off).
  const statusIcon = loading ? <Spinner size={SPINNER[s]} tone="current" label="Loading" /> : done ? Check : null
  const onLeft = position === 'left' || position === 'both'
  const onRight = position === 'right' || position === 'both'
  // The status takes the left icon's place; it takes the right one only when that's the button's sole icon.
  const statusRight = statusIcon && onRight && !onLeft && !hasCount
  const left = statusRight ? null : statusIcon ?? (onLeft ? icon ?? Plus : null)
  const right = statusRight ? statusIcon : onRight && !hasCount ? (position === 'both' ? iconRight ?? ArrowRight : icon ?? Plus) : null
  const filledRight = !!right || hasCount
  // `link` only: underlined on hover (default) or always.
  const line = variant === 'link' ? (underline === 'always' ? 'underline' : 'hover:underline') : null
  const pad = variant === 'link' ? 'h-auto px-0' : !textOn || (left && filledRight) ? PADDING[s].both : left ? PADDING[s].left : filledRight ? PADDING[s].right : PADDING[s].text
  const isNative = Comp === 'button'

  const slot = (ic, side) =>
    loading && ic === statusIcon ? <span className={cn('grid shrink-0 place-items-center', ICON_SLOT[s])}>{ic}</span> : <IconSlot icon={ic} side={side} slot={ICON_SLOT[s]} interaction={statusIcon && ic === statusIcon ? 'none' : interaction} />

  return (
    <Comp
      ref={ref}
      className={cn(buttonVariants({ size: s, corner }), variantClasses(variant, className), line, active && withoutOverridden(ACTIVE[variant] ?? ACTIVE.default, className), pad, className)}
      // Loading keeps the variant's look (no disabled styling) but takes no clicks or key presses.
      {...(isNative ? { disabled } : { 'aria-disabled': disabled || undefined })}
      {...(!textOn && typeof children === 'string' && !props['aria-label'] ? { 'aria-label': children } : {})}
      {...props}
      aria-busy={loading || undefined}
      onClick={loading ? (e) => e.preventDefault() : props.onClick}
    >
      {left && slot(left, 'left')}
      {textOn && children != null && children !== false && (
        <span className="min-w-0 truncate [&>svg]:mr-1 [&>svg]:inline-block [&>svg]:align-[-0.15em]">{children}</span>
      )}
      {right && slot(right, 'right')}
      {hasCount && (
        <motion.span key={count} initial={mounted.current && !reduced ? { scale: 0.6 } : false} animate={{ scale: 1 }} transition={POP} className="inline-grid shrink-0">
          <CountBadge count={count} max={countMax} size={COUNT_SIZE[s]} tone={COUNT_TONE[variant] ?? 'dark'} />
        </motion.span>
      )}
      {title && <Tooltip title={title} />}
    </Comp>
  )
})

export { buttonVariants }
