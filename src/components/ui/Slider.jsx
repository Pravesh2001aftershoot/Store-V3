import { useId } from 'react'
import { cn } from '../../lib/utils'
import { IconButton } from './IconButton'

// Range slider on the shared `.range` styles (src/index.css), which read the L1 slider tokens
// (--ui--{surface|border}-slider-*). Spec: design-system/components/primitives/Slider.md

// Track thickness and thumb diameter per size, fed to `.range` as CSS variables.
const SIZES = {
  // Dense panels (dashboard store editors).
  sm: '[--range-track:4px] [--range-thumb:16px]',
  // Default (crop zoom, editor settings).
  md: '[--range-track:4px] [--range-thumb:18px]',
  // Touch-first controls.
  lg: '[--range-track:6px] [--range-thumb:22px]',
  // Phone touch size (store crop zoom on phones): a 40px tall hit area and 40px ± buttons.
  xl: 'range-touch [--range-track:6px] [--range-thumb:24px]',
}
// ± button size per slider size: 32px, 40px at `xl`.
const BUTTON = { xl: 'lg' }
export const SLIDER_SIZES = Object.keys(SIZES)

/**
 * A range slider. `label` (optional) sits on the left above the track, the formatted value on the right
 * (`showValue={false}` hides it). Without a label, pass `aria-label`. `startIcon` / `endIcon` (Phosphor
 * components) add ghost buttons either side that move the value by `nudge` (default 10 steps), as the
 * QuickBuy crop zoom does; name them with `startLabel` / `endLabel`. `disabled` swaps the label, value, track and
 * thumb to their solid `-disabled` tokens.
 * `size`: `sm` · `md` (default) · `lg` · `xl` (touch: 40px tall hit area, 24px thumb, 40px ± buttons; store screens on phones).
 */
export function Slider({
  label,
  value,
  onChange,
  min = 0,
  max = 100,
  step = 1,
  format = (v) => v,
  showValue = true,
  size = 'md',
  disabled = false,
  startIcon: Start,
  endIcon: End,
  startLabel = 'Decrease',
  endLabel = 'Increase',
  nudge,
  className,
  ...props
}) {
  const id = useId()
  const clamp = (v) => Math.min(max, Math.max(min, v))
  const by = nudge ?? step * 10
  const pct = max > min ? ((value - min) / (max - min)) * 100 : 0
  return (
    <div className={className}>
      {label && (
        <label htmlFor={id} className="mb-2 flex items-center justify-between gap-3">
          <span className={cn('text-13-m', disabled ? 'text-(--ui--text-slider-label-disabled)' : 'text-(--ui--text-slider-label)')}>{label}</span>
          {showValue && <span className={cn('text-12-r tabular-nums', disabled ? 'text-(--ui--text-slider-value-disabled)' : 'text-(--ui--text-slider-value)')}>{format(value)}</span>}
        </label>
      )}
      <div className="flex items-center gap-2">
        {Start && <IconButton variant="ghost" size={BUTTON[size] ?? 'sm'} label={startLabel} icon={Start} disabled={disabled || value <= min} onClick={() => onChange(clamp(value - by))} />}
        <input
          id={id}
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          disabled={disabled}
          onChange={(e) => onChange(+e.target.value)}
          className={cn('range min-w-0 flex-1', SIZES[size] ?? SIZES.md)}
          style={{ '--p': `${pct}%` }}
          {...props}
        />
        {End && <IconButton variant="ghost" size={BUTTON[size] ?? 'sm'} label={endLabel} icon={End} disabled={disabled || value >= max} onClick={() => onChange(clamp(value + by))} />}
      </div>
    </div>
  )
}
