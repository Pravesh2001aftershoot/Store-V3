import { money, cn } from '../lib/utils'
import { SIZE_UNITS, choiceLabel, sizeUnitPref } from '../lib/units'
import { Select, Tabs, useIsPhone } from './ui'

/**
 * One product option (size / swatch / segmented / card) as a dropdown: the option's name above, a `Select` under it
 * (a popover list on tablet and desktop, a bottom sheet on phones; the list scrolls past 288px). `compact` fits
 * narrow side panels (a 36px select instead of 40px).
 * Each row is its choice's label plus what it carries, joined with " · ": a file version's note ("3,600px long edge"
 * · "No watermark"), a card's note, and, when `showPrices` is on, the price (sizes, file versions) or add-on (the rest).
 * `prices` (a variant-priced product, from `choicePrices` in lib/pricing.js): { [valueId]: number }, a
 * size's full price and any other choice's difference from the chosen one. Without it, sizes show
 * their price and choices their add-on.
 * A size option whose values carry dimensions (`w`, `h` in inches) gets an in / cm switch in its header; the
 * choice is shared by every size option and saved (`sizeUnitPref`, lib/units.js).
 * `showPrices={false}` hides every price: the header's "+$X" and the prices in the rows (every store screen: product
 * page, Quick buy, Builder; each prices the whole combination once).
 */
export default function OptionGroup({ option, value, onChange, compact = false, prices = null, showPrices = true }) {
  const current = option.values.find((v) => v.id === value)
  const phone = useIsPhone()
  const files = option.type === 'size' && option.values.some((v) => v.note)
  const sizePrice = (v) => prices?.[v.id] ?? v.price
  const extra = (v) => (prices ? prices[v.id] ?? 0 : v.delta ?? 0)
  const extraLabel = (n) => (n > 0 ? `+${money(n)}` : n < 0 ? `−${money(-n)}` : 'Incl.')
  const dims = option.type === 'size' && !files && option.values.some((v) => v.w && v.h)
  const [unit, setUnit] = sizeUnitPref.use()
  const rowLabel = (v) => {
    const parts = [choiceLabel(option, v, unit)]
    if (v.note) parts.push(v.note)
    if (showPrices) {
      if (option.type === 'size') parts.push(money(sizePrice(v)))
      else if (option.type === 'card' || option.type === 'swatch') parts.push(extraLabel(extra(v)))
    }
    return parts.join(' · ')
  }
  return (
    <div>
      <div className={cn('flex justify-between gap-3', dims ? 'items-center' : 'items-baseline', compact ? 'mb-2' : 'mb-2.5')}>
        <p className="text-13-m text-type-0">{option.label}</p>
        {showPrices && !prices && current?.delta > 0 && <span className="text-12-r text-type-2">+{money(current.delta)}</span>}
        {dims && (
          <Tabs
            variant="fill"
            size={phone ? 'md' : 'sm'}
            role="radiogroup"
            label="Size unit"
            items={SIZE_UNITS}
            value={unit}
            onChange={setUnit}
            className="w-28 shrink-0"
          />
        )}
      </div>

      <Select
        label={option.label}
        className="w-full"
        size={compact && !phone ? 'sm' : 'md'}
        value={value}
        onChange={onChange}
        options={option.values.map((v) => ({ value: v.id, label: rowLabel(v) }))}
      />
    </div>
  )
}
