import { useState } from 'react'
import { Button, ChoiceCard, ChoiceGroup, Dialog, DialogClose, DialogHeader, DIALOG_SIDES, DIALOG_SIZES, DIALOG_VARIANTS, Field, StepProgress } from '../../components/ui'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/primitives/Dialog.md?raw'
import { PartTokens, TokenIntro } from './tokenTable'

// Each story opens its Dialog straight away; close it and use the button to open it again.
function Demo({ open: initial = true, trigger = 'Open', ...args }) {
  const [open, setOpen] = useState(initial)
  return (
    <div className="grid min-h-[640px] place-items-center bg-surface-0 p-6">
      <Button variant="outline" onClick={() => setOpen(true)}>{trigger}</Button>
      <Dialog {...args} open={open} onClose={() => setOpen(false)} />
    </div>
  )
}

const Lorem = () => (
  <div className="space-y-3 text-14-r text-type-1">
    <p>Clients see the gallery as soon as you publish it. You can change these settings at any time.</p>
    <Field label="Gallery name" defaultValue="Lexie & Taylor — Engagement" />
  </div>
)

export default {
  title: 'Foundations/Dialog',
  component: Dialog,
  parameters: { ...specDocs(spec), layout: 'fullscreen' },
  args: { variant: 'center', size: 'md', side: 'right', title: 'Gallery settings', description: '' },
  argTypes: {
    variant: { control: 'inline-radio', options: DIALOG_VARIANTS },
    size: { control: 'inline-radio', options: DIALOG_SIZES },
    side: { control: 'inline-radio', options: DIALOG_SIDES },
    children: { control: false },
    footer: { control: false },
  },
  render: (args) => (
    <Demo
      {...args}
      footer={
        <>
          <Button variant="ghost">Cancel</Button>
          <Button>Save</Button>
        </>
      }
    >
      <Lorem />
    </Demo>
  ),
}

/** Centred card with a footer. On phones (under 640px) it's a sheet from the bottom: drag the handle down to close. */
export const Center = {}
export const Small = { name: 'Center · sm (400px)', args: { size: 'sm', title: 'Download photo' } }
export const Large = { name: 'Center · lg (880px)', args: { size: 'lg', title: 'Adjust crop' } }

/** A panel from the right, 440px (`md`) or 460px (`lg`), the full screen on phones. */
export const Panel = {
  args: { variant: 'panel', title: 'Download', description: 'Choose one or more to download' },
  render: (args) => (
    <Demo {...args}>
      <ChoiceGroup label="Size">
        <ChoiceCard title="Web size" description="Long edge 2048px" selected onClick={() => {}} />
        <ChoiceCard title="High res" description="Original resolution" onClick={() => {}} />
      </ChoiceGroup>
    </Demo>
  ),
}

/** A flow draws its own `DialogHeader`, so the title, ← Back and the line under it follow its step. */
export const FlowHeader = {
  name: 'Panel · own header (Quick buy)',
  render: function Flow() {
    const [open, setOpen] = useState(true)
    const [step, setStep] = useState(0)
    return (
      <div className="grid min-h-[640px] place-items-center bg-surface-0 p-6">
        <Button variant="outline" onClick={() => setOpen(true)}>Open</Button>
        <Dialog open={open} onClose={() => setOpen(false)} variant="panel" size="lg">
          <DialogHeader title={step ? 'Fine art print' : 'Buy'} onBack={step ? () => setStep(0) : undefined}>
            <StepProgress steps={['Product', 'Options', 'Crop']} current={step} className="mt-3" />
          </DialogHeader>
          <div className="flex-1 space-y-3 overflow-y-auto p-5">
            <Button onClick={() => setStep((s) => Math.min(s + 1, 2))}>Next step</Button>
            <DialogClose asChild><Button variant="ghost">Close (DialogClose)</Button></DialogClose>
          </div>
        </Dialog>
      </div>
    )
  },
}

/** `size="sm"` from the left: the dashboard's phone menu. No header, so it takes a `label`. */
export const Drawer = {
  name: 'Panel · left drawer',
  args: { variant: 'panel', side: 'left', size: 'sm', title: undefined, label: 'Menu' },
  render: (args) => (
    <Demo {...args}>
      <nav className="space-y-1 p-4 text-14-m text-type-0">
        {['Galleries', 'Portfolio', 'Website', 'Store', 'Contacts'].map((x) => <p key={x} className="rounded-lg px-3 py-2.5 hover:bg-surface-2">{x}</p>)}
      </nav>
    </Demo>
  ),
}

export const Tokens = {
  name: 'Tokens (L1)',
  parameters: { layout: 'padded' },
  render: () => (
    <div className="space-y-4">
      <TokenIntro><code>--ui--{'{surface|text|border}'}-dialog-*</code>, for the centred card, the phone sheet and the panels.</TokenIntro>
      <PartTokens groups={[['dialog', ['surface-dialog', 'surface-dialog-backdrop', 'surface-dialog-handle', 'border-dialog-header', 'text-dialog-title', 'text-dialog-description']]]} />
    </div>
  ),
}
