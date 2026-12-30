import { useState } from 'react'
import { Plus } from '@phosphor-icons/react'
import { Select } from '../../components/ui'
import { SELECT_CORNER_NAMES, SELECT_SIZE_NAMES, SELECT_VARIANT_NAMES } from '../../components/ui/Select'
import { specDocs } from '../../../.storybook/specDocs'
import selectSpec from '../../../design-system/components/primitives/Select.md?raw'
import { PartTokens, TokenIntro } from './tokenTable'

const options = [
  { value: 'featured', label: 'Featured' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
  { value: 'newest', label: 'Newest' },
]

function Controlled(args) {
  const [value, setValue] = useState(args.value)
  return <Select {...args} value={value} onChange={setValue} />
}

export default {
  title: 'Foundations/Select',
  component: Select,
  parameters: specDocs(selectSpec),
  args: { options, value: 'featured', label: 'Sort by', size: 'md', corner: 'pill', variant: 'outline' },
  argTypes: {
    value: { control: 'select', options: options.map((o) => o.value) },
    size: { control: 'inline-radio', options: SELECT_SIZE_NAMES },
    corner: { control: 'inline-radio', options: SELECT_CORNER_NAMES },
    variant: { control: 'inline-radio', options: SELECT_VARIANT_NAMES },
    onChange: { control: false },
  },
  render: (args) => <Controlled {...args} />,
}

export const Desktop = {
  name: 'Tablet and desktop (popover list)',
}

const manyOptions = Array.from({ length: 24 }, (_, i) => ({ value: `opt-${i + 1}`, label: `Option ${i + 1}` }))

/** Long lists: the list is at most 288px tall (60% of the screen in the phone sheet) and scrolls; the chosen row is scrolled into view. */
export const LongList = {
  name: 'Long list (scrolls at 288px)',
  args: { options: manyOptions, value: 'opt-12', label: 'Option', placeholder: 'Choose' },
  argTypes: { value: { control: 'text' } },
}

/** Sizes, corners and variants. Client sort controls use the defaults; dashboard forms and rows use `rounded`. */
export const Looks = {
  name: 'Sizes, corners and variants',
  render: () => (
    <div className="grid max-w-[720px] gap-4 sm:grid-cols-3">
      {[
        ['md · pill · outline', { size: 'md' }],
        ['sm · pill · outline', { size: 'sm' }],
        ['md · pill · muted', { variant: 'muted' }],
        ['sm · rounded · subtle', { size: 'sm', corner: 'rounded', variant: 'subtle' }],
        ['sm · pill · muted', { size: 'sm', variant: 'muted' }],
        ['lg · rounded · outline', { size: 'lg', corner: 'rounded' }],
        ['md · sharp · outline', { corner: 'sharp' }],
        ['md · rounded · outline', { corner: 'rounded' }],
      ].map(([name, p]) => (
        <div key={name} className="space-y-1.5">
          <p className="text-12-r text-type-2">{name}</p>
          <Controlled options={options} value="featured" label={name} className="w-full" {...p} />
        </div>
      ))}
      <div className="space-y-1.5">
        <p className="text-12-r text-type-2">placeholder</p>
        <Controlled options={options} value="" label="Placeholder" placeholder="Choose an order" size="lg" corner="rounded" className="w-full" />
      </div>
    </div>
  ),
}

/** An action row at the top of the list (`action`), above a divider: picking it runs the action and keeps the value. The dashboard's Settings preset dropdown uses it for "New preset". */
export const WithAction = {
  name: 'With an action row',
  args: { label: 'Settings preset', value: 'standard', options: [{ value: 'standard', label: 'Standard · Default' }, { value: 'weddings', label: 'Weddings' }], action: { label: 'New preset', icon: Plus, onClick: () => {} }, className: 'w-[280px]' },
  argTypes: { value: { control: 'select', options: ['standard', 'weddings'] } },
}

export const Phone = {
  name: 'Phone (bottom sheet)',
  globals: { viewport: { value: 'phone' } },
}

/** The L1 select tokens: the trigger, the phone sheet's options per state, and the BottomSheet. */
export const Tokens = {
  name: 'Tokens (L1)',
  render: () => (
    <div className="space-y-4">
      <TokenIntro><code>--ui--{'{surface|text|border}'}-select[-{'{part}'}][-{'{state}'}]</code> and <code>--ui--*-sheet-*</code>. The sheet's close button is an <code>IconButton</code> (<code>ghost</code>), so it uses the IconButton tokens.</TokenIntro>
      <PartTokens
        groups={[
          ['trigger', ['surface-select', 'surface-select-muted', 'surface-select-subtle', 'border-select', 'border-select-muted', 'border-select-hover', 'border-select-focus', 'text-select', 'text-select-placeholder', 'text-select-caret']],
          ['option (phone sheet)', ['surface-select-option', 'surface-select-option-hover', 'surface-select-option-active', 'surface-select-option-focus', 'text-select-option', 'text-select-option-selected', 'text-select-option-disabled']],
          ['action row (action prop)', ['surface-select-action', 'surface-select-action-hover', 'surface-select-action-active', 'surface-select-action-focus', 'text-select-action', 'border-select-divider']],
          ['BottomSheet', ['surface-sheet', 'surface-sheet-backdrop', 'surface-sheet-handle', 'text-sheet-title']],
        ]}
      />
    </div>
  ),
}
