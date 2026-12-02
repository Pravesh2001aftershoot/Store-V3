import { Check } from '@phosphor-icons/react'
import { Badge } from '../../components/ui'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/primitives/Badge.md?raw'

const TONES = ['default', 'dark', 'success', 'muted']

export default {
  title: 'Foundations/Badge',
  component: Badge,
  parameters: specDocs(spec),
  args: { children: 'Bestseller', tone: 'default' },
  argTypes: { tone: { control: 'inline-radio', options: TONES }, children: { control: 'text' } },
}

export const Playground = {}

export const Tones = {
  render: (args) => (
    <div className="flex flex-wrap items-center gap-3">
      {TONES.map((t) => <Badge key={t} {...args} tone={t}>{t}</Badge>)}
    </div>
  ),
}

export const WithIcon = {
  name: 'With icon',
  args: { tone: 'success' },
  render: (args) => <Badge {...args}><Check size={12} weight="bold" /> Great quality</Badge>,
}

export const OnPhoto = {
  name: 'On a photo',
  render: (args) => (
    <div className="relative h-48 w-72 overflow-hidden rounded-xl">
      <img src="https://picsum.photos/id/1011/600/400" alt="" className="absolute inset-0 h-full w-full object-cover" />
      <Badge {...args} className="absolute left-3 top-3">New</Badge>
    </div>
  ),
}
