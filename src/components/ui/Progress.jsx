import { motion } from 'framer-motion'
import { cn } from '../../lib/utils'

// Progress bars. Read the L1 progress tokens (--ui--{surface|text}-progress-*, src/index.css).
// Spec: design-system/components/primitives/Progress.md

const ease = [0.22, 1, 0.36, 1]

// Bar thickness per size.
const SIZES = { sm: 'h-0.5', md: 'h-1', lg: 'h-1.5' }
export const PROGRESS_SIZES = Object.keys(SIZES)

/**
 * A determinate progress bar: a `surface-2` track with a `primary` fill that grows to `value / max`.
 * Name it with `label` (aria-label). The fill animates on change unless `animate={false}`.
 */
export function Progress({ value, max = 100, size = 'md', label, animate = true, className, ...props }) {
  const pct = max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
      className={cn('overflow-hidden rounded-full bg-(--ui--surface-progress-track)', SIZES[size] ?? SIZES.md, className)}
      {...props}
    >
      <motion.div
        className="h-full rounded-full bg-(--ui--surface-progress-fill)"
        initial={false}
        animate={{ width: `${pct}%` }}
        transition={animate ? { duration: 0.45, ease } : { duration: 0 }}
      />
    </div>
  )
}

/**
 * A row of step bars with labels under them (QuickBuy's Product → Size & finish → Crop → Added to cart).
 * `steps`: labels; `current`: the index of the current step. Every bar up to and including it is filled;
 * the current label is `type-0`, the rest `type-3`. `labels={false}` hides the labels (they also drop on
 * screens under 480px tall, to leave room for the content).
 */
export function StepProgress({ steps, current, size = 'md', labels = true, className }) {
  return (
    <div
      role="group"
      aria-label={`Step ${current + 1} of ${steps.length}: ${steps[current]}`}
      className={cn('grid gap-1.5', className)}
      style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))` }}
    >
      {steps.map((s, i) => (
        <div key={s} className="min-w-0">
          <Progress value={i <= current ? 1 : 0} max={1} size={size} aria-hidden />
          {labels && (
            <p
              aria-hidden
              className={cn('mt-1.5 truncate text-11-m [@media(max-height:480px)]:hidden', i === current ? 'text-(--ui--text-progress-label-current)' : 'text-(--ui--text-progress-label)')}
            >
              {s}
            </p>
          )}
        </div>
      ))}
    </div>
  )
}
