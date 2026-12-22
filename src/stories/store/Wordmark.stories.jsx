import { Wordmark } from '../../components/Layout'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/store/Wordmark.md?raw'

export default {
  title: 'Store/Wordmark',
  component: Wordmark,
  parameters: specDocs(spec),
  args: { inverted: false, className: '' },
  argTypes: { inverted: { control: 'boolean' }, className: { control: 'text' } },
}

export const Default = {}

export const Inverted = {
  name: 'Inverted (dark surface)',
  args: { inverted: true },
  decorators: [(Story) => <div className="inline-block rounded-2xl bg-static-black p-6"><Story /></div>],
}

export const OnHeaders = {
  name: 'On the store and checkout headers',
  render: (args) => (
    <div className="space-y-3">
      <div className="flex h-16 items-center rounded-xl bg-surface-0 px-4 ring-1 ring-border"><Wordmark {...args} /></div>
      <div className="flex h-16 items-center rounded-xl bg-surface-1 px-4 ring-1 ring-border"><Wordmark {...args} /></div>
      <div className="flex h-16 items-center rounded-xl bg-static-black px-4"><Wordmark {...args} inverted /></div>
    </div>
  ),
}

export const Phone = {
  name: 'Phone (28px tall)',
  globals: { viewport: { value: 'phone' } },
}
