import { CreditCard, Storefront, UserCircleGear } from '@phosphor-icons/react'
import { AccountButton, Menu } from '../../components/ui'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/primitives/AccountButton.md?raw'

export default {
  title: 'Foundations/AccountButton',
  component: AccountButton,
  parameters: specDocs(spec),
  args: { name: 'Esteban Gill', initials: 'EG', compact: false, open: false, current: false },
  decorators: [(Story) => <div className="w-[248px] p-3"><Story /></div>],
}

/** Every prop is a control. */
export const Playground = {}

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
        items={[
          { label: 'Profile settings', icon: UserCircleGear, onSelect: () => {} },
          { label: 'Store', icon: Storefront, onSelect: () => {} },
          { label: 'Billing', icon: CreditCard, onSelect: () => {} },
        ]}
        trigger={({ open, toggle }) => <AccountButton {...args} open={open} onClick={toggle} aria-haspopup="menu" aria-expanded={open} />}
      />
    </div>
  ),
}
