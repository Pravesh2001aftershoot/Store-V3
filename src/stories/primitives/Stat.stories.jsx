import { Stat } from '../../photographer-dashboard/components/ui'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/primitives/Stat.md?raw'
import { HIDE_THEME } from '../../../.storybook/theme'
import { PartTokens, TokenIntro } from '../foundations/tokenTable'

export default {
  argTypes: HIDE_THEME, // dashboard component: no dark theme
  title: 'Primitives/Stat',
  component: Stat,
  parameters: specDocs(spec),
  args: { label: 'Live now', value: '2', hint: 'Campaigns running today' },
  decorators: [(Story) => <div className="w-[200px]"><Story /></div>],
}

export const Default = {}

/** No hint: label and value only. */
export const NoHint = { name: 'No hint', args: { hint: undefined } }

/** A long value or hint truncates to the column. */
export const Truncated = { args: { label: 'Next charge', value: '$1,249.00 incl. tax', hint: 'Visa •••• 4242 · billed yearly on 14 March' } }

/** The Campaigns summary strip: a `rounded-2xl` card, 2 columns on phones, 4 from 640px. */
export const Strip = {
  decorators: [(Story) => <div className="w-[960px] max-w-full"><Story /></div>],
  render: () => (
    <div className="grid grid-cols-2 gap-6 rounded-2xl border border-border bg-surface-1 p-5 sm:grid-cols-4">
      <Stat label="Live now" value="2" hint="Campaigns running today" />
      <Stat label="Scheduled" value="1" hint="Start on their date" />
      <Stat label="Automations on" value="3" hint="of 5" />
      <Stat label="Coupons" value="4" hint="Live or scheduled" />
    </div>
  ),
}

export const Tokens = {
  name: 'Tokens (L1)',
  render: () => (
    <div className="w-[720px] max-w-full space-y-4">
      <TokenIntro><code>--ui--text-dash-stat-*</code>.</TokenIntro>
      <PartTokens groups={[['text', ['text-dash-stat-label', 'text-dash-stat-value', 'text-dash-stat-hint']]]} />
    </div>
  ),
}
