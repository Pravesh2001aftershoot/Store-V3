import { Spinner } from '../../components/ui'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/primitives/Spinner.md?raw'
import { PartTokens, TokenIntro } from './tokenTable'

export default {
  title: 'Foundations/Spinner',
  component: Spinner,
  parameters: specDocs(spec),
  args: { size: 'md', label: 'Loading more photos' },
  argTypes: { size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] } },
}

export const Playground = {}
export const Sizes = {
  name: 'Sizes (S · M · L)',
  render: () => (
    <div className="flex items-center gap-4">
      <Spinner size="sm" /><Spinner size="md" /><Spinner size="lg" />
      <span className="text-12-r text-type-2">16 / 20 / 24px</span>
    </div>
  ),
}
export const LoadingMore = {
  name: 'Loading more (below a grid)',
  render: () => <div className="flex justify-center py-8"><Spinner label="Loading more photos" /></div>,
}

/** The L1 Spinner tokens. Each points at a semantic token (no states of its own). */
export const Tokens = {
  name: 'Tokens (L1)',
  render: () => (
    <div className="space-y-4">
      <TokenIntro><code>--ui--border-spinner-{'{track|arc}'}</code>. The <code>current</code> tone follows the text colour and has no tokens.</TokenIntro>
      <PartTokens groups={[['default tone', ['border-spinner-track', 'border-spinner-arc']]]} />
    </div>
  ),
}
