import { PhotoStrip } from '../../components/CartBits'
import { LINES, partOf } from './fixtures'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/store/PhotoStrip.md?raw'

const fewPrints = { ...partOf(LINES.prints), photos: partOf(LINES.prints).photos.slice(0, 5) }

export default {
  title: 'Store/PhotoStrip',
  component: PhotoStrip,
  parameters: specDocs(spec),
  args: { part: fewPrints, max: 8, size: 'h-9' },
  argTypes: { part: { control: false }, max: { control: { type: 'number', min: 1, max: 20 } }, size: { control: 'inline-radio', options: ['h-8', 'h-9'] } },
  decorators: [(Story) => <div className="max-w-[420px]"><Story /></div>],
}

export const Print = { name: 'Print (36px)' }
export const Small = { name: 'Small (32px, package slots)', args: { size: 'h-8' } }
export const Overflow = { name: 'Overflow (+N)', args: { part: partOf(LINES.prints) } }
export const Book = { name: 'Book (square crops)', args: { part: partOf(LINES.album), max: 10 } }
export const Digital = { name: 'Digital (uncropped)', args: { part: partOf(LINES.files) } }
export const Empty = { args: { part: { ...fewPrints, photos: [] } } }
