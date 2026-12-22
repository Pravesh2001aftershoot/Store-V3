import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowSquareOut, CaretDown } from '@phosphor-icons/react'
import { Button, Checkbox } from '../../components/ui'
import { cn } from '../../lib/utils'
import { ease } from '../components/ui'
import WithGallery from './GalleryCover'
import GalleryDetails, { useGalleryMeta } from './GalleryDetails'

// Name | Created on (from 640px) | Files | caret. The checkbox and ⋯ sit outside this grid, so the header lines up with the rows.
const COLS = 'grid min-w-0 flex-1 items-center gap-3 grid-cols-[minmax(0,1fr)_64px_20px] sm:grid-cols-[minmax(0,1fr)_128px_88px_20px]'

/**
 * The Galleries table. One `rounded-2xl` card: a header row (select all, Gallery, Created on, Files), then a row
 * per gallery. A row shows the name, the date created and the file count; clicking the row opens it in height (an
 * accordion, one at a time) to show the price catalog, brand kit, genre and status, with an Open button. The name
 * itself is a link: clicking it opens the gallery, like the Open button.
 * `selected`: a Set of ids · `onToggle(id)` · `onToggleAll(on)` · `renderMenu(gallery)`: the ⋯ menu at the row's end ·
 * `onOpen(gallery)`: the name and the Open button.
 */
export default function GalleriesTable({ items, selected, onToggle, onToggleAll, renderMenu, onOpen }) {
  const [open, setOpen] = useState(null)
  const all = items.length > 0 && items.every((g) => selected.has(g.id))
  const some = items.some((g) => selected.has(g.id))
  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-surface-1">
      <div className="flex h-11 items-center gap-3 border-b border-border bg-surface-2-60 px-3 text-11-sb uppercase text-type-3 sm:px-4">
        <Checkbox checked={all} indeterminate={some && !all} onChange={onToggleAll} className="shrink-0" />
        <div className={COLS}>
          <span>Gallery</span>
          <span className="hidden sm:block">Created on</span>
          <span className="sm:text-left">Files</span>
          <span />
        </div>
        <span className="w-8 shrink-0" />
      </div>
      <ul className="divide-y divide-border">
        {items.map((g) => (
          <Row key={g.id} g={g} open={open === g.id} onOpen={() => setOpen(open === g.id ? null : g.id)} selected={selected.has(g.id)} onToggle={() => onToggle(g.id)} menu={renderMenu(g)} onGo={() => onOpen(g)} />
        ))}
      </ul>
    </div>
  )
}

function Row({ g, open, onOpen, selected, onToggle, menu, onGo }) {
  const details = useGalleryMeta()(g)
  return (
    <WithGallery id={g.id}>
      {({ count }) => (
        <li className={cn('transition', selected && 'bg-surface-2-60')}>
          <div className="flex items-center gap-3 px-3 sm:px-4">
            <Checkbox checked={selected} onChange={onToggle} className="shrink-0" />
            {/* The whole row toggles the details (a button laid over it); the name sits above that button and opens the gallery. */}
            <div className={cn(COLS, 'relative min-h-16 py-3')}>
              <button
                type="button"
                onClick={onOpen}
                aria-expanded={open}
                aria-label={`${g.title}, ${open ? 'hide' : 'show'} details`}
                className="absolute inset-0 outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-edge-0"
              />
              <span className="min-w-0">
                <Button variant="link" size="lg" underline="always" onClick={onGo} className="z-10">{g.title}</Button>
                <span className="pointer-events-none mt-0.5 block truncate text-12-r text-type-3 sm:hidden">{details.created}</span>
              </span>
              <span className="pointer-events-none hidden truncate text-13-r text-type-1 sm:block">{details.created}</span>
              <span className="pointer-events-none text-13-r text-type-1 tabular-nums">{count}</span>
              <CaretDown size={16} className={cn('pointer-events-none text-type-3 transition-transform duration-300', open && 'rotate-180')} />
            </div>
            <div className="shrink-0">{menu}</div>
          </div>
          <AnimatePresence initial={false}>
            {open && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.3, ease }}
                className="overflow-hidden"
              >
                <div className="flex flex-col gap-4 px-3 pb-5 pt-1 sm:flex-row sm:items-end sm:justify-between sm:px-4 sm:pl-[52px]">
                  <GalleryDetails meta={details} count={count} fields={['catalog', 'kit', 'genre', 'status']} layout="grid" className="flex-1" />
                  <Button variant="outline" size="md" icon={ArrowSquareOut} onClick={onGo} className="max-sm:w-full">Open gallery</Button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </li>
      )}
    </WithGallery>
  )
}
