import { ArrowCounterClockwise, Bell, CheckCircle } from '@phosphor-icons/react'
import { Alert, ALERT_TONES, ALERT_SIZES, Button } from '../../components/ui'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/primitives/Alert.md?raw'
import { ToneTokens, TokenIntro } from './tokenTable'
import { iconControl } from './iconOptions'

const reset = <Button variant="ghost" size="md" icon={ArrowCounterClockwise}>Reset</Button>

// The header, the CTA and the icon CTA each have an on/off switch here; the component shows them when given.
const renderAlert = ({ showTitle, title, showCta, cta, showIconCta, iconCta, ...args }) => (
  <Alert {...args} title={showTitle ? title : undefined} cta={showCta ? cta : undefined} iconCta={showIconCta ? iconCta ?? true : undefined} />
)

export default {
  title: 'Foundations/Alert',
  component: Alert,
  parameters: specDocs(spec),
  args: {
    tone: 'info',
    size: 'md',
    icon: 'default',
    showTitle: false,
    title: 'Heads up',
    children: 'Pay at checkout and the download unlocks in this gallery.',
    showCta: false,
    cta: 'Action',
    showIconCta: false,
    iconCta: 'default',
    iconCtaLabel: 'Dismiss',
  },
  argTypes: {
    tone: { control: 'inline-radio', options: ALERT_TONES },
    size: { control: 'inline-radio', options: ALERT_SIZES },
    icon: iconControl({ default: null, none: false }, 'Swaps the leading icon. `default` is the tone’s own (Info, CheckCircle, Warning, WarningCircle); `none` drops it.'),
    showTitle: { control: 'boolean', name: 'show title', description: 'Story switch: shows `title`, the header above the message.' },
    title: { control: 'text', if: { arg: 'showTitle' } },
    showCta: { control: 'boolean', name: 'show CTA', description: 'Story switch: shows `cta`, a ghost Button on the right.' },
    cta: { control: 'text', if: { arg: 'showCta' }, description: 'The CTA’s text. Shown as a ghost `Button`; `onCta` runs on click.' },
    showIconCta: { control: 'boolean', name: 'show icon CTA', description: 'Story switch: shows `iconCta`, an IconButton at the end.' },
    iconCta: { ...iconControl({ default: null }, '`true` for ✕ (the default), or a Phosphor component to swap it.'), if: { arg: 'showIconCta' } },
    iconCtaLabel: { control: 'text', if: { arg: 'showIconCta' } },
    action: { control: false },
    onCta: { control: false },
    onIconCta: { control: false },
  },
  render: renderAlert,
  decorators: [(Story) => <div className="max-w-[420px]"><Story /></div>],
}

export const Playground = {}
/** The header (`title`) above the message, the CTA and the ✕ icon CTA, all on. */
export const WithEverything = {
  name: 'With title, CTA and icon CTA',
  args: { tone: 'warning', showTitle: true, title: 'Low quality', children: 'Zoom out or choose a smaller size for a sharper print.', showCta: true, cta: 'Undo', showIconCta: true },
}
/** `iconCta` alone: ✕ by default, or any Phosphor icon. */
export const IconCta = {
  name: 'Icon CTA',
  render: () => (
    <div className="space-y-2">
      <Alert tone="neutral" iconCta>New photos were added since you last looked.</Alert>
      <Alert tone="info" iconCta={Bell} iconCtaLabel="Remind me later">Orders placed after Dec 18 ship in January.</Alert>
      <Alert size="sm" tone="success" iconCta>Saved.</Alert>
    </div>
  ),
}
/** `cta` alone, in both sizes. */
export const Cta = {
  name: 'CTA',
  render: () => (
    <div className="space-y-2">
      <Alert tone="error" cta="Try again">We couldn’t take the payment.</Alert>
      <Alert size="sm" tone="info" cta="View">Your order ships in 3–5 working days.</Alert>
    </div>
  ),
}
export const Tones = {
  render: () => (
    <div className="space-y-2">
      <Alert tone="neutral">Nothing to ship or crop. Pay at checkout and the download unlocks in this gallery.</Alert>
      <Alert tone="info">Your order ships in 3–5 working days.</Alert>
      <Alert tone="success">You already own this photo in high res. Download it from the photo.</Alert>
      <Alert tone="warning">This photo is small for the size you picked.</Alert>
      <Alert tone="error">We couldn’t take the payment. Try another card.</Alert>
    </div>
  ),
}
/** The icon is centred on the first line, with or without a title. */
export const Sizes = {
  name: 'Sizes (S · M)',
  render: () => (
    <div className="space-y-2">
      {ALERT_SIZES.map((s) => <Alert key={s} size={s} tone="info" title={s === 'sm' ? 'Small' : 'Medium'}>{s === 'sm' ? '12px type, 14px icon, 10px padding.' : '13px type, 16px icon, 12px padding.'}</Alert>)}
      {ALERT_SIZES.map((s) => <Alert key={s} size={s} tone="info">{s === 'sm' ? 'Small, message only.' : 'Medium, message only.'}</Alert>)}
    </div>
  ),
}
/** QuickBuy's print-quality note on the crop step: title, message and a Reset action. */
export const WithTitleAndAction = {
  name: 'With title and action (print quality)',
  render: () => (
    <div className="space-y-2">
      <Alert tone="success" icon={CheckCircle} title="Great quality" action={reset}>Prints at ~300 DPI at this size.</Alert>
      <Alert tone="neutral" icon={CheckCircle} title="Good quality" action={reset}>Prints at ~200 DPI at this size.</Alert>
      <Alert tone="warning" title="Low quality" action={reset}>Zoom out or choose a smaller size for a sharper print.</Alert>
    </div>
  ),
}
export const CustomIcon = { name: 'Custom icon', args: { tone: 'neutral', icon: 'DownloadSimple' } }
export const NoIcon = { name: 'No icon', args: { icon: 'none' } }

export const Tokens = {
  name: 'Tokens (L1)',
  render: () => (
    <div className="space-y-4">
      <TokenIntro><code>--ui--{'{surface|text}'}-alert-{'{tone}'}</code>. The icon follows the text colour. Not interactive, so there are no states.</TokenIntro>
      <ToneTokens component="alert" tones={ALERT_TONES} roles={['surface', 'text']} />
    </div>
  ),
}
