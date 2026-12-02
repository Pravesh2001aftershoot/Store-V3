import { PartSummary } from '../../components/CartBits'
import { LINES, partOf } from './fixtures'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/store/PartSummary.md?raw'

export default {
  title: 'Store/PartSummary',
  component: PartSummary,
  parameters: specDocs(spec),
  args: { part: partOf(LINES.framed) },
  argTypes: { part: { control: false } },
  render: (args) => <p className="text-12-r text-type-2"><PartSummary {...args} /></p>,
}

export const Physical = {}
export const PhysicalSet = { name: 'Physical set (triptych)', args: { part: partOf(LINES.triptych) } }
export const Several = { name: 'Physical, several prints', args: { part: partOf(LINES.prints) } }
export const Book = { args: { part: partOf(LINES.album) } }
export const Digital = { args: { part: partOf(LINES.files) } }
export const WholeGallery = { name: 'Whole gallery', args: { part: partOf(LINES.wholeGallery) } }

export const Sizes = {
  name: 'Sizes (drawer · cart page)',
  render: () => {
    const parts = LINES.heirloomPackage.slots.map((_, i) => partOf(LINES.heirloomPackage, i))
    return (
      <div className="grid gap-6 sm:grid-cols-2">
        <div className="space-y-0.5 text-12-r text-type-2">
          {parts.map((p, i) => <p key={i}><PartSummary part={p} /></p>)}
        </div>
        <div className="space-y-1 text-13-m text-type-1">
          {parts.map((p, i) => <p key={i}><PartSummary part={p} /></p>)}
        </div>
      </div>
    )
  },
}
