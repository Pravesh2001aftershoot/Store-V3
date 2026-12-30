import { Link } from 'react-router-dom'
import { ArrowSquareOut, Images, Sparkle, SquaresFour } from '@phosphor-icons/react'
import { Button, Badge } from '../../components/ui'
import { cn } from '../../lib/utils'
import { ALBUM_STATUS, coverOf } from '../aftershoot/albums'
import { Empty } from './ui'

// The building blocks of Galleries › Aftershoot albums (the albums a photographer culls and edits in the
// Aftershoot app): the album card on the list, its status tag, the empty state, and the card on an
// album's page that creates a gallery from it. Stories: Primitives/Aftershoot albums.

export const AFTERSHOOT_URL = 'https://aftershoot.com'

/** "1,240 photos". */
export const photoCount = (n) => `${n.toLocaleString('en-US')} ${n === 1 ? 'photo' : 'photos'}`

/** Where the album is in Aftershoot: Culling (`muted`), Editing (`warn`) or Edited (`success`). */
export function AftershootStatusTag({ status, size = 'md', className }) {
  const s = ALBUM_STATUS[status] ?? ALBUM_STATUS.edited
  return <Badge size={size} tone={s.tone} className={className}>{s.label}</Badge>
}

/** "Open Aftershoot": the Aftershoot site in a new tab. Pass Button props (variant, size, className). */
export function OpenAftershootButton(props) {
  return <Button as="a" href={AFTERSHOOT_URL} target="_blank" rel="noreferrer" iconRight={ArrowSquareOut} {...props}>Open Aftershoot</Button>
}

/**
 * One album on the list: the cover at 3:2 (`rounded-2xl`, grows to 1.02 on hover) with the status tag
 * top left and, once a gallery was made from it, a "Gallery" tag top right; under it the name
 * `14-M`, "<client> · <date>" `12-R`, and the photo count. The whole card links to `to` (the album's page).
 */
export function AftershootAlbumCard({ album, to, className }) {
  const photo = coverOf(album)
  return (
    <Link to={to} aria-label={album.name} className={cn('group block rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-(color:--ui--ring-dash-aftershoot-focus)', className)}>
      <span className="relative block aspect-[3/2] overflow-hidden rounded-2xl bg-(--ui--surface-dash-aftershoot-cover)">
        {photo && <img src={photo.thumb ?? photo.src} alt="" loading="lazy" draggable={false} className="h-full w-full object-cover transition duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.02]" />}
        <span className="absolute left-3 top-3"><AftershootStatusTag status={album.status} /></span>
        {album.galleryId && <span className="absolute right-3 top-3"><Badge size="md" tone="dark">Gallery</Badge></span>}
      </span>
      <span className="mt-3 block truncate text-14-m text-(--ui--text-dash-aftershoot-title)">{album.name}</span>
      <span className="mt-0.5 block truncate text-12-r text-(--ui--text-dash-aftershoot-detail)">{album.client} · {album.date}</span>
      <span className="mt-1 block truncate text-12-r tabular-nums text-(--ui--text-dash-aftershoot-meta)">{photoCount(album.photos)}</span>
    </Link>
  )
}

/** No Aftershoot albums yet: the dashboard `Empty` with "Open Aftershoot". */
export function AftershootAlbumsEmpty() {
  return (
    <Empty icon={Images} title="No Aftershoot albums yet" action={<OpenAftershootButton variant="outline" size="md" />}>
      Albums you cull and edit in Aftershoot show up here. Open one to create a gallery from it.
    </Empty>
  )
}

/**
 * The card on an album's page that makes it a gallery. Without a gallery: a 40px disc with a `Sparkle`,
 * "Create a gallery from this album", what the gallery gets, and `action` (the Create gallery button;
 * on phones the page puts it in `BottomCTA` and passes none). With one (`gallery` set): a
 * `SquaresFour` disc, "Gallery created", the gallery's title, and `action` (Open gallery).
 */
export function AlbumGalleryCard({ album, gallery, action, className }) {
  const Icon = gallery ? SquaresFour : Sparkle
  return (
    <div className={cn('rounded-2xl border-(length:--stroke) border-(color:--ui--border-dash-aftershoot-cta) bg-(--ui--surface-dash-aftershoot-cta) p-5', className)}>
      <span className="grid h-10 w-10 place-items-center rounded-full bg-(--ui--surface-dash-aftershoot-cta-icon) text-(--ui--text-dash-aftershoot-cta-icon)">
        <Icon size={20} />
      </span>
      {gallery ? (
        <>
          <p className="mt-4 text-16-m text-(--ui--text-dash-aftershoot-title)">Gallery created</p>
          <p className="mt-1 text-14-r-p text-(--ui--text-dash-aftershoot-detail)">
            This album is the gallery <span className="text-(--ui--text-dash-aftershoot-title)">{gallery.title}</span>. Open it to change the cover, layout and settings, or to share it.
          </p>
        </>
      ) : (
        <>
          <p className="mt-4 text-16-m text-(--ui--text-dash-aftershoot-title)">Create a gallery from this album</p>
          <p className="mt-1 text-14-r-p text-(--ui--text-dash-aftershoot-detail)">
            Your client gets a gallery of this album’s {photoCount(album.photos)}, named “{album.name}”. It opens in the editor so you can pick a cover and layout before you share it.
          </p>
        </>
      )}
      {action && <div className="mt-5 [&>*]:w-full">{action}</div>}
    </div>
  )
}
