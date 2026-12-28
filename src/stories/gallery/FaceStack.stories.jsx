import { FaceStack } from '../../gallery/components/FacePane'
import { people } from '../../gallery/data/faces'
import { Button } from '../../components/ui'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/gallery/FaceStack.md?raw'

const ids = people.map((p) => p.id)

export default {
  title: 'Gallery/FaceStack',
  component: FaceStack,
  parameters: specDocs(spec),
  args: { ids: ids.slice(0, 2), max: 3, size: 'xs' },
  argTypes: {
    ids: { control: 'check', options: ids },
    max: { control: { type: 'number', min: 1 } },
    size: { control: 'inline-radio', options: ['xs', 'sm'], description: 'As Avatar: `xs` (24px, headers) or `sm` (32px, larger rows)' },
  },
}

export const One = { name: 'One face', args: { ids: ids.slice(0, 1) } }
export const Two = { name: 'Two faces', args: { ids: ids.slice(0, 2) } }
export const Three = { name: 'Three faces', args: { ids: ids.slice(0, 3) } }
export const MoreThanThree = { name: 'More than three (shows three)', args: { ids: ids.slice(0, 5) } }
export const Empty = { name: 'Empty', args: { ids: [] } }
export const Small = { name: 'Size sm (32px)', args: { ids: ids.slice(0, 3), size: 'sm' } }

/** As it sits in the search pop-over's "Find people" row: the label, then the first three key faces. */
export const InHeader = {
  name: 'In the search pop-over',
  args: { ids: ids.slice(0, 3) },
  render: (args) => (
    <div className="w-[320px]">
      <Button variant="ghost" size="lg" className="w-full justify-start">
        Find people
        <span className="ml-2 inline-flex align-middle"><FaceStack {...args} /></span>
      </Button>
    </div>
  ),
}

export const Phone = { name: 'Phone', args: { ids: ids.slice(0, 3) }, render: InHeader.render, globals: { viewport: { value: 'phone' } } }
