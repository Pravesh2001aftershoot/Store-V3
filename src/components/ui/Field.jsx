import { forwardRef } from 'react'
import { X } from '@phosphor-icons/react'
import { cn } from '../../lib/utils'
import { cornerClass } from './corners'
import { IconButton } from './IconButton'

// Height and type per size, the same steps as Select. `pad`: side padding (pill corners get 16px).
// `end`: where a trailing 32px button sits (centred in the height) and the padding the text keeps clear of it.
const FIELD_SIZES = {
  // Dense rows and editor side panels.
  sm: { box: 'h-9 text-13-r', pad: 'px-3', end: 'right-0.5', endPad: 'pr-9' },
  // Toolbars and search.
  md: { box: 'h-10 text-14-r', pad: 'px-3', end: 'right-1', endPad: 'pr-10' },
  // Forms (default).
  lg: { box: 'h-11 text-14-r', pad: 'px-3.5', end: 'right-1.5', endPad: 'pr-11' },
}

// Fill and edge per variant. Every one reads an L1 field token (src/index.css).
const FIELD_VARIANTS = {
  outline: 'bg-(--ui--surface-field) border-(color:--ui--border-field)',
  muted: 'bg-(--ui--surface-field-muted) border-(color:--ui--border-field-muted)',
  subtle: 'bg-(--ui--surface-field-subtle) border-(color:--ui--border-field)',
}

export const FIELD_SIZE_NAMES = Object.keys(FIELD_SIZES)
export const FIELD_VARIANT_NAMES = Object.keys(FIELD_VARIANTS)

/**
 * Text input. `label` (optional; without it pass `aria-label`), `hint` a quiet line under it (hidden while
 * `error` shows; `error={true}` only reddens the edge), `disabled` greys it for read-only values.
 * size sm 36px · md 40px · lg 44px (default) · variant outline (white) | muted (grey fill, no edge) | subtle (page fill) ·
 * `corner`: `rounded` (4px; 6px at lg, default), `pill` or `sharp` · `icon`: a leading Phosphor icon (search) ·
 * `suffix`: a unit on the right (`%`) · `onClear`: a ✕ that shows while there's a value · `trailing`: any node on the
 * right (an `IconButton`) · `align`: `start` | `center`. Forwards its ref to the input. className is for layout only.
 */
export const Field = forwardRef(function Field(
  { label, error, hint, suffix, icon: Icon, onClear, trailing, size = 'lg', variant = 'outline', corner = 'rounded', align = 'start', className, ...props },
  ref
) {
  const s = FIELD_SIZES[size] ?? FIELD_SIZES.lg
  const pill = corner === 'pill'
  const end = trailing ?? (onClear && props.value ? <IconButton variant="ghost" size="sm" icon={X} label="Clear" onClick={onClear} /> : null)
  const Wrap = label ? 'label' : 'span'
  return (
    <Wrap className={cn('block', className)}>
      {label && <span className="mb-1.5 block text-13-m text-(--ui--text-field-label)">{label}</span>}
      <span className="relative flex items-center">
        {Icon && <Icon size={16} aria-hidden className="pointer-events-none absolute left-3.5 text-(--ui--text-field-icon)" />}
        <input
          ref={ref}
          {...props}
          className={cn(
            'w-full min-w-0 border text-(--ui--text-field) outline-none transition placeholder:text-(--ui--text-field-placeholder) [&::-webkit-search-cancel-button]:hidden',
            'focus:border-(color:--ui--border-field-focus) focus:ring-4 focus:ring-(color:--ui--ring-field-focus)',
            'disabled:cursor-not-allowed disabled:bg-(--ui--surface-field-disabled) disabled:text-(--ui--text-field-disabled)',
            s.box,
            pill ? 'px-4' : s.pad,
            cornerClass(corner, size === 'lg'),
            FIELD_VARIANTS[variant] ?? FIELD_VARIANTS.outline,
            Icon && 'pl-10',
            (end || suffix) && s.endPad,
            align === 'center' && 'text-center',
            error && 'border-(color:--ui--border-field-error)'
          )}
        />
        {suffix && !end && <span className={cn('pointer-events-none absolute text-14-r text-(--ui--text-field-placeholder)', pill ? 'right-4' : 'right-3.5')}>{suffix}</span>}
        {end && <span className={cn('absolute flex', s.end)}>{end}</span>}
      </span>
      {error && error !== true && <span className="mt-1 block text-12-r text-(--ui--text-field-error)">{error}</span>}
      {hint && !error && <span className="mt-1 block text-12-r text-(--ui--text-field-hint)">{hint}</span>}
    </Wrap>
  )
})
