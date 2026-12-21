import { forwardRef } from 'react'
import { cn } from '../../lib/utils'
import { IconSlot } from './interactions'
import { withoutOverridden } from './colourOverride'
import { Tooltip } from './Tooltip'

// Round icon-only button (the spec's "dedicated icon button component"). Same token model as Button
// (--ui--*-icon-*), focus ring and interaction library. Spec: design-system/components/primitives/IconButton.md

// Each variant reads its L1 icon button tokens (--ui--{surface|text|border}-icon-{variant}[-{state}],
// src/index.css) for every state. While the menu it opens is open (aria-expanded), it keeps its active look.
const VARIANTS = {
  // Pane headers: close / back (QuickBuy, FacePane, DownloadPane, SizePrompt, EditorPane).
  muted: 'bg-(--ui--surface-icon-muted) text-(--ui--text-icon-muted) hover:bg-(--ui--surface-icon-muted-hover) hover:text-(--ui--text-icon-muted-hover) active:bg-(--ui--surface-icon-muted-active) active:text-(--ui--text-icon-muted-active) focus-visible:bg-(--ui--surface-icon-muted-focus) focus-visible:text-(--ui--text-icon-muted-focus) focus-visible:outline-(--ui--border-icon-muted-focus) disabled:bg-(--ui--surface-icon-muted-disabled) disabled:text-(--ui--text-icon-muted-disabled) aria-disabled:bg-(--ui--surface-icon-muted-disabled) aria-disabled:text-(--ui--text-icon-muted-disabled) aria-expanded:bg-(--ui--surface-icon-muted-active) aria-expanded:text-(--ui--text-icon-muted-active)',
  // Toolbars and nav rows.
  ghost: 'bg-(--ui--surface-icon-ghost) text-(--ui--text-icon-ghost) hover:bg-(--ui--surface-icon-ghost-hover) hover:text-(--ui--text-icon-ghost-hover) active:bg-(--ui--surface-icon-ghost-active) active:text-(--ui--text-icon-ghost-active) focus-visible:bg-(--ui--surface-icon-ghost-focus) focus-visible:text-(--ui--text-icon-ghost-focus) focus-visible:outline-(--ui--border-icon-ghost-focus) disabled:bg-(--ui--surface-icon-ghost-disabled) disabled:text-(--ui--text-icon-ghost-disabled) aria-disabled:bg-(--ui--surface-icon-ghost-disabled) aria-disabled:text-(--ui--text-icon-ghost-disabled) aria-expanded:bg-(--ui--surface-icon-ghost-active) aria-expanded:text-(--ui--text-icon-ghost-active)',
  // Dashboard toolbars, panel rows and list rows: no fill until hover, grey-700 icon.
  clear: 'bg-(--ui--surface-icon-clear) text-(--ui--text-icon-clear) hover:bg-(--ui--surface-icon-clear-hover) hover:text-(--ui--text-icon-clear-hover) active:bg-(--ui--surface-icon-clear-active) active:text-(--ui--text-icon-clear-active) focus-visible:bg-(--ui--surface-icon-clear-focus) focus-visible:text-(--ui--text-icon-clear-focus) focus-visible:outline-(--ui--border-icon-clear-focus) disabled:bg-(--ui--surface-icon-clear-disabled) disabled:text-(--ui--text-icon-clear-disabled) aria-disabled:bg-(--ui--surface-icon-clear-disabled) aria-disabled:text-(--ui--text-icon-clear-disabled) aria-expanded:bg-(--ui--surface-icon-clear-active) aria-expanded:text-(--ui--text-icon-clear-active)',
  // On a light surface, needs an edge (collection heading pencil, footer social links).
  outline: 'border-(length:--stroke) bg-(--ui--surface-icon-outline) text-(--ui--text-icon-outline) hover:bg-(--ui--surface-icon-outline-hover) hover:text-(--ui--text-icon-outline-hover) active:bg-(--ui--surface-icon-outline-active) active:text-(--ui--text-icon-outline-active) focus-visible:bg-(--ui--surface-icon-outline-focus) focus-visible:text-(--ui--text-icon-outline-focus) focus-visible:outline-(--ui--border-icon-outline-focus) disabled:bg-(--ui--surface-icon-outline-disabled) disabled:text-(--ui--text-icon-outline-disabled) aria-disabled:bg-(--ui--surface-icon-outline-disabled) aria-disabled:text-(--ui--text-icon-outline-disabled) border-(--ui--border-icon-outline) hover:border-(--ui--border-icon-outline-hover) active:border-(--ui--border-icon-outline-active) disabled:border-(--ui--border-icon-outline-disabled) shadow-[0_1px_2px_rgba(0,0,0,.06)] aria-expanded:bg-(--ui--surface-icon-outline-active) aria-expanded:text-(--ui--text-icon-outline-active)',
  // Over a photo (tile actions).
  photo: 'bg-(--ui--surface-icon-photo) text-(--ui--text-icon-photo) hover:bg-(--ui--surface-icon-photo-hover) hover:text-(--ui--text-icon-photo-hover) active:bg-(--ui--surface-icon-photo-active) active:text-(--ui--text-icon-photo-active) focus-visible:bg-(--ui--surface-icon-photo-focus) focus-visible:text-(--ui--text-icon-photo-focus) focus-visible:outline-(--ui--border-icon-photo-focus) disabled:bg-(--ui--surface-icon-photo-disabled) disabled:text-(--ui--text-icon-photo-disabled) aria-disabled:bg-(--ui--surface-icon-photo-disabled) aria-disabled:text-(--ui--text-icon-photo-disabled) backdrop-blur aria-expanded:bg-(--ui--surface-icon-photo-active) aria-expanded:text-(--ui--text-icon-photo-active)',
  // Glass: see-through white with a blur, over a photo (the photo cover's Edit button on phones).
  glass: 'border-(length:--stroke) border-(--ui--border-glass) backdrop-blur-md bg-(--ui--surface-glass) text-(--ui--text-glass) hover:bg-(--ui--surface-glass-hover) hover:text-(--ui--text-glass-hover) hover:border-(--ui--border-glass-hover) active:bg-(--ui--surface-glass-active) active:text-(--ui--text-glass-active) focus-visible:bg-(--ui--surface-glass-focus) focus-visible:text-(--ui--text-glass-focus) focus-visible:outline-(--ui--border-glass-focus) disabled:bg-(--ui--surface-glass-disabled) disabled:text-(--ui--text-glass-disabled) aria-disabled:bg-(--ui--surface-glass-disabled) aria-disabled:text-(--ui--text-glass-disabled) disabled:border-(--ui--border-glass-disabled) aria-expanded:bg-(--ui--surface-glass-active)',
  // Destructive: solid red (the delete that confirms).
  negative: 'bg-(--ui--surface-icon-negative) text-(--ui--text-icon-negative) hover:bg-(--ui--surface-icon-negative-hover) hover:text-(--ui--text-icon-negative-hover) active:bg-(--ui--surface-icon-negative-active) active:text-(--ui--text-icon-negative-active) focus-visible:bg-(--ui--surface-icon-negative-focus) focus-visible:text-(--ui--text-icon-negative-focus) focus-visible:outline-(--ui--border-icon-negative-focus) disabled:bg-(--ui--surface-icon-negative-disabled) disabled:text-(--ui--text-icon-negative-disabled) aria-disabled:bg-(--ui--surface-icon-negative-disabled) aria-disabled:text-(--ui--text-icon-negative-disabled) aria-expanded:bg-(--ui--surface-icon-negative-active) aria-expanded:text-(--ui--text-icon-negative-active)',
  // Destructive, quieter: red icon on a red tint.
  'negative-secondary': 'bg-(--ui--surface-icon-negative-secondary) text-(--ui--text-icon-negative-secondary) hover:bg-(--ui--surface-icon-negative-secondary-hover) hover:text-(--ui--text-icon-negative-secondary-hover) active:bg-(--ui--surface-icon-negative-secondary-active) active:text-(--ui--text-icon-negative-secondary-active) focus-visible:bg-(--ui--surface-icon-negative-secondary-focus) focus-visible:text-(--ui--text-icon-negative-secondary-focus) focus-visible:outline-(--ui--border-icon-negative-secondary-focus) disabled:bg-(--ui--surface-icon-negative-secondary-disabled) disabled:text-(--ui--text-icon-negative-secondary-disabled) aria-disabled:bg-(--ui--surface-icon-negative-secondary-disabled) aria-disabled:text-(--ui--text-icon-negative-secondary-disabled) aria-expanded:bg-(--ui--surface-icon-negative-secondary-active) aria-expanded:text-(--ui--text-icon-negative-secondary-active)',
  // Destructive tertiary: red icon and edge (0.5px --stroke), tinting red on hover (a row's delete).
  'negative-outline': 'border-(length:--stroke) bg-(--ui--surface-icon-negative-tertiary) text-(--ui--text-icon-negative-tertiary) hover:bg-(--ui--surface-icon-negative-tertiary-hover) hover:text-(--ui--text-icon-negative-tertiary-hover) active:bg-(--ui--surface-icon-negative-tertiary-active) active:text-(--ui--text-icon-negative-tertiary-active) focus-visible:bg-(--ui--surface-icon-negative-tertiary-focus) focus-visible:text-(--ui--text-icon-negative-tertiary-focus) focus-visible:outline-(--ui--border-icon-negative-tertiary-focus) disabled:bg-(--ui--surface-icon-negative-tertiary-disabled) disabled:text-(--ui--text-icon-negative-tertiary-disabled) aria-disabled:bg-(--ui--surface-icon-negative-tertiary-disabled) aria-disabled:text-(--ui--text-icon-negative-tertiary-disabled) border-(--ui--border-icon-negative-tertiary) hover:border-(--ui--border-icon-negative-tertiary-hover) active:border-(--ui--border-icon-negative-tertiary-active) disabled:border-(--ui--border-icon-negative-tertiary-disabled) aria-disabled:border-(--ui--border-icon-negative-tertiary-disabled) aria-expanded:bg-(--ui--surface-icon-negative-tertiary-active) aria-expanded:text-(--ui--text-icon-negative-tertiary-active)',
  // On a dark surface (lightbox header and arrows, selection bar).
  dark: 'bg-(--ui--surface-icon-dark) text-(--ui--text-icon-dark) hover:bg-(--ui--surface-icon-dark-hover) hover:text-(--ui--text-icon-dark-hover) active:bg-(--ui--surface-icon-dark-active) active:text-(--ui--text-icon-dark-active) focus-visible:bg-(--ui--surface-icon-dark-focus) focus-visible:text-(--ui--text-icon-dark-focus) focus-visible:outline-(--ui--border-icon-dark-focus) disabled:bg-(--ui--surface-icon-dark-disabled) disabled:text-(--ui--text-icon-dark-disabled) aria-disabled:bg-(--ui--surface-icon-dark-disabled) aria-disabled:text-(--ui--text-icon-dark-disabled) aria-expanded:bg-(--ui--surface-icon-dark-active) aria-expanded:text-(--ui--text-icon-dark-active)',
}
// Box and bound icon size per size: 24 / 14, 32 / 16, 36 / 16, 40 / 20. `xs` is for a corner badge on a small
// thumbnail (the Builder's selected-photo ✕), never a standalone control: it is under the 40px phone tap size.
const SIZES = {
  xs: { box: 'h-6 w-6 [&_svg]:size-3.5', slot: 'size-3.5' },
  sm: { box: 'h-8 w-8 [&_svg]:size-4', slot: 'size-4' },
  md: { box: 'h-9 w-9 [&_svg]:size-4', slot: 'size-4' },
  lg: { box: 'h-10 w-10 [&_svg]:size-5', slot: 'size-5' },
}
// Corner style, as on Button: `rounded` is the spec's 4px at every size here (32–40px).
import { CORNERS, CORNER_NAMES, useCorner } from './corners'
// `active`: the variant's pressed look held on (its popover is open), with no ARIA of its own.
const ACTIVE = {
  muted: 'bg-(--ui--surface-icon-muted-active) text-(--ui--text-icon-muted-active)',
  ghost: 'bg-(--ui--surface-icon-ghost-active) text-(--ui--text-icon-ghost-active)',
  clear: 'bg-(--ui--surface-icon-clear-active) text-(--ui--text-icon-clear-active)',
  outline: 'bg-(--ui--surface-icon-outline-active) text-(--ui--text-icon-outline-active)',
  photo: 'bg-(--ui--surface-icon-photo-active) text-(--ui--text-icon-photo-active)',
  glass: 'bg-(--ui--surface-glass-active) text-(--ui--text-glass-active)',
  dark: 'bg-(--ui--surface-icon-dark-active) text-(--ui--text-icon-dark-active)',
  negative: 'bg-(--ui--surface-icon-negative-active) text-(--ui--text-icon-negative-active)',
  'negative-secondary': 'bg-(--ui--surface-icon-negative-secondary-active) text-(--ui--text-icon-negative-secondary-active)',
  'negative-outline': 'bg-(--ui--surface-icon-negative-tertiary-active) text-(--ui--text-icon-negative-tertiary-active)',
}
// A toggle that is on (`pressed`): the icon-pressed tokens, whatever the variant (Quick buy on a catalog's product).
const PRESSED = 'bg-(--ui--surface-icon-pressed) text-(--ui--text-icon-pressed) hover:bg-(--ui--surface-icon-pressed-hover) hover:text-(--ui--text-icon-pressed-hover) active:bg-(--ui--surface-icon-pressed-active) active:text-(--ui--text-icon-pressed-active) focus-visible:bg-(--ui--surface-icon-pressed-focus) focus-visible:text-(--ui--text-icon-pressed-focus) focus-visible:outline-(--ui--border-icon-pressed-focus) disabled:bg-(--ui--surface-icon-pressed-disabled) disabled:text-(--ui--text-icon-pressed-disabled) aria-disabled:bg-(--ui--surface-icon-pressed-disabled) aria-disabled:text-(--ui--text-icon-pressed-disabled) border-transparent shadow-none'

export const ICON_BUTTON_VARIANTS = Object.keys(VARIANTS)
export const ICON_BUTTON_SIZES = Object.keys(SIZES)
export const ICON_BUTTON_CORNERS = CORNER_NAMES

/**
 * Round icon-only button. Always name it: `label` (or `aria-label`) is its name and shows as its `Tooltip`;
 * `title` gives the tooltip shorter words than the name. `tooltip`: the side it opens on (`top`, default),
 * or `false` for none. Pass the icon as `icon` (a Phosphor component or
 * element, swappable) or as children; either way the size binds it. `interaction` picks its hover motion
 * (`none` is off). With `pressed` (true / false) it's a toggle: it sets `aria-pressed`, and on, it fills
 * dark. `active` holds the variant's own pressed look instead, with no ARIA (a trigger whose popover is open:
 * pass `aria-expanded`). `as="a"` renders a link. `corner`: `pill` (round, default), `rounded` (4px) or `sharp`.
 */
export const IconButton = forwardRef(function IconButton(
  { variant = 'muted', size = 'md', corner: cornerProp, icon, label, title, tooltip = 'top', interaction = 'none', pressed, active = false, as: Comp = 'button', className, children, ...props },
  ref
) {
  const corner = useCorner(cornerProp)
  const s = SIZES[size] ?? SIZES.md
  return (
    <Comp
      ref={ref}
      type={Comp === 'button' ? 'button' : undefined}
      aria-pressed={pressed == null ? undefined : !!pressed}
      aria-label={label}
      className={cn(
        'group grid shrink-0 place-items-center transition-[background-color,border-color,color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] disabled:pointer-events-none aria-disabled:pointer-events-none',
        'outline-none focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2',
        withoutOverridden(VARIANTS[variant] ?? VARIANTS.muted, className),
        CORNERS[corner] ?? CORNERS.pill,
        s.box,
        active && withoutOverridden(ACTIVE[variant] ?? ACTIVE.muted, className),
        pressed && withoutOverridden(PRESSED, className),
        className
      )}
      {...props}
    >
      {icon ? <IconSlot icon={icon} side="center" slot={s.slot} interaction={interaction} /> : children}
      {tooltip !== false && (title ?? label ?? props['aria-label']) && (
        <Tooltip title={title ?? label ?? props['aria-label']} side={tooltip === true ? 'top' : tooltip} />
      )}
    </Comp>
  )
})
