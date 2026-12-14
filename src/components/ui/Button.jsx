import { forwardRef } from 'react'
import { cva } from 'class-variance-authority'
import { Check, Plus } from '@phosphor-icons/react'
import { cn } from '../../lib/utils'
import { Spinner } from './atoms'
import { IconSlot } from './interactions'
import { withoutOverridden } from './colourOverride'
import { CORNERS, CORNER_NAMES } from './corners'
import { Tooltip } from './Tooltip'

// Button. Dimensions (sizes, padding, icon sizes, type) follow the Confluence spec "Button: Specifications,
// States, and Change Log" and the Figma "Button - Suggested" set (sizes XS–XL). Colours come from the L1 button
// tokens (--ui--*). Spec: design-system/components/primitives/Button.md

// Each variant reads its L1 button tokens (--ui--{surface|text|border}-{variant}[-{state}], src/index.css)
// for every state. Spec names: default = primary, outline = tertiary, ghost = clear.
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
  // Light: white on photos and dark surfaces
  light: 'bg-(--ui--surface-light) text-(--ui--text-light) hover:bg-(--ui--surface-light-hover) hover:text-(--ui--text-light-hover) active:bg-(--ui--surface-light-active) active:text-(--ui--text-light-active) focus-visible:bg-(--ui--surface-light-focus) focus-visible:text-(--ui--text-light-focus) focus-visible:outline-(--ui--border-light-focus) disabled:bg-(--ui--surface-light-disabled) disabled:text-(--ui--text-light-disabled) aria-disabled:bg-(--ui--surface-light-disabled) aria-disabled:text-(--ui--text-light-disabled)',
  // Glass: see-through white with a blur, for a button over a photo (photo cover pills)
  glass: 'border-(length:--stroke) border-(--ui--border-glass) backdrop-blur-md bg-(--ui--surface-glass) text-(--ui--text-glass) hover:bg-(--ui--surface-glass-hover) hover:text-(--ui--text-glass-hover) hover:border-(--ui--border-glass-hover) active:bg-(--ui--surface-glass-active) active:text-(--ui--text-glass-active) focus-visible:bg-(--ui--surface-glass-focus) focus-visible:text-(--ui--text-glass-focus) focus-visible:outline-(--ui--border-glass-focus) disabled:bg-(--ui--surface-glass-disabled) disabled:text-(--ui--text-glass-disabled) aria-disabled:bg-(--ui--surface-glass-disabled) aria-disabled:text-(--ui--text-glass-disabled) disabled:border-(--ui--border-glass-disabled)',
  // Text / hyperlink
  link: 'bg-(--ui--surface-link) text-(--ui--text-link) hover:bg-(--ui--surface-link-hover) hover:text-(--ui--text-link-hover) active:bg-(--ui--surface-link-active) active:text-(--ui--text-link-active) focus-visible:bg-(--ui--surface-link-focus) focus-visible:text-(--ui--text-link-focus) focus-visible:outline-(--ui--border-link-focus) disabled:bg-(--ui--surface-link-disabled) disabled:text-(--ui--text-link-disabled) aria-disabled:bg-(--ui--surface-link-disabled) aria-disabled:text-(--ui--text-link-disabled) underline-offset-4 hover:underline',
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
  light: 'bg-(--ui--surface-light-active) text-(--ui--text-light-active)',
  glass: 'bg-(--ui--surface-glass-active) text-(--ui--text-glass-active)',
  link: 'bg-(--ui--surface-link-active) text-(--ui--text-link-active)',
}

// A caller that sets a colour through `className` takes that property over (see colourOverride.js).
const variantClasses = (variant, className) => withoutOverridden(VARIANTS[variant] ?? VARIANTS.default, className)

// Figma padding per size: text only, and with an icon (the icon side is tighter).
const PADDING = {
  xs: { both: 'px-2', left: 'pl-1.5 pr-2', right: 'pl-2 pr-1.5' },
  sm: { both: 'px-3', left: 'pl-2 pr-3', right: 'pl-3 pr-2' },
  md: { both: 'px-3', left: 'pl-2 pr-3', right: 'pl-3 pr-2' },
  lg: { both: 'px-4', left: 'pl-3 pr-4', right: 'pl-4 pr-3' },
  xl: { both: 'px-5', left: 'pl-4 pr-5', right: 'pl-5 pr-4' },
  '2xl': { both: 'px-6', left: 'pl-4 pr-6', right: 'pl-6 pr-4' },
}
// Icon box per size, bound here so callers never pass an icon size.
const ICON_SLOT = { xs: 'size-3', sm: 'size-4', md: 'size-4', lg: 'size-4', xl: 'size-4', '2xl': 'size-5' }
const SPINNER = { xs: 'xs', sm: 'sm', md: 'sm', lg: 'sm', xl: 'sm', '2xl': 'md' }

export const BUTTON_VARIANTS = Object.keys(VARIANTS)
export const BUTTON_SIZES = ['xs', 'sm', 'md', 'lg', 'xl', '2xl']
export const BUTTON_CORNERS = CORNER_NAMES

export const ICON_POSITIONS = ['none', 'left', 'right']

/**
 * Pill button. `iconPosition` turns the icon on (`left` / `right`) or off (`none`), like Figma's Icon =
 * Text only / Left / Right. `icon` swaps it (a Phosphor component or element) and defaults to Plus once a
 * position is on; passing an `icon` alone puts it on the left. The size binds its box (12px at XS, 16px
 * S–XL, 20px at 2XL; icons only come in 12 / 16 / 20 / 24px). `interaction` picks the icon's hover motion from the library in `interactions.jsx`
 * (`none` is off). `status`: `loading` swaps the icon for a spinner and blocks clicks; `done` swaps it for
 * a check. Long labels truncate with an ellipsis. `corner`: `pill` (default), `rounded` (4px; 6px at 2XL) or
 * `sharp` (square). `title` shows as a `Tooltip` above it (not the browser's own). `active` holds the variant's
 * pressed look (a ghost fills `surface-2`): a toolbar toggle that's on, or a trigger whose popover is open. It
 * sets no ARIA: pass `aria-pressed` or `aria-expanded` yourself.
 */
export const Button = forwardRef(function Button(
  { className, variant = 'default', size = 'md', corner = 'pill', iconPosition, icon, interaction = 'none', status, title, active = false, children, as: Comp = 'button', disabled, ...props },
  ref
) {
  const s = PADDING[size] ? size : 'md'
  const loading = status === 'loading'
  const done = status === 'done'
  const position = iconPosition ?? (icon ? 'left' : 'none')
  // A status takes the icon's place (on the left when the icon is off).
  const statusIcon = loading ? <Spinner size={SPINNER[s]} tone="current" label="Loading" /> : done ? Check : null
  const shown = statusIcon ?? (position === 'none' ? null : icon ?? Plus)
  const side = position === 'right' ? 'right' : 'left'
  const left = side === 'left' ? shown : null
  const right = side === 'right' ? shown : null
  const pad = variant === 'link' ? 'h-auto px-0' : left ? PADDING[s].left : right ? PADDING[s].right : PADDING[s].both
  const isNative = Comp === 'button'

  const slot = (ic, side) =>
    loading && ic === statusIcon ? <span className={cn('grid shrink-0 place-items-center', ICON_SLOT[s])}>{ic}</span> : <IconSlot icon={ic} side={side} slot={ICON_SLOT[s]} interaction={statusIcon && ic === statusIcon ? 'none' : interaction} />

  return (
    <Comp
      ref={ref}
      className={cn(buttonVariants({ size: s, corner }), variantClasses(variant, className), active && withoutOverridden(ACTIVE[variant] ?? ACTIVE.default, className), pad, className)}
      // Loading keeps the variant's look (no disabled styling) but takes no clicks or key presses.
      {...(isNative ? { disabled } : { 'aria-disabled': disabled || undefined })}
      {...props}
      aria-busy={loading || undefined}
      onClick={loading ? (e) => e.preventDefault() : props.onClick}
    >
      {left && slot(left, 'left')}
      {children != null && children !== false && (
        <span className="min-w-0 truncate [&>svg]:mr-1 [&>svg]:inline-block [&>svg]:align-[-0.15em]">{children}</span>
      )}
      {right && slot(right, 'right')}
      {title && <Tooltip title={title} />}
    </Comp>
  )
})

export { buttonVariants }
