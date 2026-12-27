import { BookOpen, ClipboardText, Images, Plus } from '@phosphor-icons/react'
import { fn } from 'storybook/test'
import { Button } from '../../components/ui'
import { Empty } from '../../photographer-dashboard/components/ui'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/primitives/Empty.md?raw'
import { HIDE_THEME } from '../../../.storybook/theme'
import { PartTokens, TokenIntro } from '../foundations/tokenTable'

const ICONS = { none: undefined, BookOpen, ClipboardText, Images }

export default {
  title: 'Primitives/Empty state',
  component: Empty,
  parameters: specDocs(spec),
  argTypes: {
    ...HIDE_THEME, // dashboard component: no dark theme
    icon: { options: Object.keys(ICONS), mapping: ICONS, control: 'select' },
    action: { control: false },
  },
  args: {
    icon: 'BookOpen',
    title: 'No albums yet',
    children: 'Design an album from a gallery’s photos, then send it to your client to approve.',
  },
  decorators: [(Story) => <div className="w-[760px] max-w-full"><Story /></div>],
}

/** Albums with none yet: a primary **New album** (`md`). */
export const Default = {
  args: { action: <Button size="md" icon={Plus} onClick={fn()}>New album</Button> },
}

/** A search or filter with no results: an outline action that clears it. */
export const NoResults = {
  name: 'No results',
  args: {
    icon: 'Images',
    title: 'No galleries match “mill”',
    children: 'Try another name or client.',
    action: <Button variant="outline" size="md" onClick={fn()}>Clear search</Button>,
  },
}

/** Title only: no icon, no line, no action (Aftershoot albums with a status filter on). */
export const TitleOnly = {
  name: 'Title only',
  args: { icon: 'none', title: 'No delivered albums', children: undefined },
}

export const Tokens = {
  name: 'Tokens (L1)',
  render: () => (
    <div className="space-y-4">
      <TokenIntro><code>--ui--*-dash-empty-*</code>.</TokenIntro>
      <PartTokens
        groups={[
          ['box', ['border-dash-empty']],
          ['icon disc', ['surface-dash-empty-icon', 'text-dash-empty-icon']],
          ['text', ['text-dash-empty-title', 'text-dash-empty-body']],
        ]}
      />
    </div>
  ),
}
