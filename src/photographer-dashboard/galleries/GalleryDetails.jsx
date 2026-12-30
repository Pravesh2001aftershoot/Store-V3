import { Badge } from '../../components/ui'
import { cn, plural } from '../../lib/utils'
import { genreOf } from '../../data/galleries'
import { useBrandKits } from '../../data/brandKits'
import { useCatalogs } from '../../data/storeConfig'

/** "Sep 20, 2026": when a gallery was created. */
export const createdOn = (g) => new Date(g.created ?? 0).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })

/** The names a gallery's details need: its price catalog, its brand kit and its genre (`—` when not set). */
export function useGalleryMeta() {
  const { catalogs } = useCatalogs()
  const brand = useBrandKits()
  return (g) => ({
    catalog: catalogs.find((c) => c.id === g.catalogId)?.name ?? 'Main catalog',
    kit: brand.kitOf(g.id)?.name ?? '—',
    genre: genreOf(g) || '—',
    created: createdOn(g),
    published: g.status === 'published',
  })
}

/** Draft / Published, as the gallery cards used to show it. */
export const StatusTag = ({ published }) => (published ? <Badge size="md" tone="success">Published</Badge> : <Badge size="md" tone="neutral">Draft</Badge>)

const LABELS = {
  catalog: 'Price catalog',
  kit: 'Brand kit',
  files: 'Files',
  genre: 'Genre',
  created: 'Created on',
  status: 'Status',
}

/**
 * A gallery's details as label / value rows. `fields`: which to show, in order, from `catalog`, `kit`, `files`,
 * `genre`, `created`, `status`. `layout` `list` (default: label left, value right, in the info popover) or `grid`
 * (label over value in columns, in an expanded table row). `meta` is `useGalleryMeta()(gallery)`; `count` the file count.
 */
export default function GalleryDetails({ meta, count, fields = ['catalog', 'kit', 'files', 'genre', 'created', 'status'], layout = 'list', className }) {
  const value = (f) => {
    if (f === 'files') return plural(count, 'file')
    if (f === 'status') return <StatusTag published={meta.published} />
    return meta[f]
  }
  const grid = layout === 'grid'
  return (
    <dl className={cn(grid ? 'grid grid-cols-2 gap-x-6 gap-y-4 lg:grid-cols-4' : 'space-y-3', className)}>
      {fields.map((f) => (
        <div key={f} className={cn('min-w-0', !grid && 'flex items-center justify-between gap-4')}>
          <dt className={cn(grid ? 'mb-1 text-12-r text-type-3' : 'shrink-0 text-13-r text-type-2')}>{LABELS[f]}</dt>
          <dd className={cn('min-w-0 truncate text-13-m text-type-0', !grid && 'text-right')}>{value(f)}</dd>
        </div>
      ))}
    </dl>
  )
}
