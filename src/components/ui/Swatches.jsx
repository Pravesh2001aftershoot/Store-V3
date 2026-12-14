import { cn } from '../../lib/utils'
import { ChoiceGroup } from './ChoiceCard'
import { Tooltip } from './Tooltip'

// A colour or surface picker. Reads the L1 swatch tokens (--ui--{border|text}-swatch-*, src/index.css).
// Spec: design-system/components/primitives/Swatches.md

// Circle diameters per size (the swatch inside is 8px smaller), and tile heights.
const SIZES = {
  sm: { circle: 'h-8 w-8', dot: 'h-6 w-6', tile: 'h-9' },
  md: { circle: 'h-10 w-10', dot: 'h-8 w-8', tile: 'h-10' },
}
export const SWATCH_SIZES = Object.keys(SIZES)
export const SWATCH_SHAPES = ['tile', 'circle']

/**
 * Pick one colour. `options`: [{ id, label, bg? (any CSS background), className? (a fill class) }].
 * - `shape="tile"` (default): rounded tiles with the label under each, in a grid of `columns` (4).
 * - `shape="circle"`: round swatches in a wrapping row; the label is its `Tooltip` and accessible name
 *   (frame colours on product options).
 * The chosen one gets a 2px `edge-0` outline with a 2px gap. `size`: `sm` · `md` (default). ←/→ move between them.
 */
export function Swatches({ options, value, onChange, label, shape = 'tile', size = 'md', columns = 4, className }) {
  const s = SIZES[size] ?? SIZES.md
  const circle = shape === 'circle'
  return (
    <ChoiceGroup
      label={label}
      className={cn(circle ? 'flex flex-wrap gap-2.5' : 'gap-2', className)}
      style={circle ? undefined : { gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
    >
      {options.map((o) => {
        const on = value === o.id
        const fill = cn('ring-1 ring-inset ring-(color:--ui--border-swatch) transition', o.className, on ? 'outline-2 outline-offset-2 outline-solid outline-(--ui--border-swatch-selected)' : 'group-hover:ring-(color:--ui--border-swatch-hover)')
        return (
          <button
            key={o.id}
            type="button"
            role="radio"
            aria-checked={on}
            aria-label={circle ? o.label : undefined}
            onClick={() => onChange(o.id)}
            className={cn('group rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-(color:--ui--border-swatch-focus) focus-visible:ring-offset-2 ring-offset-(color:--ui--ring-swatch-offset)', circle ? cn('grid place-items-center rounded-full', s.circle) : 'flex flex-col items-center gap-1.5')}
          >
            <span className={cn(circle ? cn('rounded-full', s.dot) : cn('w-full rounded-lg', s.tile), fill)} style={o.bg ? { background: o.bg } : undefined} />
            {!circle && <span className={cn('text-12-m', on ? 'text-(--ui--text-swatch-selected)' : 'text-(--ui--text-swatch)')}>{o.label}</span>}
            {circle && <Tooltip title={o.label} />}
          </button>
        )
      })}
    </ChoiceGroup>
  )
}
