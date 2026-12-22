import Composed from '../../gallery/templates/cover/Composed'
import {
  COMPOSED_TEMPLATES, CTA_LAYOUT, CTA_SIZE, MARGIN_X, MARGIN_Y, PHOTO_SIZE, SHAPES, SURFACES, TITLE_SIZE,
} from '../../gallery/templates/cover/config'
import { coverText, defined, gallery, phone, select, slots, tablet, withFrame } from './fixtures'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/gallery/templates/Composed.md?raw'

const LOGO = [{ id: 'top-left', label: 'Show' }, { id: 'hidden', label: 'Hide' }]
const SHOW = ['eyebrow', 'subtitle', 'primaryCta', 'secondaryCta']

/** The template's preset, then any layout control that's been set, then the show switches. */
function Demo({ template, still, ...rest }) {
  const tpl = COMPOSED_TEMPLATES.find((t) => t.id === template) ?? COMPOSED_TEMPLATES[0]
  const show = { ...tpl.show, ...defined(Object.fromEntries(SHOW.map((k) => [k, rest[`show_${k}`]]))) }
  const layout = { ...tpl.layout, ...defined(Object.fromEntries(Object.entries(rest).filter(([k]) => !k.startsWith('show_')))) }
  const config = { layout, show, content: coverText }
  if (still) {
    // As in the editor's template cards: drawn at 1200 × 900 and scaled into a 4:3 card.
    return (
      <div className="p-6">
        <div className="relative aspect-[4/3] w-[320px] overflow-hidden rounded-[10px] bg-surface-2">
          <div className="absolute left-0 top-0 h-[900px] w-[1200px] origin-top-left scale-[0.2667]">
            <Composed gallery={gallery} slots={slots} config={config} still />
          </div>
        </div>
      </div>
    )
  }
  // Composed fills its parent: the cover's frame (100svh, at least 520px).
  return (
    <div className="relative h-[100svh] min-h-[520px] overflow-hidden">
      <Composed key={layout.composition} gallery={gallery} slots={slots} config={config} onEnter={() => {}} />
    </div>
  )
}

const opt = (o) => ({ ...o, table: { category: 'Layout' } })
const showArg = (label) => ({ control: 'boolean', description: `Show the ${label}. Unset: the template's preset.`, table: { category: 'Show' } })

export default {
  title: 'Gallery templates/Composed',
  component: Composed,
  parameters: { ...specDocs(spec), layout: 'fullscreen', docs: { ...specDocs(spec).docs, story: { inline: false, height: '640px' } } },
  decorators: [withFrame],
  args: { template: 'banner', still: false },
  argTypes: {
    template: select(COMPOSED_TEMPLATES, 'Composed template (`COMPOSED_TEMPLATES`)'),
    still: { control: 'boolean', description: 'Thumbnail mode: no motion, buttons as spans (editor template cards)' },
    surface: opt(select(SURFACES, 'Background')),
    shape: opt(select(SHAPES, 'Photo shape (Framed, Triptych, Corner print, Stacked, Column, Binder, Margin)')),
    photoSize: opt(select(PHOTO_SIZE, 'Photo size')),
    flip: { control: 'boolean', description: 'Flip sides (Banner, Split, Side title, Corner print, Contact sheet, Feature, Porthole, Spread, Lookbook, Margin, Journal)', table: { category: 'Layout' } },
    titleSize: opt(select(TITLE_SIZE, 'Title size')),
    logo: opt(select(LOGO, 'Logo')),
    ctaLayout: opt(select(CTA_LAYOUT, 'Button arrangement')),
    ctaSize: opt(select(CTA_SIZE, 'Button size')),
    marginX: opt(select(MARGIN_X, 'Left & right margin')),
    marginY: opt(select(MARGIN_Y, 'Top & bottom margin')),
    show_eyebrow: showArg('label'),
    show_subtitle: showArg('subtitle'),
    show_primaryCta: showArg('primary button'),
    show_secondaryCta: showArg('secondary button'),
    gallery: { control: false }, slots: { control: false }, config: { control: false }, onEnter: { control: false },
  },
  render: (args) => <Demo {...args} />,
}

// ── Templates ──
export const Banner = {}
export const Split = { args: { template: 'split' } }
export const Framed = { args: { template: 'framed' } }
export const SideTitle = { name: 'Side title', args: { template: 'strip' } }
export const Triptych = { args: { template: 'triptych' } }
export const CornerPrint = { name: 'Corner print', args: { template: 'corner-print' } }
export const Stacked = { args: { template: 'stacked' } }
export const Collage = { args: { template: 'collage' } }
export const ContactSheet = { name: 'Contact sheet', args: { template: 'contact-sheet' } }
export const Masthead = { args: { template: 'masthead' } }
export const Feature = { args: { template: 'feature' } }
export const Porthole = { args: { template: 'porthole' } }
export const Column = { args: { template: 'column' } }
export const Spread = { args: { template: 'spread' } }
export const Lookbook = { args: { template: 'lookbook' } }
export const Index = { args: { template: 'index' } }
export const Binder = { args: { template: 'binder' } }
export const TitleCard = { name: 'Title card', args: { template: 'title-card' } }
export const Margin = { args: { template: 'margin' } }
export const Journal = { args: { template: 'journal' } }
export const Atelier = { args: { template: 'atelier' } }

// ── Backgrounds ──
export const Linen = { name: 'Linen background', args: { template: 'framed', surface: 'linen' } }
export const White = { name: 'White background', args: { template: 'framed', surface: 'white' } }
export const Ink = { name: 'Ink background', args: { template: 'framed', surface: 'ink' } }
export const InkSplit = { name: 'Ink background, split', args: { template: 'split', surface: 'ink' } }

// ── Photo shapes ──
export const ShapePortrait = { name: 'Portrait photo', args: { template: 'stacked', shape: 'portrait' } }
export const ShapeSquare = { name: 'Square photo', args: { template: 'stacked', shape: 'square' } }
export const ShapeLandscape = { name: 'Landscape photo', args: { template: 'stacked', shape: 'landscape' } }

// ── Photo size ──
export const SmallPhoto = { name: 'Small photo', args: { template: 'corner-print', photoSize: 's' } }
export const LargePhoto = { name: 'Large photo', args: { template: 'corner-print', photoSize: 'l' } }

// ── Flip sides ──
export const BannerFlipped = { name: 'Banner flipped', args: { flip: true } }
export const SplitFlipped = { name: 'Split flipped', args: { template: 'split', flip: true } }
export const SideTitleFlipped = { name: 'Side title flipped', args: { template: 'strip', flip: true } }
export const CornerFlipped = { name: 'Corner print flipped', args: { template: 'corner-print', flip: true } }
export const ContactSheetFlipped = { name: 'Contact sheet flipped', args: { template: 'contact-sheet', flip: true } }
export const FeatureFlipped = { name: 'Feature flipped', args: { template: 'feature', flip: true } }
export const SpreadFlipped = { name: 'Spread flipped', args: { template: 'spread', flip: true } }
export const LookbookFlipped = { name: 'Lookbook flipped', args: { template: 'lookbook', flip: true } }
export const PortholeFlipped = { name: 'Porthole flipped', args: { template: 'porthole', flip: true } }
export const MarginFlipped = { name: 'Margin flipped', args: { template: 'margin', flip: true } }
export const JournalFlipped = { name: 'Journal flipped', args: { template: 'journal', flip: true } }

// ── Text and buttons ──
export const WithSubtitle = { name: 'With subtitle', args: { show_subtitle: true } }
export const ButtonsStacked = { name: 'Buttons stacked', args: { template: 'split', ctaLayout: 'stack' } }
export const FramedNoButtons = { name: 'Framed, no buttons (line button)', args: { template: 'framed', show_primaryCta: false, show_secondaryCta: false } }
export const LogoHidden = { name: 'Logo hidden', args: { logo: 'hidden' } }

// ── Thumbnail ──
export const Still = { name: 'Thumbnail (still)', args: { template: 'triptych', still: true } }

// ── Phone and tablet ──
export const PhoneSplit = { name: 'Phone, split', ...phone, args: { template: 'split' } }
export const PhoneBanner = { name: 'Phone, banner', ...phone, args: { template: 'banner' } }
export const PhoneSideTitle = { name: 'Phone, side title', ...phone, args: { template: 'strip' } }
export const PhoneCorner = { name: 'Phone, corner print', ...phone, args: { template: 'corner-print' } }
export const PhoneTriptych = { name: 'Phone, triptych', ...phone, args: { template: 'triptych' } }
export const PhoneCollage = { name: 'Phone, collage', ...phone, args: { template: 'collage' } }
export const PhoneContactSheet = { name: 'Phone, contact sheet (3 frames)', ...phone, args: { template: 'contact-sheet' } }
export const PhoneMasthead = { name: 'Phone, masthead', ...phone, args: { template: 'masthead' } }
export const PhoneFeature = { name: 'Phone, feature', ...phone, args: { template: 'feature' } }
export const PhonePorthole = { name: 'Phone, porthole', ...phone, args: { template: 'porthole' } }
export const PhoneColumn = { name: 'Phone, column', ...phone, args: { template: 'column' } }
export const PhoneSpread = { name: 'Phone, spread', ...phone, args: { template: 'spread' } }
export const PhoneLookbook = { name: 'Phone, lookbook', ...phone, args: { template: 'lookbook' } }
export const PhoneIndex = { name: 'Phone, index (two rows of three)', ...phone, args: { template: 'index' } }
export const PhoneBinder = { name: 'Phone, binder (two by two)', ...phone, args: { template: 'binder' } }
export const PhoneTitleCard = { name: 'Phone, title card', ...phone, args: { template: 'title-card' } }
export const PhoneMargin = { name: 'Phone, margin', ...phone, args: { template: 'margin' } }
export const PhoneJournal = { name: 'Phone, journal', ...phone, args: { template: 'journal' } }
export const PhoneAtelier = { name: 'Phone, atelier (3 photos)', ...phone, args: { template: 'atelier' } }
export const TabletJournal = { name: 'Tablet, journal', ...tablet, args: { template: 'journal' } }
export const TabletTitleCard = { name: 'Tablet, title card', ...tablet, args: { template: 'title-card' } }
export const TabletSpread = { name: 'Tablet, spread', ...tablet, args: { template: 'spread' } }
export const TabletLookbook = { name: 'Tablet, lookbook', ...tablet, args: { template: 'lookbook' } }
export const TabletFeature = { name: 'Tablet, feature', ...tablet, args: { template: 'feature' } }
export const TabletSplit = { name: 'Tablet, split', ...tablet, args: { template: 'split' } }
