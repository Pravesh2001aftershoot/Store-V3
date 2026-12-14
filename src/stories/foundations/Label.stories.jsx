import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/primitives/Label.md?raw'
import { Label } from '../../components/ui'
import { PartTokens, TokenIntro } from './tokenTable'

export default {
  title: 'Foundations/Label',
  component: Label,
  parameters: specDocs(spec),
  args: { children: 'Text alignment', info: '', aside: '' },
  argTypes: { info: { control: 'text' }, aside: { control: 'text' } },
  decorators: [(Story) => <div className="max-w-[360px] rounded-2xl border border-border bg-surface-1 p-5"><Story /></div>],
}

export const Default = {}
export const WithInfo = { name: 'With info', args: { info: 'Where the title, subtitle and buttons line up' } }
export const WithAside = { name: 'With aside value', args: { children: 'Overlay', aside: '40%' } }

export const Tokens = {
  name: 'Tokens (L1)',
  render: () => (
    <div className="space-y-4">
      <TokenIntro><code>--ui--text-label-*</code>.</TokenIntro>
      <PartTokens groups={[['label', ['text-label', 'text-label-info', 'text-label-aside']]]} />
    </div>
  ),
}
