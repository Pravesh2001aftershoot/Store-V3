import PackageCard from '../../components/PackageCard'
import { packageById, packages } from './fixtures'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/store/PackageCard.md?raw'

export default {
  title: 'Store/PackageCard',
  component: PackageCard,
  parameters: specDocs(spec),
  args: { pkg: packageById['the-keepsake'], dark: false },
  argTypes: { pkg: { control: 'select', options: packages.map((x) => x.id), mapping: packageById }, dark: { control: 'boolean' } },
  render: (args) => <div className="max-w-[340px]"><PackageCard {...args} /></div>,
}

export const Light = { name: 'Light (discounted, badges hidden for now)' }
export const Popular = { name: 'Most loved (badge hidden for now)', args: { pkg: packageById['the-heirloom'] } }
export const NoDiscount = { name: 'No discount', args: { pkg: { ...packageById['the-keepsake'], discount: 0 } } }

export const Dark = {
  args: { dark: true },
  render: (args) => <div className="max-w-[372px] rounded-2xl bg-static-black p-4"><PackageCard {...args} /></div>,
}

export const Grid = {
  name: 'Packages grid',
  render: (args) => (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
      {packages.map((p) => <PackageCard key={p.id} pkg={p} dark={args.dark} />)}
    </div>
  ),
  decorators: [(Story) => <div className="max-w-[1360px]"><Story /></div>],
}

export const DarkGrid = {
  name: 'Dark packages band',
  args: { dark: true },
  render: Grid.render,
  decorators: [(Story) => <div className="max-w-[1360px] rounded-2xl bg-static-black p-6"><Story /></div>],
}

export const Phone = {
  name: 'Phone (one column)',
  globals: { viewport: { value: 'phone' } },
  render: Grid.render,
}
