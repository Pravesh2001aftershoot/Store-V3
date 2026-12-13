import { Switch } from '../../gallery/templates/cover/controls'
import { cn } from '../../lib/utils'
import { Select } from '../../components/ui'

// Layout pieces shared by the Account tabs (Profile, Store settings, Billing).

/** One settings group: title and description on the left (on top below 1024px), the card on the right. */
export function Section({ title, desc, children }) {
  return (
    <section className="grid gap-4 border-b border-border py-8 last-of-type:border-b-0 lg:grid-cols-[280px_minmax(0,1fr)] lg:gap-10">
      <div>
        <h2 className="text-16-m text-type-0">{title}</h2>
        {desc && <p className="mt-1 text-13-r-p text-type-2">{desc}</p>}
      </div>
      <div className="rounded-2xl border border-border bg-surface-1 p-4 md:p-6">{children}</div>
    </section>
  )
}

/** Toggle rows split by hairlines. `first`: the card starts with them (no rule above the first). */
export function Rows({ first, children }) {
  return <div className={cn('divide-y divide-border', first ? '-my-3 md:-my-3' : 'mt-4 border-t border-border')}>{children}</div>
}

/** A label, a hint under it and a switch on the right. `icon`: a 40px tile before the label (payment providers). */
export function ToggleRow({ label, hint, icon, checked, onChange }) {
  return (
    <div className={cn('flex gap-3 py-3.5', icon ? 'items-center' : 'items-start gap-4')}>
      {icon}
      <div className="min-w-0 flex-1">
        <p className="text-14-m text-type-0">{label}</p>
        {hint && <p className="mt-0.5 text-13-r text-type-2">{hint}</p>}
      </div>
      <span className={icon ? undefined : 'pt-0.5'}><Switch checked={checked} onChange={onChange} label={label} /></span>
    </div>
  )
}

/** A labelled 44px `Select`, lined up with `Field`. */
export function SelectField({ label, ...props }) {
  return (
    <div>
      <span className="mb-1.5 block text-13-m text-type-1">{label}</span>
      <Select size="lg" corner="rounded" label={label} className="w-full" {...props} />
    </div>
  )
}

