import { useState } from 'react'
import { CreditCard, SignOut, Storefront, UserCircleGear } from '@phosphor-icons/react'
import { AccountButton, Avatar, Button, Coachmark, Menu } from '../../components/ui'
import { HIDE_THEME } from '../../../.storybook/theme'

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
  argTypes: { ...HIDE_THEME, side: { control: 'inline-radio', options: ['bottom', 'top'] }, align: { control: 'inline-radio', options: ['start', 'end'] } },
  render: (args) => (
    <div className={args.side === 'top' ? 'flex min-h-[360px] w-[248px] items-end p-3' : 'min-h-[360px] w-[248px] p-3'}>
      <Menu
        {...args}
        className="w-full"
        header={header}
        items={items}
        trigger={({ open, toggle }) => (
          <AccountButton name="Esteban Gill" initials="EG" open={open} onClick={toggle} aria-haspopup="menu" aria-expanded={open} />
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

// The feature tour's way into Account (FeatureTour.jsx, steps 5 and 6 of 9): the coachmark points at the
// account button, then Next holds the menu open (`open`) and the spotlight moves to it.
const TOUR = [
  { target: '[data-story-tour="account-button"]', title: 'Your account', body: 'Your profile, store and billing settings are in the menu under your name.' },
  { target: '[role="menu"][aria-label="Account"]', title: 'Account settings', body: 'Profile settings, Store and Billing each open a tab of your account. Sign out is here too.' },
]

function TourSteps() {
  const [at, setAt] = useState(0)
  const s = at === null ? null : TOUR[at]
  return (
    <div className="min-h-[420px] w-[248px] p-3">
      {at === null && <Button variant="link" size="sm" onClick={() => setAt(0)} className="mb-3">Start again</Button>}
      <Menu
        title="Account"
        className="w-full"
        open={at === 1 || undefined}
        header={header}
        items={[...items, null, { label: 'Sign out', icon: SignOut, onSelect: () => {} }]}
        trigger={({ open, toggle }) => (
          <AccountButton name="Esteban Gill" initials="EG" open={open} onClick={toggle} data-story-tour="account-button" aria-haspopup="menu" aria-expanded={open} />
        )}
      />
      <Coachmark
        open={!!s}
        target={s?.target}
        side="right"
        step={(at ?? 0) + 5}
        total={9}
        title={s?.title}
        onNext={() => setAt(at === 0 ? 1 : null)}
        onBack={() => setAt(0)}
        onSkip={() => setAt(null)}
      >
        {s?.body}
      </Coachmark>
    </div>
  )
}

/** Feature tour: the account button, then the menu held open by the tour. Next on step 6 ends here (the real tour opens Account). */
export const TourSteps56 = {
  name: 'Feature tour: account button → menu',
  render: () => <TourSteps />,
}
