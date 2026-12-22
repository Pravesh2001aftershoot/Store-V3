import Cover from '../../gallery/templates/cover/Cover'
import {
  ALL_TEMPLATES, CTA_LAYOUT, CTA_SIZE, MARGIN_X, MARGIN_Y, OVERLAY, PHOTO_SIZE, POSITIONS, SHAPES, SURFACES, TITLE_SIZE, WIDTH,
} from '../../gallery/templates/cover/config'
import { coverPhoto, coverText, defined, gallery, phone, select, slots, tablet, withFrame } from './fixtures'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/gallery/templates/Cover.md?raw'

const LOGO = [
  { id: 'top-left', label: 'Top bar · left' },
  { id: 'top-center', label: 'Top bar · center' },
  { id: 'top-right', label: 'Top bar · right' },
  { id: 'inline', label: 'In text' },
  { id: 'hidden', label: 'Hidden' },
]
const ALIGN = [{ id: 'left', label: 'Left' }, { id: 'center', label: 'Center' }, { id: 'right', label: 'Right' }]
const SHOW = ['eyebrow', 'subtitle', 'primaryCta', 'secondaryCta', 'storeLink']

/**
 * Builds `config` from the controls: the template's preset, then any layout control that's been set,
 * then the show switches. The words are the gallery's own (`defaultContent`), with `title` editable.
 */
function Demo({ template, editable, editing, title, ...rest }) {
  const tpl = ALL_TEMPLATES.find((t) => t.id === template) ?? ALL_TEMPLATES[0]
  const show = { ...tpl.show, ...defined(Object.fromEntries(SHOW.map((k) => [k, rest[`show_${k}`]]))) }
  const layout = { ...tpl.layout, ...defined(Object.fromEntries(Object.entries(rest).filter(([k]) => !k.startsWith('show_')))) }
  // Choosing a position aligns the text to its column, as the editor does.
  if (rest.position && !rest.align) layout.align = rest.position.split('-')[1]
  const config = { layout, show, content: { ...coverText, ...(title ? { title } : {}) } }
  return (
    <Cover
      gallery={gallery}
      photo={{ ...coverPhoto, focus: { x: 50, y: 50 } }}
      slots={slots}
      config={config}
      editing={editing}
      onEnter={() => {}}
      onEdit={editable ? () => {} : undefined}
    />
  )
}

const opt = (o) => ({ ...o, control: { ...o.control }, table: { category: 'Layout' } })
const showArg = (label) => ({ control: 'boolean', description: `Show the ${label}. Unset: the template's preset.`, table: { category: 'Show' } })

export default {
  title: 'Gallery templates/Cover',
  component: Cover,
  parameters: { ...specDocs(spec), layout: 'fullscreen', docs: { ...specDocs(spec).docs, story: { inline: false, height: '640px' } } },
  decorators: [withFrame],
  args: { template: 'full-bleed', editable: true, editing: false },
  argTypes: {
    template: select(ALL_TEMPLATES, 'Template preset (`ALL_TEMPLATES`): full bleed or one of the composed covers'),
    editable: { control: 'boolean', description: 'Story only: passes onEdit, which shows "Edit cover"' },
    editing: { control: 'boolean', description: 'The editor is open: hides "Edit cover"' },
    title: { control: 'text', description: 'Title text. Unset: the client name', table: { category: 'Content' } },
    position: { ...opt(select(POSITIONS.map((id) => ({ id, label: id.replace('-', ' ') })), 'Text position (full bleed)')) },
    align: opt(select(ALIGN, 'Text alignment. Unset: follows the position')),
    titleSize: opt(select(TITLE_SIZE, 'Title size')),
    width: opt(select(WIDTH, 'Text width (full bleed)')),
    logo: opt(select(LOGO, 'Logo placement')),
    overlay: opt(select(OVERLAY, 'Overlay strength (full bleed)')),
    ctaLayout: opt(select(CTA_LAYOUT, 'Button arrangement')),
    ctaSize: opt(select(CTA_SIZE, 'Button size')),
    marginX: opt(select(MARGIN_X, 'Left & right margin')),
    marginY: opt(select(MARGIN_Y, 'Top & bottom margin')),
    surface: opt(select(SURFACES, 'Background (composed)')),
    shape: opt(select(SHAPES, 'Photo shape (composed)')),
    photoSize: opt(select(PHOTO_SIZE, 'Photo size (composed)')),
    flip: { control: 'boolean', description: 'Flip sides (composed)', table: { category: 'Layout' } },
    show_eyebrow: showArg('label'),
    show_subtitle: showArg('subtitle'),
    show_primaryCta: showArg('primary button'),
    show_secondaryCta: showArg('secondary button'),
    show_storeLink: showArg('print store link'),
    gallery: { control: false }, photo: { control: false }, slots: { control: false }, config: { control: false },
    inset: { control: false }, onEnter: { control: false }, onEdit: { control: false },
  },
  render: (args) => <Demo {...args} />,
}

// ── Templates ──
export const FullBleed = { name: 'Full bleed' }
export const Banner = { args: { template: 'banner' } }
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

// ── Text position (full bleed, 3 × 3) ──
export const TopLeft = { name: 'Text top left', args: { position: 'top-left' } }
export const TopCenter = { name: 'Text top center', args: { position: 'top-center' } }
export const TopRight = { name: 'Text top right', args: { position: 'top-right' } }
export const MiddleLeft = { name: 'Text middle left', args: { position: 'middle-left' } }
export const MiddleCenter = { name: 'Text middle center', args: { position: 'middle-center' } }
export const MiddleRight = { name: 'Text middle right', args: { position: 'middle-right' } }
export const BottomLeft = { name: 'Text bottom left', args: { position: 'bottom-left' } }
export const BottomCenter = { name: 'Text bottom center', args: { position: 'bottom-center' } }
export const BottomRight = { name: 'Text bottom right', args: { position: 'bottom-right' } }

// ── Overlay ──
export const OverlayNone = { name: 'Overlay none', args: { overlay: 0 } }
export const OverlayLight = { name: 'Overlay light', args: { overlay: 25 } }
export const OverlayStrong = { name: 'Overlay strong', args: { overlay: 75 } }

// ── Logo ──
export const LogoCenter = { name: 'Logo top center', args: { logo: 'top-center' } }
export const LogoRight = { name: 'Logo top right (actions move left)', args: { logo: 'top-right' } }
export const LogoInline = { name: 'Logo in text', args: { logo: 'inline' } }
export const LogoHidden = { name: 'Logo hidden', args: { logo: 'hidden' } }

// ── Title and width ──
export const SmallTitle = { name: 'Small title', args: { titleSize: 's' } }
export const LargeTitle = { name: 'Large title', args: { titleSize: 'l' } }
export const NarrowText = { name: 'Narrow text', args: { width: 'narrow', position: 'bottom-left' } }

// ── Buttons ──
export const ButtonsStacked = { name: 'Buttons stacked', args: { ctaLayout: 'stack' } }
export const ButtonsRegular = { name: 'Buttons regular size', args: { ctaSize: 'md' } }
export const PrimaryOnly = { name: 'Primary button only', args: { show_secondaryCta: false } }
export const NoButtons = { name: 'No buttons', args: { show_primaryCta: false, show_secondaryCta: false } }
export const TitleOnly = {
  name: 'Title only',
  args: { show_eyebrow: false, show_subtitle: false, show_primaryCta: false, show_secondaryCta: false, show_storeLink: false, logo: 'hidden' },
}

// ── Margins ──
export const NoMargins = { name: 'No margins', args: { marginX: 0, marginY: 0 } }
export const LargeMargins = { name: 'XL margins', args: { marginX: 96, marginY: 120, position: 'bottom-left' } }

// ── Editing vs viewing ──
export const Viewing = { name: 'Viewing (no edit button)', args: { editable: false } }
export const Editing = { name: 'Editor open (edit button hidden)', args: { editing: true } }
export const ComposedViewing = { name: 'Composed, viewing', args: { template: 'split', editable: false } }

// ── Phone and tablet ──
export const Phone = { name: 'Phone', ...phone }
export const PhoneStacked = { name: 'Phone, buttons stacked', ...phone, args: { ctaLayout: 'stack' } }
export const PhoneComposed = { name: 'Phone, split', ...phone, args: { template: 'split' } }
export const Tablet = { name: 'Tablet', ...tablet }
export const TabletComposed = { name: 'Tablet, side title', ...tablet, args: { template: 'strip' } }
