import { Section, Segmented } from '../../gallery/templates/cover/controls'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/gallery/editor/Section.md?raw'
import { Switch } from '../../components/ui'

export default {
  title: 'Gallery editor/Section',
  component: Section,
  parameters: specDocs(spec),
  args: { title: 'Buttons', hint: 'Shown under the title on the cover' },
  decorators: [(Story) => <div className="max-w-[360px] rounded-2xl border border-border bg-surface-1 p-5"><Story /></div>],
}

const Body = () => (
  <Segmented options={[{ id: 'a', label: 'Side by side' }, { id: 'b', label: 'Stacked' }]} value="a" onChange={() => {}} />
)

export const TitleAndHint = { name: 'Title and hint', render: (args) => <Section {...args}><Body /></Section> }
export const TitleOnly = { name: 'Title only', args: { hint: undefined }, render: (args) => <Section {...args}><Body /></Section> }
export const Untitled = { args: { title: undefined, hint: undefined }, render: (args) => <Section {...args}><Body /></Section> }

export const Stacked = {
  name: 'Several sections',
  render: () => (
    <div>
      <Section title="Text"><Body /></Section>
      <Section title="Logo" hint="Your studio logo from Settings">
        <div className="flex items-center justify-between"><span className="text-14-m text-type-0">Show logo</span><Switch checked onChange={() => {}} label="Show logo" /></div>
      </Section>
      <Section title="Buttons"><Body /></Section>
    </div>
  ),
}
