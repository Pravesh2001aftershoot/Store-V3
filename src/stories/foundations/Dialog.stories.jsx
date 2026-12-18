import { useState } from 'react'
import { DotsThree, DownloadSimple, Envelope, LinkSimple, ShareNetwork, Trash, UsersThree } from '@phosphor-icons/react'
import { Button, Checkbox, ChoiceCard, ChoiceGroup, Dialog, DialogBody, DialogClose, DialogFooter, DialogHeader, DIALOG_SIDES, DIALOG_SIZES, DIALOG_VARIANTS, Field, IconButton, StepProgress } from '../../components/ui'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/primitives/Dialog.md?raw'
import { PartTokens, TokenIntro } from './tokenTable'
import { iconControl } from './iconOptions'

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

// Stories that draw their own footer hide the footer controls.
const NO_FOOTER_CONTROLS = { controls: { exclude: ['showSecondary', 'secondaryLabel', 'showPrimary', 'primaryLabel', 'showIconCta', 'iconCta', 'iconCtaLabel', 'showCheckbox', 'checkboxLabel'] } }

const Lorem = () => (
  <div className="space-y-3 text-14-r text-type-1">
    <p>Clients see the gallery as soon as you publish it. You can change these settings at any time.</p>
    <Field label="Gallery name" defaultValue="Lexie & Taylor — Engagement" />
  </div>
)

// The footer from the controls: text CTAs on the right, an icon CTA and a checkbox on the left (each switchable).
function PlaygroundFooter({ showCheckbox, checkboxLabel, showIconCta, iconCta, iconCtaLabel, showSecondary, secondaryLabel, showPrimary, primaryLabel, ...args }) {
  const [checked, setChecked] = useState(false)
  const start =
    showCheckbox || (showIconCta && iconCta) ? (
      <>
        {showIconCta && iconCta && <IconButton variant="clear" icon={iconCta} label={iconCtaLabel} />}
        {showCheckbox && <Checkbox checked={checked} onChange={setChecked}>{checkboxLabel}</Checkbox>}
      </>
    ) : null
  const end =
    showSecondary || showPrimary ? (
      <>
        {showSecondary && <Button variant="ghost">{secondaryLabel}</Button>}
        {showPrimary && <Button>{primaryLabel}</Button>}
      </>
    ) : null
  return (
    <Demo {...args} footer={end} footerStart={start}>
      <Lorem />
    </Demo>
  )
}

export default {
  title: 'Foundations/Dialog',
  component: Dialog,
  parameters: { ...specDocs(spec), layout: 'fullscreen' },
  args: {
    variant: 'center',
    size: 'md',
    side: 'right',
    title: 'Gallery settings',
    description: '',
    showSecondary: true,
    secondaryLabel: 'Cancel',
    showPrimary: true,
    primaryLabel: 'Save',
    showIconCta: false,
    iconCta: 'DownloadSimple',
    iconCtaLabel: 'Download',
    showCheckbox: false,
    checkboxLabel: 'Email them now',
  },
  argTypes: {
    variant: { control: 'inline-radio', options: DIALOG_VARIANTS },
    size: { control: 'inline-radio', options: DIALOG_SIZES },
    touch: { control: 'boolean', description: 'On phones (< 640) the header ← and ✕ are 40px instead of 36px (store screens)' },
    side: { control: 'inline-radio', options: DIALOG_SIDES },
    children: { control: false },
    footer: { control: false },
    footerStart: { control: false },
    showSecondary: { name: 'show secondary CTA', control: 'boolean', table: { category: 'Footer' } },
    secondaryLabel: { name: 'secondary CTA', control: 'text', if: { arg: 'showSecondary' }, table: { category: 'Footer' } },
    showPrimary: { name: 'show primary CTA', control: 'boolean', table: { category: 'Footer' } },
    primaryLabel: { name: 'primary CTA', control: 'text', if: { arg: 'showPrimary' }, table: { category: 'Footer' } },
    showIconCta: { name: 'show icon CTA', control: 'boolean', table: { category: 'Footer' } },
    iconCta: { ...iconControl(), name: 'icon CTA', if: { arg: 'showIconCta' }, table: { category: 'Footer' } },
    iconCtaLabel: { name: 'icon CTA label', control: 'text', if: { arg: 'showIconCta' }, table: { category: 'Footer' } },
    showCheckbox: { name: 'show checkbox', control: 'boolean', table: { category: 'Footer' } },
    checkboxLabel: { name: 'checkbox label', control: 'text', if: { arg: 'showCheckbox' }, table: { category: 'Footer' } },
  },
  render: (args) => <PlaygroundFooter {...args} />,
}

/** Every footer slot on: the icon CTA and checkbox on the left, the text CTAs on the right. */
export const FooterEverything = {
  name: 'Footer · icon CTA, checkbox and text CTAs',
  args: { showIconCta: true, showCheckbox: true },
}

/**
 * The three parts put together by hand: `DialogHeader` (fixed), `DialogBody` (a slot: anything goes in it, and
 * it's the only part that scrolls) and `DialogFooter` (fixed). Same result as passing `title` and `footer`.
 */
export const Composed = {
  name: 'Composed (header · body slot · footer)',
  render: function ComposedDemo() {
    const [open, setOpen] = useState(true)
    return (
      <div className="grid min-h-[640px] place-items-center bg-surface-0 p-6">
        <Button variant="outline" onClick={() => setOpen(true)}>Open</Button>
        <Dialog open={open} onClose={() => setOpen(false)}>
          <DialogHeader title="Add to a gallery" description="Pick where Jane Cooper's photos go" />
          <DialogBody>
            <div className="grid min-h-[200px] place-items-center rounded-xl border border-dashed border-border text-13-r text-type-2">
              Body slot: any content
            </div>
          </DialogBody>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={() => setOpen(false)}>Add</Button>
          </DialogFooter>
        </Dialog>
      </div>
    )
  },
}

/**
 * Every slot filled. Header: `icon` on the left, title and `description` (sub-text), and `actions` before ✕
 * (icon buttons or text buttons). Footer: `start` on the left (a checkbox, icon buttons) and `end` on the right.
 * On phones `start` sits above the stacked `end` buttons.
 */
export const Slots = {
  name: 'Slots (icon, header actions, footer start / end)',
  render: function SlotsDemo() {
    const [open, setOpen] = useState(true)
    const [notify, setNotify] = useState(true)
    return (
      <div className="grid min-h-[640px] place-items-center bg-surface-0 p-6">
        <Button variant="outline" onClick={() => setOpen(true)}>Open</Button>
        <Dialog open={open} onClose={() => setOpen(false)}>
          <DialogHeader
            icon={UsersThree}
            title="Share with clients"
            description="Lexie & Taylor — Engagement · 356 photos"
            actions={
              <>
                <Button variant="ghost" size="sm">Preview</Button>
                <IconButton variant="clear" icon={LinkSimple} label="Copy link" />
                <IconButton variant="clear" icon={DotsThree} label="More" />
              </>
            }
          />
          <DialogBody>
            <div className="grid min-h-[180px] place-items-center rounded-xl border border-dashed border-border text-13-r text-type-2">
              Body slot: any content
            </div>
          </DialogBody>
          <DialogFooter start={<Checkbox checked={notify} onChange={setNotify}>Email them now</Checkbox>}>
            <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
            <Button icon={Envelope} onClick={() => setOpen(false)}>Send</Button>
          </DialogFooter>
        </Dialog>
      </div>
    )
  },
}

/** `start` with icon buttons and `stack={false}`: one row on phones too, where Done fills the rest of the row. */
export const FooterIcons = {
  name: 'Footer · icon buttons (one row on phones)',
  render: function FooterIconsDemo() {
    const [open, setOpen] = useState(true)
    return (
      <div className="grid min-h-[640px] place-items-center bg-surface-0 p-6">
        <Button variant="outline" onClick={() => setOpen(true)}>Open</Button>
        <Dialog open={open} onClose={() => setOpen(false)} size="sm">
          <DialogHeader title="IMG_2040.jpg" description="6000 × 4000 · 12.4 MB" />
          <DialogBody>
            <div className="aspect-[3/2] rounded-xl bg-surface-2" />
          </DialogBody>
          <DialogFooter
            stack={false}
            start={
              <>
                <IconButton variant="clear" icon={DownloadSimple} label="Download" />
                <IconButton variant="clear" icon={ShareNetwork} label="Share" />
                <IconButton variant="clear" icon={Trash} label="Delete" />
              </>
            }
          >
            <Button onClick={() => setOpen(false)}>Done</Button>
          </DialogFooter>
        </Dialog>
      </div>
    )
  },
}

/** Centred card with a footer. On phones (under 640px) it's a sheet from the bottom: drag the handle down to close. */
export const Center = {}
export const Small = { name: 'Center · sm (400px)', args: { size: 'sm', title: 'Download photo' } }
export const Large = { name: 'Center · lg (880px)', args: { size: 'lg', title: 'Adjust crop' } }

/** A panel from the right, 440px (`md`) or 460px (`lg`), the full screen on phones. */
export const Panel = {
  args: { variant: 'panel', title: 'Download', description: 'Choose one or more to download' },
  parameters: NO_FOOTER_CONTROLS,
  render: (args) => (
    <Demo {...args}>
      <ChoiceGroup label="Size">
        <ChoiceCard title="Web size" description="Long edge 2048px" selected onClick={() => {}} />
        <ChoiceCard title="High res" description="Original resolution" onClick={() => {}} />
      </ChoiceGroup>
    </Demo>
  ),
}

/** `touch`: on phones the header's ← and ✕ grow from 36px to 40px (the store's cart drawer and Quick buy). View it at the phone viewport. */
export const Touch = {
  name: 'Touch (40px ← and ✕ on phones)',
  args: { variant: 'panel', title: 'Your cart', description: '', touch: true, onBack: () => {} },
  parameters: NO_FOOTER_CONTROLS,
  globals: { viewport: { value: 'phone' } },
  render: (args) => <Demo {...args}><p className="text-14-r text-type-2">The ← and ✕ above are 40px on phones.</p></Demo>,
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
          <DialogBody className="space-y-3">
            <p className="text-14-r text-type-1">Step {step + 1} of 3.</p>
          </DialogBody>
          <DialogFooter stack={false} start={<DialogClose asChild><Button variant="ghost">Close</Button></DialogClose>}>
            <Button onClick={() => setStep((s) => Math.min(s + 1, 2))}>Next step</Button>
          </DialogFooter>
        </Dialog>
      </div>
    )
  },
}

/** `size="sm"` from the left: the dashboard's phone menu. No header, so it takes a `label`. */
export const Drawer = {
  name: 'Panel · left drawer',
  args: { variant: 'panel', side: 'left', size: 'sm', title: undefined, label: 'Menu' },
  parameters: NO_FOOTER_CONTROLS,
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
      <PartTokens groups={[['dialog', ['surface-dialog', 'surface-dialog-backdrop', 'surface-dialog-handle', 'border-dialog-header', 'text-dialog-title', 'text-dialog-description', 'surface-dialog-icon', 'text-dialog-icon']]]} />
    </div>
  ),
}
