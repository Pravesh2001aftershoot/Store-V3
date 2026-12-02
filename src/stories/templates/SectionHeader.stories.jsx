import SectionHeader from '../../gallery/templates/set-header/SectionHeader'
import { ALIGN, CASES, FONTS, SIZES, SPACING, TEMPLATES, WEIGHTS, coverStyle, supports } from '../../gallery/templates/set-header/config'
import { ALL_TEMPLATES } from '../../gallery/templates/cover/config'
import { defined, ordered, phone, sections, select, tablet, withFrame } from './fixtures'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/gallery/templates/SectionHeader.md?raw'

const NOTE = 'Quiet moments before the ceremony, as the light turned gold.'
const PIECE_SIZE = SIZES

/**
 * Builds `style` and `words` from the controls: the template's preset, then any layout control that's
 * been set, then the title type (or the cover's, with "Match cover"). Words are the collection's own.
 */
function Demo({ template, collection, note, showLabel, matchCover, font, weight, textCase, labelSize, noteSize, editable, ...rest }) {
  const tpl = TEMPLATES.find((t) => t.id === template) ?? TEMPLATES[0]
  const index = Math.max(0, sections.findIndex((s) => s.title === collection))
  const section = sections[index]
  let layout = { ...tpl.layout, ...defined(rest) }
  let type = {
    font, weight, case: textCase,
    eyebrow: { font: 'sans', weight: 600, size: labelSize },
    note: { font: 'sans', weight: 400, size: noteSize },
  }
  if (matchCover) {
    // What useSectionConfig does with "Match the cover's title" on.
    const from = coverStyle(ALL_TEMPLATES.find((t) => t.id === matchCover))
    layout = { ...layout, ...(supports(layout, 'align') ? { align: from.align } : {}), size: from.size }
    type = { ...type, ...from.type }
  }
  const style = { layout, show: { ...tpl.show, eyebrow: showLabel }, type }
  const words = { eyebrow: `${section.end - section.start} photos`, title: section.title, description: note }
  return (
    <div className="bg-background">
      <SectionHeader style={style} words={words} index={index} onEdit={editable ? () => {} : undefined} />
      {/* A few of the collection's photos, so the heading is seen in place. */}
      <div className="grid grid-cols-3 gap-2 opacity-90">
        {ordered.slice(section.start, section.start + 3).map((p) => (
          <div key={p.id} className="aspect-[4/5] overflow-hidden bg-surface-2">
            <img src={p.thumb} alt="" draggable={false} className="h-full w-full object-cover" />
          </div>
        ))}
      </div>
    </div>
  )
}

const layoutArg = (o) => ({ ...o, table: { category: 'Layout' } })
const typeArg = (o) => ({ ...o, table: { category: 'Type' } })

export default {
  title: 'Gallery templates/SectionHeader',
  component: SectionHeader,
  parameters: { ...specDocs(spec), layout: 'fullscreen' },
  decorators: [withFrame],
  args: {
    template: 'classic',
    collection: sections[0]?.title,
    note: '',
    showLabel: true,
    matchCover: '',
    font: 'sans',
    weight: 600,
    textCase: 'none',
    labelSize: 's',
    noteSize: 'm',
    editable: false,
  },
  argTypes: {
    template: select(TEMPLATES, 'Template (`TEMPLATES`)'),
    collection: { control: 'select', options: sections.map((s) => s.title), description: 'Story only: which collection (title, count, number)', table: { category: 'Content' } },
    note: { control: 'text', description: 'The note under (or beside) the title', table: { category: 'Content' } },
    showLabel: { control: 'boolean', description: 'Show the photo count label', table: { category: 'Content' } },
    align: layoutArg(select(ALIGN, 'Text alignment (Classic, Numbered). Unset: the preset')),
    size: layoutArg(select(SIZES, 'Title size. Unset: the preset')),
    spacing: layoutArg(select(SPACING, 'Padding above and below. Unset: the preset')),
    flip: { control: 'boolean', description: 'Title on the right (Split)', table: { category: 'Layout' } },
    matchCover: typeArg({
      control: { type: 'select', labels: { '': 'Off', ...Object.fromEntries(ALL_TEMPLATES.map((t) => [t.id, t.name])) } },
      options: ['', ...ALL_TEMPLATES.map((t) => t.id)],
      description: 'Story only: match this cover template\'s title (type, size and alignment)',
    }),
    font: typeArg(select(FONTS, 'Title typeface (`FONTS`)')),
    weight: typeArg(select(WEIGHTS, 'Title weight')),
    textCase: typeArg(select(CASES, 'Letter case')),
    labelSize: typeArg(select(PIECE_SIZE, 'Label size')),
    noteSize: typeArg(select(PIECE_SIZE, 'Note size')),
    editable: { control: 'boolean', description: 'Story only: passes onEdit, which shows the pencil (on hover; always on touch)' },
    id: { control: false }, style: { control: false }, words: { control: false }, index: { control: false },
    onEdit: { control: false }, className: { control: false },
  },
  render: (args) => <Demo {...args} />,
}

// ── Templates ──
export const Classic = {}
export const Centered = { args: { template: 'centered' } }
export const Split = { args: { template: 'split', note: NOTE } }
export const Numbered = { args: { template: 'numbered', collection: sections[2]?.title, note: NOTE } }
export const Inline = { args: { template: 'inline' } }

// ── Alignment and flip ──
export const ClassicCenter = { name: 'Classic, centred', args: { align: 'center', note: NOTE } }
export const ClassicRight = { name: 'Classic, right', args: { align: 'right', note: NOTE } }
export const NumberedCenter = { name: 'Numbered, centred', args: { template: 'numbered', align: 'center' } }
export const NumberedRight = { name: 'Numbered, right', args: { template: 'numbered', align: 'right' } }
export const SplitFlipped = { name: 'Split, title on the right', args: { template: 'split', flip: true, note: NOTE } }

// ── Typefaces ──
export const Sans = { name: 'Sans', args: { font: 'sans' } }
export const Serif = { name: 'Serif', args: { font: 'serif', weight: 400 } }
export const Garamond = { name: 'Classic (Garamond)', args: { font: 'garamond', weight: 400 } }
export const Mono = { name: 'Mono', args: { font: 'mono', weight: 400 } }
export const Uppercase = { name: 'Uppercase', args: { textCase: 'uppercase', weight: 300 } }

// ── Weights ──
export const Light = { name: 'Light weight', args: { weight: 300 } }
export const Regular = { name: 'Regular weight', args: { weight: 400 } }
export const Bold = { name: 'Bold weight', args: { weight: 600 } }

// ── Sizes ──
export const SizeSmall = { name: 'Small title', args: { size: 's' } }
export const SizeMedium = { name: 'Medium title', args: { size: 'm' } }
export const SizeLarge = { name: 'Large title', args: { size: 'l' } }
export const PiecesLarge = { name: 'Large label and note', args: { labelSize: 'l', noteSize: 'l', note: NOTE } }
export const PiecesSmall = { name: 'Small label and note', args: { labelSize: 's', noteSize: 's', note: NOTE } }

// ── Padding ──
export const Compact = { name: 'Compact padding', args: { spacing: 'compact' } }
export const RegularPadding = { name: 'Regular padding', args: { spacing: 'regular' } }
export const Airy = { name: 'Airy padding', args: { spacing: 'airy' } }

// ── Words ──
export const WithNote = { name: 'With note', args: { note: NOTE } }
export const NoLabel = { name: 'No label', args: { showLabel: false } }

// ── Match cover ──
export const MatchFullBleed = { name: 'Matching a full-bleed cover', args: { matchCover: 'full-bleed' } }
export const MatchFramed = { name: 'Matching a framed cover', args: { matchCover: 'framed' } }
export const MatchSplit = { name: 'Matching a split cover', args: { matchCover: 'split' } }

// ── Editing vs viewing ──
export const Editing = { name: 'Editing (pencil)', args: { editable: true } }
export const EditingRight = { name: 'Editing, right-aligned (pencil on the left)', args: { editable: true, align: 'right' } }

// ── Phone and tablet ──
export const PhoneClassic = { name: 'Phone, classic', ...phone, args: { note: NOTE, editable: true } }
export const PhoneSplit = { name: 'Phone, split (stacked)', ...phone, args: { template: 'split', note: NOTE } }
export const PhoneInline = { name: 'Phone, inline (no hairline)', ...phone, args: { template: 'inline' } }
export const PhoneCentered = { name: 'Phone, centered', ...phone, args: { template: 'centered' } }
export const TabletSplit = { name: 'Tablet, split', ...tablet, args: { template: 'split', note: NOTE } }
