import { useState } from 'react'
import { BottomSheet, Button } from '../../components/ui'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/primitives/BottomSheet.md?raw'

export default {
  title: 'Foundations/BottomSheet',
  component: BottomSheet,
  parameters: { ...specDocs(spec), docs: { ...specDocs(spec).docs, story: { inline: false, height: '520px' } } },
  globals: { viewport: { value: 'phone' } },
  args: { title: 'Layout' },
  argTypes: { open: { control: false }, onClose: { control: false } },
}

function Demo({ title, children }) {
  const [open, setOpen] = useState(true)
  return (
    <>
      <Button size="xl" onClick={() => setOpen(true)} className="max-sm:w-full">Open sheet</Button>
      <BottomSheet open={open} onClose={() => setOpen(false)} title={title}>{children(() => setOpen(false))}</BottomSheet>
    </>
  )
}

export const WithTitle = {
  name: 'With title',
  render: (args) => (
    <Demo title={args.title}>
      {(close) => (
        <div className="space-y-3 pb-2">
          <p className="text-14-r-p text-type-2">Drag down, tap the backdrop or press Esc to close.</p>
          <Button size="2xl" className="w-full" onClick={close}>Done</Button>
        </div>
      )}
    </Demo>
  ),
}

export const NoTitle = {
  name: 'No title',
  render: () => (
    <Demo>
      {(close) => (
        <div className="space-y-2 pb-2 pt-2">
          {['Share link', 'Download all', 'Report a problem'].map((l) => (
            <button key={l} onClick={close} className="flex h-12 w-full items-center rounded-lg px-3 text-16-r text-type-1 hover:bg-surface-2">{l}</button>
          ))}
        </div>
      )}
    </Demo>
  ),
}
