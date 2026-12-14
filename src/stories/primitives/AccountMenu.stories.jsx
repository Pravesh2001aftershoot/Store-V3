import { CreditCard, Storefront, UserCircleGear } from '@phosphor-icons/react'
import { Menu } from '../../components/ui'
import { Avatar } from '../../components/ui'

// The shared `Menu` with a custom `trigger` and a `header`: the account menu on the sidebar's profile row. A popover
// (264px wide) on tablet and desktop, a bottom sheet titled "Account" on phones.

const items = [
  { label: 'Profile settings', icon: UserCircleGear, onSelect: () => {} },
  { label: 'Store', icon: Storefront, onSelect: () => {} },
  { label: 'Billing', icon: CreditCard, onSelect: () => {} },
]

const header = (
  <div className="flex flex-col items-start gap-2.5">
    <Avatar initials="EG" size="lg" tone="dark" />
    <div className="w-full min-w-0">
      <p className="truncate text-14-m text-type-0">Esteban Gill</p>
      <p className="truncate text-12-r text-type-2">estebangill@aftershoot.com</p>
    </div>
  </div>
)

export default {
  title: 'Primitives/Dashboard menu',
  component: Menu,
  args: { title: 'Account', side: 'top', align: 'start' },
  argTypes: { side: { control: 'inline-radio', options: ['bottom', 'top'] }, align: { control: 'inline-radio', options: ['start', 'end'] } },
  render: (args) => (
    <div className={args.side === 'top' ? 'flex min-h-[360px] w-[248px] items-end p-3' : 'min-h-[360px] w-[248px] p-3'}>
      <Menu
        {...args}
        className="w-full"
        header={header}
        items={items}
        trigger={({ open, toggle }) => (
          <button type="button" onClick={toggle} aria-haspopup="menu" aria-expanded={open} className="flex w-full items-center gap-2.5 rounded-lg p-2 text-left hover:bg-surface-2-60">
            <Avatar initials="EG" size="sm" tone="dark" />
            <span className="min-w-0 flex-1 truncate text-13-m text-type-0">Esteban Gill</span>
          </button>
        )}
      />
    </div>
  ),
}

export const AccountMenu = {
  name: 'Account menu (with header)',
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(await canvas.findByRole('button', { name: /Esteban Gill/ }))
  },
}

export const Phone = { name: 'Phone (bottom sheet)', globals: { viewport: { value: 'phone' } } }

export const Avatars = {
  name: 'Avatar sizes',
  render: () => (
    <div className="flex items-end gap-4 p-6">
      <Avatar initials="EG" size="sm" tone="dark" />
      <Avatar initials="EG" size="lg" tone="dark" />
      <Avatar initials="EG" size="xl" tone="dark" />
    </div>
  ),
}
