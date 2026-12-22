import { DownloadSimple } from '@phosphor-icons/react'
import { LeftBadge } from '../../gallery/components/Photo'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/gallery/LeftBadge.md?raw'
import { photos } from './fixtures'

/** The tile's download button (a `surface-1/90` circle over the photo), as in Photo. */
const TileButton = ({ left }) => (
  <div className="relative h-[200px] w-[160px] overflow-hidden bg-surface-2">
    <img src={photos[0].thumb} alt="" className="h-full w-full object-cover" />
    <span className="absolute bottom-2 right-2 grid h-8 w-8 place-items-center rounded-full bg-surface-1-90 text-type-0 backdrop-blur">
      <DownloadSimple size={16} />
      <LeftBadge left={left} />
    </span>
  </div>
)

/** The lightbox's download button (white icon on `type-0`), as in Lightbox. */
const LightboxButton = ({ left }) => (
  <div className="flex h-[200px] w-[160px] items-start justify-end bg-static-black p-3">
    <span className="relative grid h-10 w-10 place-items-center rounded-full text-static-white-80">
      <DownloadSimple size={20} />
      <LeftBadge left={left} dark />
    </span>
  </div>
)

export default {
  title: 'Gallery/LeftBadge',
  component: LeftBadge,
  parameters: specDocs(spec),
  args: { left: 12, dark: false },
  argTypes: {
    left: { control: { type: 'number', min: 0 }, description: 'Downloads left; empty for no limit' },
    dark: { control: 'boolean' },
  },
  render: (args) => (args.dark ? <LightboxButton left={args.left} /> : <TileButton left={args.left} />),
}

export const Default = { name: 'On a tile' }

export const Dark = { name: 'Dark (in the lightbox)', args: { dark: true } }

export const NoneLeft = { name: 'None left', args: { left: 0 } }

export const Over999 = { name: 'Over 999', args: { left: 1500 } }

export const NoLimit = {
  name: 'No limit (not rendered)',
  args: { left: null },
}

export const AllCounts = {
  name: 'Counts side by side',
  render: () => (
    <div className="flex flex-wrap gap-4">
      {[1, 12, 0, 1500].map((n) => <TileButton key={n} left={n} />)}
      {[1, 12, 0, 1500].map((n) => <LightboxButton key={`d${n}`} left={n} />)}
    </div>
  ),
}
