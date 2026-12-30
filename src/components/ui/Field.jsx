import { Children, forwardRef, useEffect, useId, useRef, useState } from 'react'
import { X } from '@phosphor-icons/react'
import { cn } from '../../lib/utils'
import { cornerClass, useCorner } from './corners'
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
  // Touch forms that stand alone (gallery sign-in, naming a set in a sheet): 48px, and 16px text below 768px
  // so iOS doesn't zoom the page when the field takes focus.
  xl: { box: 'h-12 text-16-r md:text-14-r', pad: 'px-3.5', end: 'pr-1.5' },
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
 * size sm 36px · md 40px · lg 44px (default) · xl 48px (touch forms; 16px text on phones so iOS doesn't zoom) · inline (renaming in place: the text size of where it sits) ·
 * variant outline (white) | muted (grey fill, no edge) | subtle (page fill) · `corner`: `rounded` (4px; 6px at lg,
 * default), `pill` or `sharp` · `icon`: a leading Phosphor icon · `prefix` / `suffix`: text before or after the
 * value (`$`, `%`) · `onClear`: a ✕ while there's a value · `trailing`: any 32px control at the end ·
 * `modified`: the value differs from the original (darker edge) · `align`: `start` | `center` · `numeric`:
 * tabular figures. `limit`: a character limit, enforced (`maxLength`), with a live "n/limit" counter under the
 * field that turns amber in the last 10% and red at the limit. `multiline`: a textarea (`rows`, default 2).
 * `labelAside`: a control on the right of the label row (the editors' show / hide `Switch`).
 * `chips`: removable `Chip`s before the value (the gallery search's keywords). They and the input share a row that
 * scrolls sideways when they don't fit, kept scrolled to the end so the cursor stays in view.
 * Forwards its ref to the input. className is for layout only (on the wrapper).
 */
export const Field = forwardRef(function Field(
  {
    label, labelAside, error, hint, prefix, suffix, icon: Icon, onClear, trailing, modified = false, numeric = false,
    limit, multiline = false, rows = 2, chips,
    size = 'lg', variant = 'outline', corner: cornerProp, align = 'start', className, id: idProp, ...props
  },
  ref
) {
  const corner = useCorner(cornerProp, 'rounded')
  const auto = useId()
  const id = idProp ?? auto
  const s = FIELD_SIZES[size] ?? FIELD_SIZES.lg
  const end = trailing ?? (onClear && props.value ? <IconButton variant="ghost" size="sm" icon={X} label="Clear" onClick={onClear} /> : null)
  const Input = multiline ? 'textarea' : 'input'
  const n = String(props.value ?? '').length
  const message = error && error !== true ? error : hint
  // The chips sit in their own row before the input. It stays where it is (new chips join on the right) and
  // scrolls only when the visitor scrolls it; an 8px fade marks each edge with chips cut off.
  const row = useRef(null)
  const chipCount = Children.count(chips)
  const [edges, setEdges] = useState({ left: false, right: false })
  const measure = () => {
    const el = row.current
    if (!el) return
    const left = el.scrollLeft > 0
    const right = el.scrollLeft + el.clientWidth < el.scrollWidth - 1
    setEdges((e) => (e.left === left && e.right === right ? e : { left, right }))
  }
  useEffect(() => {
    const el = row.current
    if (!el) return
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [chipCount]) // eslint-disable-line react-hooks/exhaustive-deps
  const input = (
    <Input
      ref={ref}
      id={id}
      maxLength={limit}
      rows={multiline ? rows : undefined}
      {...props}
      className={cn(
        'w-full min-w-0 flex-1 bg-transparent text-(--ui--text-field) outline-none placeholder:text-(--ui--text-field-placeholder) [&::-webkit-search-cancel-button]:hidden',
        multiline ? 'resize-none' : 'h-full',
        // With chips: the input takes only what the chips leave. Empty and at rest it folds away (and takes back the
        // 8px gap), so the chips run right up to the end controls, 8px from them; focused, it keeps 12px for the
        // caret; once something is typed, 64px.
        chipCount > 0 && !multiline && (n > 0 ? 'min-w-16' : '-ml-2 w-0 focus:ml-0 focus:min-w-3'),
        'disabled:cursor-not-allowed disabled:text-(--ui--text-field-disabled)',
        align === 'center' && 'text-center',
        numeric && 'tabular-nums'
      )}
    />
  )
  return (
    <div className={cn('block', className)}>
      {(label || labelAside) && (
        <div className="mb-1.5 flex items-center justify-between gap-3">
          {label && <label htmlFor={id} className="block text-13-m text-(--ui--text-field-label)">{label}</label>}
          {labelAside}
        </div>
      )}
      <label
        htmlFor={id}
        className={cn(
          'flex w-full gap-2 border-(length:--stroke) transition',
          multiline ? 'items-start py-2.5' : 'items-center',
          'focus-within:border-(color:--ui--border-field-focus) focus-within:ring-4 focus-within:ring-(color:--ui--ring-field-focus)',
          'has-[input:disabled]:cursor-not-allowed has-[input:disabled]:bg-(--ui--surface-field-disabled) has-[textarea:disabled]:cursor-not-allowed has-[textarea:disabled]:bg-(--ui--surface-field-disabled)',
          multiline ? s.box.replace(/\bh-\S+/, '') : s.box,
          corner === 'pill' && size !== 'inline' && !multiline ? 'px-4' : s.pad,
          end && s.end,
          // A textarea can't be a pill: it takes a 16px radius instead.
          corner === 'pill' && multiline ? 'rounded-2xl' : cornerClass(corner, size === 'lg' || size === 'xl'),
          FIELD_VARIANTS[variant] ?? FIELD_VARIANTS.outline,
          modified && 'border-(color:--ui--border-field-modified)',
          error && 'border-(color:--ui--border-field-error)'
        )}
      >
        {Icon && <Icon size={16} aria-hidden className="pointer-events-none shrink-0 text-(--ui--text-field-icon)" />}
        {prefix != null && <span className={affix}>{prefix}</span>}
        {chipCount > 0 && !multiline ? (
          <span
            ref={row}
            onScroll={measure}
            className={cn(
              'no-scrollbar flex h-full min-w-0 shrink items-center gap-1.5 overflow-x-auto',
              edges.left && edges.right ? '[mask-image:linear-gradient(to_right,transparent,black_8px,black_calc(100%-8px),transparent)]'
              : edges.left ? '[mask-image:linear-gradient(to_right,transparent,black_8px)]'
              : edges.right && '[mask-image:linear-gradient(to_left,transparent,black_8px)]'
            )}
          >
            {chips}
          </span>
        ) : null}
        {input}
        {suffix != null && <span className={affix}>{suffix}</span>}
        {end && <span className="flex shrink-0">{end}</span>}
      </label>
      {(message || limit != null) && (
        <div className="mt-1 flex items-start justify-between gap-2 text-12-r">
          <span className={cn('min-w-0', error && error !== true ? 'text-(--ui--text-field-error)' : 'text-(--ui--text-field-hint)')}>{message}</span>
          {limit != null && (
            <span
              aria-live="polite"
              className={cn('shrink-0 tabular-nums', n >= limit ? 'text-(--ui--text-field-error)' : n >= limit * 0.9 ? 'text-(--ui--text-field-count-near)' : 'text-(--ui--text-field-hint)')}
            >
              {n}/{limit}
            </span>
          )}
        </div>
      )}
    </div>
  )
})
