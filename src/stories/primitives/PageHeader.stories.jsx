import { Export, Plus } from '@phosphor-icons/react'
import { Button } from '../../components/ui'
import { PageHeader } from '../../photographer-dashboard/components/ui'
import { InlineName } from '../../photographer-dashboard/components/InlineName'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/primitives/PageHeader.md?raw'
import { HIDE_THEME } from '../../../.storybook/theme'
import { PartTokens, TokenIntro } from '../foundations/tokenTable'

export default {
  argTypes: HIDE_THEME, // dashboard component: no dark theme
  title: 'Primitives/Page header',
  component: PageHeader,
  parameters: specDocs(spec),
  args: { title: 'Galleries' },
  decorators: [(Story) => <div className="w-[960px] max-w-full"><Story /></div>],
}

/** A title on its own. */
export const TitleOnly = { name: 'Title only' }

/**
 * Galleries: **New gallery** on the right. On the dashboard a page's primary action is passed only when `!phone`
 * and moves into `BottomCTA` on phones; here it's always passed, so the Phone 390 viewport shows how the actions stack.
 */
export const WithAction = {
  name: 'With primary action',
  args: { actions: <Button size="xl" icon={Plus}>New gallery</Button> },
}

/** A utility action next to the primary one (written secondary first, so phones put the primary on top). */
export const TwoActions = {
  name: 'Two actions',
  args: {
    title: 'Orders',
    actions: (
      <>
        <Button variant="secondary" size="xl" icon={Export}>Export CSV</Button>
        <Button size="xl" icon={Plus}>New order</Button>
      </>
    ),
  },
}

/** A long plain-text title truncates with an ellipsis. */
export const LongTitle = {
  name: 'Long title',
  args: { title: 'Priya & Dev — Wedding at the Old Mill, with the rehearsal dinner and the brunch the morning after', actions: <Button size="xl">Share</Button> },
}

/** An `InlineName` title (Form builder, catalogs, albums): it truncates itself, so the rename field and its focus ring aren't clipped. */
export const RenameableTitle = {
  name: 'Renameable title',
  args: {
    title: <InlineName value="Wedding enquiry" onSave={() => {}} label="Form name" />,
    actions: (
      <>
        <Button variant="secondary" size="xl">Open form</Button>
        <Button size="xl">Share</Button>
      </>
    ),
  },
}

export const Tokens = {
  name: 'Tokens (L1)',
  render: () => (
    <div className="space-y-4">
      <TokenIntro><code>--ui--text-dash-page-title</code>.</TokenIntro>
      <PartTokens groups={[['title', ['text-dash-page-title']]]} />
    </div>
  ),
}
