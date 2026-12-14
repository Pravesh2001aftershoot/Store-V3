import { useState } from 'react'
import { Button, Progress, StepProgress, PROGRESS_SIZES } from '../../components/ui'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/primitives/Progress.md?raw'
import { PartTokens, TokenIntro } from './tokenTable'

const STEPS = ['Product', 'Size & finish', 'Crop', 'Added to cart']

export default {
  title: 'Foundations/Progress',
  component: Progress,
  parameters: specDocs(spec),
  args: { value: 40, max: 100, size: 'md', label: 'Uploading' },
  argTypes: { size: { control: 'inline-radio', options: PROGRESS_SIZES }, value: { control: { type: 'range', min: 0, max: 100 } } },
  decorators: [(Story) => <div className="max-w-[420px]"><Story /></div>],
}

export const Playground = {}
export const Sizes = {
  name: 'Sizes (S · M · L)',
  render: () => (
    <div className="space-y-4">
      {PROGRESS_SIZES.map((s, i) => (
        <div key={s} className="space-y-1.5"><span className="text-12-r text-type-2">{s} · {[2, 4, 6][i]}px</span><Progress size={s} value={60} label={`Progress ${s}`} /></div>
      ))}
    </div>
  ),
}
export const Empty = { args: { value: 0 } }
export const Complete = { args: { value: 100 } }

/** QuickBuy's header: one bar per step, filled up to the current one. Click through to see the fill animate. */
export const Steps = {
  name: 'StepProgress (QuickBuy steps)',
  render: function StepsDemo() {
    const [current, setCurrent] = useState(1)
    return (
      <div className="space-y-4">
        <StepProgress steps={STEPS} current={current} />
        <div className="flex gap-2">
          <Button size="sm" variant="outline" disabled={current === 0} onClick={() => setCurrent((c) => c - 1)}>Back</Button>
          <Button size="sm" disabled={current === STEPS.length - 1} onClick={() => setCurrent((c) => c + 1)}>Next</Button>
        </div>
      </div>
    )
  },
}
export const FileSteps = {
  name: 'StepProgress, three steps (files)',
  render: () => <StepProgress steps={['Product', 'Details', 'Added to cart']} current={1} />,
}
export const NoLabels = {
  name: 'StepProgress without labels',
  render: () => <StepProgress steps={STEPS} current={2} labels={false} size="sm" />,
}

export const Tokens = {
  name: 'Tokens (L1)',
  render: () => (
    <div className="space-y-4">
      <TokenIntro><code>--ui--{'{surface|text}'}-progress-*</code>. Not interactive, so there are no states.</TokenIntro>
      <PartTokens groups={[['bar', ['surface-progress-track', 'surface-progress-fill']], ['step labels', ['text-progress-label', 'text-progress-label-current']]]} />
    </div>
  ),
}
