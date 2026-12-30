import { useState } from 'react'
import { MagnifyingGlassMinus, MagnifyingGlassPlus } from '@phosphor-icons/react'
import { Slider, SLIDER_SIZES } from '../../components/ui'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/primitives/Slider.md?raw'
import { PartTokens, TokenIntro } from './tokenTable'

function Controlled(args) {
  const [value, setValue] = useState(args.value)
  return <Slider {...args} value={value} onChange={setValue} />
}

export default {
  title: 'Foundations/Slider',
  component: Slider,
  parameters: specDocs(spec),
  args: { label: 'Discount', value: 15, min: 0, max: 50, step: 5, size: 'md', disabled: false, format: (v) => `${v}%` },
  argTypes: { size: { control: 'inline-radio', options: SLIDER_SIZES }, onChange: { control: false }, format: { control: false }, startIcon: { control: false }, endIcon: { control: false } },
  render: (args) => <Controlled {...args} />,
  decorators: [(Story) => <div className="max-w-[360px] rounded-2xl border border-border bg-surface-1 p-5"><Story /></div>],
}

export const Playground = {}
export const Sizes = {
  name: 'Sizes (S · M · L · XL)',
  render: () => (
    <div className="space-y-6">
      {SLIDER_SIZES.map((s, i) => <Controlled key={s} label={`${s} · thumb ${[16, 18, 22, 24][i]}px, track ${[4, 4, 6, 6][i]}px${s === 'xl' ? ', 40px tall hit area' : ''}`} size={s} value={40} min={0} max={100} format={(v) => `${v}%`} />)}
    </div>
  ),
}
/** QuickBuy crop zoom: − / + nudge the value by 10% either side of the track. */
export const WithNudgeIcons = {
  name: 'With − / + icons (crop zoom)',
  args: { label: 'Zoom', value: 1, min: 1, max: 3, step: 0.01, nudge: 0.1, format: (z) => `${Math.round(z * 100)}%`, startIcon: MagnifyingGlassMinus, startLabel: 'Zoom out', endIcon: MagnifyingGlassPlus, endLabel: 'Zoom in' },
}
export const Pixels = { args: { label: 'Margin', value: 48, min: 0, max: 120, step: 4, format: (v) => `${v}px` } }
export const AtMin = { name: 'At minimum', args: { value: 0 } }
export const AtMax = { name: 'At maximum', args: { value: 50 } }
export const Disabled = { args: { disabled: true } }
export const NoLabel = { name: 'No label', args: { label: undefined, 'aria-label': 'Discount' } }

/** The L1 slider tokens. States live in `.range` (src/index.css): hover darkens the thumb edge, focus adds a ring, disabled swaps the track, thumb and label row to their solid `-disabled` tokens. */
export const Tokens = {
  name: 'Tokens (L1)',
  render: () => (
    <div className="space-y-4">
      <TokenIntro><code>--ui--{'{surface|border|text}'}-slider-*</code>, read by <code>.range</code> in <code>src/index.css</code> and the label row.</TokenIntro>
      <PartTokens
        groups={[
          ['track', ['surface-slider-fill', 'surface-slider-fill-disabled', 'surface-slider-track', 'surface-slider-track-disabled']],
          ['thumb', ['surface-slider-thumb', 'surface-slider-thumb-disabled', 'border-slider-thumb', 'border-slider-thumb-hover', 'border-slider-thumb-disabled', 'border-slider-focus']],
          ['label', ['text-slider-label', 'text-slider-value', 'text-slider-label-disabled', 'text-slider-value-disabled']],
        ]}
      />
    </div>
  ),
}
