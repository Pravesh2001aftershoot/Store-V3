import { Info } from '@phosphor-icons/react'
import { Tooltip } from './Tooltip'
import { cn } from '../../lib/utils'

// Settings layout: a titled group of controls, and a control label. Used by every editor pane (cover, footer,
// headings) and the dashboard's editors. Read the L1 tokens --ui--{text|border}-{section|label}-*.
// Specs: design-system/components/primitives/Section.md, Label.md

/**
 * A group of controls, usually titled: an `11-SB` uppercase `title` and a `12-R` `hint`, with a hairline under
 * the group (none under the last one). Without a title or hint it's just the controls with the spacing.
 */
export function Section({ title, hint, children, className }) {
  return (
    <section className={cn('space-y-3 border-b-(length:--stroke) border-(color:--ui--border-section) py-5 first:pt-1 last:border-b-0', className)}>
      {(title || hint) && (
        <div>
          {title && <p className="text-11-sb uppercase text-(--ui--text-section-title)">{title}</p>}
          {hint && <p className={cn('text-12-r text-(--ui--text-section-hint)', title && 'mt-0.5')}>{hint}</p>}
        </div>
      )}
      {children}
    </section>
  )
}

/**
 * A control's label row: the name (`13-M`) on the left, an optional `aside` (a value, `12-R tabular-nums`) on the
 * right. `info` adds an ⓘ after the name that explains the control in a `Tooltip` on hover or keyboard focus.
 * `className` is for layout only (`mb-0` where nothing sits under it).
 */
export function Label({ children, aside, info, className }) {
  return (
    <div className={cn('mb-2 flex items-center justify-between gap-3', className)}>
      <p className="flex items-center gap-1.5 text-13-m text-(--ui--text-label)">
        {children}
        {info && (
          <span role="img" tabIndex={0} aria-label={info} className="rounded-full text-(--ui--text-label-info) outline-none focus-visible:ring-2 focus-visible:ring-(color:--ui--text-label-info)">
            <Info size={16} className="block" />
            <Tooltip title={info} />
          </span>
        )}
      </p>
      {aside && <span className="text-12-r tabular-nums text-(--ui--text-label-aside)">{aside}</span>}
    </div>
  )
}
