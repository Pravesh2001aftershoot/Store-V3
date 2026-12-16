import { Link, Navigate, useParams } from 'react-router-dom'
import { ArrowLeft, Plus, SquaresFour } from '@phosphor-icons/react'
import { Button } from '../../components/ui'
import { useGalleries } from '../../data/galleries'
import { BottomCTA, PageHeader } from '../components/ui'
import { AftershootStatusTag, AlbumGalleryCard, photoCount } from '../components/AftershootAlbums'
import { usePhone } from '../lib/hooks'
import { ALBUMS_PATH, albumPhotos, useAftershootAlbums, useCreateGallery } from './albums'

const PREVIEW = 24

/**
 * One Aftershoot album (`/dashboard/galleries/aftershoot/:albumId`): ← Aftershoot albums, the name with
 * its status tag, "<client> · <date> · N photos", then its photos (the first 24) beside the
 * `AlbumGalleryCard` (above the photos below 1024px, a sticky column beside them from 1024px). The
 * primary action is **Create gallery** (makes a gallery from the album and opens it in the editor) or,
 * once it has one, **Open gallery**: in the card on tablet / desktop, in `BottomCTA` on phones. Unknown ids go back to the list.
 */
export default function AftershootAlbumPage() {
  const { albumId } = useParams()
  const album = useAftershootAlbums().find((a) => a.id === albumId)
  const { galleries } = useGalleries()
  const createGallery = useCreateGallery()
  const phone = usePhone()
  if (!album) return <Navigate to={ALBUMS_PATH} replace />

  const gallery = album.galleryId ? galleries.find((g) => g.id === album.galleryId) : null
  const size = phone ? '2xl' : 'xl'
  const primary = gallery
    ? <Button as={Link} to={`/dashboard/galleries/${gallery.id}/design`} size={size} icon={SquaresFour}>Open gallery</Button>
    : <Button size={size} icon={Plus} onClick={() => createGallery(album)}>Create gallery</Button>
  const shown = albumPhotos(album, PREVIEW)

  return (
    <div className="mx-auto max-w-[1400px] px-4 pb-16 pt-6 md:px-8 md:pt-10">
      <Link to={ALBUMS_PATH} className="inline-flex items-center gap-1.5 text-13-m text-type-2 transition hover:text-type-0">
        <ArrowLeft size={16} /> Aftershoot albums
      </Link>
      <PageHeader
        className="mt-3"
        title={<span className="flex min-w-0 items-center gap-3"><span className="truncate">{album.name}</span><AftershootStatusTag status={album.status} /></span>}
      />
      <p className="mt-1.5 text-13-r tabular-nums text-type-2">{album.client} · {album.date} · {photoCount(album.photos)}</p>

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <section aria-label="Photos">
          <ul className="grid grid-cols-3 gap-1.5 sm:grid-cols-4 xl:grid-cols-6">
            {shown.map((p, i) => (
              <li key={`${p.id}-${i}`} className="aspect-square overflow-hidden rounded-lg bg-(--ui--surface-dash-aftershoot-photo)">
                <img src={p.thumb ?? p.src} alt="" loading="lazy" draggable={false} className="h-full w-full object-cover" />
              </li>
            ))}
          </ul>
          {album.photos > shown.length && (
            <p className="mt-3 text-12-r tabular-nums text-type-3">Showing {shown.length} of {photoCount(album.photos)}</p>
          )}
        </section>
        <AlbumGalleryCard album={album} gallery={gallery} action={!phone && primary} className="lg:sticky lg:top-6 max-lg:order-first" />
      </div>

      <BottomCTA>{primary}</BottomCTA>
    </div>
  )
}
