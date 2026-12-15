import { CreditCard, Storefront, UserCircleGear } from '@phosphor-icons/react'
import { AccountButton, Avatar, Menu } from '../../components/ui'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/primitives/AccountButton.md?raw'

export default {
  title: 'Foundations/AccountButton',
  component: AccountButton,
  parameters: specDocs(spec),
  args: { name: 'Esteban Gill', initials: 'EG', compact: false, open: false, current: false },
  decorators: [(Story) => <div className="w-[248px] p-3"><Story /></div>],
}

const ITEMS = [
  { label: 'Profile settings', icon: UserCircleGear, onSelect: () => {} },
  { label: 'Store', icon: Storefront, onSelect: () => {} },
  { label: 'Billing', icon: CreditCard, onSelect: () => {} },
]

/**
 * The dashboard sidebar's account menu, working: the button opens a `Menu` below it with the avatar, name and
 * sign-in email on top, then Profile settings, Store and Billing. It starts open; click the button, outside or
 * press Esc to close it. On phones the menu is a bottom sheet. `name`, `initials`, `compact` and `current` are
 * controls; `open` follows the menu.
 */
export const Playground = {
  args: { open: undefined },
  argTypes: { open: { control: false } },
  parameters: { docs: { story: { height: '340px', autoplay: true } } },
  render: (args) => (
    <div className="min-h-[300px]">
      <Menu
        title="Account"
        side="bottom"
        className={args.compact ? undefined : 'w-full'}
        header={
          <div className="flex flex-col items-start gap-2.5">
            <Avatar initials={args.initials} name={args.name} size="lg" tone="dark" />
            <div className="w-full min-w-0">
              <p className="truncate text-14-m text-type-0">{args.name}</p>
              <p className="truncate text-12-r text-type-2">{`${(args.name || 'studio').toLowerCase().replace(/[^a-z0-9]/g, '')}@aftershoot.com`}</p>
            </div>
          </div>
        }
        items={ITEMS}
        trigger={({ open, toggle }) => (
          <div className={args.compact ? 'w-[56px]' : undefined}>
            <AccountButton {...args} open={open} onClick={toggle} aria-haspopup="menu" aria-expanded={open} />
          </div>
        )}
      />
    </div>
  ),
  // Open the menu on load, so the story shows how it works.
  play: async ({ canvasElement }) => {
    canvasElement.querySelector('button[aria-haspopup="menu"]')?.click()
  },
}

/** Default, open (caret turned), current (on the account pages) and compact (an icon rail, with its tooltip). */
export const States = {
  render: (args) => (
    <div className="space-y-2">
      <AccountButton {...args} />
      <AccountButton {...args} open />
      <AccountButton {...args} current />
      <div className="w-[56px]"><AccountButton {...args} compact /></div>
    </div>
  ),
}

/** As the trigger of the account `Menu`. */
export const InAMenu = {
  name: 'Opening the account menu',
  render: (args) => (
    <div className="flex min-h-[300px] items-end">
      <Menu
        title="Account"
        side="top"
        className="w-full"
        items={ITEMS}
        trigger={({ open, toggle }) => <AccountButton {...args} open={open} onClick={toggle} aria-haspopup="menu" aria-expanded={open} />}
      />
    </div>
  ),
}
