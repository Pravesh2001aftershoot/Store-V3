import { useState } from 'react'
import { Bank, Copy, CreditCard, ArrowsLeftRight, GoogleLogo, Images, UploadSimple } from '@phosphor-icons/react'
import { ChoiceCard, ChoiceGroup, CHOICE_SIZES, Tag } from '../../components/ui'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/primitives/ChoiceCard.md?raw'
import { PartTokens, TokenIntro } from './tokenTable'

/** A ChoiceGroup of cards, controlled. `items`: ChoiceCard props with an `id`. */
function Group({ label, items, first, className, ...card }) {
  const [value, setValue] = useState(first ?? items[0].id)
  return (
    <ChoiceGroup label={label} className={className}>
      {items.map(({ id, ...it }) => <ChoiceCard key={id} {...card} {...it} selected={value === id} onClick={() => setValue(id)} />)}
    </ChoiceGroup>
  )
}

export default {
  title: 'Foundations/ChoiceCard',
  component: ChoiceCard,
  parameters: specDocs(spec),
  args: { title: 'High res', description: 'Original resolution, no watermark', selected: false, indicator: 'end', layout: 'row', variant: 'card', size: 'md', disabled: false },
  argTypes: {
    indicator: { control: 'inline-radio', options: ['start', 'end', 'none'] },
    layout: { control: 'inline-radio', options: ['row', 'tile'] },
    variant: { control: 'inline-radio', options: ['card', 'plain'] },
    size: { control: 'inline-radio', options: CHOICE_SIZES },
    icon: { control: false },
  },
  decorators: [(Story) => <div className="max-w-[420px]"><Story /></div>],
}

export const Playground = {}
export const States = {
  render: () => (
    <ChoiceGroup label="States">
      <ChoiceCard title="Default" description="Not chosen" />
      <ChoiceCard title="Selected" description="aria-checked" selected />
      <ChoiceCard title="Disabled" description="You’ve used all your free downloads." disabled />
    </ChoiceGroup>
  ),
}
/** Download size (SizePrompt): a price tag in the title, radio at the end. */
export const DownloadSizes = {
  name: 'Download sizes (SizePrompt)',
  render: () => (
    <Group
      label="Size"
      items={[
        { id: 'web', title: <>Web size <Tag tone="neutral">Free</Tag></>, description: '2,048px long edge, watermarked' },
        { id: 'high', title: <>High res <Tag tone="dark">$15</Tag></>, description: 'Original resolution, no watermark' },
      ]}
    />
  ),
}
export const Sizes = {
  name: 'Sizes (S · M · L)',
  render: () => (
    <div className="space-y-4">
      {CHOICE_SIZES.map((s) => (
        <div key={s} className="space-y-1.5">
          <span className="text-12-r text-type-2">{s}</span>
          <Group size={s} indicator={s === 'sm' ? 'start' : 'end'} label={`Size ${s}`} items={[{ id: 'a', title: 'Original resolution', description: 'No watermark', aside: s === 'sm' ? '$15' : undefined }, { id: 'b', title: '3,600px long edge', description: 'No watermark', aside: s === 'sm' ? '$12' : undefined }]} />
        </div>
      ))}
    </div>
  ),
}
/** Payment method: an icon (filled while chosen), `lg`. */
export const WithIcon = {
  name: 'With icon (Payment)',
  render: () => <Group size="lg" label="Payment method" items={[{ id: 'card', icon: CreditCard, title: 'Card', description: 'Visa, Mastercard, Amex' }, { id: 'gpay', icon: GoogleLogo, title: 'Google Pay', description: 'Pay with your Google account' }, { id: 'bank', icon: Bank, title: 'Bank transfer', description: 'Takes 1–2 working days' }]} />,
}
/** Tiles, 2 across, no radio dot (dashboard: Start with, Copy or move). */
export const Tiles = {
  render: () => (
    <div className="space-y-5">
      <Group layout="tile" indicator="none" size="sm" label="Start with" className="grid-cols-2" items={[{ id: 'upload', icon: UploadSimple, title: 'Upload photos', description: 'From your computer' }, { id: 'copy', icon: Images, title: 'Copy a gallery', description: 'Its photos and settings' }]} />
      <Group layout="tile" indicator="none" size="sm" label="Copy or move" className="grid-cols-2" items={[{ id: 'copy', icon: Copy, title: 'Copy', description: 'Keep them here too' }, { id: 'move', icon: ArrowsLeftRight, title: 'Move', description: 'Take them out of this gallery' }]} />
    </div>
  ),
}
/** `variant="plain"`: a radio list with no box (dashboard settings). */
export const Plain = {
  render: () => <Group variant="plain" indicator="start" label="Who can see it" className="gap-3" items={[{ id: 'everyone', title: <>Everyone with the link <Tag size="md" tone="dark">Default</Tag></>, description: 'No sign-in' }, { id: 'email', title: 'Signed-in guests', description: 'They enter their email first' }, { id: 'pin', title: 'PIN', description: 'A 4-digit code you share' }]} />,
}

export const Tokens = {
  name: 'Tokens (L1)',
  render: () => (
    <div className="space-y-4">
      <TokenIntro><code>--ui--{'{surface|text|border}'}-choice-*</code>. Selected follows <code>aria-checked</code>; the dot uses the Radio tokens.</TokenIntro>
      <PartTokens
        groups={[
          ['card', ['surface-choice', 'surface-choice-hover', 'surface-choice-selected', 'border-choice', 'border-choice-hover', 'border-choice-selected', 'border-choice-focus']],
          ['text', ['text-choice-title', 'text-choice-title-plain', 'text-choice-description', 'text-choice-aside']],
        ]}
      />
    </div>
  ),
}
