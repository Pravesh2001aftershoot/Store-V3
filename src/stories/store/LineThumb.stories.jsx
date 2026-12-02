import { LineThumb, lineTitle } from '../../components/CartBits'
import { LINES } from './fixtures'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/store/LineThumb.md?raw'

export default {
  title: 'Store/LineThumb',
  component: LineThumb,
  parameters: specDocs(spec),
  args: { line: LINES.framed, className: 'w-20 shrink-0 overflow-hidden rounded-lg' },
  argTypes: { line: { control: false }, className: { control: 'text' } },
}

export const PrintLine = { name: 'Print line' }

export const Sizes = {
  name: 'Sizes (56 · 80 · 96–128px)',
  render: (args) => (
    <div className="flex items-end gap-4">
      <div className="space-y-1"><LineThumb {...args} className="w-14 shrink-0 overflow-hidden rounded-lg" /><p className="text-12-r text-type-2">Order summary</p></div>
      <div className="space-y-1"><LineThumb {...args} className="w-20 shrink-0 overflow-hidden rounded-lg" /><p className="text-12-r text-type-2">Cart drawer</p></div>
      <div className="space-y-1"><LineThumb {...args} className="w-24 shrink-0 overflow-hidden rounded-xl sm:w-32" /><p className="text-12-r text-type-2">Cart page</p></div>
    </div>
  ),
}

export const DigitalLine = { name: 'Digital line', args: { line: LINES.files } }

export const WholeGallery = { name: 'Whole gallery line', args: { line: LINES.wholeGallery } }

export const PackageLine = { name: 'Package line (first slot)', args: { line: LINES.heirloomPackage } }

export const EveryLine = {
  name: 'Every kind of line',
  render: () => (
    <div className="flex flex-wrap gap-4">
      {Object.values(LINES).map((line, i) => (
        <div key={i} className="w-24 space-y-1">
          <LineThumb line={line} className="w-24 shrink-0 overflow-hidden rounded-xl" />
          <p className="text-12-r text-type-2">{lineTitle(line)}</p>
        </div>
      ))}
    </div>
  ),
}
