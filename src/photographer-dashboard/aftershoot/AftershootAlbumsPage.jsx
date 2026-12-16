import { useState } from 'react'
import { Tabs } from '../../components/ui'
import { Empty, PageHeader } from '../components/ui'
import { AftershootAlbumCard, AftershootAlbumsEmpty, OpenAftershootButton } from '../components/AftershootAlbums'
import { ALBUM_STATUS, albumPath, useAftershootAlbums } from './albums'

const FILTERS = ['all', 'edited', 'editing', 'culling']

/**
 * Galleries › Aftershoot albums (`/dashboard/galleries/aftershoot`): every album the photographer culls
 * and edits in Aftershoot, newest first, as cover cards. Tabs filter by Aftershoot status (with counts).
 * A card opens the album's page, where Create gallery makes a gallery from it. "Open Aftershoot" in
 * the header is a utility link, so it stays there on phones too.
 */
export default function AftershootAlbumsPage() {
  const albums = useAftershootAlbums()
  const [filter, setFilter] = useState('all')
  const shown = filter === 'all' ? albums : albums.filter((a) => a.status === filter)

  return (
    <div className="mx-auto max-w-[1400px] px-4 pb-16 pt-6 md:px-8 md:pt-10">
      <PageHeader title="Aftershoot albums" actions={<OpenAftershootButton variant="outline" size="xl" />} />
      <p className="mt-1.5 text-13-r text-type-2">Albums you cull and edit in Aftershoot. Open one to create a gallery from it.</p>

      {albums.length > 0 && (
        <div className="-mx-4 mt-6 border-b border-border px-4 md:mx-0 md:px-0">
          <Tabs
            label="Album status"
            items={FILTERS.map((f) => ({ id: f, label: f === 'all' ? 'All' : ALBUM_STATUS[f].label, count: f === 'all' ? albums.length : albums.filter((a) => a.status === f).length }))}
            value={filter}
            onChange={setFilter}
            className="-mb-px"
          />
        </div>
      )}

      <div className="mt-6">
        {albums.length === 0 ? (
          <AftershootAlbumsEmpty />
        ) : shown.length === 0 ? (
          <Empty title={`No ${ALBUM_STATUS[filter].label.toLowerCase()} albums`} />
        ) : (
          <ul className="grid gap-x-4 gap-y-6 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
            {shown.map((a) => (
              <li key={a.id}><AftershootAlbumCard album={a} to={albumPath(a.id)} /></li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
