import { Allowance } from '../../gallery/components/DownloadPane'
import { gallery } from './fixtures'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/gallery/Allowance.md?raw'

export default {
  title: 'Gallery/Allowance',
  component: Allowance,
  parameters: specDocs(spec),
  args: { limit: 100, used: 0, left: 100, photographer: gallery.photographer },
  argTypes: {
    limit: { control: { type: 'number', min: 1 } },
    used: { control: { type: 'number', min: 0 } },
    left: { control: { type: 'number', min: 0 } },
    note: { control: 'text' },
  },
  // Sits in the 440px download pane (20px padding), so 400px wide.
  render: (args) => (
    <div className="w-full max-w-[400px]">
      <Allowance {...args} />
    </div>
  ),
}

export const PlentyLeft = { name: 'Plenty left' }
export const SomeUsed = { name: 'Some used', args: { used: 12, left: 88 } }
export const NearlyUsed = { name: 'Nearly used', args: { used: 96, left: 4 } }
export const NoneLeft = { name: 'None left', args: { used: 100, left: 0 } }
export const WithNote = {
  name: 'With a note (single photo prompt)',
  args: { used: 40, left: 60, note: 'This photo uses 1 download, leaving 59.' },
}
export const Phone = { name: 'Phone', args: { used: 96, left: 4 }, globals: { viewport: { value: 'phone' } } }
