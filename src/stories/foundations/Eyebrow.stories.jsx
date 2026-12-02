import { Sparkle } from '@phosphor-icons/react'
import { Eyebrow } from '../../components/ui'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/primitives/Eyebrow.md?raw'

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
  render: (args) => <Eyebrow {...args}><Sparkle size={14} /> New this season</Eyebrow>,
}
