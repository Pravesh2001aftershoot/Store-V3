import { forwardRef } from 'react'
import { cva } from 'class-variance-authority'
import { Check, Plus } from '@phosphor-icons/react'
import { cn } from '../../lib/utils'
import { Spinner } from './atoms'
import { IconSlot } from './interactions'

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
  // Tertiary: the border tokens set its 1px edge
  outline: 'border bg-(--ui--surface-tertiary) text-(--ui--text-tertiary) border-(--ui--border-tertiary) hover:bg-(--ui--surface-tertiary-hover) hover:text-(--ui--text-tertiary-hover) hover:border-(--ui--border-tertiary-hover) active:bg-(--ui--surface-tertiary-active) active:text-(--ui--text-tertiary-active) active:border-(--ui--border-tertiary-active) focus-visible:bg-(--ui--surface-tertiary-focus) focus-visible:text-(--ui--text-tertiary-focus) focus-visible:outline-(--ui--border-tertiary-focus) disabled:bg-(--ui--surface-tertiary-disabled) disabled:text-(--ui--text-tertiary-disabled) aria-disabled:bg-(--ui--surface-tertiary-disabled) aria-disabled:text-(--ui--text-tertiary-disabled) disabled:border-(--ui--border-tertiary-disabled) aria-disabled:border-(--ui--border-tertiary-disabled)',
  // Clear
  ghost: 'bg-(--ui--surface-clear) text-(--ui--text-clear) hover:bg-(--ui--surface-clear-hover) hover:text-(--ui--text-clear-hover) active:bg-(--ui--surface-clear-active) active:text-(--ui--text-clear-active) focus-visible:bg-(--ui--surface-clear-focus) focus-visible:text-(--ui--text-clear-focus) focus-visible:outline-(--ui--border-clear-focus) disabled:bg-(--ui--surface-clear-disabled) disabled:text-(--ui--text-clear-disabled) aria-disabled:bg-(--ui--surface-clear-disabled) aria-disabled:text-(--ui--text-clear-disabled)',
  // Negative
  negative: 'bg-(--ui--surface-negative) text-(--ui--text-negative) hover:bg-(--ui--surface-negative-hover) hover:text-(--ui--text-negative-hover) active:bg-(--ui--surface-negative-active) active:text-(--ui--text-negative-active) focus-visible:bg-(--ui--surface-negative-focus) focus-visible:text-(--ui--text-negative-focus) focus-visible:outline-(--ui--border-negative-focus) disabled:bg-(--ui--surface-negative-disabled) disabled:text-(--ui--text-negative-disabled) aria-disabled:bg-(--ui--surface-negative-disabled) aria-disabled:text-(--ui--text-negative-disabled)',
  // Light: white on photos and dark surfaces
  light: 'bg-(--ui--surface-light) text-(--ui--text-light) hover:bg-(--ui--surface-light-hover) hover:text-(--ui--text-light-hover) active:bg-(--ui--surface-light-active) active:text-(--ui--text-light-active) focus-visible:bg-(--ui--surface-light-focus) focus-visible:text-(--ui--text-light-focus) focus-visible:outline-(--ui--border-light-focus) disabled:bg-(--ui--surface-light-disabled) disabled:text-(--ui--text-light-disabled) aria-disabled:bg-(--ui--surface-light-disabled) aria-disabled:text-(--ui--text-light-disabled)',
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
    defaultVariants: { size: 'md', corner: 'pill' },
  }
)

// A caller that sets a colour through `className` (bg, text or border colour, in any state) takes that
// property over in every state: the variant's token classes for it are dropped, so its hover, pressed,
// focus and disabled colours can't fight the override (on-photo outline buttons, red-text Delete buttons).
const COLOUR = {
  bg: /^(?:[\w-]+:)*bg-(?!clip|cover|contain|center|none|fixed|local|scroll|repeat|no-repeat|origin|blend|gradient)/,
  text: /^(?:[\w-]+:)*text-(?!\d|left|center|right|justify|start|end|wrap|nowrap|balance|pretty|ellipsis|clip)/,
  border: /^(?:[\w-]+:)*border-(?!\d|[trblxyse]\b|[trblxyse]-\d|solid|dashed|dotted|double|none|hidden|collapse|separate|spacing)/,
}
function variantClasses(variant, className) {
  const own = (className ?? '').split(/\s+/).filter(Boolean)
  const taken = Object.keys(COLOUR).filter((k) => own.some((c) => COLOUR[k].test(c)))
  const all = VARIANTS[variant] ?? VARIANTS.default
  return taken.length ? all.split(' ').filter((c) => !taken.some((k) => COLOUR[k].test(c))).join(' ') : all
}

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

export const BUTTON_VARIANTS = Object.keys(VARIANTS)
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
      className={cn(buttonVariants({ size: s, corner }), variantClasses(variant, className), pad, className)}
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
