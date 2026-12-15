import { useState } from 'react'
import { Button, Toast, ToastStack } from '../../components/ui'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/primitives/Toast.md?raw'
import { PartTokens, TokenIntro } from './tokenTable'
import { iconControl } from './iconOptions'

export default {
  title: 'Foundations/Toast',
  component: Toast,
  parameters: specDocs(spec),
  args: { message: 'Photo hidden — find it under Hidden' },
  argTypes: { icon: { control: false }, action: { control: false } },
}

export const Playground = {}
export const WithAction = { name: 'With action', args: { message: 'Downloading LT_2040.jpg · Web size', action: { label: 'Change', onClick: () => {} } } }
/** `icon`: any Phosphor component, 16px, before the message. Pick another in the `icon` control to swap it. */
export const WithIcon = {
  name: 'With icon (Builder)',
  args: { message: 'This item holds 2 photos. Deselect one to swap.', icon: 'Info' },
  argTypes: { icon: iconControl({ none: undefined }, 'Swaps the leading icon (a Phosphor component); `none` drops it.') },
}
export const Long = { name: 'Long message (truncates)', args: { message: 'Created “Golden hour on the beach with the whole family” with 24 photos' } }

/** `ToastStack` animates toasts in and out: `bottom` (the app toaster) or `top` (the Builder). */
export const Stack = {
  name: 'ToastStack',
  parameters: { layout: 'fullscreen' },
  render: function StackDemo() {
    const [toasts, setToasts] = useState([])
    const [top, setTop] = useState(false)
    const add = (message, action) => {
      const id = Math.random().toString(36).slice(2)
      setToasts((t) => [...t, { id, message, action }])
      setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), action ? 5000 : 2600)
    }
    return (
      <div className="flex min-h-[420px] flex-col items-center justify-center gap-2 bg-surface-0 p-6">
        <div className="flex flex-wrap justify-center gap-2 max-sm:w-full max-sm:flex-col">
          <Button variant="outline" onClick={() => add('Link copied to clipboard')}>Show a toast</Button>
          <Button variant="outline" onClick={() => add('Downloading LT_2040.jpg · Web size', { label: 'Change', onClick: () => {} })}>With an action</Button>
          <Button variant="ghost" onClick={() => setTop((t) => !t)}>Placement: {top ? 'top' : 'bottom'}</Button>
        </div>
        <ToastStack toasts={toasts} placement={top ? 'top' : 'bottom'} />
      </div>
    )
  },
}

export const Tokens = {
  name: 'Tokens (L1)',
  render: () => (
    <div className="space-y-4">
      <TokenIntro><code>--ui--{'{surface|text}'}-toast-*</code>. The pill stays dark on every background.</TokenIntro>
      <PartTokens groups={[['toast', ['surface-toast', 'text-toast', 'surface-toast-action-hover']]]} />
    </div>
  ),
}
