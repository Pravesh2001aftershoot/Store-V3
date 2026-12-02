import { useEffect, useState } from 'react'
import OptionGroup from '../../components/OptionGroup'
import { getOption } from '../../lib/pricing'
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
  argTypes: { option: { control: false }, onChange: { control: false }, value: { control: 'text' }, compact: { control: 'boolean' } },
  render: (args) => <Controlled key={args.option.id + args.option.label} {...args} />,
  decorators: [(Story) => <div className="max-w-[480px]"><Story /></div>],
}

export const Size = { name: 'Size tiles' }

export const Swatch = {
  name: 'Swatches (frame colour)',
  args: { option: opt('framed-print', 'frame'), value: 'natural-oak' },
}

export const SwatchWithPrice = {
  name: 'Swatch with added price',
  args: { option: opt('framed-print', 'frame'), value: 'walnut' },
}

export const GradientSwatch = {
  name: 'Swatch with gradient (canvas edge)',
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
  name: 'Cards',
  args: { option: opt('framed-print', 'glazing'), value: 'acrylic' },
}

export const CardSelectedDelta = {
  name: 'Cards, priced choice selected',
  args: { option: opt('framed-print', 'glazing'), value: 'museum' },
}

export const Files = {
  name: 'File versions (Digital Download)',
  args: { option: opt('digital-download', 'size'), value: 'original' },
}

export const FilesDiscounted = {
  name: 'File versions (Whole Gallery)',
  args: { option: opt('digital-gallery', 'size'), value: 'original' },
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
