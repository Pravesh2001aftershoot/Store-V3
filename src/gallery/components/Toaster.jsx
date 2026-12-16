import { ToastStack } from '../../components/ui'
import { useToasts } from '../lib/actions'

/**
 * The app's toasts, fed by `notify()` (gallery/lib/actions.js), drawn by the Foundations `ToastStack`.
 * `raised`: `true` lifts them above the phone dock (96px); `'tray'` lifts them above the selection tray (224px). Both also clear a phone `BottomCTA` (`--bottom-cta-h`).
 */
export default function Toaster({ raised = false }) {
  const toasts = useToasts()
  return <ToastStack toasts={toasts} className={`transition-[bottom] duration-300 ${raised === 'tray' ? 'bottom-56' : raised ? 'bottom-[calc(96px+var(--bottom-cta-h,0px))]' : 'bottom-[calc(24px+var(--bottom-cta-h,0px))]'}`} />
}
