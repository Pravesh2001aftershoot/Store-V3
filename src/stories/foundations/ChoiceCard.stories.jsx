import { useState } from 'react'
import { Bank, Copy, CreditCard, ArrowsLeftRight, GoogleLogo, Images, UploadSimple, Briefcase, Storefront, UsersThree } from '@phosphor-icons/react'
import { ChoiceCard, ChoiceGroup, CHOICE_CONTROLS, CHOICE_SIZES, CHOICE_TRAILING, CHOICE_TITLE_SIZES, CHOICE_TITLE_TONES, CHOICE_VARIANTS, Badge } from '../../components/ui'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/primitives/ChoiceCard.md?raw'
import { PartTokens, TokenIntro } from './tokenTable'
import { iconControl } from './iconOptions'
import { photos } from '../../data/gallery'

const photo = (i) => photos[i].thumb ?? photos[i].src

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
  args: { title: 'High res', description: 'Original resolution, no watermark', selected: false, control: 'radio', indicator: 'end', layout: 'row', variant: 'card', size: 'md', disabled: false, showThumbnail: false, thumbnail: photo(0), trailing: 'caret', trailingIcon: 'DownloadSimple', trailingText: 'Select', separateCta: false },
  // `showThumbnail` is a story switch: the card shows `thumbnail` only when it's given.
  render: ({ showThumbnail, thumbnail, separateCta, ...args }) => <ChoiceCard {...args} thumbnail={showThumbnail ? thumbnail : undefined} onTrailingClick={separateCta ? () => {} : undefined} />,
  argTypes: {
    showThumbnail: { control: 'boolean', name: 'show thumbnail', description: 'Story switch: shows `thumbnail`, an image on the left (off by default).' },
    thumbnail: { control: 'text', if: { arg: 'showThumbnail' }, description: 'An image URL: a rounded square on the left, 32 / 40 / 48px by size, in place of the icon.' },
    indicator: { control: 'inline-radio', options: ['start', 'end', 'none'] },
    layout: { control: 'inline-radio', options: ['row', 'tile'] },
    control: { control: 'inline-radio', options: CHOICE_CONTROLS, description: '`radio` (in a ChoiceGroup), `checkbox` (toggles on its own) or `action` (moves on when tapped; a › in place of the indicator).' },
    variant: { control: 'inline-radio', options: CHOICE_VARIANTS },
    size: { control: 'inline-radio', options: CHOICE_SIZES },
    titleTone: { control: 'inline-radio', options: CHOICE_TITLE_TONES, description: '`default` (`--ui--text-choice-title`, type-0) or `soft` (`--ui--text-choice-title-soft`, type-1).' },
    titleSize: { control: 'inline-radio', options: [undefined, ...CHOICE_TITLE_SIZES], description: 'The title\'s type on its own: `sm` 13-M · `md` 14-M · `lg` 16-SB. Unset: follows `size`.' },
    icon: { control: false },
    trailing: { control: 'inline-radio', options: CHOICE_TRAILING, if: { arg: 'control', eq: 'action' }, description: 'Action cards only: the › (`caret`), an icon CTA (`icon`) or a text CTA (`text`) on the right.' },
    trailingIcon: { ...iconControl(), if: { arg: 'trailing', eq: 'icon' }, description: 'The icon CTA\'s icon (default →).' },
    trailingText: { control: 'text', if: { arg: 'trailing', eq: 'text' }, description: 'The text CTA\'s label (default "Select").' },
    separateCta: { control: 'boolean', name: 'CTA clickable separately', if: { arg: 'control', eq: 'action' }, description: 'Story switch: passes `onTrailingClick`, so an icon or text CTA is its own button.' },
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
        { id: 'web', title: <>Web size <Badge size="xs" tone="neutral">Free</Badge></>, description: '2,048px long edge, watermarked' },
        { id: 'high', title: <>High res <Badge size="xs" tone="dark">$15</Badge></>, description: 'Original resolution, no watermark' },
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
/** `thumbnail`: a photo on the left in place of the icon, sized with the card (32 / 40 / 48px). */
export const WithThumbnail = {
  name: 'With thumbnail',
  render: () => (
    <div className="space-y-4">
      <Group label="Photo" items={[{ id: 'a', thumbnail: photo(0), title: 'LT_2040.jpg', description: '6,000 × 4,000 · 12 MB' }, { id: 'b', thumbnail: photo(1), title: 'LT_2041.jpg', description: '6,000 × 4,000 · 11 MB' }]} />
      <Group size="sm" indicator="start" label="Photo, small" items={[{ id: 'a', thumbnail: photo(2), title: 'LT_2042.jpg', aside: '$15' }, { id: 'b', thumbnail: photo(3), title: 'LT_2043.jpg', aside: '$15' }]} />
      <ChoiceCard control="action" size="lg" thumbnail={photo(4)} title="Use this photo" description="As the cover of the gallery" />
    </div>
  ),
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
  render: () => <Group variant="plain" indicator="start" label="Who can see it" className="gap-3" items={[{ id: 'everyone', title: <>Everyone with the link <Badge size="md" tone="dark">Default</Badge></>, description: 'No sign-in' }, { id: 'email', title: 'Signed-in guests', description: 'They enter their email first' }, { id: 'pin', title: 'PIN', description: 'A 4-digit code you share' }]} />,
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

/**
 * An action card's right-hand slot: the › (default), an icon CTA or a text CTA. With `onTrailingClick` the CTA is
 * its own button: clicking it doesn't click the card. The line under the cards says which one you clicked.
 */
export const ActionTrailing = {
  name: 'Actions · right slot (› · icon CTA · text CTA)',
  render: function ActionTrailingDemo() {
    const [last, setLast] = useState('Nothing yet')
    const card = (name) => () => setLast(`${name}: card`)
    const cta = (name) => () => setLast(`${name}: CTA`)
    return (
      <div className="grid gap-2">
        <ChoiceCard control="action" icon={Images} title="Choose from the gallery" description='trailing="caret" (default)' onClick={card('Gallery')} />
        <ChoiceCard control="action" icon={UploadSimple} title="Upload a photo" description="Icon CTA, its own button" trailing="icon" trailingIcon={Copy} trailingLabel="Copy link" onClick={card('Upload')} onTrailingClick={cta('Upload')} />
        <ChoiceCard control="action" thumbnail={photo(2)} title="Golden Hour" description="Text CTA, its own button" trailing="text" trailingText="Share" onClick={card('Golden Hour')} onTrailingClick={cta('Golden Hour')} />
        <ChoiceCard control="action" icon={Storefront} title="Full print store" description="Text CTA, drawn only (no onTrailingClick)" aside="128 items" trailing="text" trailingText="Shop" onClick={card('Store')} />
        <p className="pt-1 text-12-r text-type-2">Last click: <span className="text-type-0">{last}</span></p>
      </div>
    )
  },
}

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
        title={<>The Heirloom<Badge size="xs" tone="success">Save 22%</Badge></>}
        description="Heirloom Album · Framed Print · 2 × Fine Art Print"
      >
        <p className="mt-1 text-16-sb text-type-0">$540</p>
      </ChoiceCard>
      <ChoiceCard control="action" size="lg" icon={Storefront} title="Shop the full print store" description="Albums, photo sets, packages and every option" />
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
          ['card', ['surface-choice', 'surface-choice-hover', 'surface-choice-selected', 'surface-choice-thumb', 'border-choice', 'border-choice-hover', 'border-choice-selected', 'border-choice-focus', 'border-choice-disabled', 'border-choice-selected-disabled']],
          ['text', ['text-choice-title', 'text-choice-title-plain', 'text-choice-title-soft', 'text-choice-description', 'text-choice-aside', 'text-choice-disabled']],
        ]}
      />
    </div>
  ),
}
