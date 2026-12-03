import { useState } from 'react'
import { PricingMode, VariantPrices } from '../../photographer-dashboard/store/VariantPrices'
import { allVariants } from '../../lib/pricing'
import { productById } from './fixtures'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/store/VariantPrices.md?raw'

/** The dashboard's Options tab end: the Pricing switch and, by variant, the price of each combination. */
function Controlled({ productId, mode: startMode, prices: start }) {
  const base = productById[productId]
  const [mode, setMode] = useState(startMode)
  const [prices, setPrices] = useState(start)
  const product = { ...base, pricing: mode, variantPrices: mode === 'variants' ? prices : undefined }
  return (
    <>
      <PricingMode product={product} mode={mode} onChange={setMode} />
      <VariantPrices
        product={product}
        onChange={(key, n) => setPrices((p) => { const next = { ...p }; if (n == null) delete next[key]; else next[key] = n; return next })}
        onReset={() => setPrices({})}
      />
    </>
  )
}

const framed = productById['framed-print']
const someSet = Object.fromEntries(allVariants(framed).slice(0, 3).map(({ key }, i) => [key, 80 + i * 10]))

export default {
  title: 'Store/VariantPrices',
  component: VariantPrices,
  parameters: specDocs(spec),
  args: { productId: 'framed-print', mode: 'variants', prices: someSet },
  argTypes: { productId: { control: 'select', options: ['framed-print', 'fine-art-print', 'canvas', 'metal'] }, mode: { control: 'inline-radio', options: ['options', 'variants'] }, prices: { control: false } },
  render: (args) => <Controlled key={args.productId + args.mode} {...args} />,
  decorators: [(Story) => <div className="max-w-[400px] rounded-2xl border border-border bg-surface-1 px-5"><Story /></div>],
}

export const ByVariant = { name: 'By variant, some prices set' }
export const AllByOption = { name: 'By variant, none set yet', args: { prices: {} } }
export const ByOption = { name: 'By option (list hidden)', args: { mode: 'options', prices: {} } }
export const Phone = { name: 'Phone', globals: { viewport: { value: 'phone' } } }
