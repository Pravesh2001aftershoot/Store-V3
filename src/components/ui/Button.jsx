import { forwardRef } from 'react'
import { cva } from 'class-variance-authority'
import { Check, Plus } from '@phosphor-icons/react'
import { cn } from '../../lib/utils'
import { Spinner } from './atoms'
import { IconSlot } from './interactions'

// Button. Dimensions (sizes, padding, icon sizes, type) follow the Confluence spec "Button: Specifications, States, and Change Log" and the Figma
// "Button - Suggested" set (sizes XS–XL). Colours and states are our own (near-black primary, 40% disabled). Spec: design-system/components/primitives/Button.md

const buttonVariants = cva(
  [
    'group relative inline-flex max-w-full select-none items-center justify-center gap-1 whitespace-nowrap',
    'transition-[background-color,border-color,color,box-shadow,scale] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:active:scale-[0.98]',
    'outline-none focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
    'disabled:pointer-events-none disabled:opacity-40 aria-disabled:pointer-events-none aria-disabled:opacity-40 aria-busy:pointer-events-none',
  ],
  {
    variants: {
      variant: {
        // Primary. Flat: no shadow or highlight.
        default: 'bg-primary text-primary-foreground hover:bg-primary-hover',
        secondary: 'bg-surface-2 text-type-0 hover:bg-surface-3',
        outline: 'border border-input bg-surface-1 text-type-0 hover:bg-surface-2',
        ghost: 'text-type-1 hover:bg-surface-2 hover:text-type-0',
        // New: destructive actions (spec "Negative"), on the same state model as the others.
        negative: 'bg-destructive text-on-color hover:bg-destructive-hover',
        // A white button for photos and dark surfaces.
        light: 'bg-static-white text-static-black hover:bg-static-white/90',
        link: 'text-type-0 underline-offset-4 hover:underline',
      },
      size: {
        xs: 'h-6 text-11-m [&_svg]:size-3',
        sm: 'h-7 text-12-m [&_svg]:size-4',
        md: 'h-8 text-12-m [&_svg]:size-4',
        lg: 'h-9 text-14-m [&_svg]:size-4',
        xl: 'h-10 text-14-m [&_svg]:size-4',
        // Not in the spec: the 48px touch size our phone CTAs, panes and checkout use.
        '2xl': 'h-12 text-16-m [&_svg]:size-[18px]',
      },
      // Corner style. `rounded` is the spec's Corner Radius (Figma: 4px at every size, XS–XL).
      corner: {
        pill: 'rounded-full',
        rounded: 'rounded-[4px]',
        sharp: 'rounded-none',
      },
    },
    // 2XL (48px) isn't in the spec: 6px keeps the corner in proportion (4px reads almost square at 48px).
    compoundVariants: [{ size: '2xl', corner: 'rounded', class: 'rounded-[6px]' }],
    defaultVariants: { variant: 'default', size: 'md', corner: 'pill' },
  }
)

// Figma padding per size: text only, and with an icon (the icon side is tighter).
const PADDING = {
  xs: { both: 'px-2', left: 'pl-1.5 pr-2', right: 'pl-2 pr-1.5' },
  sm: { both: 'px-3', left: 'pl-2 pr-3', right: 'pl-3 pr-2' },
  md: { both: 'px-3', left: 'pl-2 pr-3', right: 'pl-3 pr-2' },
  lg: { both: 'px-4', left: 'pl-3 pr-4', right: 'pl-4 pr-3' },
  xl: { both: 'px-5', left: 'pl-3 pr-4', right: 'pl-4 pr-3' },
  '2xl': { both: 'px-6', left: 'pl-4 pr-6', right: 'pl-6 pr-4' },
}
// Icon box per size, bound here so callers never pass an icon size.
const ICON_SLOT = { xs: 'size-3', sm: 'size-4', md: 'size-4', lg: 'size-4', xl: 'size-4', '2xl': 'size-[18px]' }
const SPINNER = { xs: 'xs', sm: 'sm', md: 'sm', lg: 'sm', xl: 'sm', '2xl': 'sm' }

export const BUTTON_VARIANTS = ['default', 'secondary', 'outline', 'ghost', 'negative', 'light', 'link']
export const BUTTON_SIZES = ['xs', 'sm', 'md', 'lg', 'xl', '2xl']
export const BUTTON_CORNERS = ['pill', 'rounded', 'sharp']

export const ICON_POSITIONS = ['none', 'left', 'right']

/**
 * Pill button. `iconPosition` turns the icon on (`left` / `right`) or off (`none`), like Figma's Icon =
 * Text only / Left / Right. `icon` swaps it (a Phosphor component or element) and defaults to Plus once a
 * position is on; passing an `icon` alone puts it on the left. The size binds its box (12px at XS, 16px
 * S–XL, 18px at 2XL). `interaction` picks the icon's hover motion from the library in `interactions.jsx`
 * (`none` is off). `status`: `loading` swaps the icon for a spinner and blocks clicks; `done` swaps it for
 * a check. Long labels truncate with an ellipsis. `corner`: `pill` (default), `rounded` (4px; 6px at 2XL) or
 * `sharp` (square).
 */
export const Button = forwardRef(function Button(
  { className, variant = 'default', size = 'md', corner = 'pill', iconPosition, icon, interaction = 'none', status, children, as: Comp = 'button', disabled, ...props },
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
      className={cn(buttonVariants({ variant, size: s, corner }), pad, className)}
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
    </Comp>
  )
})

export { buttonVariants }
