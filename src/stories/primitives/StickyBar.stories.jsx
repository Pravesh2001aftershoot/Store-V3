import { useState } from 'react'
import { Tabs } from '../../components/ui'
import { PageHeader, StickyBar } from '../../photographer-dashboard/components/ui'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/primitives/StickyBar.md?raw'
import { HIDE_THEME } from '../../../.storybook/theme'
import { PartTokens, TokenIntro } from '../foundations/tokenTable'

const TABS = [
  { id: 'profile', label: 'Profile' },
  { id: 'store', label: 'Store' },
  { id: 'billing', label: 'Billing' },
]

const Filler = () => (
  <div className="mt-6 space-y-4">
    {Array.from({ length: 14 }, (_, i) => (
      <div key={i} className="h-20 rounded-2xl border border-border bg-surface-1" />
    ))}
  </div>
)

export default {
  argTypes: HIDE_THEME, // dashboard component: no dark theme
  title: 'Primitives/Sticky bar',
  component: StickyBar,
  parameters: { ...specDocs(spec), layout: 'fullscreen' },
}

/**
 * Account's tab row: scroll the page and the tabs stay pinned at the top, the cards scrolling under a blurred band.
 * On the Phone 390 viewport it sits 56px down, under where the dashboard's top bar is.
 */
export const Tabs_ = {
  name: 'Tabs',
  render: function Demo() {
    const [tab, setTab] = useState('profile')
    return (
      <div className="mx-auto max-w-[1040px] px-4 py-8 md:px-8">
        <PageHeader title="Account" />
        <StickyBar className="mt-4 pt-2">
          <Tabs label="Account" items={TABS} value={tab} onChange={setTab} />
        </StickyBar>
        <Filler />
      </div>
    )
  },
}

export const Tokens = {
  name: 'Tokens (L1)',
  parameters: { layout: 'padded' },
  render: () => (
    <div className="space-y-4">
      <TokenIntro><code>--ui--surface-dash-sticky-bar</code>.</TokenIntro>
      <PartTokens groups={[['band', ['surface-dash-sticky-bar']]]} />
    </div>
  ),
}
