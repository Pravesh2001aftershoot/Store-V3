import { Check } from '@phosphor-icons/react'
import { cn } from '../../lib/utils'

// A template you pick from a list of live previews (the gallery editors' Templates tabs). Spec:
// design-system/components/primitives/TemplateCard.md

/**
 * One template: its preview (`children`, any node: usually a `FitThumb` with the real section in it) in a 12px
 * frame, a ✓ badge on the frame's top right while `selected`, and the `name` under it.
 * The button is laid over the card rather than wrapped round it, so a preview that has its own links or buttons
 * (a real footer) stays valid HTML; clicks anywhere on the card pick it. `aria-pressed` follows `selected`;
 * its name is "{name} template" (or `label`). className is for layout only.
 */
export function TemplateCard({ name, selected = false, onClick, label, className, children }) {
  return (
    <div className={cn('group relative', className)}>
      <button
        type="button"
        onClick={onClick}
        aria-pressed={selected}
        aria-label={label ?? `${name} template`}
        className="absolute inset-0 z-1 rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-edge-focus focus-visible:ring-offset-2"
      />
      <div className={cn('relative rounded-xl p-0.5 transition', selected ? 'ring-2 ring-edge-0' : 'ring-1 ring-border group-hover:ring-edge-3')}>
        {children}
        {selected && (
          <span aria-hidden className="absolute right-2 top-2 grid h-5 w-5 place-items-center rounded-full bg-primary text-primary-foreground shadow ring-2 ring-surface-1">
            <Check size={12} weight="bold" />
          </span>
        )}
      </div>
      <p className="mt-2 text-13-m text-type-0">{name}</p>
    </div>
  )
}
