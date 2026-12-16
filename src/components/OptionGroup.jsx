import { money, cn } from '../lib/utils'
import { ChoiceCard, ChoiceGroup, Swatches, useIsPhone } from './ui'

/**
 * One product option (size / swatch / segmented / card). `compact` fits narrow side panels.
 * Sizes with a `note` (Digital Download file versions: "3,600px long edge" · "No watermark") show as
 * cards with the note and the price.
 * `prices` (a variant-priced product, from `choicePrices` in lib/pricing.js): { [valueId]: number }, a
 * size's full price and any other choice's difference from the chosen one. Without it, sizes show
 * their price and choices their add-on.
 */
export default function OptionGroup({ option, value, onChange, compact = false, prices = null }) {
  const current = option.values.find((v) => v.id === value)
  // Phones: 40px swatches and `md` cards (40px+ tall), whatever `compact` asks for.
  const phone = useIsPhone()
  const small = compact && !phone
  const files = option.type === 'size' && option.values.some((v) => v.note)
  const sizePrice = (v) => prices?.[v.id] ?? v.price
  const extra = (v) => (prices ? prices[v.id] ?? 0 : v.delta ?? 0)
  const extraLabel = (n) => (n > 0 ? `+${money(n)}` : n < 0 ? `−${money(-n)}` : 'Incl.')
  return (
    <div>
      <div className={cn('flex items-baseline justify-between', compact ? 'mb-2' : 'mb-2.5')}>
        <p className="text-13-m text-type-0">
          {option.label}
          {option.type === 'swatch' && <span className="ml-2 font-normal text-type-2">{current?.label}</span>}
        </p>
        {!prices && current?.delta > 0 && <span className="text-12-r text-type-2">+{money(current.delta)}</span>}
      </div>

      {option.type === 'swatch' && (
        <Swatches
          shape="circle"
          size={small ? 'sm' : 'md'}
          label={option.label}
          options={option.values.map((v) => ({ id: v.id, label: v.label, bg: v.hex }))}
          value={value}
          onChange={onChange}
        />
      )}

      {files && (
        <ChoiceGroup label={option.label} className={cn(!compact && 'sm:grid-cols-2')}>
          {option.values.map((v) => (
            <ChoiceCard
              key={v.id}
              size={small ? 'sm' : 'md'}
              indicator="none"
              selected={value === v.id}
              onClick={() => onChange(v.id)}
              title={v.label}
              description={v.note}
              aside={
                <span className="text-right">
                  {money(sizePrice(v))}
                  {v.compareAt && <s className="block text-12-r text-type-3">{money(v.compareAt)}</s>}
                </span>
              }
            />
          ))}
        </ChoiceGroup>
      )}

      {((option.type === 'size' && !files) || option.type === 'segmented') && (
        <ChoiceGroup
          label={option.label}
          className={option.type === 'size' ? (compact ? 'grid-cols-3' : 'grid-cols-3 sm:grid-cols-4') : 'grid-cols-2'}
        >
          {option.values.map((v) => (
            <ChoiceCard
              key={v.id}
              size={phone ? 'md' : 'sm'}
              indicator="none"
              selected={value === v.id}
              onClick={() => onChange(v.id)}
              title={v.label}
              description={option.type === 'size' ? <span className="tabular-nums">{money(sizePrice(v))}</span> : undefined}
            />
          ))}
        </ChoiceGroup>
      )}

      {option.type === 'card' && (
        <ChoiceGroup label={option.label} className={cn(!compact && 'sm:grid-cols-2')}>
          {option.values.map((v) => (
            <ChoiceCard
              key={v.id}
              size={small ? 'sm' : 'md'}
              indicator="none"
              selected={value === v.id}
              onClick={() => onChange(v.id)}
              title={v.label}
              description={v.note}
              aside={<span className="text-12-r text-type-2">{extraLabel(extra(v))}</span>}
            />
          ))}
        </ChoiceGroup>
      )}
    </div>
  )
}
