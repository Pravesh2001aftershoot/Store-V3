import { useEffect, useState } from 'react'
import OptionGroup from '../../components/OptionGroup'
import { allVariants, choicePrices, defaultVariant, getOption } from '../../lib/pricing'
import { productById } from './fixtures'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/store/OptionGroup.md?raw'

const opt = (productId, optionId) => getOption(productById[productId], optionId)

function Controlled(args) {
  const [value, setValue] = useState(args.value)
  useEffect(() => setValue(args.value), [args.value])
  return <OptionGroup {...args} value={value} onChange={setValue} />
}

export default {
  title: 'Store/OptionGroup',
  component: OptionGroup,
  parameters: specDocs(spec),
  args: { option: opt('framed-print', 'size'), value: '11x14', compact: false },
  argTypes: { option: { control: false }, onChange: { control: false }, prices: { control: false }, value: { control: 'text' }, compact: { control: 'boolean' }, showPrices: { control: 'boolean' } },
  render: (args) => <Controlled key={args.option.id + args.option.label} {...args} />,
  decorators: [(Story) => <div className="max-w-[480px]"><Story /></div>],
}

export const Size = { name: 'Size' }

export const Swatch = {
  name: 'Swatch option (frame colour, name only)',
  args: { option: opt('framed-print', 'frame'), value: 'natural-oak' },
}

export const SwatchWithPrice = {
  name: 'Swatch with added price',
  args: { option: opt('framed-print', 'frame'), value: 'walnut' },
}

export const GradientSwatch = {
  name: 'Swatch option (canvas edge)',
  args: { option: opt('canvas', 'edge'), value: 'mirror' },
}

export const Segmented = {
  args: { option: opt('framed-print', 'mat'), value: 'none' },
}

export const SegmentedSelectedDelta = {
  name: 'Segmented, priced choice selected',
  args: { option: opt('framed-print', 'mat'), value: 'white' },
}

export const Card = {
  name: 'Card option',
  args: { option: opt('framed-print', 'glazing'), value: 'acrylic' },
}

export const CardSelectedDelta = {
  name: 'Cards, priced choice selected',
  args: { option: opt('framed-print', 'glazing'), value: 'museum' },
}

// Framed Print priced by variant: Walnut costs more on 11 × 14 than its add-on says.
const byVariant = (() => {
  const p = productById['framed-print']
  const prices = Object.fromEntries(allVariants(p).filter(({ variant }) => variant.frame === 'walnut').map(({ key, variant }) => [key, variant.size === '11x14' ? 140 : 99]))
  return { ...p, pricing: 'variants', variantPrices: prices }
})()
const variantArgs = (optionId, value, others = {}) => {
  const variant = defaultVariant(byVariant, { ...others, [optionId]: value })
  return { option: getOption(byVariant, optionId), value, prices: choicePrices(byVariant, variant, optionId) }
}

export const VariantSizes = {
  name: 'Priced by variant: sizes',
  args: variantArgs('size', '11x14'),
}

export const VariantCards = {
  name: 'Priced by variant: cards show the difference (Walnut chosen)',
  args: variantArgs('glazing', 'acrylic', { frame: 'walnut' }),
}

export const Files = {
  name: 'File versions (Digital Download)',
  args: { option: opt('digital-download', 'size'), value: 'original' },
}

export const FilesDiscounted = {
  name: 'File versions (Whole Gallery)',
  args: { option: opt('digital-gallery', 'size'), value: 'original' },
}

/** How the store uses it (product page, Quick buy, Builder): no prices on any choice; the screen shows one price for the whole combination. */
export const NoPrices = {
  name: 'Without prices (store screens)',
  render: () => (
    <div className="space-y-7">
      <Controlled option={opt('framed-print', 'size')} value="11x14" showPrices={false} />
      <Controlled option={opt('framed-print', 'frame')} value="walnut" showPrices={false} />
      <Controlled option={opt('framed-print', 'mat')} value="white" showPrices={false} />
      <Controlled option={opt('framed-print', 'glazing')} value="museum" showPrices={false} />
      <Controlled option={opt('digital-download', 'size')} value="original" showPrices={false} />
    </div>
  ),
}

export const Compact = {
  name: 'Compact (side panels)',
  render: () => (
    <div className="max-w-[340px] space-y-5">
      <Controlled option={opt('fine-art-print', 'size')} value="8x10" compact />
      <Controlled option={opt('framed-print', 'frame')} value="black-oak" compact />
      <Controlled option={opt('canvas', 'depth')} value="gallery" compact />
      <Controlled option={opt('fine-art-print', 'paper')} value="lustre" compact />
    </div>
  ),
}

export const Phone = {
  name: 'Phone',
  globals: { viewport: { value: 'phone' } },
  render: () => (
    <div className="space-y-5">
      <Controlled option={opt('fine-art-print', 'size')} value="8x10" />
      <Controlled option={opt('framed-print', 'mat')} value="none" />
      <Controlled option={opt('framed-print', 'glazing')} value="acrylic" />
      <Controlled option={opt('digital-download', 'size')} value="original" />
    </div>
  ),
}

// A print with every size the photographer can add (10), and a paper option with 8 choices.
const manySizes = {
  id: 'size', label: 'Size', type: 'size',
  values: ['5x7', '8x10', '11x14', '12x18', '16x20', '20x24', '20x30', '24x36', '30x40', '40x60'].map((id, i) => ({ id, label: id.replace('x', ' × '), price: 18 + i * 14 })),
}
const manyPapers = {
  id: 'paper', label: 'Paper', type: 'card',
  values: ['Lustre', 'Matte', 'Glossy', 'Metallic', 'Pearl', 'Cotton rag', 'Baryta', 'Watercolour'].map((label, i) => ({ id: label.toLowerCase().replace(' ', '-'), label, note: i ? 'Archival, 300gsm' : 'Our standard paper', delta: i * 6 })),
}

/** Long lists scroll: the list is at most 288px tall, the chosen row is scrolled into view. */
export const ManyChoices = {
  name: 'Many choices (scrolls)',
  render: () => (
    <div className="space-y-7">
      <Controlled option={manySizes} value="11x14" />
      <Controlled option={manySizes} value="30x40" />
      <Controlled option={manyPapers} value="lustre" />
    </div>
  ),
}
