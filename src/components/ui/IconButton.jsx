import { forwardRef } from 'react'
import { cn } from '../../lib/utils'
import { IconSlot } from './interactions'

// Round icon-only button (the spec's "dedicated icon button component"). Same focus ring, disabled and
// interaction library as Button. Spec: design-system/components/primitives/IconButton.md

const VARIANTS = {
  // Pane headers: close / back (QuickBuy, FacePane, DownloadPane, SizePrompt, EditorPane).
  muted: 'bg-surface-2 text-type-0 hover:bg-surface-3',
  // Toolbars and nav rows.
  ghost: 'text-type-2 hover:bg-surface-2 hover:text-type-0',
  // On a light surface, needs an edge (collection heading pencil, footer social links).
  outline: 'border border-input bg-surface-1 text-type-1 shadow-[0_1px_2px_rgba(0,0,0,.06)] hover:bg-surface-2 hover:text-type-0',
  // Over a photo (tile actions).
  photo: 'bg-surface-1/90 text-type-0 backdrop-blur hover:bg-surface-1',
  // On a dark surface (lightbox header and arrows, selection bar).
  dark: 'text-static-white/80 hover:bg-static-white/10 hover:text-static-white',
}
// Box and bound icon size per size: 32 / 16, 36 / 16, 40 / 20.
const SIZES = {
  sm: { box: 'h-8 w-8 [&_svg]:size-4', slot: 'size-4' },
  md: { box: 'h-9 w-9 [&_svg]:size-4', slot: 'size-4' },
  lg: { box: 'h-10 w-10 [&_svg]:size-5', slot: 'size-5' },
}
// Corner style, as on Button: `rounded` is the spec's 4px at every size here (32–40px).
const CORNERS = { pill: 'rounded-full', rounded: 'rounded-[4px]', sharp: 'rounded-none' }
// A toggle that is on (`pressed`): filled dark whatever the variant (Quick buy on a catalog's product).
const PRESSED = 'border-transparent bg-primary text-primary-foreground shadow-none hover:bg-primary hover:text-primary-foreground'

export const ICON_BUTTON_VARIANTS = Object.keys(VARIANTS)
export const ICON_BUTTON_SIZES = Object.keys(SIZES)
export const ICON_BUTTON_CORNERS = Object.keys(CORNERS)

/**
 * Round icon-only button. Always pass `aria-label`. Pass the icon as `icon` (a Phosphor component or
 * element, swappable) or as children; either way the size binds it. `interaction` picks its hover motion
 * (`none` is off). With `pressed` (true / false) it's a toggle: it sets `aria-pressed`, and on, it fills
 * dark. `as="a"` renders a link. `corner`: `pill` (round, default), `rounded` (4px) or `sharp`.
 */
export const IconButton = forwardRef(function IconButton(
  { variant = 'muted', size = 'md', corner = 'pill', icon, interaction = 'none', pressed, as: Comp = 'button', className, children, ...props },
  ref
) {
  const s = SIZES[size] ?? SIZES.md
  return (
    <Comp
      ref={ref}
      type={Comp === 'button' ? 'button' : undefined}
      aria-pressed={pressed == null ? undefined : !!pressed}
      className={cn(
        'group grid shrink-0 place-items-center transition-[background-color,border-color,color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] disabled:pointer-events-none disabled:opacity-40',
        'outline-none focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
        VARIANTS[variant],
        CORNERS[corner] ?? CORNERS.pill,
        s.box,
        pressed && PRESSED,
        className
      )}
      {...props}
    >
      {icon ? <IconSlot icon={icon} side="center" slot={s.slot} interaction={interaction} /> : children}
    </Comp>
  )
})
