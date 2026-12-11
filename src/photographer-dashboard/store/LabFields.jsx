import { money } from '../../lib/utils'
import { original } from '../../data/storeConfig'
import { MARKUP, RETAIL_MARKUP, labCost, marked, retailMarked } from '../../data/labs'
import { Slider } from '../../gallery/templates/cover/controls'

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
