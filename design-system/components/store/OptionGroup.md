# OptionGroup

One product option (size, colour swatch, segmented choice or card choice) with its label and price change.

| | |
|---|---|
| Source | `src/components/OptionGroup.jsx` (`export default OptionGroup`) |
| Used in | `Product.jsx` (product page, full size), `Builder.jsx` (options panel, `compact`), `QuickBuy.jsx` twice (file versions and print options, `compact`). 4 uses, 3 of them `compact`. |
| Built on | `money()` and `cn()` from `src/lib/utils.js` |

## Anatomy

1. **Header row**
   1. **Label**: the option name. Swatches add the chosen value's name after it.
   2. **Price change** (optional): "+$X" when the chosen value costs extra.
2. **Choices**, one layout per type:
   - **Swatch**: a row of colour circles.
   - **Size**: a grid of tiles with the size and its price.
   - **File** (a `size` option whose values have a `note`): a list of cards with label, note and price.
   - **Segmented**: a two-column grid of label-only tiles.
   - **Card**: a list of cards with label, note and "+$X" or "Incl.".

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `option` | `{ id, label, type, values }` | required | `type` is `size`, `swatch`, `segmented` or `card`. Each value has `id`, `label` and, by type, `hex`, `price`, `compareAt`, `note`, `delta`. |
| `value` | string | required | The chosen value's `id`. |
| `onChange` | `(id) => void` | required | Called with a value's `id` on click. |
| `compact` | boolean | `false` | Smaller swatches and tiles, fewer columns. For side panels (Builder, QuickBuy). |
| `prices` | `{ [valueId]: number }` \| null | `null` | A product priced by variant (`choicePrices` in `src/lib/pricing.js`): a size's full price with the other current choices, any other choice's difference from the chosen one. Size tiles and file cards show it, cards show "+$X" / "−$X" / "Incl.", and the header's "+$X" is hidden. |

## Variants

| Variant | Background | Text / icon | Border | Shadow | Use for |
|---|---|---|---|---|---|
| `swatch` | The value's `hex` (a colour or a gradient, for example the canvas Mirror edge) inside a circle with an inset 1px `scrim-10` ring | — | Outer ring 1px `border` (#e4e4e7) | none | Frame colour, canvas edge, album cover |
| `size` | `surface-1` (#ffffff) | Label `type-0` (#181818), price `12-R` `type-2` (#71717a) | 1px `border` | none | Print sizes |
| File (`size` with `note`) | `surface-1` | Label `type-0`, note `12-R type-2`, price `13-M` (13/20, 500) `tabular-nums type-0`, compare-at `12-R type-3` (#919191) struck | 1px `border` | none | Digital Download file versions |
| `segmented` | `surface-1` | Label `type-0` | 1px `border` | none | Mat, depth, finish, thickness, border, photobook cover |
| `card` | `surface-1` | Label `type-0`, note `12-R type-2`, "+$X" / "Incl." `12-R type-2` | 1px `border` | none | Glazing, mount, paper |

An unknown `type` renders the header row only.

## Sizes

| Scale | Prop value | Height | Padding (x / y) | Gap | Type token | Icon | Radius |
|---|---|---|---|---|---|---|---|
| XS | — | — | — | — | — | — | — |
| S | `compact` | Swatch 32px (24px dot); size tile 54px; segmented tile 38px | Tiles 10 / 8px (`px-2.5 py-2`); cards 12 / 10px (`px-3 py-2.5`) | Swatches 8px (`gap-2`); tiles and cards 8px (`gap-2`); header 8px below (`mb-2`) | Labels `13-M` (13/20, 500) | — | Swatch `rounded-full`; tiles and cards `rounded-xl` (12px) |
| M | default | Swatch 40px (32px dot); size tile 58px; segmented tile 42px | Tiles 12 / 10px (`px-3 py-2.5`); cards 14 / 12px (`px-3.5 py-3`) | Swatches 10px (`gap-2.5`); tiles and cards 8px; header 10px below (`mb-2.5`) | Labels `14-M` (14/20, 500) | — | Same |
| L | — | — | — | — | — | — | — |

Tile heights include the 1px border. Card heights follow their content. The header label is `13-M` at both sizes; the swatch value name and "+$X" are `13-M` `font-normal` and `12-R` (12/16, 400).

## States

| State | Trigger | Background | Text / icon | Border / ring | Other |
|---|---|---|---|---|---|
| Default | | `surface-1` (tiles, cards) | | Tiles and cards 1px `border`; swatch 1px `border` ring | |
| Hover | Pointer over an unchosen choice | — | — | Tiles and cards: border `type-3`. Swatch: ring `type-3` | |
| Selected | `value === v.id` | `surface-1` | — | Tiles and cards: border `type-0` plus `0 0 0 1px var(--type-0)` shadow (reads as a 2px border). Swatch: 2px `type-0` ring with a 2px offset (`ring-2 ring-offset-2`) | Header shows the value's name (swatch) and "+$X" if `delta > 0` |
| Focus-visible | Keyboard | — | — | Browser default outline | No custom ring |
| Pressed, disabled, loading, error, empty | | | | | Not handled. Every value is always clickable. |

## Spacing and layout

- **Header**: `flex items-baseline justify-between`. The swatch value name sits 8px after the label (`ml-2`).
- **Swatch**: `flex flex-wrap`; each button is a `grid place-items-center` circle holding the dot.
- **Size tiles**: `grid gap-2`, 3 columns (`grid-cols-3`); non-compact goes to 4 from `sm` (`sm:grid-cols-4`). Text left-aligned: label over price.
- **Segmented tiles**: `grid grid-cols-2 gap-2`.
- **File and card lists**: `grid gap-2`, one column; non-compact goes to 2 from `sm` (`sm:grid-cols-2`). Each card is `flex items-start justify-between gap-2` (8px), text left, price right (`shrink-0`, right-aligned on files).

## Responsive behaviour

| Width | Behaviour |
|---|---|
| Phone (< 640) | Size tiles 3 per row; file and card lists one column; segmented 2 per row. |
| Tablet / desktop (≥ 640) | Non-compact: size tiles 4 per row, file and card lists 2 per row. `compact` doesn't change with width. |

Phone rules from CLAUDE.md: options are always shown as visible choices, never a dropdown, so the bottom-sheet rule doesn't apply.

## Motion

| What moves | Property | Duration | Easing / spring | Trigger |
|---|---|---|---|---|
| Choice | border, ring, shadow colour | 150ms | Tailwind default `transition` (`cubic-bezier(0.4, 0, 0.2, 1)`) | Hover, select |

## Accessibility

- Each choice is a `<button>` without `type`, `aria-pressed` or a radio role, so the chosen value isn't announced. The group has no `role="radiogroup"` and the label isn't linked to it.
- Swatch buttons contain only a colour dot; their name is the `title` (the value's label), with no `aria-label`.
- Arrow keys don't move between choices; each is a separate Tab stop.

## Content

- Header: `option.label` (for example "Size", "Frame", "Mat", "Glazing", "File"); swatches add the value's label ("Natural Oak").
- Price change: "+$15".
- Size tile: value label and price ("8 × 10"" / "$65").
- File card: "3,600px long edge" / "No watermark" / "$12".
- Card: label, note and "+$35" or "Incl." (priced by variant: also "−$10").

## Usage

- **Do:** use `compact` in side panels 400–460px wide.
- **Do:** give `size` values a `note` only when they're file versions; the note switches the layout to cards.
- **Don't:** use it for options with many values; there's no scroll or overflow handling.

## Known gaps

- No selected state for assistive tech (`aria-pressed` or `role="radio"` + `aria-checked`), no group role, no keyboard arrows.
- Swatch buttons rely on `title` for their name.
- No disabled or sold-out state.
- No focus-visible ring.
- Selected swatches use `ring-2 ring-offset-2` while tiles use a border plus a 1px shadow, two treatments for the same state. DesignSystem.md calls the option group a segmented control, but `segmented` here is bordered tiles, not the `surface-2` pill row.
- The selected shadow uses `var(--type-0)` in an arbitrary value instead of a ring utility.
