import { Avatar, AvatarStack, AVATAR_SIZES, AVATAR_TONES } from '../../components/ui'
import { people } from '../../gallery/data/faces'
import { photos } from '../../data/gallery'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/primitives/Avatar.md?raw'
import { PartTokens, TokenIntro } from './tokenTable'

const SIZES_PX = { xs: 24, sm: 32, md: 36, lg: 48, xl: 56, '2xl': 96, '3xl': 128 }
const photo = (i) => photos[i].thumb ?? photos[i].src

export default {
  title: 'Foundations/Avatar',
  component: Avatar,
  parameters: specDocs(spec),
  args: { name: 'Esteban Gil', size: 'md', tone: 'muted', ring: false },
  argTypes: { size: { control: 'select', options: AVATAR_SIZES }, tone: { control: 'inline-radio', options: AVATAR_TONES }, src: { control: 'text', description: 'An image URL. It covers the circle; initials show when it’s empty.' }, face: { control: false } },
}

export const Playground = {}
/** `src`: a photo that covers the circle (a profile picture). It wins over initials; `ring` separates it from what's behind. */
export const Image = {
  name: 'Image',
  args: { src: photo(0), size: 'lg' },
  render: (args) => (
    <div className="flex flex-wrap items-end gap-4">
      <Avatar {...args} />
      {Object.keys(SIZES_PX).map((s, i) => <Avatar key={s} src={photo(i % photos.length)} size={s} />)}
      <Avatar src={photo(1)} size="xl" ring />
    </div>
  ),
}
export const Sizes = {
  name: 'Sizes (XS – 3XL)',
  render: () => (
    <div className="flex flex-wrap items-end gap-4">
      {Object.entries(SIZES_PX).map(([s, px]) => (
        <div key={s} className="flex flex-col items-center gap-1.5"><Avatar size={s} name="Esteban Gil" tone="dark" /><span className="text-11-r text-type-2">{s} · {px}</span></div>
      ))}
    </div>
  ),
}
/** `dark` for the signed-in photographer (sidebar, account) and the client in analytics; `muted` for everyone else (contacts, guests). */
export const Tones = {
  render: () => (
    <div className="flex items-center gap-3">
      <Avatar name="Esteban Gil" tone="dark" size="lg" />
      <Avatar name="Sam & Alex" tone="muted" size="lg" />
    </div>
  ),
}
/** A face cropped from a gallery photo (Find people, sign-in match). */
export const Faces = {
  render: () => (
    <div className="flex flex-wrap items-end gap-4">
      {people.slice(0, 4).map((p) => <Avatar key={p.id} face={p} size="xl" />)}
      {people[0] && <Avatar face={people[0]} size="2xl" ring />}
    </div>
  ),
}
/** `size="fill"` takes the column's width: the Find people grid, 4 columns. */
export const FillGrid = {
  name: 'Fill (face grid)',
  render: () => (
    <div className="grid w-full max-w-[400px] grid-cols-4 gap-3">
      {people.slice(0, 8).map((p) => <Avatar key={p.id} face={p} size="fill" />)}
    </div>
  ),
}
export const Stack = {
  name: 'AvatarStack',
  render: () => (
    <div className="flex items-center gap-6">
      <AvatarStack items={people.slice(0, 5).map((p) => ({ id: p.id, face: p }))} />
      <AvatarStack size="sm" items={[{ id: 1, name: 'Sam Rivera', tone: 'dark' }, { id: 2, name: 'Alex Kim' }, { id: 3, name: 'Jo Park' }]} />
    </div>
  ),
}

export const Tokens = {
  name: 'Tokens (L1)',
  render: () => (
    <div className="space-y-4">
      <TokenIntro><code>--ui--{'{surface|text|border}'}-avatar-*</code>. Photos and faces cover the fill.</TokenIntro>
      <PartTokens groups={[['muted', ['surface-avatar', 'text-avatar']], ['dark', ['surface-avatar-dark', 'text-avatar-dark']], ['ring', ['border-avatar-ring']]]} />
    </div>
  ),
}
