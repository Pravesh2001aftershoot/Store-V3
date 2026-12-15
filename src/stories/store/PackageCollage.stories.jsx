import { PackageCollage } from '../../components/PackageCard'
import { packageById, packages } from './fixtures'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/store/PackageCollage.md?raw'

const heirloom = packageById['the-heirloom']

export default {
  title: 'Store/PackageCollage',
  component: PackageCollage,
  parameters: specDocs(spec),
  args: { pkg: heirloom, className: 'rounded-xl' },
  argTypes: { pkg: { control: 'select', options: packages.map((x) => x.id), mapping: packageById }, className: { control: 'text' } },
  decorators: [(Story) => <div className="max-w-[400px]"><Story /></div>],
}

export const ThreeSlots = { name: '3 slots' }
export const TwoSlots = { name: '2 slots', args: { pkg: packageById['the-keepsake'] } }
export const OneSlot = { name: '1 slot', args: { pkg: { ...heirloom, slots: heirloom.slots.slice(0, 1) } } }
export const Quantities = { name: 'Quantity badges', args: { pkg: packageById['family-share'] } }
export const Thumb = {
  name: 'Thumbnail (Quick buy row)',
  args: { pkg: packageById['family-share'], counts: false, className: 'aspect-square w-[84px] gap-0.5 rounded-lg' },
}
