import { ArrowCounterClockwise, CheckCircle, DownloadSimple } from '@phosphor-icons/react'
import { Alert, ALERT_TONES, ALERT_SIZES, Button } from '../../components/ui'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/primitives/Alert.md?raw'
import { ToneTokens, TokenIntro } from './tokenTable'

const reset = <Button variant="ghost" size="md" icon={ArrowCounterClockwise}>Reset</Button>

export default {
  title: 'Foundations/Alert',
  component: Alert,
  parameters: specDocs(spec),
  args: { tone: 'info', size: 'md', title: '', children: 'Pay at checkout and the download unlocks in this gallery.' },
  argTypes: { tone: { control: 'inline-radio', options: ALERT_TONES }, size: { control: 'inline-radio', options: ALERT_SIZES }, icon: { control: false }, action: { control: false } },
  decorators: [(Story) => <div className="max-w-[420px]"><Story /></div>],
}

export const Playground = {}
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
export const Sizes = {
  name: 'Sizes (S · M)',
  render: () => (
    <div className="space-y-2">
      {ALERT_SIZES.map((s) => <Alert key={s} size={s} tone="info" title={s === 'sm' ? 'Small' : 'Medium'}>{s === 'sm' ? '12px type, 14px icon, 10px padding.' : '13px type, 16px icon, 12px padding.'}</Alert>)}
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
export const CustomIcon = { name: 'Custom icon', args: { tone: 'neutral', icon: DownloadSimple } }
export const NoIcon = { name: 'No icon', args: { icon: false } }

export const Tokens = {
  name: 'Tokens (L1)',
  render: () => (
    <div className="space-y-4">
      <TokenIntro><code>--ui--{'{surface|text}'}-alert-{'{tone}'}</code>. The icon follows the text colour. Not interactive, so there are no states.</TokenIntro>
      <ToneTokens component="alert" tones={ALERT_TONES} roles={['surface', 'text']} />
    </div>
  ),
}
