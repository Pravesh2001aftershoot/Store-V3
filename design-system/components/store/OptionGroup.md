# OptionGroup

One product option (size, colour swatch, segmented choice or card choice) with its label and price change.

| | |
|---|---|
| Source | `src/components/OptionGroup.jsx` (`export default OptionGroup`) |
| Used in | `Product.jsx` (product page, full size), `Builder.jsx` (options panel, `compact`), `QuickBuy.jsx` twice (file versions and print options, `compact`). 4 uses, 3 of them `compact`. |
| Built on | [ChoiceCard / ChoiceGroup](../primitives/ChoiceCard.md) (size, segmented, file and card choices), [Swatches](../primitives/Swatches.md) (`shape="circle"`), `money()` and `cn()` from `src/lib/utils.js` |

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

Every choice is a Foundations component, so the looks and states come from them.

| Type | Built with | Shows | Use for |
|---|---|---|---|
| `swatch` | `Swatches shape="circle"` (`sm` compact, `md` default), the value's `hex` as `bg` | Colour circles; the chosen name in the header | Frame colour, canvas edge, album cover |
| `size` | `ChoiceCard size="sm" indicator="none"` | Label over the price (`tabular-nums`) as its description | Print sizes |
| File (`size` with `note`) | `ChoiceCard indicator="none"` (`sm` compact, `md` default) | Label over the note; price (and a struck compare-at in `12-R type-3`) as `aside` | Digital Download file versions |
| `segmented` | `ChoiceCard size="sm" indicator="none"` | Label only | Mat, depth, finish, thickness, border, photobook cover |
| `card` | `ChoiceCard indicator="none"` (`sm` compact, `md` default) | Label over the note; "+$X" / "Incl." in `12-R type-2` as `aside` | Glazing, mount, paper |

An unknown `type` renders the header row only.

## Sizes

`compact` (side panels) uses `sm` swatches (32px) and `sm` cards; the default uses `md` swatches (40px) and `md` file and card choices. Size and segmented tiles are `sm` at both.

## States

From [ChoiceCard](../primitives/ChoiceCard.md) and [Swatches](../primitives/Swatches.md): hover darkens the border (`edge-3`) and fills `surface-2`; selected is an `edge-0` border on `surface-2` (a swatch gets a 2px `edge-0` outline with a 2px gap); keyboard focus is a 2px `edge-focus` ring. The header shows the swatch value's name and "+$X" when `delta > 0`. No disabled or sold-out state.

## Spacing and layout

- **Header**: `flex items-baseline justify-between`, 8px below (10px non-compact). The swatch value name sits 8px after the label (`ml-2`).
- **Size tiles**: a `ChoiceGroup` grid, 8px gap, 3 columns; non-compact goes to 4 from `sm`.
- **Segmented tiles**: 2 columns, 8px gap.
- **File and card lists**: one column; non-compact goes to 2 from `sm`.

## Responsive behaviour

| Width | Behaviour |
|---|---|
| Phone (< 640) | Size tiles 3 per row; file and card lists one column; segmented 2 per row. |
| Tablet / desktop (≥ 640) | Non-compact: size tiles 4 per row, file and card lists 2 per row. `compact` doesn't change with width. |

Phone rules from CLAUDE.md: options are always shown as visible choices, never a dropdown, so the bottom-sheet rule doesn't apply.

## Motion

| What moves | Property | Duration | Easing / spring | Trigger |
|---|---|---|---|---|
| Choice | border, fill, ring colour | 150ms | Tailwind default `transition` (`cubic-bezier(0.4, 0, 0.2, 1)`) | Hover, select |

## Accessibility

- Each choice group is a `role="radiogroup"` named by the option label; choices are `role="radio"` with `aria-checked`.
- ←/→/↑/↓ move between choices and pick (from `ChoiceGroup`).
- Swatches are named by `aria-label` (the value's label).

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

- No disabled or sold-out state.
- Every choice is still a Tab stop (no roving `tabIndex`).
