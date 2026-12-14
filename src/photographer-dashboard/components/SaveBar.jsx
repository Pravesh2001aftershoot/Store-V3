import { AnimatePresence, motion } from 'framer-motion'
import { Button } from '../../components/ui'
import { cn } from '../../lib/utils'
import { usePhone } from '../lib/hooks'
import { ease } from './ui'

/**
 * While there are unsaved changes: Dismiss and Save. Tablet/desktop: a dark pill stuck to the bottom
 * of the page. Phones: the bottom CTA bar fixed to the screen, status line then Save over Dismiss.
 */
export default function SaveBar({ show, blocker, onSave, onDismiss }) {
  const phone = usePhone()
  const status = (
    <span className="flex items-center gap-2 text-13-m">
      <span className={cn('h-1.5 w-1.5 rounded-full', blocker ? 'bg-(--ui--surface-dash-save-dot-blocker)' : phone ? 'bg-(--ui--surface-dash-save-dot)' : 'bg-(--ui--surface-dash-save-dot-on-pill)')} />
      {blocker ?? 'Unsaved changes'}
    </span>
  )
  return (
    <AnimatePresence>
      {show && (phone ? (
        <motion.div
          key="phone"
          initial={{ y: '100%' }}
          animate={{ y: 0 }}
          exit={{ y: '100%' }}
          transition={{ duration: 0.45, ease }}
          className="fixed inset-x-0 bottom-0 z-40 flex flex-col gap-2 border-t-(length:--stroke) border-(color:--ui--border-dash-save-bar) bg-(--ui--surface-dash-save-bar) px-4 pb-[max(12px,env(safe-area-inset-bottom))] pt-3 text-(--ui--text-dash-save-bar) backdrop-blur-md"
          role="status"
        >
          <div className="px-1 pb-1">{status}</div>
          <Button size="2xl" onClick={onSave} className="w-full">Save</Button>
          <Button variant="ghost" size="2xl" onClick={onDismiss} className="w-full">Dismiss</Button>
        </motion.div>
      ) : (
        <motion.div
          key="desktop"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 16 }}
          transition={{ duration: 0.3, ease }}
          className="sticky bottom-4 z-20 mx-auto mt-6 flex w-fit max-w-full items-center gap-2 rounded-full bg-(--ui--surface-dash-save-pill) py-2 pl-5 pr-2 text-(--ui--text-dash-save-pill) shadow-[0_10px_30px_rgba(0,0,0,.22)]"
          role="status"
        >
          <span className="mr-2">{status}</span>
          <Button variant="ghost" size="md" onClick={onDismiss} className="text-(--ui--text-dash-save-pill-dismiss) hover:bg-(--ui--surface-dash-save-pill-dismiss-hover) hover:text-(--ui--text-dash-save-pill-dismiss-hover)">Dismiss</Button>
          <Button variant="light" size="md" onClick={onSave}>Save</Button>
        </motion.div>
      ))}
    </AnimatePresence>
  )
}
