import { PaperPlaneTilt } from '@phosphor-icons/react'
import { Button, CollapsibleCard } from '../../components/ui'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/primitives/CollapsibleCard.md?raw'

const Rows = () => (
  <>
    {[['Sent to', 'grace.kim@gmail.com'], ['Includes', '2 files'], ['Last sent', 'Dec 2, 2026 at 4:12 PM']].map(([l, v]) => (
      <div key={l} className="flex justify-between gap-4 py-1.5 text-13-r"><span className="text-type-2">{l}</span><span className="text-type-0">{v}</span></div>
    ))}
  </>
)

export default {
  title: 'Foundations/CollapsibleCard',
  component: CollapsibleCard,
  parameters: specDocs(spec),
  args: { title: 'Digital delivery', defaultOpen: true },
  argTypes: { defaultOpen: { control: 'boolean' }, aside: { control: 'text' } },
  decorators: [(Story) => <div className="max-w-[380px]"><Story /></div>],
  render: (args) => <CollapsibleCard {...args}><Rows /></CollapsibleCard>,
}

export const Open = {}
export const Closed = { args: { defaultOpen: false } }
export const WithAside = { name: 'With aside', args: { title: 'Tracking', aside: '2 parcels' } }
export const WithFooter = {
  name: 'With footer',
  render: (args) => (
    <CollapsibleCard {...args} footer={<Button size="xl" variant="outline" className="w-full" icon={PaperPlaneTilt}>Resend download link</Button>}>
      <Rows />
    </CollapsibleCard>
  ),
}
export const Flush = {
  name: 'Flush (inside another card)',
  args: { title: 'Price summary', flush: true },
  decorators: [(Story) => <div className="rounded-2xl border border-border bg-surface-1 p-5"><Story /></div>],
}
