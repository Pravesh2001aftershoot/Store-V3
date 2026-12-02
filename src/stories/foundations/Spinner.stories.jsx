import { Spinner } from '../../components/ui'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/primitives/Spinner.md?raw'

export default {
  title: 'Foundations/Spinner',
  component: Spinner,
  parameters: specDocs(spec),
  args: { size: 'md', label: 'Loading more photos' },
  argTypes: { size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] } },
}

export const Playground = {}
export const Sizes = {
  name: 'Sizes (S · M · L)',
  render: () => (
    <div className="flex items-center gap-4">
      <Spinner size="sm" /><Spinner size="md" /><Spinner size="lg" />
      <span className="text-12-r text-type-2">16 / 20 / 24px</span>
    </div>
  ),
}
export const LoadingMore = {
  name: 'Loading more (below a grid)',
  render: () => <div className="flex justify-center py-8"><Spinner label="Loading more photos" /></div>,
}
