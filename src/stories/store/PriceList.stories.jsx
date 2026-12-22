import { useState } from 'react'
import { PriceList } from '../../photographer-dashboard/store/VariantPrices'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/store/VariantPrices.md?raw'
import { HIDE_THEME } from '../../../.storybook/theme'

/** A list of prices: a digital product's Price section (sizes, or add-ons with `+$`). */
function Controlled({ items: start, prefix }) {
  const [items, setItems] = useState(start)
  return (
    <PriceList
      items={items}
      prefix={prefix}
      onChange={(id, n) => setItems((l) => l.map((v) => (v.id === id ? { ...v, value: n ?? v.original ?? 0 } : v)))}
    />
  )
}

const sizes = [
  { id: 's1', label: '8 × 10"', value: 45, original: 45, hint: 'Lab Price $12.00' },
  { id: 's2', label: '11 × 14"', value: 70, original: 65, hint: 'Lab Price $18.00' },
  { id: 's3', label: '16 × 20"', value: 110 },
]
const frames = [
  { id: 'f1', label: 'Black', hex: '#1d1d1d', value: 0, original: 0 },
  { id: 'f2', label: 'Walnut', hex: '#5a3a25', value: 25, original: 20 },
  { id: 'f3', label: 'Natural oak', hex: '#c8a679', value: 15, original: 15, hint: 'Suggested $15.00' },
]

export default {
  title: 'Store/PriceList',
  component: PriceList,
  parameters: specDocs(spec),
  args: { items: sizes },
  argTypes: { ...HIDE_THEME, items: { control: false }, prefix: { control: 'inline-radio', options: [undefined, '+$'] } },
  render: (args) => <Controlled key={String(args.prefix)} {...args} />,
  decorators: [(Story) => <div className="max-w-[400px] rounded-2xl border border-border bg-surface-1 p-5"><Story /></div>],
}

export const SizePrices = { name: 'Size prices' }
export const AddOns = { name: 'Add-ons with swatches', args: { items: frames, prefix: '+$' } }
export const Phone = { name: 'Phone', globals: { viewport: { value: 'phone' } } }
