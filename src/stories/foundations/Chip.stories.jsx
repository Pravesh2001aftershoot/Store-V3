import { useState } from 'react'
import { Chip } from '../../components/ui'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/primitives/Chip.md?raw'

const categories = ['Prints', 'Frames', 'Canvas', 'Albums', 'Digital']

function Row({ size, items = categories }) {
  const [value, setValue] = useState(items[0])
  return (
    <div role="group" aria-label="Categories" className="no-scrollbar flex gap-1.5 overflow-x-auto">
      {items.map((c) => <Chip key={c} size={size} selected={c === value} onClick={() => setValue(c)}>{c}</Chip>)}
    </div>
  )
}

export default {
  title: 'Foundations/Chip',
  component: Chip,
  parameters: specDocs(spec),
  args: { children: 'Prints', selected: false, size: 'md', disabled: false },
  argTypes: { size: { control: 'inline-radio', options: ['sm', 'md'] } },
}

export const Playground = {}
export const Selected = { args: { selected: true } }
export const Disabled = { args: { disabled: true } }
export const Sizes = {
  name: 'Sizes (S · M)',
  render: () => (
    <div className="space-y-3">
      <div className="flex items-center gap-2"><Chip size="sm">All</Chip><Chip size="sm" selected>Golden Hour</Chip><span className="text-12-r text-type-2">S · 32px · 12-M</span></div>
      <div className="flex items-center gap-2"><Chip size="md">Prints</Chip><Chip size="md" selected>Frames</Chip><span className="text-12-r text-type-2">M · 36px · 13-M</span></div>
    </div>
  ),
}
export const ChipRow = { name: 'Row (pick one)', render: () => <Row size="md" /> }
export const FilterRow = { name: 'Filter row (S)', render: () => <Row size="sm" items={['All', 'Golden Hour', 'Portraits', 'Details', 'Adventures']} /> }

// L1 chip tokens: --ui--{surface|text|border}-{chip|chip-selected}[-{state}] (src/index.css).
const TOKEN_STATES = ['', 'hover', 'active', 'focus', 'disabled']

function TokenCell({ name }) {
  return (
    <div className="flex items-center gap-1.5">
      <span className="h-4 w-4 shrink-0 rounded-sm border border-focus-halo-strong bg-[conic-gradient(var(--surface-2)_25%,var(--surface-1)_0_50%,var(--surface-2)_0_75%,var(--surface-1)_0)] bg-[length:8px_8px]">
        <span className="block h-full w-full rounded-sm" style={{ background: `var(${name})` }} />
      </span>
      <code className="truncate text-11-r text-type-2">{name.replace('--ui--', '')}</code>
    </div>
  )
}

/** The L1 tokens behind both chip looks and every state. The checker shows transparency. */
export const Tokens = {
  name: 'Tokens (L1)',
  render: () => (
    <div className="space-y-6">
      <p className="max-w-[720px] text-13-r text-type-2">
        <code>--ui--{'{surface|text|border}'}-{'{chip|chip-selected}'}[-{'{state}'}]</code>. Active keeps the hover colour, focus equals default with <code>border-*-focus</code> as the focus ring, disabled uses the shared disabled greys (grey-500-40 text, grey-600-40 / grey-200-20 fills).
      </p>
      {[['chip', false], ['chip-selected', true]].map(([name, selected]) => (
        <section key={name} className="space-y-2">
          <div className="flex items-center gap-3">
            <Chip selected={selected}>Wall art</Chip>
            <span className="text-12-r text-type-3">{selected ? 'selected' : 'default'}</span>
          </div>
          <div className="overflow-x-auto rounded-xl border border-border bg-surface-1">
            <table className="w-full min-w-[760px] text-left">
              <thead>
                <tr className="border-b border-border text-11-sb uppercase text-type-2">
                  <th className="w-20 px-3 py-2">Role</th>
                  {TOKEN_STATES.map((st) => <th key={st} className="px-3 py-2">{st || 'default'}</th>)}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {['surface', 'text', 'border'].map((role) => (
                  <tr key={role}>
                    <td className="px-3 py-2 text-12-m text-type-0">{role}</td>
                    {TOKEN_STATES.map((st) => <td key={st} className="px-3 py-2"><TokenCell name={`--ui--${role}-${name}${st ? `-${st}` : ''}`} /></td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ))}
    </div>
  ),
}
