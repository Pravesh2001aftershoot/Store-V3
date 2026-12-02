import { useState } from 'react'
import { Checkbox } from '../../components/ui'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/primitives/Checkbox.md?raw'

function Row({ label, hint, start = false, disabled }) {
  const [on, setOn] = useState(start)
  return (
    <button role="checkbox" aria-checked={on} disabled={disabled} onClick={() => setOn(!on)}
      className="flex w-full items-start gap-3 rounded-xl px-2 py-2 text-left outline-none transition hover:bg-surface-2 focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-40">
      <Checkbox checked={on} className="mt-0.5" />
      <span><span className="block text-14-m text-type-0">{label}</span>{hint && <span className="block text-12-r text-type-2">{hint}</span>}</span>
    </button>
  )
}

export default {
  title: 'Foundations/Checkbox',
  component: Checkbox,
  parameters: specDocs(spec),
  args: { checked: true },
}

export const Playground = {}
export const States = {
  render: () => (
    <div className="flex items-center gap-4">
      <Checkbox checked={false} /><Checkbox checked /><span className="opacity-40"><Checkbox checked={false} /></span><span className="opacity-40"><Checkbox checked /></span>
      <span className="text-12-r text-type-2">off · on · disabled off · disabled on</span>
    </div>
  ),
}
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
