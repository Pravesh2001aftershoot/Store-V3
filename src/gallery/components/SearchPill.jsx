import { forwardRef } from 'react'
import { MagnifyingGlass } from '@phosphor-icons/react'
import { cn } from '../../lib/utils'
import { FaceStack } from './FacePane'

/**
 * "Search gallery": the gallery nav's way into search. Looks like a search field (a `surface-2` pill, magnifier,
 * placeholder), but it's one button that opens the search pane (`FacePane` with `search`), where the typing
 * happens. `faces` (person ids) shows the gallery's key faces at the end, so visitors see they can search by
 * person too; leave it empty when face search is off. `query` shows the applied search in place of the
 * placeholder. `active` holds the pressed look while the pane is open. `compact` drops the words (tablet).
 * className is for layout only.
 */
export const SearchPill = forwardRef(function SearchPill({ faces = [], query, active = false, compact = false, label = 'Search gallery', className, ...props }, ref) {
  const text = query ? `“${query}”` : label
  return (
    <button
      ref={ref}
      type="button"
      aria-label={query ? `Search gallery: ${query}` : label}
      aria-haspopup="dialog"
      aria-expanded={active}
      title={compact ? label : undefined}
      {...props}
      className={cn(
        'group flex h-11 min-w-0 items-center gap-2 rounded-full pl-3.5 outline-none transition active:scale-[.98]',
        'bg-surface-2 hover:bg-surface-3 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface-0',
        active && 'bg-surface-3',
        faces.length ? 'pr-1.5' : 'pr-4',
        className
      )}
    >
      <MagnifyingGlass size={20} aria-hidden className="shrink-0 text-type-1" />
      {!compact && <span className={cn('min-w-0 flex-1 truncate text-left text-14-r', query ? 'text-type-0' : 'text-type-2')}>{text}</span>}
      {faces.length > 0 && <FaceStack ids={faces} size="sm" />}
    </button>
  )
})

export default SearchPill
