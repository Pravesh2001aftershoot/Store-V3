import { useState } from 'react'
import { Stepper, STEPPER_SIZES, STEPPER_CORNERS } from '../../components/ui'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/primitives/Stepper.md?raw'
import { PartTokens, TokenIntro } from './tokenTable'

function Controlled(args) {
  const [value, setValue] = useState(args.value)
  return <Stepper {...args} value={value} onChange={setValue} />
}

export default {
  title: 'Foundations/Stepper',
  component: Stepper,
  parameters: specDocs(spec),
  args: { value: 1, min: 1, max: 20, step: 1, size: 'md', corner: 'pill', label: 'Quantity', disabled: false },
  argTypes: { size: { control: 'inline-radio', options: STEPPER_SIZES }, corner: { control: 'inline-radio', options: STEPPER_CORNERS }, onChange: { control: false } },
  render: (args) => <Controlled {...args} />,
}

export const Playground = {}
export const Sizes = {
  name: 'Sizes (S · M · L · XL)',
  render: () => (
    <div className="flex flex-wrap items-center gap-4">
      {STEPPER_SIZES.map((s, i) => (
        <div key={s} className="flex flex-col items-start gap-1.5"><span className="text-12-r text-type-2">{s} · {[38, 42, 46, 48][i]}px</span><Controlled size={s} value={2} min={1} max={20} /></div>
      ))}
    </div>
  ),
}
export const Corners = {
  render: () => (
    <div className="space-y-3">
      {STEPPER_CORNERS.map((c) => (
        <div key={c} className="flex items-center gap-3"><span className="w-20 text-12-r text-type-2">{c}</span><Controlled corner={c} value={3} min={1} max={20} /></div>
      ))}
    </div>
  ),
}
/** QuickBuy's Quantity row: label on the left, stepper on the right, 1–20. */
export const QuantityRow = {
  name: 'Quantity row (QuickBuy)',
  render: () => (
    <div className="flex max-w-[400px] items-center justify-between rounded-2xl border border-border bg-surface-1 p-5">
      <div>
        <p className="text-13-m text-type-0">Quantity</p>
        <p className="text-12-r text-type-2">Copies of this photo</p>
      </div>
      <Controlled value={1} min={1} max={20} label="Quantity" />
    </div>
  ),
}
export const AtMin = { name: 'At minimum (− off)', args: { value: 1 } }
export const AtMax = { name: 'At maximum (+ off)', args: { value: 20 } }
export const Disabled = { args: { disabled: true, value: 4 } }

export const Tokens = {
  name: 'Tokens (L1)',
  render: () => (
    <div className="space-y-4">
      <TokenIntro><code>--ui--{'{surface|text|border}'}-stepper-*</code> for the box and the value. − / + are ghost <code>IconButton</code>s and use their tokens.</TokenIntro>
      <PartTokens groups={[['box', ['surface-stepper', 'border-stepper', 'border-stepper-hover', 'border-stepper-focus', 'border-stepper-disabled']], ['value', ['text-stepper', 'text-stepper-disabled']]]} />
    </div>
  ),
}
