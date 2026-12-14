# Section

A group of controls in an editor, with an optional uppercase title and hint, separated from the next group by a hairline.

| | |
|---|---|
| Source | `src/components/ui/Section.jsx` (`export function Section`), re-exported from `src/components/ui/index.jsx` |
| Used in | Client side: `CoverEditor` (15), `FooterEditor` (9), `SectionEditor` (6). Dashboard: `GridEditor`, `GalleryInfoEditor`, `PortfolioEditor`, `WebsiteEditor`, `AlbumDesigner`, `ProductEditor`, `CustomProductEditor`, `PackageEditor`, `StorePageScreen`, `ContentFields` |
| Built on | A `<section>` element and `cn()` |
| Story | Foundations/Section |

## Anatomy

1. **Container**: a `<section>` with a bottom hairline.
2. **Title** (optional): `11-SB` uppercase `type-2` text.
3. **Hint** (optional): `12-R` `type-3` text under the title.
4. **Children**: the controls, stacked 12px apart.

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `title` | string | | Uppercase group title. |
| `hint` | string or node | | One line of help under the title (or alone). |
| `children` | node | | The controls. |
| `className` | string | | Merged last with `cn()`. Editors pass `border-b-0`, `pt-4` or `opacity-50`. |

Without `title` or `hint`, only the children render (no header block).

## Variants

| Variant | Background | Text / icon | Border | Shadow | Use for |
|---|---|---|---|---|---|
| Titled | none | Title `--ui--text-section-title` (`type-2`), hint `--ui--text-section-hint` (`type-3`) | `--stroke` `--ui--border-section` (`edge-4`) bottom | none | Most groups: "Photo", "Background", "Text", "Logo" |
| Hint only | none | Hint `type-3` | 1px `border` bottom | none | `SectionEditor` Text tab intro ("Each section header has its own words…") |
| Bare | none | | 1px `border` bottom | none | `SectionEditor` toggle rows and the Label / Title / Note groups |

## Sizes

One size.

| Scale | Prop value | Height | Padding (x / y) | Gap | Type token | Icon | Radius |
|---|---|---|---|---|---|---|---|
| M | — | Content | 0 / 20px (`py-5`); first section 4px top (`first:pt-1`) | 12px (`space-y-3`) | Title `11-SB` (11/12, 600, +0.5% tracking, uppercase); hint `12-R` (12/16, 400) | — | none |

### Tokens (L1)

| Part | Token → semantic |
|---|---|
| Title | `--ui--text-section-title` → `type-2` |
| Hint | `--ui--text-section-hint` → `type-3` |
| Hairline | `--ui--border-section` → `edge-4` |

## States

| State | Trigger | What changes |
|---|---|---|
| Default | | As above. |
| First in its parent | `:first-child` | Top padding drops to 4px (`first:pt-1`), so the first group sits close to the tabs. |
| Last in its parent | `:last-child` | No bottom border (`last:border-b-0`). |
| Faded (caller) | `className="opacity-50"` | 50% opacity. `FooterEditor`'s "Your profiles" uses this while socials are off; the controls stay clickable. |
| Hover, focus, selected, disabled, loading, error, empty | | None built in. |

## Spacing and layout

- `py-5` (20px top and bottom), `first:pt-1` (4px top on the first one), `--stroke` bottom border in `--ui--border-section`, `last:border-b-0`.
- Header block → children gap and gaps between children: 12px (`space-y-3`).
- Hint sits 2px under the title (`mt-0.5`) when both are present.
- Full width of the editor body (the pane's 20px side padding comes from `EditorPane`).

## Responsive behaviour

| Width | Behaviour |
|---|---|
| Phone (< 640) | Same. Fills the sheet width. |
| Tablet (640–1023) | Same. |
| Desktop (≥ 1024) | Same. |

No buttons or option lists of its own, so the CLAUDE.md phone rules don't apply to it.

## Motion

None.

## Accessibility

- Renders `<section>`. The title is a `<p>`, not a heading, and the section isn't labelled by it, so screen readers don't announce group names.

## Content

Titles are short nouns, written in sentence case in code and shown uppercase: "Photo", "Background", "Text", "Logo", "Margins", "Overlay", "Heading", "Buttons", "Top bar", "Brand", "Message", "Contact", "Links & small print", "Social links", "Your profiles", "Add a profile", "Card photo", "Position", "Focal point", "Selected photo", "Upload", "From this gallery". Hints are one sentence that says what the group does, for example "Darkens the photo behind the text so it stays readable."

## Usage

- **Do:** start each tab with a `Section` so the first one gets the tight top padding.
- **Do:** keep the hint to one line; it uses a single-line token.
- **Don't:** nest sections; the borders stack.

## Known gaps

- The hint uses `12-R` (16px line height) although several hints wrap to two lines; `12-R-P` would fit the type rules.
- The title isn't a heading element and doesn't label the `<section>`.
