import { useState } from 'react'
import { VariantPrices } from '../../photographer-dashboard/store/VariantPrices'
import { allVariants } from '../../lib/pricing'
import { productById } from './fixtures'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/store/VariantPrices.md?raw'
import { HIDE_THEME } from '../../../.storybook/theme'

/** The dashboard's Pricing tab: the price of every combination of a printed product's choices. */
function Controlled({ productId, prices: start }) {
  const base = productById[productId]
  const [prices, setPrices] = useState(start)
  const product = { ...base, pricing: 'variants', variantPrices: prices }
  return (
    <VariantPrices
      product={product}
      onChange={(key, n) => setPrices((p) => { const next = { ...p }; if (n == null) delete next[key]; else next[key] = n; return next })}
      onReset={() => setPrices({})}
    />
  )
}

const framed = productById['framed-print']
const someSet = Object.fromEntries(allVariants(framed).slice(0, 3).map(({ key }, i) => [key, 80 + i * 10]))

export default {
  title: 'Store/VariantPrices',
  component: VariantPrices,
  parameters: specDocs(spec),
  args: { productId: 'framed-print', prices: someSet },
  argTypes: { ...HIDE_THEME, productId: { control: 'select', options: ['framed-print', 'fine-art-print', 'canvas', 'metal'] }, prices: { control: false } },
  render: (args) => <Controlled key={args.productId} {...args} />,
  decorators: [(Story) => <div className="max-w-[400px] rounded-2xl border border-border bg-surface-1 px-5"><Story /></div>],
}

export const SomeSet = { name: 'Some prices set' }
export const NoneSet = { name: 'All at their starting price', args: { prices: {} } }
export const Phone = { name: 'Phone', globals: { viewport: { value: 'phone' } } }
