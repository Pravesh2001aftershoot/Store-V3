import { useState } from 'react'
import Photo from '../../gallery/components/Photo'
import Toaster from '../../gallery/components/Toaster'
import { notify } from '../../gallery/lib/actions'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/gallery/Photo.md?raw'
import { photos, withGallery } from './fixtures'

const portrait = photos.find((p) => p.h > p.w) ?? photos[0]
const landscape = photos.find((p) => p.w > p.h) ?? photos[1]

/** One tile with its own favourite / hidden / selected state, like the grid keeps it. */
function Tile({ photo = portrait, width = 320, favorite: fav0, hidden: hid0, selected: sel0, selecting, selectable = true, ...args }) {
  const [favorite, setFavorite] = useState(!!fav0)
  const [hidden, setHidden] = useState(!!hid0)
  const [selected, setSelected] = useState(!!sel0)
  return (
    <div style={{ width }}>
      <Photo
        {...args}
        photo={photo}
        favorite={favorite}
        onFavorite={() => setFavorite((f) => !f)}
        hidden={hidden}
        onHide={() => setHidden((h) => !h)}
        onOpen={() => notify(`Open ${photo.name} in the lightbox`)}
        onBuy={() => notify(`Buy a print of ${photo.name}`)}
        selecting={selecting}
        selected={selected}
        onSelect={selectable ? () => setSelected((s) => !s) : undefined}
      />
    </div>
  )
}

export default {
  title: 'Gallery/Photo',
  component: Photo,
  decorators: [withGallery],
  parameters: specDocs(spec),
  args: { hoverEffect: true, rounded: false, favorite: false, hidden: false, selecting: false, selected: false },
  argTypes: {
    hoverEffect: { control: 'boolean' },
    rounded: { control: 'boolean' },
    favorite: { control: 'boolean' },
    hidden: { control: 'boolean' },
    selecting: { control: 'boolean' },
    selected: { control: 'boolean' },
    photo: { control: false }, style: { control: false }, className: { control: false },
    onFavorite: { control: false }, onHide: { control: false }, onOpen: { control: false }, onBuy: { control: false }, onSelect: { control: false },
  },
  // Remount when a state control changes, so the tile picks up the new starting state.
  render: (args) => (
    <>
      <Tile key={`${args.favorite}${args.hidden}${args.selected}`} {...args} />
      <Toaster />
    </>
  ),
}

export const Default = {}

export const HoverActions = {
  name: 'Hover actions',
  render: (args) => (
    <div className="space-y-3">
      <p className="text-12-r text-type-2">Point at the photo: hide (top right), select (top left) and favourite, download, share and buy (bottom right) fade in.</p>
      <Tile {...args} />
      <Toaster />
    </div>
  ),
}

export const Favourited = { args: { favorite: true } }

export const Hidden = {
  name: 'Hidden (in the Hidden view)',
  args: { hidden: true },
  render: (args) => (
    <div className="space-y-3">
      <p className="text-12-r text-type-2">Point at the photo: the hide button shows an eye, “Unhide”.</p>
      <Tile {...args} />
    </div>
  ),
}

export const Selecting = { name: 'Selecting, not selected', args: { selecting: true } }

export const Selected = { args: { selecting: true, selected: true } }

export const SelectingFavourite = { name: 'Selecting, favourited', args: { selecting: true, favorite: true } }

export const Rounded = { args: { rounded: true } }

export const NoHoverEffect = { name: 'Hover effect off', args: { hoverEffect: false } }

export const DownloadLimit = {
  name: 'With a download limit',
  parameters: { gallery: { left: 12 } },
  render: (args) => (
    <div className="space-y-3">
      <p className="text-12-r text-type-2">Point at the photo: the download button carries the downloads left.</p>
      <Tile {...args} />
      <Toaster />
    </div>
  ),
}

export const ActionsTurnedOff = {
  name: 'Actions turned off by the photographer',
  parameters: { gallery: { perms: { favorites: { on: false, limit: null }, hide: { on: false, bulk: false }, share: false } } },
  render: (args) => (
    <div className="space-y-3">
      <p className="text-12-r text-type-2">Favourites, hiding and sharing are off: only download and buy are left.</p>
      <Tile {...args} />
      <Toaster />
    </div>
  ),
}

export const NoMultiSelect = { name: 'No multi-select (inside a set)', render: (args) => <Tile {...args} selectable={false} /> }

export const Shapes = {
  name: 'Portrait and landscape',
  render: (args) => (
    <div className="flex flex-wrap items-start gap-4">
      <Tile {...args} photo={portrait} width={220} />
      <Tile {...args} photo={landscape} width={360} />
      <Toaster />
    </div>
  ),
}
