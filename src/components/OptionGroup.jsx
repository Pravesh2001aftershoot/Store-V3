import { useState } from 'react'
import { CaretDown, CaretUp } from '@phosphor-icons/react'
import { money, cn } from '../lib/utils'
import { SIZE_UNITS, choiceLabel, sizeUnitPref } from '../lib/units'
import { Button, ChoiceCard, ChoiceGroup, Swatches, Tabs, useIsPhone } from './ui'

/**
 * How many choices show before the rest fold behind "Show N more", by layout: two full rows of size tiles
 * (8 on the 4-column grid, 6 on the 3-column one: phones and `compact`), then file versions, segmented
 * tiles and cards. Swatches always show in full. A list only folds when at least two would be hidden
 * (no "Show 1 more").
 */
export const OPTION_VISIBLE = { size: 8, sizeNarrow: 6, files: 4, segmented: 4, card: 4 }

/** The choices to show: all of them, or the first `max` with the chosen one kept in view (it takes the last place). */
export function visibleChoices(values, value, max, open) {
  if (open || values.length <= max + 1) return values
  const first = values.slice(0, max)
  if (first.some((v) => v.id === value)) return first
  const chosen = values.find((v) => v.id === value)
  return chosen ? [...first.slice(0, max - 1), chosen] : first
}

/**
 * One product option (size / swatch / segmented / card). `compact` fits narrow side panels.
 * Sizes with a `note` (Digital Download file versions: "3,600px long edge" · "No watermark") show as
 * cards with the note and the price.
 * `prices` (a variant-priced product, from `choicePrices` in lib/pricing.js): { [valueId]: number }, a
 * size's full price and any other choice's difference from the chosen one. Without it, sizes show
 * their price and choices their add-on.
 * Long lists (more than OPTION_VISIBLE + 1 choices) show the first few, then a "Show N more" link that
 * unfolds the rest in place ("Show fewer" folds them again). The chosen choice is always in view.
 * A size option whose values carry dimensions (`w`, `h` in inches) gets an in / cm switch in its header; the
 * choice is shared by every size option and saved (`sizeUnitPref`, lib/units.js).
 * `showPrices={false}` hides every price: the header's "+$X", the size tiles' and file cards' prices and the
 * cards' "+$X" / "Incl." (every store screen: product page, Quick buy, Builder; each prices the whole combination once).
 */
export default function OptionGroup({ option, value, onChange, compact = false, prices = null, showPrices = true }) {
  const current = option.values.find((v) => v.id === value)
  // Phones: 40px swatches and `md` cards (40px+ tall), whatever `compact` asks for.
  const phone = useIsPhone()
  const small = compact && !phone
  const files = option.type === 'size' && option.values.some((v) => v.note)
  const sizePrice = (v) => prices?.[v.id] ?? v.price
  const extra = (v) => (prices ? prices[v.id] ?? 0 : v.delta ?? 0)
  const extraLabel = (n) => (n > 0 ? `+${money(n)}` : n < 0 ? `−${money(-n)}` : 'Incl.')
  const [open, setOpen] = useState(false)
  const dims = option.type === 'size' && !files && option.values.some((v) => v.w && v.h)
  const [unit, setUnit] = sizeUnitPref.use()
  const max = OPTION_VISIBLE[files ? 'files' : option.type === 'size' && (compact || phone) ? 'sizeNarrow' : option.type]
  const shown = max ? visibleChoices(option.values, value, max, open) : option.values
  const folds = max != null && option.values.length > max + 1
  const more = option.values.length - shown.length
  return (
    <div>
      <div className={cn('flex justify-between gap-3', dims ? 'items-center' : 'items-baseline', compact ? 'mb-2' : 'mb-2.5')}>
        <p className="text-13-m text-type-0">
          {option.label}
          {option.type === 'swatch' && <span className="ml-2 font-normal text-type-2">{current?.label}</span>}
        </p>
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
            className="w-24 shrink-0"
          />
        )}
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
          {shown.map((v) => (
            <ChoiceCard
              key={v.id}
              size={small ? 'sm' : 'md'}
              indicator="none"
              selected={value === v.id}
              onClick={() => onChange(v.id)}
              title={v.label}
              description={v.note}
              aside={showPrices && (
                <span className="text-right">
                  {money(sizePrice(v))}
                  {v.compareAt && <s className="block text-12-r text-type-3">{money(v.compareAt)}</s>}
                </span>
              )}
            />
          ))}
        </ChoiceGroup>
      )}

      {((option.type === 'size' && !files) || option.type === 'segmented') && (
        <ChoiceGroup
          label={option.label}
          className={option.type === 'size' ? (compact ? 'grid-cols-3' : 'grid-cols-3 sm:grid-cols-4') : 'grid-cols-2'}
        >
          {shown.map((v) => (
            <ChoiceCard
              key={v.id}
              size={phone ? 'md' : 'sm'}
              indicator="none"
              selected={value === v.id}
              onClick={() => onChange(v.id)}
              title={choiceLabel(option, v, unit)}
              description={showPrices && option.type === 'size' ? <span className="tabular-nums">{money(sizePrice(v))}</span> : undefined}
            />
          ))}
        </ChoiceGroup>
      )}

      {option.type === 'card' && (
        <ChoiceGroup label={option.label} className={cn(!compact && 'sm:grid-cols-2')}>
          {shown.map((v) => (
            <ChoiceCard
              key={v.id}
              size={small ? 'sm' : 'md'}
              indicator="none"
              selected={value === v.id}
              onClick={() => onChange(v.id)}
              title={choiceLabel(option, v, unit)}
              description={v.note}
              aside={showPrices ? <span className="text-12-r text-type-2">{extraLabel(extra(v))}</span> : undefined}
            />
          ))}
        </ChoiceGroup>
      )}

      {folds && (
        <Button
          variant="link"
          size="sm"
          iconPosition="right"
          icon={open ? CaretUp : CaretDown}
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
          className="mt-2 max-sm:min-h-10"
        >
          {open ? 'Show fewer' : `Show ${more} more`}
        </Button>
      )}
    </div>
  )
}
