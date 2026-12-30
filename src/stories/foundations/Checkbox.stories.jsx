import { useState } from 'react'
import { Checkbox, ChoiceCard } from '../../components/ui'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/primitives/Checkbox.md?raw'
import { PartTokens, TokenIntro } from './tokenTable'

// A checkbox row is a ChoiceCard (control="checkbox", variant="row"); the box inside it is this visual-only Checkbox.
function Row({ label, hint, start = false, disabled }) {
  const [on, setOn] = useState(start)
  return <ChoiceCard control="checkbox" variant="row" indicator="start" selected={on} onClick={() => setOn(!on)} title={label} description={hint} disabled={disabled} />
}

export default {
  title: 'Foundations/Checkbox',
  component: Checkbox,
  parameters: specDocs(spec),
  args: { checked: true, indeterminate: false },
  argTypes: { indeterminate: { control: 'boolean', description: 'Some but not all ticked: a dash, `aria-checked="mixed"`. Wins over `checked`.' } },
}

export const Playground = {}
export const States = {
  render: () => (
    <div className="flex items-center gap-4">
      <Checkbox checked={false} /><Checkbox checked /><Checkbox indeterminate /><Checkbox checked={false} disabled /><Checkbox checked disabled /><Checkbox indeterminate disabled />
      <span className="text-12-r text-type-2">off · on · indeterminate · disabled off · disabled on · disabled indeterminate</span>
    </div>
  ),
}
function Labelled({ label, start = false, disabled }) {
  const [on, setOn] = useState(start)
  return <Checkbox checked={on} onChange={setOn} disabled={disabled}>{label}</Checkbox>
}

export const WithLabel = {
  name: 'With a label (onChange)',
  render: () => (
    <div className="space-y-3">
      <Labelled label="Photo downloads" start />
      <Labelled label="Watermark web-size downloads" />
      <Labelled label="Video sharing" disabled />
    </div>
  ),
}
/** "Select all" over a list: indeterminate while some are ticked; clicking it ticks them all, clicking again clears them. */
function SelectAll() {
  const items = ['Golden Hour', 'Portraits', 'Details', 'Ceremony']
  const [on, setOn] = useState(['Portraits'])
  const all = on.length === items.length
  return (
    <div className="space-y-3">
      <Checkbox checked={all} indeterminate={on.length > 0 && !all} onChange={(v) => setOn(v ? items : [])}>Select all</Checkbox>
      <div className="space-y-3 pl-7">
        {items.map((it) => <Checkbox key={it} checked={on.includes(it)} onChange={(v) => setOn(v ? [...on, it] : on.filter((x) => x !== it))}>{it}</Checkbox>)}
      </div>
    </div>
  )
}
export const Indeterminate = { name: 'Indeterminate (select all)', render: () => <SelectAll /> }

export const InARow = {
  name: 'In a row (click to toggle)',
  render: () => (
    <div className="max-w-[400px]">
      <Row label="Remember my choice" hint="We’ll use this size next time" />
      <Row label="Golden Hour" hint="13 photos" start />
      <Row label="Hidden photos" hint="No photos" disabled />
    </div>
  ),
}

/** The L1 checkbox tokens: the box off, hovered and checked, plus the focus ring and the label when it has `onChange`. */
export const Tokens = {
  name: 'Tokens (L1)',
  render: () => (
    <div className="space-y-4">
      <TokenIntro><code>--ui--{'{surface|text|border}'}-checkbox[-{'{part}'}][-{'{state}'}]</code>. Hover and focus only apply when the Checkbox is a full control (<code>onChange</code>); the visual-only box takes its row's.</TokenIntro>
      <div className="flex gap-3"><Checkbox checked={false} /><Checkbox checked /></div>
      <PartTokens groups={[['off', ['surface-checkbox', 'border-checkbox', 'border-checkbox-hover', 'border-checkbox-focus']], ['checked', ['surface-checkbox-checked', 'border-checkbox-checked', 'text-checkbox-checked']], ['disabled', ['border-checkbox-disabled', 'surface-checkbox-checked-disabled', 'border-checkbox-checked-disabled']], ['label', ['text-checkbox-label', 'text-checkbox-label-checked', 'text-checkbox-label-disabled']]]} />
    </div>
  ),
}
