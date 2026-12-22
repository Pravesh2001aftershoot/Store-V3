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
    shape: opt(select(SHAPES, 'Photo shape (Framed, Triptych, Corner print, Stacked)')),
    photoSize: opt(select(PHOTO_SIZE, 'Photo size')),
    flip: { control: 'boolean', description: 'Flip sides (Banner, Split, Side title, Corner print)', table: { category: 'Layout' } },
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
export const TabletSplit = { name: 'Tablet, split', ...tablet, args: { template: 'split' } }
