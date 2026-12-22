import { AnimatePresence, motion } from 'framer-motion'
import { X } from '@phosphor-icons/react'
import { Tooltip } from '../../components/ui'
import { cn } from '../../lib/utils'
import { ease } from './ui'

/**
 * Floating bar while rows, cards or photos are selected: ✕ clears, "N selected", "Select all N" (from 640px,
 * only while some are left unselected) and the bulk actions (`children`: `BarButton`s, or a `Menu` whose trigger
 * is one). A dark pill, 20px above the bottom edge, 720px max. Slides up and fades in (0.3s, app curve).
 * Used by Photos and by Galleries (grid and table).
 */
export function SelectionBar({ count, total, onAll, onClear, children }) {
  return (
    <AnimatePresence>
      {count > 0 && (
        <motion.div
          initial={{ y: 24, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 24, opacity: 0 }}
          transition={{ duration: 0.3, ease }}
          className="fixed inset-x-3 z-50 mx-auto flex max-w-[720px] items-center gap-1 rounded-full bg-type-0 p-1.5 pl-2 text-static-white shadow-[0_20px_50px_-15px_rgba(0,0,0,.5)]"
          style={{ bottom: 20 }}
        >
          <button onClick={onClear} aria-label="Clear selection" className="grid h-9 w-9 shrink-0 place-items-center rounded-full transition hover:bg-static-white-10">
            <X size={16} />
          </button>
          <p className="min-w-0 truncate pl-1 text-13-m tabular-nums">{count} selected</p>
          {count < total && (
            <button onClick={onAll} className="hidden h-9 shrink-0 rounded-full px-3 text-13-r text-static-white-80 transition hover:bg-static-white-10 hover:text-static-white sm:block">
              Select all {total}
            </button>
          )}
          <span className="flex-1" />
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  )
}

/** An action on the `SelectionBar`: 16px icon and label (label hidden on phones, kept as the tooltip). `danger` for Delete. */
export function BarButton({ icon: Icon, label, danger, ...props }) {
  return (
    <button
      {...props}
      className={cn('flex h-9 shrink-0 items-center gap-1.5 rounded-full px-3 text-13-m transition hover:bg-static-white-10 max-sm:px-2.5', danger && 'text-type-error-on-dark')}
    >
      <Icon size={16} />
      <span className="max-sm:sr-only">{label}</span>
      <Tooltip title={label} />
    </button>
  )
}
