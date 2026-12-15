import { useState } from 'react'
import { BottomSheet, Button, ChoiceCard } from '../../components/ui'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/primitives/BottomSheet.md?raw'

// The sheet is a phone pattern, so each story shows it in a 390 × 560 phone frame: `container` keeps the sheet inside
// the frame and leaves the page's scroll alone, so the stories render inline on the Docs page like every other one.

export default {
  title: 'Foundations/BottomSheet',
  component: BottomSheet,
  parameters: specDocs(spec),
  args: { title: 'Layout' },
  argTypes: { open: { control: false }, onClose: { control: false }, container: { control: false } },
}

function Demo({ title, children }) {
  const [open, setOpen] = useState(true)
  const [frame, setFrame] = useState(null)
  return (
    <div ref={setFrame} className="relative mx-auto h-[560px] w-full max-w-[390px] overflow-hidden rounded-3xl border border-border bg-surface-0 p-4">
      <Button size="xl" onClick={() => setOpen(true)} className="w-full">Open sheet</Button>
      {frame && (
        <BottomSheet open={open} onClose={() => setOpen(false)} title={title} container={frame}>
          {children(() => setOpen(false))}
        </BottomSheet>
      )}
    </div>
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
        <div className="space-y-1 pb-2 pt-2">
          {['Share link', 'Download all', 'Report a problem'].map((l) => (
            <ChoiceCard key={l} control="action" variant="row" indicator="none" title={l} onClick={close} />
          ))}
        </div>
      )}
    </Demo>
  ),
}
