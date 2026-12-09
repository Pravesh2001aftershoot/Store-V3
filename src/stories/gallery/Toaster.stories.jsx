import { useEffect } from 'react'
import Toaster from '../../gallery/components/Toaster'
import { notify } from '../../gallery/lib/actions'
import { Button } from '../../components/ui'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/gallery/Toaster.md?raw'
import { overlayParameters } from './fixtures'

const MESSAGES = {
  message: () => notify('Photo hidden — find it under Hidden'),
  action: () => notify('Downloading LT_2040.jpg · Web size', { label: 'Change', onClick: () => notify('We’ll ask which size each time') }),
  several: () => {
    notify('Added 3 photos to favourites')
    setTimeout(() => notify('Created “Set 1” with 3 photos'), 150)
    setTimeout(() => notify('Link copied to clipboard'), 300)
  },
}

/**
 * The real toaster, fed by the real `notify()`. One toast shows on load (each leaves after 2.6s,
 * 5s with an action); the buttons send more.
 */
function Demo({ raised = false, first = 'message' }) {
  useEffect(() => {
    const t = setTimeout(MESSAGES[first], 300) // after the toaster has subscribed
    return () => clearTimeout(t)
  }, [first])
  return (
    <div className="flex min-h-screen flex-col items-center gap-3 bg-background p-6">
      <div className="flex w-full flex-wrap justify-center gap-2 max-sm:flex-col">
        <Button size="xl" variant="outline" className="max-sm:w-full" onClick={MESSAGES.message}>Show a message</Button>
        <Button size="xl" variant="outline" className="max-sm:w-full" onClick={MESSAGES.action}>Show one with an action</Button>
        <Button size="xl" variant="outline" className="max-sm:w-full" onClick={MESSAGES.several}>Show several</Button>
      </div>
      {raised && (
        <div className="fixed inset-x-0 bottom-4 flex justify-center px-4">
          <div className="h-12 w-full max-w-[520px] rounded-full bg-type-0/20" aria-hidden />
        </div>
      )}
      <Toaster raised={raised} />
    </div>
  )
}

export default {
  title: 'Gallery/Toaster',
  component: Toaster,
  parameters: { ...specDocs(spec), ...overlayParameters(specDocs(spec).docs) },
  args: { raised: false },
  argTypes: { raised: { control: 'boolean' } },
  render: (args) => <Demo {...args} />,
}

export const Default = { name: 'Message' }

export const WithAction = { name: 'With an action', render: (args) => <Demo {...args} first="action" /> }

export const Several = { render: (args) => <Demo {...args} first="several" /> }

export const Raised = { name: 'Raised (over the selection bar or dock)', args: { raised: true } }

export const Phone = { name: 'Phone', args: { raised: true }, globals: { viewport: { value: 'phone' } } }
