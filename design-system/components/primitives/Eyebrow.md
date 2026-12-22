# Eyebrow

A short uppercase label that sits above a section title.

| | |
|---|---|
| Source | `src/components/ui/index.jsx` (`export const Eyebrow`) |
| Used in | 9 places: `Home` (5: category, bestsellers, "How it works", packages and FAQ sections), `Shop` ("N products"), `Packages` ("N curated bundles") the gallery `Footer` ("Get in touch") and the photographer dashboard sidebar's group headings (`as="span"`, `tone="subtle"`, inside the button that folds the group) |
| Built on | A plain `<p>` (or the element in `as`), classes merged with `cn()` |

## Anatomy

1. **Container**: a `<p>` laid out as a flex row, items centred, 8px gap.
2. **Label**: the `children`, uppercase.
3. **Leading mark** (optional): anything passed in `children` before the text. No caller passes one today, so there is no dot (see Known gaps).

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `children` | node | | The label. Text is set uppercase by CSS, so pass it in sentence case. |
| `tone` | `'default'` \| `'subtle'` | `'default'` | Text colour. `subtle` is lighter (`type-3`), for group headings in dense UI such as the dashboard sidebar. |
| `as` | string | `'p'` | The element it renders. Pass `'span'` inside a button or inline row (the dashboard sidebar's group headings). |
| `className` | string | | Merged last with `cn()`. Callers add bottom margin (`mb-4`) or change the colour (`text-white/70` on the dark packages band). |

## Variants

| Variant | Background | Text / icon | Border | Shadow | Use for |
|---|---|---|---|---|---|
| Default | none | `type-2` (#71717a) | none | none | Above a section title on a light surface |
| Subtle (`tone="subtle"`) | none | `type-3` | none | none | Group headings in the dashboard sidebar, where the rows under them should lead |
| On dark (caller override) | none | `white/70` via `className` | none | none | Home's packages band (`bg-type-0`). Used once. |

## Sizes

One fixed size, no size variants.

| Scale | Prop value | Height | Padding (x / y) | Gap | Type token | Icon | Radius |
|---|---|---|---|---|---|---|---|
| XS | (none) | 16px (line height) | 0 / 0 | 8px (`gap-2`) | `text-12-sb` (12/16, 600, +0.5% tracking) + `uppercase` | none | none |
| S / M / L | — | — | — | — | — | — | — |

### Tokens (L1)

Colours come from its own L1 tokens in `src/index.css`, each pointing at a semantic token: `--ui--text-eyebrow` (`type-2`) and `--ui--text-eyebrow-subtle` (`type-3`, the `subtle` tone). Storybook: Foundations/Eyebrow › Tokens (L1).

## States

| State | Trigger | What changes |
|---|---|---|
| Default | | As in Variants. |
| Hover, focus, pressed, selected, disabled, loading, error | | None. It is static text. |
| Empty | No text | Callers guard with `copy.eyebrow && …`, so an empty eyebrow (Home's packages section ships with `eyebrow: ''`) is not rendered. |

## Spacing and layout

- `flex` (block-level), so it takes its own line and the full width of its parent.
- No margin of its own. Callers add 16px below it (`mb-4`) or 16px above the title (`mt-4` on the `SplitText` that follows it in `Shop` and `Packages`; `mt-4` on the footer tagline).

## Responsive behaviour

| Width | Behaviour |
|---|---|
| Phone (< 640) | Same size. Wraps if the text is longer than the column. |
| Tablet / desktop | Same. |

## Motion

None of its own. On `Home` it sits in a section that may reveal as a whole.

## Accessibility

- A `<p>`, so screen readers read it as text before the heading. It is not part of the heading.
- `uppercase` is visual only; screen readers read the source text, so keep it in sentence case in the code and the data.
- `type-2` on `surface-0` (#71717a on #fafafa) is fine at 12px semibold. Don't drop it to `type-3` above page content; the `subtle` tone (`type-3`) is only for group headings in navigation, where the label is secondary to the rows it heads.

## Content

- Two to four words. Real copy: "Shop by category", "Client favourites", "FAQ", "How it works", "Get in touch", "12 products", "4 curated bundles".
- Store-editable eyebrows are capped at 24 characters (`LIMITS.eyebrow` in `src/data/storeConfig.js`).

## Usage

- **Do:** use it for every uppercase label above a section heading, so the type token and colour stay the same everywhere.
- **Do:** pass sentence case text; the component uppercases it.
- **Don't:** add `font-*`, `leading-*` or `tracking-*` classes; they override the token.
- **Don't:** use it for form labels or metadata rows. Those use `11-SB` uppercase `type-3` (key–value details) or `13-M` (field labels).

## Known gaps

- `DesignSystem.md` says the Eyebrow has "a leading dot". The code has no dot; only the `flex items-center gap-2` layout is ready for one.
- The website (`WebsitePage.jsx`) writes its own eyebrows (`<p className="text-12-sb uppercase text-type-3">`, 4 places) in `type-3`, not `type-2`.
- `SectionHeader.jsx` defines its own local `Eyebrow` (no flex, no gap, with an inline font from the heading settings) with the same name.
