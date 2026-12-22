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
  argTypes: { children: { control: 'text' }, tone: { control: 'inline-radio', options: ['default', 'subtle'] }, as: { control: 'select', options: ['p', 'span'] } },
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

/** `tone="subtle"`: lighter (`type-3`), for group headings in dense UI. */
export const Subtle = {
  name: 'Subtle tone',
  args: { tone: 'subtle', children: 'Marketing' },
}

/** `as="span"` inside a button: the dashboard sidebar's group heading, which folds its group away. */
export const InAButton = {
  name: 'In a button (as span)',
  render: (args) => (
    <button type="button" className="flex h-10 w-60 items-center gap-2 rounded-lg px-3 text-left hover:bg-surface-2-60">
      <Eyebrow {...args} as="span" tone="subtle" className="flex-1">Brand & website</Eyebrow>
    </button>
  ),
}

/** The L1 Eyebrow tokens. Each points at a semantic token (no states of its own). */
export const Tokens = {
  name: 'Tokens (L1)',
  render: () => (
    <div className="space-y-4">
      <TokenIntro><code>--ui--text-eyebrow</code>, <code>--ui--text-eyebrow-subtle</code>.</TokenIntro>
      <PartTokens groups={[['label', ['text-eyebrow', 'text-eyebrow-subtle']]]} />
    </div>
  ),
}
