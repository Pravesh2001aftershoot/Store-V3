import { Accordion } from '../../components/ui'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/primitives/Accordion.md?raw'

const items = [
  { q: 'How long does shipping take?', a: 'Most orders arrive in five to seven working days. You get a tracking link when your order leaves the lab.' },
  { q: 'What paper do you print on?', a: 'Archival lustre paper by default. Fine art matte and metallic are available on most sizes.' },
  { q: 'Can I change my crop after ordering?', a: 'Yes, until the lab starts printing. Open your order and choose Edit crop.' },
]

export default {
  title: 'Foundations/Accordion',
  component: Accordion,
  parameters: specDocs(spec),
  args: { items, defaultOpen: -1, expanded: false },
  argTypes: { defaultOpen: { control: { type: 'number', min: -1, max: 2 } }, expanded: { control: 'boolean' } },
  decorators: [(Story) => <div className="max-w-[640px]"><Story /></div>],
}

export const Closed = {}
export const FirstOpen = { name: 'First open', args: { defaultOpen: 0 } }
export const Expanded = { name: 'Expanded (all open)', args: { expanded: true } }
