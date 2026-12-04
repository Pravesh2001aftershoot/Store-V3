import { Tag } from '../../components/ui'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/primitives/Tag.md?raw'

export default {
  title: 'Foundations/Tag',
  component: Tag,
  parameters: specDocs(spec),
  args: { children: 'Free', tone: 'neutral' },
  argTypes: { tone: { control: 'inline-radio', options: ['neutral', 'dark', 'success', 'warn', 'danger', 'info'] } },
}

export const Playground = {}
export const Tones = {
  render: () => (
    <div className="flex items-center gap-2">
      <Tag tone="neutral">Free</Tag>
      <Tag tone="dark">$15</Tag>
      <Tag tone="dark">from $9</Tag>
      <Tag tone="success">Yours</Tag>
    </div>
  ),
}
export const Statuses = {
  name: 'Order statuses',
  render: () => (
    <div className="flex flex-wrap items-center gap-2">
      <Tag tone="warn">Pending</Tag>
      <Tag tone="success">Confirmed</Tag>
      <Tag tone="neutral">Cancelled</Tag>
      <Tag tone="danger">Failed</Tag>
      <Tag tone="info">Shipped</Tag>
    </div>
  ),
}
export const NextToALabel = {
  name: 'Next to a label',
  render: () => (
    <div className="max-w-[360px] space-y-2">
      {[['Web size', 'Free', 'neutral'], ['High res', 'from $9', 'dark'], ['Original', 'Yours', 'success']].map(([l, t, tone]) => (
        <div key={l} className="flex items-center gap-2 rounded-xl border border-border px-3.5 py-3">
          <span className="text-14-m text-type-0">{l}</span><Tag tone={tone}>{t}</Tag>
        </div>
      ))}
    </div>
  ),
}
