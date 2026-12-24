import { ChangeTable } from '../../components/ui'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/primitives/ChangeTable.md?raw'
import { PartTokens, TokenIntro } from './tokenTable'

// The rows the gallery settings' "Review access changes" dialog shows.
const ACCESS_ROWS = [
  { key: 'mode', label: 'Access setting', before: 'Anyone can view', after: 'Role based access' },
  { key: 'url', label: 'Access URL', before: 'Single link', after: 'Separate links' },
  { key: 'u-client', label: 'Client gallery URL', before: 'gallery.aftershoot.com/maya-and-leo/view', after: 'gallery.aftershoot.com/maya-and-leo/client' },
  { key: 'u-guest', label: 'Guest gallery URL', before: 'gallery.aftershoot.com/maya-and-leo/view', after: 'gallery.aftershoot.com/maya-and-leo/guest' },
  { key: 'sign-client', label: 'Sign-in', sub: 'Client', before: 'No sign-in needed', after: 'Approved clients only' },
  { key: 'pin-guest', label: 'Password protection', sub: 'Guest', before: 'Off', after: 'On · ph84xy' },
  { key: 'face-guest', label: 'Face scan sign-in', sub: 'Guest', before: 'Off', after: 'Whole gallery' },
]

export default {
  title: 'Foundations/ChangeTable',
  component: ChangeTable,
  parameters: specDocs(spec),
  args: { rows: ACCESS_ROWS, maxHeight: 320 },
  argTypes: {
    maxHeight: { control: { type: 'number', min: 120, max: 600, step: 20 }, description: 'Body scrolls past this height (px); the header stays.' },
    rows: { control: 'object' },
    columns: { control: 'object' },
  },
  decorators: [(Story) => <div className="max-w-[560px]"><Story /></div>],
}

export const Playground = {}
/** Two rows: no scrolling. */
export const Short = { args: { rows: ACCESS_ROWS.slice(0, 2) } }
/** A small `maxHeight`: the body scrolls under the pill header. */
export const Scrolling = { args: { maxHeight: 180 } }
/** `sub` under the label names the role a row belongs to. */
export const WithSubLabels = { name: 'With sub-labels', args: { rows: ACCESS_ROWS.slice(4) } }

export const Tokens = {
  name: 'Tokens (L1)',
  render: () => (
    <div className="space-y-4">
      <TokenIntro><code>--ui--{'{surface|text|border}'}-change-table-{'{part}'}</code>. Not interactive, so there are no states.</TokenIntro>
      <PartTokens
        groups={[
          ['Header', ['surface-change-table-head', 'text-change-table-head']],
          ['Row', ['text-change-table-label', 'text-change-table-sub', 'text-change-table-before', 'text-change-table-after', 'border-change-table-row']],
        ]}
      />
    </div>
  ),
}
