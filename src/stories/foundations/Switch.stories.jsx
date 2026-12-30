import { useState } from 'react'
import { specDocs } from '../../../.storybook/specDocs'
import { PartTokens, TokenIntro } from './tokenTable'
import spec from '../../../design-system/components/primitives/Switch.md?raw'
import { Switch } from '../../components/ui'

function Controlled(args) {
  const [checked, setChecked] = useState(args.checked)
  return <Switch {...args} checked={checked} onChange={setChecked} />
}

export default {
  title: 'Foundations/Switch',
  component: Switch,
  parameters: specDocs(spec),
  args: { checked: true, label: 'Show logo', disabled: false },
  argTypes: { onChange: { control: false } },
  render: (args) => <Controlled {...args} />,
}

export const On = {}
export const Off = { args: { checked: false } }
export const DisabledOn = { name: 'Disabled, on', args: { disabled: true } }
export const DisabledOff = { name: 'Disabled, off', args: { checked: false, disabled: true } }

export const InARow = {
  name: 'In a toggle row',
  render: () => {
    const Row = ({ label, hint, start }) => {
      const [on, setOn] = useState(start)
      return (
        <div className="flex items-start justify-between gap-4 py-3">
          <div>
            <p className="text-14-m text-type-0">{label}</p>
            {hint && <p className="mt-0.5 text-12-r text-type-2">{hint}</p>}
          </div>
          <Switch checked={on} onChange={setOn} label={label} />
        </div>
      )
    }
    return (
      <div className="max-w-[360px] divide-y divide-border rounded-2xl border border-border bg-surface-1 px-5">
        <Row label="Different layout for each set" start={false} />
        <Row label="Match the cover’s title" hint="Use the cover title’s font, weight, size and alignment" start />
      </div>
    )
  },
}

/** The L1 switch tokens: track off and on, the knob, and the keyboard focus outline. */
export const Tokens = {
  name: 'Tokens (L1)',
  render: () => (
    <div className="space-y-4">
      <TokenIntro><code>--ui--{'{surface|border}'}-switch[-{'{part|state}'}]</code>. Disabled swaps the track and knob to their solid <code>-disabled</code> tokens.</TokenIntro>
      <PartTokens
        groups={[
          ['track', ['surface-switch', 'surface-switch-checked', 'surface-switch-disabled', 'surface-switch-checked-disabled']],
          ['knob', ['surface-switch-thumb', 'surface-switch-thumb-checked', 'surface-switch-thumb-disabled', 'surface-switch-thumb-checked-disabled']],
          ['focus', ['border-switch-focus']],
        ]}
      />
    </div>
  ),
}
