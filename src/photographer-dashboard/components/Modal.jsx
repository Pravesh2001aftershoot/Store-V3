import * as Dialog from '@radix-ui/react-dialog'
import { AnimatePresence, motion } from 'framer-motion'
import { X } from '@phosphor-icons/react'
import { ease, PHONE_STACK } from './ui'
import { cn } from '../../lib/utils'
import { usePhone } from '../lib/hooks'

/**
 * A focused dialog for short forms (new gallery, gallery settings, new catalog): a centred card,
 * or a sheet from the bottom on phones. `footer` holds the actions. `size="lg"` widens the card to
 * 880px for work that needs room (the order crop editor).
 */
export default function Modal({ open, onOpenChange, title, children, footer, size = 'md' }) {
  const phone = usePhone()
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <AnimatePresence>
        {open && (
          <Dialog.Portal forceMount>
            <Dialog.Overlay asChild forceMount>
              <motion.div className="fixed inset-0 z-[70] bg-(--ui--surface-dash-modal-backdrop)" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} />
            </Dialog.Overlay>
            <Dialog.Content asChild forceMount aria-describedby={undefined}>
              <motion.div
                initial={phone ? { y: '100%' } : { opacity: 0, y: 12, scale: 0.98 }}
                animate={phone ? { y: 0 } : { opacity: 1, y: 0, scale: 1 }}
                exit={phone ? { y: '100%' } : { opacity: 0, y: 8, scale: 0.98 }}
                transition={{ duration: phone ? 0.45 : 0.22, ease }}
                className={
                  phone
                    ? 'fixed inset-x-0 bottom-0 z-[71] flex max-h-[92svh] flex-col rounded-t-3xl bg-(--ui--surface-dash-modal) pb-[env(safe-area-inset-bottom)] outline-none'
                    : cn(
                        'fixed inset-0 z-[71] m-auto flex h-fit max-h-[86svh] flex-col rounded-2xl bg-(--ui--surface-dash-modal) shadow-[0_30px_80px_-20px_rgba(0,0,0,.4)] outline-none',
                        size === 'lg' ? 'w-[min(880px,calc(100vw-32px))]' : 'w-[min(520px,calc(100vw-32px))]'
                      )
                }
              >
                <div className="flex items-start gap-3 px-5 pb-2 pt-5">
                  <div className="min-w-0 flex-1">
                    <Dialog.Title className="text-20-m text-(--ui--text-dash-modal-title)">{title}</Dialog.Title>
                  </div>
                  <Dialog.Close className="-mr-1 -mt-1 grid h-9 w-9 shrink-0 place-items-center rounded-full text-(--ui--text-dash-modal-close) transition hover:bg-(--ui--surface-dash-modal-close-hover)" aria-label="Close">
                    <X size={16} />
                  </Dialog.Close>
                </div>
                <div className="min-h-0 flex-1 overflow-y-auto px-5 py-3">{children}</div>
                {/* Phones: the footer actions stack full width, primary on top. */}
                {footer && <div className={cn('flex items-center justify-end gap-2 border-t border-(color:--ui--border-dash-modal) px-5 py-3.5', PHONE_STACK)}>{footer}</div>}
              </motion.div>
            </Dialog.Content>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  )
}
