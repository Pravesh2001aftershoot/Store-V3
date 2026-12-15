import { useState } from 'react'
import { Bank, Copy, CreditCard, ArrowsLeftRight, GoogleLogo, Images, UploadSimple, Briefcase, Storefront, UsersThree } from '@phosphor-icons/react'
import { ChoiceCard, ChoiceGroup, CHOICE_CONTROLS, CHOICE_SIZES, CHOICE_TITLE_SIZES, CHOICE_TITLE_TONES, CHOICE_VARIANTS, Tag } from '../../components/ui'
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
  args: { title: 'High res', description: 'Original resolution, no watermark', selected: false, control: 'radio', indicator: 'end', layout: 'row', variant: 'card', size: 'md', disabled: false },
  argTypes: {
    indicator: { control: 'inline-radio', options: ['start', 'end', 'none'] },
    layout: { control: 'inline-radio', options: ['row', 'tile'] },
    control: { control: 'inline-radio', options: CHOICE_CONTROLS, description: '`radio` (in a ChoiceGroup), `checkbox` (toggles on its own) or `action` (moves on when tapped; a › in place of the indicator).' },
    variant: { control: 'inline-radio', options: CHOICE_VARIANTS },
    size: { control: 'inline-radio', options: CHOICE_SIZES },
    titleTone: { control: 'inline-radio', options: CHOICE_TITLE_TONES, description: '`default` (`--ui--text-choice-title`, type-0) or `soft` (`--ui--text-choice-title-soft`, type-1).' },
    titleSize: { control: 'inline-radio', options: [undefined, ...CHOICE_TITLE_SIZES], description: 'The title\'s type on its own: `sm` 13-M · `md` 14-M · `lg` 16-SB. Unset: follows `size`.' },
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

function Checks() {
  const [on, setOn] = useState(['all'])
  const toggle = (id) => setOn((xs) => (xs.includes(id) ? xs.filter((x) => x !== id) : [...xs, id]))
  return (
    <div className="space-y-1">
      {[
        { id: 'all', title: 'All photos', description: '248 photos' },
        { id: 'wall', title: 'For the wall', description: '12 photos · all downloaded before' },
        { id: 'empty', title: 'Empty set', description: 'No photos', disabled: true },
      ].map(({ id, ...it }) => (
        <ChoiceCard key={id} control="checkbox" variant="row" selected={on.includes(id)} onClick={() => toggle(id)} {...it} />
      ))}
    </div>
  )
}
/** `control="checkbox"`, `variant="row"`: a list of things to tick, no edge; a row fills while ticked (DownloadPane sources, SizePrompt's checks). */
export const CheckboxRows = { name: 'Checkbox rows (DownloadPane, SizePrompt)', render: () => <Checks /> }

/** `control="action"`: a card that moves on when tapped, with a › at the end (SignIn's role picker, Quick buy's products, packages (`titleSize="lg"`) and store card, the whole-gallery offer). */
export const Actions = {
  name: 'Actions (SignIn, Quick buy)',
  render: () => (
    <div className="space-y-5">
      <div className="grid gap-2">
        <ChoiceCard control="action" size="lg" icon={UsersThree} title="I’m a guest" description="I was at the wedding" />
        <ChoiceCard control="action" size="lg" icon={Briefcase} title="I’m a vendor" description="I worked on the day" />
      </div>
      <ChoiceCard
        control="action"
        titleTone="soft"
        media={<span className="aspect-square w-[84px] shrink-0 rounded-lg bg-surface-2" />}
        title="Framed Print"
      >
        <p className="mt-1 text-16-sb text-type-0">From $65</p>
      </ChoiceCard>
      <ChoiceCard
        control="action"
        titleSize="lg"
        media={<span className="aspect-square w-[84px] shrink-0 rounded-lg bg-surface-2" />}
        title={<>The Heirloom<Tag tone="success">Save 22%</Tag></>}
        description="Heirloom Album · Framed Print · 2 × Fine Art Print"
      >
        <p className="mt-1 text-16-sb text-type-0">$540</p>
      </ChoiceCard>
      <ChoiceCard control="action" size="lg" icon={Storefront} title="Shop the full print store" description="Albums, photo sets, packages and every size and finish" />
    </div>
  ),
}

export const Tokens = {
  name: 'Tokens (L1)',
  render: () => (
    <div className="space-y-4">
      <TokenIntro><code>--ui--{'{surface|text|border}'}-choice-*</code>. Selected follows <code>aria-checked</code>; the dot uses the Radio tokens.</TokenIntro>
      <PartTokens
        groups={[
          ['card', ['surface-choice', 'surface-choice-hover', 'surface-choice-selected', 'border-choice', 'border-choice-hover', 'border-choice-selected', 'border-choice-focus']],
          ['text', ['text-choice-title', 'text-choice-title-plain', 'text-choice-title-soft', 'text-choice-description', 'text-choice-aside']],
        ]}
      />
    </div>
  ),
}
