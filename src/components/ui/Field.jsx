import { forwardRef } from 'react'
import { X } from '@phosphor-icons/react'
import { cn } from '../../lib/utils'
import { cornerClass } from './corners'
import { IconButton } from './IconButton'

// Height, type and side padding per size, the same steps as Select. `end`: the right padding when a 32px
// button sits at the end, so the button is centred in the height.
const FIELD_SIZES = {
  // Dense rows and editor side panels.
  sm: { box: 'h-9 text-13-r', pad: 'px-3', end: 'pr-0.5' },
  // Toolbars, searches and settings.
  md: { box: 'h-10 text-14-r', pad: 'px-3', end: 'pr-1' },
  // Forms (default).
  lg: { box: 'h-11 text-14-r', pad: 'px-3.5', end: 'pr-1.5' },
  // Renaming text in place (a title, a set name): no height of its own, the text size of where it sits.
  inline: { box: 'py-0.5', pad: 'px-2', end: 'pr-0.5' },
}

// Fill and edge per variant. Every one reads an L1 field token (src/index.css).
const FIELD_VARIANTS = {
  outline: 'bg-(--ui--surface-field) border-(color:--ui--border-field)',
  muted: 'bg-(--ui--surface-field-muted) border-(color:--ui--border-field-muted)',
  subtle: 'bg-(--ui--surface-field-subtle) border-(color:--ui--border-field)',
}

export const FIELD_SIZE_NAMES = Object.keys(FIELD_SIZES)
export const FIELD_VARIANT_NAMES = Object.keys(FIELD_VARIANTS)

const affix = 'pointer-events-none shrink-0 text-(--ui--text-field-affix)'

/**
 * Text input. `label` (optional; without it pass `aria-label`), `hint` a quiet line under it (hidden while
 * `error` shows; `error={true}` only reddens the edge), `disabled` greys it for read-only values.
 * size sm 36px · md 40px · lg 44px (default) · inline (renaming in place: the text size of where it sits) ·
 * variant outline (white) | muted (grey fill, no edge) | subtle (page fill) · `corner`: `rounded` (4px; 6px at lg,
 * default), `pill` or `sharp` · `icon`: a leading Phosphor icon · `prefix` / `suffix`: text before or after the
 * value (`$`, `%`) · `onClear`: a ✕ while there's a value · `trailing`: any 32px control at the end ·
 * `modified`: the value differs from the original (darker edge) · `align`: `start` | `center` · `numeric`:
 * tabular figures. Forwards its ref to the input. className is for layout only (on the wrapper).
 */
export const Field = forwardRef(function Field(
  {
    label, error, hint, prefix, suffix, icon: Icon, onClear, trailing, modified = false, numeric = false,
    size = 'lg', variant = 'outline', corner = 'rounded', align = 'start', className, ...props
  },
  ref
) {
  const s = FIELD_SIZES[size] ?? FIELD_SIZES.lg
  const end = trailing ?? (onClear && props.value ? <IconButton variant="ghost" size="sm" icon={X} label="Clear" onClick={onClear} /> : null)
  const Wrap = label ? 'label' : 'span'
  // The box takes the clicks: a <label> of its own when the field has no visible label.
  const Box = label ? 'span' : 'label'
  return (
    <Wrap className={cn('block', className)}>
      {label && <span className="mb-1.5 block text-13-m text-(--ui--text-field-label)">{label}</span>}
      <Box
        className={cn(
          'flex w-full items-center gap-2 border-(length:--stroke) transition',
          'focus-within:border-(color:--ui--border-field-focus) focus-within:ring-4 focus-within:ring-(color:--ui--ring-field-focus)',
          'has-[input:disabled]:cursor-not-allowed has-[input:disabled]:bg-(--ui--surface-field-disabled)',
          s.box,
          corner === 'pill' && size !== 'inline' ? 'px-4' : s.pad,
          end && s.end,
          cornerClass(corner, size === 'lg'),
          FIELD_VARIANTS[variant] ?? FIELD_VARIANTS.outline,
          modified && 'border-(color:--ui--border-field-modified)',
          error && 'border-(color:--ui--border-field-error)'
        )}
      >
        {Icon && <Icon size={16} aria-hidden className="pointer-events-none shrink-0 text-(--ui--text-field-icon)" />}
        {prefix != null && <span className={affix}>{prefix}</span>}
        <input
          ref={ref}
          {...props}
          className={cn(
            'h-full w-full min-w-0 flex-1 bg-transparent text-(--ui--text-field) outline-none placeholder:text-(--ui--text-field-placeholder) [&::-webkit-search-cancel-button]:hidden',
            'disabled:cursor-not-allowed disabled:text-(--ui--text-field-disabled)',
            align === 'center' && 'text-center',
            numeric && 'tabular-nums'
          )}
        />
        {suffix != null && <span className={affix}>{suffix}</span>}
        {end && <span className="flex shrink-0">{end}</span>}
      </Box>
      {error && error !== true && <span className="mt-1 block text-12-r text-(--ui--text-field-error)">{error}</span>}
      {hint && !error && <span className="mt-1 block text-12-r text-(--ui--text-field-hint)">{hint}</span>}
    </Wrap>
  )
})
