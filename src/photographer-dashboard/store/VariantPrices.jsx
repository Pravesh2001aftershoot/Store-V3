import { useEffect, useState } from 'react'
import { ArrowCounterClockwise, Warning } from '@phosphor-icons/react'
import { money } from '../../lib/utils'
import { allVariants, getValue, optionsPrice, variantCount } from '../../lib/pricing'
import { LIMITS, canPriceVariants } from '../../data/storeConfig'
import { Section, Segmented } from '../../gallery/templates/cover/controls'
import { Button } from '../../components/ui'
import { Chip, PriceInput } from '../components/ui'

const MODES = [
  { id: 'options', label: 'By option', hint: 'Each size has a price and each choice adds its own price on top.' },
  { id: 'variants', label: 'By variant', hint: 'Each combination of choices, like 10 × 10" + Matte + Walnut, can have its own price.' },
]

/**
 * How a printed product is priced: by option (size + add-ons) or by variant (one price per combination
 * of choices). `product` is the live product (offered choices only); `mode` the stored setting. Shown
 * only for products with at least one option besides size, and never for digital ones.
 */
export function PricingMode({ product, mode = 'options', onChange }) {
  const count = variantCount(product)
  const tooMany = mode === 'variants' && count > LIMITS.variants
  return (
    <Section title="Pricing">
      <Segmented label="Price" options={MODES} value={mode} onChange={onChange} />
      {tooMany && (
        <p className="flex gap-2 rounded-xl bg-amber-50 px-3 py-2.5 text-12-r-p text-amber-800">
          <Warning size={16} className="mt-px shrink-0" />
          <span>These choices make {count} combinations. Pricing by variant works with up to {LIMITS.variants}: switch off some sizes or choices. Until then it’s priced by option.</span>
        </p>
      )}
    </Section>
  )
}

/** True when the Pricing section applies to this product (`orig`: its definition, every choice included). */
export const showsPricing = (orig) => !orig.digital && orig.options.length > 1

/**
 * The price of every combination of a variant-priced product, one size at a time (size chips on top
 * when there are several, each with how many of its combinations have their own price). A combination
 * starts at its price by option (size + add-ons); typing a price sets its own, "was $X ↺" or emptying
 * the field goes back. `onChange(key, price | null)`; `onReset()` clears every own price.
 */
export function VariantPrices({ product, onChange, onReset }) {
  const sizes = product.options.find((o) => o.id === 'size').values
  const others = product.options.filter((o) => o.id !== 'size')
  const [size, setSize] = useState(sizes[0]?.id)
  useEffect(() => { if (!sizes.some((v) => v.id === size)) setSize(sizes[0]?.id) }, [sizes, size])
  if (!canPriceVariants(product) || product.pricing !== 'variants') return null

  const own = product.variantPrices ?? {}
  const list = allVariants(product)
  const setCount = (sid) => list.filter((v) => v.variant.size === sid && typeof own[v.key] === 'number').length
  const total = Object.keys(own).length
  const rows = list.filter((v) => v.variant.size === size)
  const label = (variant) => others.map((o) => getValue(product, o.id, variant[o.id])?.label).join(' · ')

  return (
    <Section
      title="Variant prices"
      hint="Each combination starts at its size price plus its add-ons. Change the ones that cost differently."
    >
      {sizes.length > 1 && (
        <div role="group" aria-label="Size" className="flex flex-wrap gap-2">
          {sizes.map((v) => {
            const n = setCount(v.id)
            return <Chip key={v.id} active={v.id === size} count={n || undefined} onClick={() => setSize(v.id)}>{v.label}</Chip>
          })}
        </div>
      )}
      <ul className="space-y-4 rounded-2xl border border-border bg-surface-0 p-4">
        {rows.map(({ key, variant }) => {
          const base = optionsPrice(product, variant)
          const mine = typeof own[key] === 'number'
          const now = mine ? own[key] : base
          const name = label(variant)
          return (
            <li key={key} className="flex items-center gap-3">
              <div className="min-w-0 flex-1">
                <p className="truncate text-14-r text-type-0" title={name}>{name}</p>
                {sizes.length === 1 && <p className="truncate text-12-r text-type-2">{sizes[0].label}</p>}
                {mine && now !== base && (
                  <button onClick={() => onChange(key, null)} className="inline-flex items-center gap-1 text-12-r text-type-2 hover:text-type-0" title="Back to the price by option">
                    was {money(base)} <ArrowCounterClockwise size={11} />
                  </button>
                )}
              </div>
              <PriceInput
                pill
                value={now}
                original={base}
                onChange={(n) => onChange(key, n)}
                label={`${sizes.find((v) => v.id === variant.size)?.label} ${name} price`}
                className="w-24 sm:w-28"
              />
            </li>
          )
        })}
      </ul>
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
        <p className="text-12-r text-type-3">
          {total ? `${total} of ${list.length} combinations have their own price.` : `${list.length} combinations, all priced by option.`}
        </p>
        {total > 0 && (
          <Button variant="outline" size="sm" className="max-sm:h-10 max-sm:w-full" onClick={onReset}>
            <ArrowCounterClockwise size={14} /> Reset variant prices
          </Button>
        )}
      </div>
    </Section>
  )
}
