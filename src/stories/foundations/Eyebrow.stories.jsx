import { Sparkle } from '@phosphor-icons/react'
import { Eyebrow } from '../../components/ui'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/primitives/Eyebrow.md?raw'
import { PartTokens, TokenIntro } from './tokenTable'

export default {
  title: 'Foundations/Eyebrow',
  component: Eyebrow,
  parameters: specDocs(spec),
  args: { children: 'Get in touch' },
  argTypes: { children: { control: 'text' } },
}

export const Playground = {}

export const AboveATitle = {
  name: 'Above a title',
  render: (args) => (
    <div>
      <Eyebrow {...args}>Print store</Eyebrow>
      <h2 className="mt-3 text-36-sb text-type-0">Made to last</h2>
    </div>
  ),
}

export const WithIcon = {
  name: 'With icon',
  render: (args) => <Eyebrow {...args}><Sparkle size={16} /> New this season</Eyebrow>,
}

/** The L1 Eyebrow tokens. Each points at a semantic token (no states of its own). */
export const Tokens = {
  name: 'Tokens (L1)',
  render: () => (
    <div className="space-y-4">
      <TokenIntro><code>--ui--text-eyebrow</code>.</TokenIntro>
      <PartTokens groups={[['label', ['text-eyebrow']]]} />
    </div>
  ),
}
