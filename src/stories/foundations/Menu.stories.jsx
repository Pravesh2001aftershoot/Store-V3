import { DotsThree, Heart, PencilSimple, StackPlus, Trash } from '@phosphor-icons/react'
import { IconButton, Menu } from '../../components/ui'
import { specDocs } from '../../../.storybook/specDocs'
import menuSpec from '../../../design-system/components/primitives/Menu.md?raw'
import { PartTokens, TokenIntro } from './tokenTable'

const items = [
  { id: 'fav', icon: Heart, label: 'Favourites', onSelect: () => {} },
  { id: 'set', icon: StackPlus, label: 'New set', hint: '0 of 2 sets', onSelect: () => {} },
  { id: 'off', icon: Trash, label: 'Unavailable', disabled: true },
]

export default {
  title: 'Foundations/Menu',
  component: Menu,
  parameters: specDocs(menuSpec),
  args: { label: 'Add to', title: 'Add to', items, side: 'bottom', align: 'start', variant: 'outline', size: 'xl', disabled: false },
  argTypes: {
    side: { control: 'inline-radio', options: ['bottom', 'top'] },
    align: { control: 'inline-radio', options: ['start', 'end'] },
    variant: { control: 'select', options: ['outline', 'default', 'secondary', 'ghost'] },
    size: { control: 'inline-radio', options: ['xs', 'sm', 'md', 'lg', 'xl', '2xl'] },
    open: { control: 'boolean', description: 'Controlled: holds it open or shut. Leave unset for the trigger to toggle it.' },
    items: { control: false }, onOpenChange: { control: false },
  },
  render: (args) => (
    <div className={args.side === 'top' ? 'flex min-h-[260px] items-end p-6' : 'min-h-[260px] p-6'}>
      <Menu {...args} />
    </div>
  ),
}

export const Desktop = { name: 'Tablet and desktop (popover)' }

export const Open = {
  name: 'Open',
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(await canvas.findByRole('button', { name: /Add to/ }))
  },
}

export const Above = { name: 'Opens above (docked bars)', args: { side: 'top' }, play: Open.play }

const rowItems = [
  { label: 'Edit', icon: PencilSimple, onSelect: () => {} },
  { label: 'Duplicate', icon: StackPlus, onSelect: () => {} },
  null,
  { label: 'Delete', icon: Trash, danger: true, onSelect: () => {} },
]

/** Your own trigger (`trigger={({ open, toggle }) => …}`): a list row's ⋯. `null` draws a divider; `danger` is red. With a `header`: see Primitives/Dashboard menu. */
export const CustomTrigger = {
  name: 'Custom trigger, divider and danger item',
  render: () => (
    <div className="flex min-h-[260px] justify-end p-6">
      <Menu
        title="Album options"
        align="end"
        items={rowItems}
        trigger={({ open, toggle }) => <IconButton variant="ghost" size="sm" icon={DotsThree} label="Album options" aria-expanded={open} onClick={toggle} />}
      />
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(await canvas.findByRole('button', { name: 'Album options' }))
  },
}

export const Phone = {
  name: 'Phone (bottom sheet)',
  globals: { viewport: { value: 'phone' } },
}

/** The L1 menu tokens: the popover and its items per state. A disabled item's label, icon and hint take `text-menu-item-disabled`. */
export const Tokens = {
  name: 'Tokens (L1)',
  render: () => (
    <div className="space-y-4">
      <TokenIntro><code>--ui--{'{surface|text|border}'}-menu[-{'{part}'}][-{'{state}'}]</code>. On phones the items open in the BottomSheet (see Select › Tokens).</TokenIntro>
      <PartTokens
        groups={[
          ['popover', ['surface-menu', 'border-menu', 'surface-menu-divider']],
          ['item', ['surface-menu-item', 'surface-menu-item-hover', 'surface-menu-item-active', 'surface-menu-item-focus', 'text-menu-item', 'text-menu-item-danger', 'text-menu-hint', 'text-menu-item-disabled']],
          ['item icon', ['text-menu-icon', 'text-menu-icon-active']],
        ]}
      />
    </div>
  ),
}

/** `open` set: held open from outside, e.g. the dashboard feature tour showing the account menu. */
export const HeldOpen = {
  name: 'Held open (controlled)',
  args: { open: true },
}
