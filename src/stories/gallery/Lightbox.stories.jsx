import { useState } from 'react'
import Lightbox from '../../gallery/components/Lightbox'
import Toaster from '../../gallery/components/Toaster'
import { notify } from '../../gallery/lib/actions'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/gallery/Lightbox.md?raw'
import { idsOf, overlayParameters, pagePhotos, withGallery } from './fixtures'

const toggle = (set, id) => {
  const n = new Set(set)
  n.has(id) ? n.delete(id) : n.add(id)
  return n
}

/** The viewer with GalleryPage's state: the open photo, favourites and hidden photos. Close it to get an Open button back. */
function Viewer({ start = 0, favourited = false, hiddenPhoto = false, list = pagePhotos }) {
  const [index, setIndex] = useState(start)
  const [favorites, setFavorites] = useState(() => (favourited ? idsOf(list.slice(start), 1) : new Set()))
  const [hidden, setHidden] = useState(() => (hiddenPhoto ? idsOf(list.slice(start), 1) : new Set()))
  return (
    <div className="grid min-h-screen place-items-center bg-background">
      <button onClick={() => setIndex(start)} className="rounded-full bg-primary px-4 py-2 text-14-m text-primary-foreground">
        Open lightbox
      </button>
      <Lightbox
        photos={list}
        index={index}
        onIndex={setIndex}
        onClose={() => setIndex(null)}
        favorites={favorites}
        onFavorite={(id) => setFavorites((s) => toggle(s, id))}
        hidden={hidden}
        onHide={(id) => setHidden((s) => toggle(s, id))}
        onBuy={(p) => notify(`Buy a print of ${p.name}`)}
      />
      <Toaster />
    </div>
  )
}

export default {
  title: 'Gallery/Lightbox',
  component: Lightbox,
  decorators: [withGallery],
  parameters: { ...specDocs(spec), ...overlayParameters(specDocs(spec).docs) },
  argTypes: {
    photos: { control: false }, index: { control: false }, onIndex: { control: false }, onClose: { control: false },
    favorites: { control: false }, onFavorite: { control: false }, hidden: { control: false }, onHide: { control: false }, onBuy: { control: false },
  },
  render: () => <Viewer />,
}

export const Default = { name: 'Open' }

export const Favourited = { render: () => <Viewer favourited /> }

export const Hidden = { name: 'Hidden photo (Unhide)', render: () => <Viewer hiddenPhoto /> }

export const DownloadLimit = { name: 'With a download limit', parameters: { gallery: { left: 12 } } }

export const ActionsTurnedOff = {
  name: 'Actions turned off by the photographer',
  parameters: { gallery: { perms: { favorites: { on: false, limit: null }, hide: { on: false, bulk: false }, share: false } } },
}

export const LastPhoto = { name: 'Last photo (wraps to the first)', render: () => <Viewer start={pagePhotos.length - 1} /> }

export const Tablet = { name: 'Tablet', globals: { viewport: { value: 'tablet' } } }

export const Phone = { name: 'Phone (swipe, Buy print as an icon)', globals: { viewport: { value: 'phone' } } }
