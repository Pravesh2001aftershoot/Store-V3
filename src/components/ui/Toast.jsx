import { motion, AnimatePresence } from 'framer-motion'
import { cn } from '../../lib/utils'

// Short feedback after an action. Reads the L1 toast tokens (--ui--{surface|text}-toast-*, src/index.css).
// Spec: design-system/components/primitives/Toast.md

const ease = [0.22, 1, 0.36, 1]

/**
 * One toast: a dark pill with the `message` (one line, truncated), an optional leading `icon` (Phosphor
 * component) and an optional `action` ({ label, onClick }), a text button on the right.
 */
export function Toast({ message, icon: Icon, action, className }) {
  return (
    <div
      className={cn(
        'inline-flex max-w-full items-center gap-2 rounded-full bg-(--ui--surface-toast) py-2 pl-4 text-13-m text-(--ui--text-toast) shadow-lg',
        action ? 'pointer-events-auto pr-2' : 'pr-4',
        className
      )}
    >
      {Icon && <Icon size={16} className="shrink-0" />}
      <span className="min-w-0 truncate">{message}</span>
      {action && (
        <button
          type="button"
          onClick={action.onClick}
          className="ml-1 shrink-0 rounded-full px-2.5 py-1 text-13-sb text-(--ui--text-toast) underline-offset-2 outline-none transition hover:bg-(--ui--surface-toast-action-hover) hover:underline focus-visible:ring-2 focus-visible:ring-(color:--ui--text-toast)"
        >
          {action.label}
        </button>
      )}
    </div>
  )
}

/**
 * Where toasts show: a fixed, centred column that animates each one in and out. `toasts`: [{ id, message,
 * icon?, action? }]. `placement`: `bottom` (default; rises in from below) or `top` (drops in from above).
 * className places it (`bottom-6`, `top-20`, a raised offset over a bottom bar). Announced politely.
 */
export function ToastStack({ toasts, placement = 'bottom', className }) {
  const top = placement === 'top'
  return (
    <div
      aria-live="polite"
      className={cn('pointer-events-none fixed inset-x-0 z-[60] flex flex-col items-center gap-2 px-4', top ? 'top-20' : 'bottom-6', className)}
    >
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, y: top ? -8 : 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: top ? -4 : 8 }}
            transition={{ duration: 0.2, ease }}
            className="flex max-w-full justify-center"
          >
            <Toast message={t.message} icon={t.icon} action={t.action} />
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}
