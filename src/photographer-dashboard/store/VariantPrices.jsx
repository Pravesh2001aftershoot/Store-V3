import { useEffect, useState } from 'react'
import { ArrowCounterClockwise, Warning } from '@phosphor-icons/react'
import { money } from '../../lib/utils'
import { notify } from '../../gallery/lib/actions'
import { allVariants, getValue, optionsPrice, variantCount } from '../../lib/pricing'
import { LIMITS, canPriceVariants } from '../../data/storeConfig'
import { Button, Chip, Section, Tooltip } from '../../components/ui'
import { PriceInput } from '../components/ui'

/**
 * A list of prices in a filled card (a digital product's Price section): swatch / name, a sub-line (a "was $X ↺" link
 * back to `original` once the price differs, otherwise `hint`, e.g. "Lab Price $12") and a pill
 * `PriceInput`. `items`: `[{ id, label, hex?, value, original?, hint? }]`; `prefix` "+$" for add-ons.
 * `onChange(id, price | null)`: `null` goes back to `original` (or 0 when there's none).
 */
export function PriceList({ items, prefix, onChange }) {
  const show = (n) => (prefix ? `+${money(n)}` : money(n))
  return (
    <ul className="space-y-4 rounded-2xl border border-border bg-surface-0 p-4">
      {items.map((v) => {
        const changed = v.original != null && v.value !== v.original
        return (
          <li key={v.id} className="flex items-center gap-3">
            {v.hex && <span className="h-8 w-8 shrink-0 rounded-full ring-1 ring-scrim-10" style={{ background: v.hex }} />}
            <div className="min-w-0 flex-1">
              <p className="truncate text-14-r text-type-0" title={v.label}>{v.label}</p>
              {changed ? (
                <button onClick={() => onChange(v.id, null)} className="inline-flex items-center gap-1 text-12-r text-type-2 hover:text-type-0">
                  was {show(v.original)} <ArrowCounterClockwise size={12} />
                  <Tooltip title="Back to the original price" />
                </button>
              ) : v.hint && <p className="truncate text-12-r tabular-nums text-type-2">{v.hint}</p>}
            </div>
            <PriceInput corner="pill" value={v.value} original={v.original} onChange={(n) => onChange(v.id, n)} label={`${v.label} price`} prefix={prefix} className="w-24 sm:w-28" />
          </li>
        )
      })}
    </ul>
  )
}

/** True when the product has a Pricing tab: every printed product (digital ones are priced in Files / Price). */
export const showsPricing = (product) => !product.digital

/**
 * The Pricing tab: the price of every combination of a printed product's offered choices, one size at a
 * time (size chips on top when there are several and the product has options besides size, each with how
 * many of its combinations have their own price; a size-only product lists its sizes). A combination
 * starts at its starting price (size + add-ons, from the catalog or set when the size was added); typing
 * a price sets its own, "was $X ↺" or emptying the field goes back. Over `LIMITS.variants` combinations
 * an amber note asks to switch some off. "Same price for all <size>" (a price + Apply) gives every listed
 * combination that price at once, with a toast. `onChange(key, price | null)`; `onReset()` clears every own price.
 */
export function VariantPrices({ product, onChange, onReset }) {
  const sizes = product.options.find((o) => o.id === 'size').values
  const others = product.options.filter((o) => o.id !== 'size')
  const [size, setSize] = useState(sizes[0]?.id)
  const [all, setAll] = useState(null) // the "same price for every combination of this size" field
  useEffect(() => { if (!sizes.some((v) => v.id === size)) setSize(sizes[0]?.id) }, [sizes, size])
  useEffect(() => { setAll(null) }, [size])
  const count = variantCount(product)
  if (count > LIMITS.variants) {
    return (
      <Section>
        <p className="flex gap-2 rounded-xl bg-warning-bg px-3 py-2.5 text-12-r-p text-type-warning">
          <Warning size={16} className="mt-px shrink-0" />
          <span>These choices make {count} combinations. Prices can be set for up to {LIMITS.variants}: switch off some sizes or choices on the Options tab. Until then each combination sells at its starting price.</span>
        </p>
      </Section>
    )
  }
  if (!canPriceVariants(product)) return null

  const own = product.variantPrices ?? {}
  const list = allVariants(product)
  const setCount = (sid) => list.filter((v) => v.variant.size === sid && typeof own[v.key] === 'number').length
  const total = Object.keys(own).length
  const bySize = others.length > 0 && sizes.length > 1
  const rows = bySize ? list.filter((v) => v.variant.size === size) : list
  const sizeLabel = (variant) => sizes.find((v) => v.id === variant.size)?.label
  const current = sizes.find((v) => v.id === size)
  const applyAll = () => {
    if (all == null) return
    const list = rows.filter(({ key }) => own[key] !== all)
    list.forEach(({ key }) => onChange(key, all))
    notify(`${bySize ? current.label : 'Every combination'}: ${rows.length} combinations at ${money(all)}`)
    setAll(null)
  }
  const label = (variant) => (others.length ? others.map((o) => getValue(product, o.id, variant[o.id])?.label).join(' · ') : sizeLabel(variant))

  return (
    <Section>
      {bySize && (
        <div role="group" aria-label="Size" className="flex flex-wrap gap-2">
          {sizes.map((v) => {
            const n = setCount(v.id)
            return <Chip key={v.id} selected={v.id === size} count={n || undefined} onClick={() => setSize(v.id)}>{v.label}</Chip>
          })}
        </div>
      )}
      {others.length > 0 && (
        <div className="flex items-center gap-2 rounded-xl bg-surface-2 py-2 pl-3 pr-2">
          <p className="min-w-0 flex-1 truncate text-13-m text-type-1">Same price for all {bySize ? current?.label : 'combinations'}</p>
          <PriceInput
            corner="pill"
            blankZero
            value={all ?? 0}
            onChange={setAll}
            placeholder="Price"
            label={`Price for every ${bySize ? current?.label : ''} combination`}
            className="w-24 sm:w-28"
          />
          <Button variant="outline" size="md" disabled={all == null} onClick={applyAll}>Apply</Button>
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
                {others.length > 0 && !bySize && <p className="truncate text-12-r text-type-2">{sizeLabel(variant)}</p>}
                {mine && now !== base && (
                  <button onClick={() => onChange(key, null)} className="inline-flex items-center gap-1 text-12-r text-type-2 hover:text-type-0">
                    was {money(base)} <ArrowCounterClockwise size={12} />
                    <Tooltip title="Back to the starting price" />
                  </button>
                )}
              </div>
              <PriceInput
                corner="pill"
                value={now}
                original={base}
                onChange={(n) => onChange(key, n)}
                label={others.length ? `${sizeLabel(variant)} ${name} price` : `${name} price`}
                className="w-24 sm:w-28"
              />
            </li>
          )
        })}
      </ul>
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
        <p className="text-12-r text-type-3">
          {total ? `${total} of ${list.length} ${others.length ? 'combinations' : 'sizes'} have their own price.` : `${list.length} ${others.length ? 'combinations' : 'sizes'}, all at their starting price.`}
        </p>
        {total > 0 && (
          <Button variant="outline" size="md" className="max-sm:h-10 max-sm:w-full" onClick={onReset} icon={ArrowCounterClockwise}>
            Reset prices
          </Button>
        )}
      </div>
    </Section>
  )
}
