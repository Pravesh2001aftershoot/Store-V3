import { useMemo, useState } from 'react'
import { Plus, X } from '@phosphor-icons/react'
import { GalleryProvider } from '../../data/galleries'
import { bgClass, layoutOf, spreadRatio } from '../../data/albums'
import { useGalleryLibrary } from '../../gallery/lib/library'
import { useGalleryData } from '../../gallery/lib/useGalleryData'
import { cn } from '../../lib/utils'

const NONE = []
const FALLBACK_COLLECTIONS = ['Highlights']

/**
 * Reads an album's gallery photos. Render prop: `children({ photos, byId, gallery })`.
 * `gallery` is null when the album's gallery has been deleted (frames then show as missing).
 */
export function WithAlbumPhotos({ galleryId, children }) {
  return (
    <GalleryProvider id={galleryId}>
      <Inner galleryId={galleryId}>{children}</Inner>
    </GalleryProvider>
  )
}

function Inner({ galleryId, children }) {
  const data = useGalleryData(galleryId)
  const lib = useGalleryLibrary(data?.base ?? NONE, data?.baseCollections ?? FALLBACK_COLLECTIONS)
  const byId = useMemo(() => new Map(lib.all.map((p) => [p.id, p])), [lib.all])
  return children({ photos: lib.photos, byId, gallery: data?.meta ?? null })
}

/**
 * One spread: two pages with the fold down the middle and the layout's frames on top.
 * Static by default (cards, the spread strip). With `interactive`, frames take clicks and drops:
 *   onFrame(i)            — a frame was clicked (select it, or place the picked photo)
 *   onDropPhoto(i, id)    — a photo was dropped from the tray
 *   onSwap(from, to)      — a frame was dragged onto another frame
 *   onClear(i)            — the frame's ✕ was pressed
 */
export default function Spread({ spread, size, byId, interactive, selected, locked, onFrame, onDropPhoto, onSwap, onClear, className }) {
  const layout = layoutOf(spread.layout)
  const [over, setOver] = useState(null)
  const dark = spread.bg === 'black'

  return (
    <div
      className={cn('relative w-full overflow-hidden', bgClass(spread.bg), className)}
      style={{ aspectRatio: spreadRatio(size) }}
    >
      {layout.frames.map(([x, y, w, h], i) => {
        const id = spread.photos[i]
        const photo = id ? byId.get(id) : null
        const missing = id && !photo
        const isSel = interactive && selected === i
        const frameStyle = { left: `${x}%`, top: `${y}%`, width: `${w}%`, height: `${h}%` }
        if (!interactive) {
          return (
            <div key={i} className={cn('absolute overflow-hidden', dark ? 'bg-static-white-10' : 'bg-scrim-5')} style={frameStyle}>
              {photo && <img src={photo.thumb ?? photo.src} alt="" draggable={false} loading="lazy" className="h-full w-full object-cover" />}
            </div>
          )
        }
        return (
          <div
            key={i}
            role="button"
            tabIndex={0}
            aria-label={photo ? `Frame ${i + 1}: ${photo.name ?? 'photo'}` : `Empty frame ${i + 1}`}
            aria-pressed={isSel}
            onClick={() => onFrame?.(i)}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onFrame?.(i))}
            draggable={!!photo && !locked}
            onDragStart={(e) => {
              e.dataTransfer.setData('text/album-frame', String(i))
              e.dataTransfer.effectAllowed = 'move'
            }}
            onDragOver={(e) => {
              if (locked) return
              e.preventDefault()
              setOver(i)
            }}
            onDragLeave={() => setOver((o) => (o === i ? null : o))}
            onDrop={(e) => {
              e.preventDefault()
              setOver(null)
              if (locked) return
              const pid = e.dataTransfer.getData('text/album-photo')
              const from = e.dataTransfer.getData('text/album-frame')
              if (pid) onDropPhoto?.(i, pid)
              else if (from !== '' && Number(from) !== i) onSwap?.(Number(from), i)
            }}
            className={cn(
              'group absolute overflow-hidden outline-none transition',
              photo ? 'cursor-grab active:cursor-grabbing' : 'cursor-pointer',
              !photo && (dark ? 'bg-static-white-10 text-static-white-60' : 'bg-scrim-5 text-type-3'),
              over === i && 'brightness-90'
            )}
            style={frameStyle}
          >
            {photo ? (
              <img src={photo.thumb ?? photo.src} alt="" draggable={false} className="pointer-events-none h-full w-full object-cover" />
            ) : (
              <span className="pointer-events-none flex h-full w-full flex-col items-center justify-center gap-1 border border-dashed border-current/40 text-center">
                <Plus size={16} />
                <span className="text-11-m max-sm:hidden">{missing ? 'Photo removed' : 'Drop a photo'}</span>
              </span>
            )}
            {/* Picked, drop target or keyboard focus: a ring drawn over the photo. */}
            <span className={cn('pointer-events-none absolute inset-0 ring-inset transition', isSel || over === i ? 'ring-2 ring-primary' : 'ring-0 group-focus-visible:ring-2 group-focus-visible:ring-primary')} />
            {photo && !locked && (
              <button
                type="button"
                aria-label={`Remove photo from frame ${i + 1}`}
                onClick={(e) => { e.stopPropagation(); onClear?.(i) }}
                className="absolute right-1.5 top-1.5 grid h-7 w-7 place-items-center rounded-full bg-scrim-60 text-static-white opacity-0 transition hover:bg-scrim-85 group-hover:opacity-100 group-focus-within:opacity-100 max-sm:opacity-100"
              >
                <X size={12} weight="bold" />
              </button>
            )}
          </div>
        )
      })}
      {/* The fold between the two pages. */}
      <span aria-hidden className="pointer-events-none absolute inset-y-0 left-1/2 w-6 -translate-x-1/2 bg-gradient-to-r from-transparent via-scrim-5 to-transparent" />
    </div>
  )
}

/** A layout's frames as a small diagram, for the layout picker. */
export function LayoutThumb({ layout, active }) {
  return (
    <span className={cn('relative block aspect-[2/1] w-full rounded-md border bg-surface-1', active ? 'border-type-0' : 'border-border')}>
      {layout.frames.map(([x, y, w, h], i) => (
        <span key={i} className={cn('absolute rounded-[2px]', active ? 'bg-type-0' : 'bg-type-3/60')} style={{ left: `calc(${x}% + 1px)`, top: `calc(${y}% + 1px)`, width: `calc(${w}% - 2px)`, height: `calc(${h}% - 2px)` }} />
      ))}
      <span className="absolute inset-y-0 left-1/2 w-px bg-border" />
    </span>
  )
}
