import { Heart, StackPlus, Trash } from '@phosphor-icons/react'
import { Menu } from '../../components/ui'
import { specDocs } from '../../../.storybook/specDocs'
import menuSpec from '../../../design-system/components/primitives/Menu.md?raw'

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

export const Phone = {
  name: 'Phone (bottom sheet)',
  globals: { viewport: { value: 'phone' } },
}
