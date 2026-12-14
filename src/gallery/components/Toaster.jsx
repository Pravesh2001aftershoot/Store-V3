import { ToastStack } from '../../components/ui'
import { useToasts } from '../lib/actions'

/**
 * The app's toasts, fed by `notify()` (gallery/lib/actions.js), drawn by the Foundations `ToastStack`.
 * `raised`: `true` lifts them above the phone dock (96px); `'tray'` lifts them above the selection tray (224px).
 */
export default function Toaster({ raised = false }) {
  const toasts = useToasts()
  return <ToastStack toasts={toasts} className={`transition-[bottom] duration-300 ${raised === 'tray' ? 'bottom-56' : raised ? 'bottom-24' : 'bottom-6'}`} />
}
