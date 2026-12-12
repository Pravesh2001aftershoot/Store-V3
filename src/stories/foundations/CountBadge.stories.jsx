import { DownloadSimple, Heart } from '@phosphor-icons/react'
import { CountBadge, IconButton } from '../../components/ui'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/primitives/CountBadge.md?raw'

export default {
  title: 'Foundations/CountBadge',
  component: CountBadge,
  parameters: specDocs(spec),
  args: { count: 4, size: 'sm', tone: 'dark', max: 999 },
  argTypes: { size: { control: 'inline-radio', options: ['sm', 'md'] }, tone: { control: 'inline-radio', options: ['dark', 'light'] } },
}

export const Playground = {}
export const Sizes = {
  name: 'Sizes (S · M)',
  render: () => (
    <div className="flex items-center gap-4">
      <CountBadge count={3} size="sm" /><CountBadge count={3} size="md" />
      <CountBadge count={42} size="sm" /><CountBadge count={42} size="md" />
      <span className="text-12-r text-type-2">S 16px · M 18px</span>
    </div>
  ),
}
export const Overflow = { name: 'Over the cap', args: { count: 1200 } }
export const Zero = { args: { count: 0 } }
export const OnAnIcon = {
  name: 'On an icon',
  render: () => (
    <div className="flex items-center gap-8">
      <span className="relative inline-flex">
        <IconButton variant="outline" aria-label="Download, 12 left"><DownloadSimple size={16} /></IconButton>
        <CountBadge count={12} className="absolute -right-1 -top-1" />
      </span>
      <span className="relative inline-flex text-destructive">
        <Heart size={24} weight="fill" />
        <CountBadge count={4} size="md" className="absolute -right-2.5 -top-1.5" />
      </span>
      <span className="relative inline-flex rounded-full bg-type-0 p-2 text-static-white">
        <DownloadSimple size={20} />
        <CountBadge count={3} tone="light" className="absolute -right-1 -top-1" />
      </span>
    </div>
  ),
}
