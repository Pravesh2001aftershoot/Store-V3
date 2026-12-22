# SectionHeader

The heading above each collection in the gallery grid: a label, a large title in the photographer's chosen typeface, and an optional note, in one of five templates.

| | |
|---|---|
| Source | `src/gallery/templates/set-header/SectionHeader.jsx` (`export default SectionHeader`). Settings, fonts and presets in `src/gallery/templates/set-header/config.js` |
| Used in | `GalleryGrid` (`src/gallery/components/GalleryGrid.jsx`, one per collection block), `SectionEditor` (the live preview stage and the template cards inside `FitThumb`) |
| Built on | Phosphor `PencilSimple`, React context (`PieceType`), CSS container units (`cqw`), `@fontsource-variable` Fraunces, Cormorant Garamond and Geist Mono |

## Anatomy

1. **Header**: `<header id>`, an `@container` and a hover group (`group/heading`).
2. **Inner box**: carries the top/bottom and side padding, so `cqw` is measured against the heading.
3. **Label** (`Eyebrow`, optional): the photo count by default.
4. **Title**: `<h2>`, in the chosen typeface.
5. **Note** (`Description`, optional): keeps line breaks, max 60ch.
6. **Fine rules** (`Rule`, Centered only): 1px `border` lines.
7. **Chapter number** (Numbered only): "01", "02"… in Geist Mono.
8. **Edit pencil** (only with `onEdit`): a 36px circle in the top corner away from the text.

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `id` | string | | The section id, used as an anchor by the collection tabs. |
| `style` | `{ layout, show, type }` | | From `useSectionConfig().styleFor(collection)`. With Match cover on, `type`, `size` and (where supported) `align` come from the cover. |
| `words` | `{ eyebrow, title, description }` | | This collection's words. |
| `index` | number | 0 | Position in the gallery; Numbered shows `index + 1`, padded to two digits. |
| `onEdit` | function | | Shows the pencil. `GalleryPage` leaves it out while multi-selecting and in the dashboard preview. |
| `className` | string | | Merged onto `<header>`. |

### `style`

| Key | Values | Default |
|---|---|---|
| `layout.template` | `classic` · `centered` · `split` · `numbered` · `inline` | `classic` |
| `layout.align` | `left` · `center` · `right` (Classic and Numbered only) | `left` |
| `layout.size` | `s` · `m` · `l` | `m` |
| `layout.spacing` | `compact` · `regular` · `airy` | `regular` |
| `layout.flip` | boolean (Split only) | `false` |
| `show.eyebrow` | boolean | `true` |
| `show.divider` | boolean, always taken from the template (only Centered has rules) | — |
| `type.font` / `weight` / `case` | see Typefaces | `sans`, 600, `none` |
| `type.matchCover` | boolean | `true` |
| `type.eyebrow` | `{ font, weight, size }` | `sans`, 600, `s` |
| `type.note` | `{ font, weight, size }` | `sans`, 400, `m` |

Saved per gallery under `galleryKey(id, 'sections')`, with `perSet` and `sets` for per-collection layouts.

## Variants

### Templates

| Template | Structure | Preset | Uses |
|---|---|---|---|
| Classic | Column: label, title, note, aligned left / center / right. "Photo count over a large title" | `align: left`, `size: m`, `spacing: regular` | `align` |
| Centered | Label, then the title between two fine rules that fill the space, then the note; always centred. "Title centred between two fine rules" | `align: center`, rules on | — |
| Split | Title on one side, note and label on the other (right-aligned), bottom-aligned. Two columns `1.3fr / 1fr` from a 672px heading (`@2xl`); stacked below. "Title on one side, your note on the other" | `size: l` | `flip` (title on the right; the note side aligns left) |
| Numbered | Chapter number beside the title; title, note, then label. Center puts the number above; right reverses the row. "Chapter number beside the title" | default | `align` |
| Inline | Title, a hairline that fills the row (from a 448px heading, `@md`), and the label at the end, on one baseline; note under it. "A quiet title and count on one hairline" | `size: s`, `spacing: compact` | — |

Classic and Split contain code for a rule (above Classic, under Split) but it never shows, since rules are bound to the template and only Centered has them.

### Typefaces (`FONTS`)

| Font (`id`) | Label | Family | Hint |
|---|---|---|---|
| `sans` | Sans | Geist Variable | "Geist — the gallery’s own typeface" |
| `serif` | Serif | Fraunces Variable | "Fraunces — soft, editorial" |
| `garamond` | Classic | Cormorant Garamond Variable | "Cormorant Garamond — fine, high contrast" |
| `mono` | Mono | Geist Mono Variable | "Geist Mono — technical, understated" |

Weights (`WEIGHTS`): Light 300, Regular 400, Bold 600. Case (`CASES`): As typed, Uppercase.

### Title style (`titleStyle`)

| Setting | Tracking | Line height |
|---|---|---|
| Uppercase (any font) | `0.04em` | 1.04 (serifs) / 0.98 |
| Sans, weight ≥ 600 | `-0.035em` | 0.98 |
| Sans, weight < 600 | `-0.02em` | 0.98 |
| Mono | `-0.04em` | 0.98 |
| Serif, Classic | `-0.01em` | 1.04 |

The title is always `type-0` (#181818) and uses no type token.

### Match cover (`coverStyle`)

| Cover | Title type | Alignment |
|---|---|---|
| Full bleed | Sans 600, as typed | The cover's `align` |
| Composed: Framed, Stacked, Triptych, Banner, Collage, Masthead, Column, Lookbook | Sans 300, uppercase | Center |
| Composed: Split, Side title, Corner print, Contact sheet, Feature, Porthole, Spread | Sans 300, uppercase | Left, or right when flipped |
| Title card | Classic 400, uppercase | Center |
| Atelier | Classic 300, as typed | Center |
| Index | Sans 600, uppercase | Left |
| Binder | Mono 400, uppercase | Left |
| Margin | Classic 400, uppercase | Left, or right when flipped |
| Journal | Classic 300, uppercase | Left, or right when flipped |

The cover's `titleSize` becomes the heading's size. Label and note type are never taken from the cover.

## Sizes

### Title (`layout.size`)

| Scale | Prop value | Size |
|---|---|---|
| XS | — | — |
| S | `s` "Small" | `clamp(24px, 3.4cqw, 44px)` |
| M | `m` "Medium" | `clamp(34px, 5.4cqw, 76px)` |
| L | `l` "Large" | `clamp(42px, 8cqw, 120px)` |

### Label and note (`type.eyebrow.size`, `type.note.size`)

| Scale | Prop value | Label | Note |
|---|---|---|---|
| S | `s` | 12px (default) | 14px |
| M | `m` | 14px | 16px (default) |
| L | `l` | 16px | 20px |

The label keeps `12-SB`'s 16px line height, uppercase and `type-2` (#71717a); the note keeps `16-R-P`'s 24px line height and `type-1` (#474747). Font family and weight come from the piece's own type.

### Padding (`layout.spacing`)

| Preset | Top and bottom |
|---|---|
| Compact | `clamp(16px, 2cqw, 28px)` |
| Regular (default) | `clamp(20px, 4.2cqw, 64px)` |
| Airy | `clamp(32px, 7.5cqw, 120px)` |

Side padding is `clamp(12px, 3cqw, 48px)` on every template (about 42px at 1440, 12px on phones).

## States

| State | Trigger | What changes |
|---|---|---|
| Default | | Pencil hidden (`opacity-0`). |
| Hover | Pointer over the heading | Pencil fades in (`group-hover/heading:opacity-100`). |
| Hover: pencil | Pointer over the pencil | Fill `surface-1 → surface-2`; icon `type-1 → type-0`. |
| Focus-visible | Keyboard focus on the pencil | Pencil shows (`focus-visible:opacity-100`). No ring of its own (browser outline). |
| Touch screens | `(hover: none)` | Pencil always visible. |
| No pencil | `onEdit` undefined (multi-select, dashboard preview, editor stage and thumbnails) | Not rendered. |
| Match cover on | `type.matchCover` | Title font, weight, case, size and (Classic, Numbered) alignment follow the cover. |
| Empty label | `show.eyebrow` off, or the label is empty | Label left out. |
| Empty note | No description | Note left out (`Description` returns `null`). |
| Empty title | No typed title | Falls back to the collection's name. |
| Disabled / loading / error / selected | | Not built in. |

## Spacing and layout

- Pencil: `absolute top-2` (8px), `right-1` (4px), or `left-1` when the text is right-aligned (or Split is flipped). `h-9 w-9` (36px), `rounded-full`, 1px `input` (#e4e4e7) border, `bg-surface-1`, `shadow-[0_1px_2px_rgba(0,0,0,.06)]`, 16px icon.
- Classic: rule `mb-[clamp(16px,3cqw,40px)]` (unused); label `mb-[clamp(10px,1.4cqw,18px)]`; note `mt-[clamp(12px,1.6cqw,20px)]`.
- Centered: rule–title gap `clamp(12px, 2.4cqw, 40px)`; rules at least 24px (`min-w-6`); label and note spacing as Classic.
- Split: column gap `clamp(24px, 5cqw, 96px)`, row gap 16px (`gap-y-4`); note and label 12px apart (`gap-3`). Flip uses `[direction:rtl]` on the grid and resets each cell to `ltr`.
- Numbered: number–title gap `clamp(14px, 2.6cqw, 40px)`; number `clamp(14px, 1.6cqw, 22px)`, Geist Mono, light, `type-3` (#919191), `tabular-nums`, `leading-none`, `padding-top: 0.35em` (0 when centred); note `mt-[clamp(12px,1.6cqw,20px)]`, label `mt-[clamp(10px,1.4cqw,18px)]`.
- Inline: 16px gap (`gap-4`), rule at least 32px (`min-w-8`), label `ml-auto` below `@md`; note `mt-3` (12px).
- Note: `max-w-[60ch] whitespace-pre-line`. Title: `max-w-full break-words`.

## Responsive behaviour

Everything is sized against the heading's own width (`cqw`, `@` variants), so the page, the editor stage and the 1280px template thumbnails match.

| Width | Behaviour |
|---|---|
| Phone (< 640) | Sizes sit at their `clamp()` floors. Split stacks (below 672px). Inline hides its hairline below 448px and pushes the label to the end of the row. Pencil always visible on touch. |
| Tablet (640–1023) | Split goes two columns from a 672px heading. Sizes grow with the width. |
| Desktop (≥ 1024) | Sizes reach their caps at about 1300–1500px of heading width. |

Phone rules (CLAUDE.md): no buttons beyond the icon-only pencil (exempt), no dropdowns, no bottom CTA.

## Motion

| What moves | Property | Duration | Easing | Trigger |
|---|---|---|---|---|
| Pencil | opacity, fill, colour | 150ms | Tailwind default (`transition`) | Heading hover, pencil hover, focus |

No entrance motion and no transition between templates, fonts or spacing.

## Accessibility

- `<header>` with the section `id`; the title is an `<h2>`.
- The pencil is a `<button>` with `aria-label="Edit the <title> heading"` and the `Tooltip` "Edit heading" (its `title`). It's reachable by keyboard and shows on focus.
- Rules and the chapter number are `aria-hidden`.
- The label is a `<p>` before or after the title depending on the template, so the reading order changes with the template.

## Content

| Piece | Default | Limit |
|---|---|---|
| Label | "{N} photos" | 32 |
| Title | The collection's name | 40 |
| Note | empty | 160 |

## Usage

- **Do:** leave Match cover on unless the photographer wants their own type, so the cover and grid read as one piece.
- **Do:** use Serif or Classic at Light or Regular; Bold Geist for a modern look.
- **Don't:** size headings with viewport units or type tokens; they must stay `cqw` so thumbnails and the stage match.
- **Don't:** add a rule setting per template; rules are part of the template.

## Known gaps

- The title, label and note sizes are `clamp()` and inline styles, not type tokens. The label at Large is 16px on a 16px line.
- Classic and Split carry dead rule code (`show.divider` is never true for them).
- The pencil's shadow `rgba(0,0,0,.06)` is hard-coded, and it has no `focus-visible` ring.
- Three extra font families load on every gallery page, whether used or not.
- No entrance motion, unlike the portfolio's `SplitText` section headings.
