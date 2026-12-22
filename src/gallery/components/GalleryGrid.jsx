import { useMemo } from 'react'
import { COLUMNS, GAP, MARGIN } from '../lib/settings'
import { useBreakpoint, useInfinite } from '../lib/hooks'
import { justifiedRows, masonry } from '../lib/layout'
import Photo from './Photo'
import SectionHeader from '../templates/set-header/SectionHeader'
import { Spinner } from '../../components/ui'

/** DOM id of a collection's section heading (used for jumping and scroll-spy). */
export const sectionId = (name) => `collection-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`

/**
 * Gallery grid with infinite scroll.
 * `photos` is one flat list; optional `sections` ({ title, start, end } ranges into it) split it into
 * titled blocks so the whole gallery reads as one continuous scroll. Indexes passed to `onOpen` / `onSelect` are into `photos`.
 *  orientation  vertical → masonry columns · horizontal → justified rows
 *  size         small 4 · medium 3 · large 2 per row (desktop; fewer on smaller screens)
 *  spacing      airy · thin · none
 *  reveal       how photos arrive as they scroll into view (`REVEAL`); changing it remounts the tiles so it replays
 * `headings` (from `useSectionConfig`) styles each section's heading; `onEditHeading(title)` adds its pencil.
 * `promo` (`{ after, node }`) puts a campaign card (`node`) in the grid, full width, after the first `after` photos.
 */
export default function GalleryGrid({ photos, sections, settings, favorites, onFavorite, hidden, onHide, onOpen, onBuy, selecting = false, selected, onSelect, headings, onEditHeading, promo, resetKey, minCount = 0, emptyMessage = 'No photos here yet' }) {
  const bp = useBreakpoint()
  const columns = COLUMNS[settings.size][bp]
  const gap = GAP[settings.spacing][bp]
  const margin = MARGIN[settings.spacing][bp]
  const { count, ref, done, loading } = useInfinite(photos.length, { batch: 24, resetKey, min: minCount })

  const blocks = useMemo(() => {
    const ranges = sections ?? [{ start: 0, end: photos.length }]
    return ranges
      .map((r, index) => ({ ...r, index, items: photos.slice(r.start, Math.min(r.end, count)) }))
      .filter((b) => b.items.length > 0)
  }, [photos, sections, count])

  // `order` is the tile's place in its row (its column, in masonry), so a reveal can step along the row.
  const tile = (offset, { item, index }, style, order = 0) => (
    <Photo
      key={item.id}
      photo={item}
      style={style}
      favorite={favorites.has(item.id)}
      onFavorite={() => onFavorite(item.id)}
      hidden={hidden.has(item.id)}
      onHide={() => onHide(item.id)}
      onOpen={() => onOpen(offset + index)}
      onBuy={() => onBuy(item)}
      selecting={selecting}
      selected={selected?.has(item.id)}
      onSelect={onSelect ? (e) => onSelect(offset + index, e) : undefined}
      hoverEffect={settings.hover !== false}
      rounded={settings.corners === 'rounded'}
      reveal={settings.reveal}
      order={order}
    />
  )

  // One run of photos in the chosen arrangement. `start` is the first photo's index in `photos`.
  const layout = (items, start) => (
    columns === 1 ? (
      // One per row (large on mobile): each photo spans the full width, height follows its aspect ratio.
      <div className="flex flex-col" style={{ gap }}>
        {items.map((item, index) => tile(start, { item, index }, { width: '100%' }))}
      </div>
    ) : settings.orientation === 'vertical' ? (
      <div className="flex items-start" style={{ gap }}>
        {masonry(items, columns).map((col, i) => (
          <div key={i} className="flex min-w-0 flex-1 flex-col" style={{ gap }}>
            {col.map((cell) => tile(start, cell, undefined, i))}
          </div>
        ))}
      </div>
    ) : (
      <div className="flex flex-col" style={{ gap }}>
        {justifiedRows(items, columns).map((row, r) => (
          <div key={r} className="flex" style={{ gap }}>
            {row.cells.map((cell, k) => tile(start, cell, { flex: `${cell.item.w / cell.item.h} 1 0%` }, k))}
            {row.spacers.map((ratio, k) => (
              <div key={`s${k}`} aria-hidden style={{ flex: `${ratio} 1 0%` }} />
            ))}
          </div>
        ))}
      </div>
    )
  )

  // A block, cut where the campaign card goes (after `promo.after` photos, or after the last one when there are fewer).
  const cut = promo ? Math.min(promo.after, photos.length) : -1
  const pieces = (b) => {
    const k = cut - b.start
    if (cut < 0 || k <= 0 || k > b.items.length) return [{ start: b.start, items: b.items }]
    return [
      { start: b.start, items: b.items.slice(0, k) },
      { card: true },
      ...(k < b.items.length ? [{ start: b.start + k, items: b.items.slice(k) }] : []),
    ]
  }

  return (
    <section aria-label="Photos" style={{ padding: `${margin}px ${margin}px 0` }} className="mx-auto w-full max-w-[1800px]">
      {blocks.map((b, i) => (
        <div key={b.title ?? 'all'}>
          {b.title && (
            <SectionHeader
              id={sectionId(b.title)}
              style={headings.styleFor(b.title)}
              words={headings.words(b.title, b.end - b.start)}
              index={b.index}
              onEdit={onEditHeading && (() => onEditHeading(b.title))}
            />
          )}
          {pieces(b).map((piece) => piece.card ? (
            <div key="promo" id="campaign-card" style={{ paddingBlock: Math.max(gap, 12) }}>{promo.node}</div>
          ) : (
            <div key={`${piece.start}-${settings.reveal ?? 'none'}`}>{layout(piece.items, piece.start)}</div>
          ))}
        </div>
      ))}

      <div ref={ref} className="flex h-28 items-center justify-center text-13-r text-type-3">
        {loading && <Spinner label="Loading more photos" />}
        {done && photos.length > 0 && <span>You’ve seen all {photos.length} photos</span>}
        {photos.length === 0 && <span>{emptyMessage}</span>}
      </div>
    </section>
  )
}
