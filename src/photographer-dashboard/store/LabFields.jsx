import { useState } from 'react'
import { Info } from '@phosphor-icons/react'
import { cn, money } from '../../lib/utils'
import { original } from '../../data/storeConfig'
import { LABS, MARKUP, RETAIL_MARKUP, labCost, marked, retailMarked } from '../../data/labs'
import { Slider } from '../../gallery/templates/cover/controls'

/**
 * An ⓘ after a label: hover, focus or tap shows `children` in a dark bubble above it (240px, wraps, starting at the icon so a dialog's edge doesn't clip it),
 * styled like the rail's `Tip`. Tap again or move away to close.
 */
export function InfoTip({ label, children }) {
  const [open, setOpen] = useState(false)
  return (
    <span className="group relative inline-flex align-middle">
      <button
        type="button"
        aria-label={label}
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        onBlur={() => setOpen(false)}
        className="grid h-5 w-5 place-items-center rounded-full text-type-3 transition hover:text-type-0 focus-visible:text-type-0"
      >
        <Info size={14} />
      </button>
      <span
        role="tooltip"
        className={cn(
          'pointer-events-none absolute bottom-full -left-1 z-20 mb-2 w-[240px] translate-y-1 rounded-lg bg-type-0 px-2.5 py-1.5 text-12-r-p text-static-white opacity-0 transition duration-200 group-hover:translate-y-0 group-hover:opacity-100',
          open && 'translate-y-0 opacity-100'
        )}
      >
        {children}
      </span>
    </span>
  )
}

/** One choice in a radio-card group: icon, title and a line of help. */
export function RadioCard({ checked, onClick, icon: Icon, title, body, children }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={checked}
      onClick={onClick}
      className={cn('flex w-full items-center gap-3 rounded-xl border p-3 text-left transition', checked ? 'border-type-0 ring-4 ring-scrim-5' : 'border-border hover:border-type-3')}
    >
      {Icon && (
        <span className={cn('grid h-9 w-9 shrink-0 place-items-center rounded-full', checked ? 'bg-primary text-primary-foreground' : 'bg-surface-2 text-type-1')}>
          <Icon size={18} />
        </span>
      )}
      <span className="min-w-0 flex-1">
        <span className="block text-13-m text-type-0">{title}</span>
        <span className="block text-12-r text-type-2">{body}</span>
      </span>
      {children}
    </button>
  )
}

/** The labs with a ready-made price sheet, as radio cards: name, what they make, products and turnaround. */
export function LabPicker({ value, onChange }) {
  return (
    <div className="space-y-2" role="radiogroup" aria-label="Lab">
      {LABS.map((l) => (
        <RadioCard
          key={l.id}
          checked={value === l.id}
          onClick={() => onChange(l.id)}
          title={l.name}
          body={`${l.products.length} products · ${l.turnaround}`}
        >
          <span className="hidden shrink-0 text-12-r text-type-3 sm:block">{l.tagline.split(' · ')[1]}</span>
        </RadioCard>
      ))}
    </div>
  )
}

/** An example line for a markup: one size the lab makes, its cost, what the client pays and what's left. */
function example(lab, markup) {
  const p = original.productById[lab.products.includes('fine-art-print') ? 'fine-art-print' : lab.products[0]]
  const size = p.options.find((o) => o.id === 'size').values.find((v) => v.id === '8x10') ?? p.options[0].values[0]
  const cost = labCost(lab, size.price)
  const price = marked(cost, markup)
  return { label: `${size.label} ${p.name}`, cost, price, keep: Math.round((price - cost) * 100) / 100 }
}

/** The same example line with no lab: the suggested price of an 8 × 10 Fine Art Print and what the client pays. */
function retailExample(markup) {
  const p = original.productById['fine-art-print']
  const size = p.options.find((o) => o.id === 'size').values.find((v) => v.id === '8x10') ?? p.options[0].values[0]
  return { label: `${size.label} ${p.name}`, suggested: size.price, price: retailMarked(size.price, markup) }
}

/**
 * Markup as a slider with a worked example underneath. `markup` is a fraction (1 = 100%).
 * With a `lab`: on the lab's cost (0–500%, 5% steps). Without: on the store's suggested prices (0–200%, 5% steps),
 * for a self-fulfilled catalog.
 */
export function MarkupField({ lab, markup, onChange, label = lab ? 'Markup on lab cost' : 'Markup on suggested prices' }) {
  const range = lab ? MARKUP : RETAIL_MARKUP
  const ex = lab && example(lab, markup)
  const rex = !lab && retailExample(markup)
  return (
    <div>
      <Slider label={label} value={Math.round(markup * 100)} onChange={(v) => onChange(v / 100)} min={range.min * 100} max={range.max * 100} step={range.step * 100} format={(v) => `${v}%`} />
      {ex && (
        <p className="mt-2 rounded-xl bg-surface-2 px-3 py-2.5 text-12-r-p text-type-2">
          {ex.label}: {lab.name} charges <span className="tabular-nums text-type-0">{money(ex.cost)}</span>, your client pays{' '}
          <span className="tabular-nums text-type-0">{money(ex.price)}</span> and you keep <span className="tabular-nums text-type-0">{money(ex.keep)}</span>.
        </p>
      )}
      {rex && (
        <p className="mt-2 rounded-xl bg-surface-2 px-3 py-2.5 text-12-r-p text-type-2">
          {rex.label}: suggested at <span className="tabular-nums text-type-0">{money(rex.suggested)}</span>, your client pays{' '}
          <span className="tabular-nums text-type-0">{money(rex.price)}</span>.
        </p>
      )}
    </div>
  )
}
