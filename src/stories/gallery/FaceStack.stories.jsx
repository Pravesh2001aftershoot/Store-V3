import { FaceStack } from '../../gallery/components/FacePane'
import { people, withFaces } from '../../gallery/data/faces'
import { photos } from '../../data/gallery'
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
    size: { control: 'inline-radio', options: ['xs', 'sm'], description: 'As Avatar: `xs` (24px, headers) or `sm` (32px, the Search gallery pill)' },
  },
}

export const One = { name: 'One face', args: { ids: ids.slice(0, 1) } }
export const Two = { name: 'Two faces', args: { ids: ids.slice(0, 2) } }
export const Three = { name: 'Three faces', args: { ids: ids.slice(0, 3) } }
export const MoreThanThree = { name: 'More than three (shows three)', args: { ids: ids.slice(0, 5) } }
export const Empty = { name: 'Empty', args: { ids: [] } }
export const Small = { name: 'Size sm (Search gallery pill)', args: { ids: ids.slice(0, 3), size: 'sm' } }

/** As it sits in the nav's Search view header: the stack, then "N people" and the photo count (phones drop the words). */
export const InHeader = {
  name: 'In the Search header',
  args: { ids: ids.slice(0, 3) },
  render: (args) => {
    const n = args.ids.length
    const count = withFaces(photos, args.ids).length
    return (
      <div className="flex min-w-0 items-center gap-2">
        <FaceStack {...args} />
        <p className="truncate text-14-m text-type-0 max-sm:shrink-0">
          <span className="hidden sm:inline">{n === 1 ? '1 person' : `${n} people`} </span>
          <span className="text-type-3">{count}</span>
        </p>
      </div>
    )
  },
}

export const Phone = { name: 'Phone', args: { ids: ids.slice(0, 3) }, render: InHeader.render, globals: { viewport: { value: 'phone' } } }
