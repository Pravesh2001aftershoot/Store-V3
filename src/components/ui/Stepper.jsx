import { useState } from 'react'
import { Minus, Plus } from '@phosphor-icons/react'
import { cn } from '../../lib/utils'
import { IconButton } from './IconButton'
import { cornerClass, CORNER_NAMES, useCorner } from './corners'

// Number input with − / + buttons (QuickBuy quantity). Reads the L1 stepper tokens
// (--ui--{surface|text|border}-stepper-*, src/index.css). Spec: design-system/components/primitives/Stepper.md

// Box padding, button size (IconButton) and value width / type per size. Outer heights: 38 / 42 / 46 / 48px.
const SIZES = {
  sm: { box: 'p-0.5', button: 'sm', value: 'w-7 text-13-m' },
  md: { box: 'p-1', button: 'sm', value: 'w-8 text-14-m' },
  lg: { box: 'p-1', button: 'md', value: 'w-10 text-16-m' },
  // Phone touch size (store screens on phones): 40px − / + and a 40px tall value field.
  xl: { box: 'p-1', button: 'lg', value: 'h-10 w-10 text-16-m' },
}
export const STEPPER_SIZES = Object.keys(SIZES)
export const STEPPER_CORNERS = CORNER_NAMES

/**
 * A bordered number stepper: −, the value (typeable), +. `onChange` gets a number clamped to `min`–`max`.
 * − / + disable at the limits. The value is a text field (`inputMode="numeric"`): typing commits on blur or
 * Enter (empty or not a number puts the last value back); ↑ / ↓ step. Name it with `label` (aria-label).
 * `corner`: `pill` (default), `rounded` (6px, the box is 38px+) or `sharp`. `size`: `sm` · `md` (default) · `lg` ·
 * `xl` (touch: 40px buttons and value field, 48px box; store screens on phones).
 */
export function Stepper({ value, onChange, min = 1, max = 99, step = 1, size = 'md', corner: cornerProp, label = 'Quantity', decreaseLabel = 'Fewer', increaseLabel = 'More', disabled = false, className }) {
  const corner = useCorner(cornerProp)
  const s = SIZES[size] ?? SIZES.md
  const [draft, setDraft] = useState(null)
  const clamp = (v) => Math.min(max, Math.max(min, v))
  const set = (v) => onChange(clamp(v))
  const commit = () => {
    if (draft == null) return
    const n = parseInt(draft, 10)
    if (!Number.isNaN(n)) set(n)
    setDraft(null)
  }
  return (
    <div
      className={cn(
        'inline-flex items-center gap-1 border-(length:--stroke) bg-(--ui--surface-stepper) transition-colors',
        disabled ? 'pointer-events-none border-(color:--ui--border-stepper-disabled)' : 'border-(color:--ui--border-stepper) hover:border-(color:--ui--border-stepper-hover) focus-within:border-(color:--ui--border-stepper-focus)',
        cornerClass(corner, true),
        s.box,
        className
      )}
    >
      <IconButton variant="ghost" size={s.button} corner={corner} label={decreaseLabel} icon={Minus} disabled={disabled || value <= min} onClick={() => set(value - step)} />
      <input
        type="text"
        inputMode="numeric"
        role="spinbutton"
        aria-label={label}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={value}
        disabled={disabled}
        value={draft ?? value}
        onChange={(e) => setDraft(e.target.value.replace(/[^0-9]/g, ''))}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === 'Enter') commit()
          else if (e.key === 'ArrowUp') { e.preventDefault(); set(value + step) }
          else if (e.key === 'ArrowDown') { e.preventDefault(); set(value - step) }
        }}
        className={cn('bg-transparent text-center tabular-nums text-(--ui--text-stepper) outline-none disabled:text-(--ui--text-stepper-disabled)', s.value)}
      />
      <IconButton variant="ghost" size={s.button} corner={corner} label={increaseLabel} icon={Plus} disabled={disabled || value >= max} onClick={() => set(value + step)} />
    </div>
  )
}
