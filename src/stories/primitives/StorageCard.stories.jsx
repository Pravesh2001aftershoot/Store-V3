import StorageCard from '../../photographer-dashboard/components/StorageCard'
import { HIDE_THEME } from '../../../.storybook/theme'

// The plan’s storage at the foot of the dashboard sidebar: a card in the full sidebar (248px), its icon ringed by the share used, and
// the compact icon + "N% used" link on the 72px icon rail. Both link to Account › Billing.

export default {
  title: 'Primitives/Storage card',
  component: StorageCard,
  args: { plan: 'Starter', used: 38.4, total: 100, to: '/dashboard/account/billing', compact: false },
  argTypes: { ...HIDE_THEME,
    used: { control: { type: 'range', min: 0, max: 100, step: 0.1 } },
    total: { control: { type: 'number', min: 1 } },
  },
  render: (args) => (
    <div className={args.compact ? 'w-[72px] bg-surface-1 p-2' : 'w-[248px] bg-surface-1 p-3'}>
      <StorageCard {...args} />
    </div>
  ),
}

export const Full = {}
export const AlmostFull = { args: { used: 92.6 } }
export const Rail = { args: { compact: true } }
