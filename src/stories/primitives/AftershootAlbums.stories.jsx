import { Plus, SquaresFour } from '@phosphor-icons/react'
import { Button } from '../../components/ui'
import { AftershootAlbumCard, AftershootAlbumsEmpty, AftershootStatusTag, AlbumGalleryCard } from '../../photographer-dashboard/components/AftershootAlbums'
import { ALBUMS } from '../../photographer-dashboard/aftershoot/albums'
import { HIDE_THEME } from '../../../.storybook/theme'

// Galleries › Aftershoot albums on the photographer dashboard: the albums a photographer culls and edits in the Aftershoot
// app. The list shows each as a card; an album's page has the card that creates a gallery from it.

const albums = ALBUMS.map((a, i) => ({ ...a, galleryId: i === 0 ? 'lexie-taylor' : null }))
const gallery = { id: 'lexie-taylor', title: 'Lexie & Taylor — Engagement' }

export default {
  argTypes: HIDE_THEME, // dashboard component: no dark theme
  title: 'Primitives/Aftershoot albums',
  component: AftershootAlbumCard,
}

/** The list's grid: cover, Aftershoot status, a "Gallery" tag once one was made from it, name, client · date, photos. */
export const Cards = {
  render: () => (
    <ul className="grid max-w-[1000px] gap-x-4 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
      {albums.map((a) => <li key={a.id}><AftershootAlbumCard album={a} to="#" /></li>)}
    </ul>
  ),
}

/** One card. */
export const Card = {
  args: { album: albums[1], to: '#' },
  render: (args) => <div className="w-[320px]"><AftershootAlbumCard {...args} /></div>,
}

/** Culling, Editing, Edited. */
export const StatusTags = {
  render: () => (
    <div className="flex gap-2">
      {['culling', 'editing', 'edited'].map((s) => <AftershootStatusTag key={s} status={s} />)}
    </div>
  ),
}

/** On an album's page: no gallery yet, so the card's action is Create gallery. */
export const CreateGallery = {
  render: () => (
    <div className="w-[340px]">
      <AlbumGalleryCard album={albums[1]} action={<Button size="xl" icon={Plus}>Create gallery</Button>} />
    </div>
  ),
}

/** On an album's page once a gallery was made from it: Open gallery. */
export const GalleryCreated = {
  render: () => (
    <div className="w-[340px]">
      <AlbumGalleryCard album={albums[0]} gallery={gallery} action={<Button size="xl" icon={SquaresFour}>Open gallery</Button>} />
    </div>
  ),
}

/** No Aftershoot albums yet: the list's empty state with Open Aftershoot. */
export const Empty = {
  render: () => <div className="max-w-[720px]"><AftershootAlbumsEmpty /></div>,
}
