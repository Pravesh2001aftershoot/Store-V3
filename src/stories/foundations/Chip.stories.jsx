import { useState } from 'react'
import { Chip, CHIP_ICON_POSITIONS } from '../../components/ui'
import { iconControl } from './iconOptions'
import { Sparkle, X } from '@phosphor-icons/react'
import { CORNER_NAMES } from '../../components/ui/corners'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/primitives/Chip.md?raw'
import { PartTokens, StateTokens } from './tokenTable'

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
  args: { children: 'Prints', selected: false, size: 'md', corner: 'pill', disabled: false, showIcon: false, icon: 'Sparkle', iconPosition: 'left' },
  // `showIcon` is a story switch: the chip shows `icon` only when it's given.
  render: ({ showIcon, icon, ...args }) => <Chip {...args} icon={showIcon ? icon : undefined} />,
  argTypes: {
    size: { control: 'inline-radio', options: ['sm', 'md'] },
    corner: { control: 'inline-radio', options: CORNER_NAMES },
    showIcon: { control: 'boolean', name: 'show icon', description: 'Story switch: shows `icon` (off by default).' },
    icon: { ...iconControl(), if: { arg: 'showIcon' }, description: 'A Phosphor icon: 14px at `sm`, 16px at `md`.' },
    iconPosition: { control: 'inline-radio', options: CHIP_ICON_POSITIONS, if: { arg: 'showIcon' }, description: '`left` (before the label) or `right` (after the label and count).' },
  },
}

export const Playground = {}
export const Selected = { args: { selected: true } }
export const Disabled = { args: { disabled: true } }
/** `pill` (default), `rounded` (4px) or `sharp`, the same corners as Button. */
export const Corners = {
  render: () => (
    <div className="space-y-3">
      {CORNER_NAMES.map((c) => (
        <div key={c} className="flex items-center gap-2"><span className="w-20 text-12-r text-type-2">{c}</span><Chip corner={c} size="sm">All</Chip><Chip corner={c} size="sm" selected>Golden Hour</Chip><Chip corner={c}>Prints</Chip><Chip corner={c} selected count={12}>Frames</Chip></div>
      ))}
    </div>
  ),
}
export const Sizes = {
  name: 'Sizes (S · M)',
  render: () => (
    <div className="space-y-3">
      <div className="flex items-center gap-2"><Chip size="sm">All</Chip><Chip size="sm" selected>Golden Hour</Chip><span className="text-12-r text-type-2">S · 32px · 12-M</span></div>
      <div className="flex items-center gap-2"><Chip size="md">Prints</Chip><Chip size="md" selected>Frames</Chip><span className="text-12-r text-type-2">M · 36px · 13-M</span></div>
    </div>
  ),
}
/** `icon` with `iconPosition` `left` or `right`, at both sizes. */
export const WithIcon = {
  name: 'With an icon (left · right)',
  render: () => (
    <div className="space-y-3">
      {['sm', 'md'].map((sz) => (
        <div key={sz} className="flex items-center gap-2">
          <Chip size={sz} icon={Sparkle}>Favourites</Chip>
          <Chip size={sz} icon={Sparkle} selected>Favourites</Chip>
          <Chip size={sz} icon={X} iconPosition="right" selected>Golden Hour</Chip>
          <Chip size={sz} icon={X} iconPosition="right" count={12}>Portraits</Chip>
          <span className="text-12-r text-type-2">{sz}</span>
        </div>
      ))}
    </div>
  ),
}
export const WithCount = {
  name: 'With a count (dashboard filters)',
  render: () => (
    <div className="flex items-center gap-1.5"><Chip selected count={11}>All</Chip><Chip count={4}>Wall Art</Chip><Chip count={2}>Albums & Books</Chip></div>
  ),
}
export const ChipRow = { name: 'Row (pick one)', render: () => <Row size="md" /> }
export const FilterRow = { name: 'Filter row (S)', render: () => <Row size="sm" items={['All', 'Golden Hour', 'Portraits', 'Details', 'Adventures']} /> }

// L1 chip tokens: --ui--{surface|text|border}-{chip|chip-selected}[-{state}] (src/index.css).
/** The L1 tokens behind both chip looks and every state. The checker shows transparency. */
export const Tokens = {
  name: 'Tokens (L1)',
  render: () => (
    <div className="space-y-6">
      <p className="max-w-[720px] text-13-r text-type-2">
        <code>--ui--{'{surface|text|border}'}-{'{chip|chip-selected}'}[-{'{state}'}]</code>. Active keeps the hover colour, focus equals default with <code>border-*-focus</code> as the focus ring, disabled uses the shared disabled tokens (<code>type-disabled</code>, <code>surface-disabled</code> and their <code>-inverse</code> pairs). Each cell shows the token and the semantic token it points at.
      </p>
      {[['chip', false], ['chip-selected', true]].map(([name, selected]) => (
        <section key={name} className="space-y-2">
          <div className="flex items-center gap-3">
            <Chip selected={selected}>Wall art</Chip>
            <span className="text-12-r text-type-3">{selected ? 'selected' : 'default'}</span>
          </div>
          <StateTokens prefix={name} />
        </section>
      ))}
      <section className="space-y-2">
        <div className="flex items-center gap-3"><Chip count={4}>Wall art</Chip><Chip selected count={11}>All</Chip><span className="text-12-r text-type-3">count</span></div>
        <PartTokens groups={[['count', ['text-chip-count', 'text-chip-selected-count']]]} />
      </section>
    </div>
  ),
}
