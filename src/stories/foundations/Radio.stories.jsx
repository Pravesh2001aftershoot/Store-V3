import { useState } from 'react'
import { Radio } from '../../components/ui'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/primitives/Radio.md?raw'
import { PartTokens, TokenIntro } from './tokenTable'

export default {
  title: 'Foundations/Radio',
  component: Radio,
  parameters: specDocs(spec),
  args: { checked: true, size: 'md' },
  argTypes: { size: { control: 'inline-radio', options: ['sm', 'md'] } },
}

export const Playground = {}
export const States = {
  render: () => (
    <div className="flex items-center gap-4">
      <Radio checked={false} /><Radio checked /><Radio checked={false} disabled /><Radio checked disabled />
      <span className="text-12-r text-type-2">off · on · disabled off · disabled on</span>
    </div>
  ),
}

export const Sizes = {
  name: 'Sizes (S · M)',
  render: () => (
    <div className="flex items-center gap-4">
      <Radio size="sm" checked /><Radio size="md" checked />
      <span className="text-12-r text-type-2">16px with an 8px dot · 20px with a 10px dot</span>
    </div>
  ),
}

export const InACard = {
  name: 'In a card (click to pick)',
  render: function RadioDemo() {
    const [v, setV] = useState('web')
    return (
      <div role="radiogroup" aria-label="Size" className="max-w-[360px] space-y-2">
        {[['web', 'Web size', 'For sharing online'], ['high', 'High res', 'For printing']].map(([id, l, h]) => (
          <button key={id} role="radio" aria-checked={v === id} onClick={() => setV(id)}
            className={'flex w-full items-center gap-3 rounded-xl border px-3.5 py-3 text-left outline-none transition focus-visible:ring-2 focus-visible:ring-ring ' + (v === id ? 'border-edge-0 bg-surface-2' : 'border-border hover:bg-surface-2')}>
            <span className="min-w-0 flex-1"><span className="block text-14-m text-type-0">{l}</span><span className="block text-12-r text-type-2">{h}</span></span>
            <Radio checked={v === id} />
          </button>
        ))}
      </div>
    )
  },
}

/** The L1 radio tokens. Visual only, like Checkbox. */
export const Tokens = {
  name: 'Tokens (L1)',
  render: () => (
    <div className="space-y-4">
      <TokenIntro><code>--ui--border-radio[-checked]</code> for the ring and <code>--ui--surface-radio-dot</code> for the dot.</TokenIntro>
      <div className="flex gap-3"><Radio checked={false} /><Radio checked /></div>
      <PartTokens groups={[['off', ['border-radio']], ['checked', ['border-radio-checked', 'surface-radio-dot']], ['disabled', ['border-radio-disabled', 'border-radio-checked-disabled', 'surface-radio-dot-disabled']]]} />
    </div>
  ),
}
