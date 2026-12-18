# OptionGroup

One product option (size, colour swatch, segmented choice or card choice) with its label and price change.

| | |
|---|---|
| Source | `src/components/OptionGroup.jsx` (`export default OptionGroup`) |
| Used in | `Product.jsx` (product page, full size), `Builder.jsx` (options panel, `compact`), `QuickBuy.jsx` twice (file versions and print options, `compact`). 4 uses, 3 of them `compact`; all pass `showPrices={false}`. |
| Built on | [ChoiceCard / ChoiceGroup](../primitives/ChoiceCard.md) (size, segmented, file and card choices), [Swatches](../primitives/Swatches.md) (`shape="circle"`), [Tabs](../primitives/Tabs.md) (`fill`, the in / cm switch), `money()` and `cn()` from `src/lib/utils.js`, `sizeUnitPref` / `sizeLabel` from `src/lib/units.js` |

## Anatomy

1. **Header row**
   1. **Label**: the option name. Swatches add the chosen value's name after it.
   2. **Price change** (optional): "+$X" when the chosen value costs extra. Hidden with `showPrices={false}`.
   3. **Unit switch** (size options with dimensions only): `Tabs variant="fill" role="radiogroup"` with **in** / **cm**, 96px wide, `sm` on tablet and desktop, `md` on phones. The row centres its items when it shows.
2. **Choices**, one layout per type:
   - **Swatch**: a row of colour circles.
   - **Size**: a grid of tiles with the size and its price.
   - **File** (a `size` option whose values have a `note`): a list of cards with label, note and price.
   - **Segmented**: a two-column grid of label-only tiles.
   - **Card**: a list of cards with label, note and "+$X" or "Incl.".
3. **Show N more** (long lists only): a `Button` `variant="link"` `size="sm"` with a caret down (up when open, "Show fewer"), 8px under the choices.

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `option` | `{ id, label, type, values }` | required | `type` is `size`, `swatch`, `segmented` or `card`. Each value has `id`, `label` and, by type, `hex`, `price`, `compareAt`, `note`, `delta`. |
| `value` | string | required | The chosen value's `id`. |
| `onChange` | `(id) => void` | required | Called with a value's `id` on click. |
| `compact` | boolean | `false` | Smaller swatches and tiles, fewer columns. For side panels (Builder, QuickBuy). |
| `prices` | `{ [valueId]: number }` \| null | `null` | A product priced by variant (`choicePrices` in `src/lib/pricing.js`): a size's full price with the other current choices, any other choice's difference from the chosen one. Size tiles and file cards show it, cards show "+$X" / "−$X" / "Incl.", and the header's "+$X" is hidden. |
| `showPrices` | boolean | `true` | `false` hides every price: the header's "+$X", the size tiles' and file cards' prices (and struck compare-at), and the cards' "+$X" / "−$X" / "Incl.". Size tiles then show the label only. Every store screen uses it (product page, Quick buy, Builder): each shows the whole combination's price once instead. |

## Variants

Every choice is a Foundations component, so the looks and states come from them.

| Type | Built with | Shows | Use for |
|---|---|---|---|
| `swatch` | `Swatches shape="circle"` (`sm` compact, `md` default), the value's `hex` as `bg` | Colour circles; the chosen name in the header | Frame colour, canvas edge, album cover |
| `size` | `ChoiceCard size="sm" indicator="none"` | Label over the price (`tabular-nums`) as its description. With `w` / `h` on the values, the header's in / cm switch sets the label's unit ("8 × 10"" or "20 × 25 cm") | Print sizes |
| File (`size` with `note`) | `ChoiceCard indicator="none"` (`sm` compact, `md` default) | Label over the note; price (and a struck compare-at in `12-R type-3`) as `aside` | Digital Download file versions |
| `segmented` | `ChoiceCard size="sm" indicator="none"` | Label only; an inch measurement in it follows the in / cm switch ("0.75" Gallery" ↔ "1.9 cm Gallery") | Mat, depth, finish, thickness, border, photobook cover |
| `card` | `ChoiceCard indicator="none"` (`sm` compact, `md` default) | Label over the note; "+$X" / "Incl." in `12-R type-2` as `aside` | Glazing, mount, paper |

An unknown `type` renders the header row only.

### Long lists

Long lists fold: a size option shows two full rows of tiles (8 on the 4-column grid, 6 on phones and in `compact` panels), and file versions, segmented and card options show 4; the rest sit behind a **Show N more** link (`Button` `link` `sm` with a caret, 40px tall on phones) that unfolds them in place and becomes **Show fewer**. A list folds only when at least two choices would be hidden. The chosen choice is always in view: if it's past the cut-off it takes the last visible place. Swatches never fold. Limits in `OPTION_VISIBLE`.

| Layout | Shows before folding |
|---|---|
| Size tiles, 4 columns (non-`compact`, ≥ 640) | 8 (`OPTION_VISIBLE.size`) |
| Size tiles, 3 columns (phones, `compact`) | 6 (`OPTION_VISIBLE.sizeNarrow`) |
| File versions | 4 (`OPTION_VISIBLE.files`) |
| Segmented | 4 (`OPTION_VISIBLE.segmented`) |
| Card | 4 (`OPTION_VISIBLE.card`) |
| Swatch | all |

`visibleChoices(values, value, max, open)` (exported) picks what shows. Story: Store/OptionGroup › Many choices (folded).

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

Phone rules from CLAUDE.md: options are always shown as visible choices, never a dropdown, so the bottom-sheet rule doesn't apply. Long lists fold after 6 size tiles (two rows of 3) or 4 cards, and the Show N more link is 40px tall (`max-sm:min-h-10`).

## Motion

| What moves | Property | Duration | Easing / spring | Trigger |
|---|---|---|---|---|
| Choice | border, fill, ring colour | 150ms | Tailwind default `transition` (`cubic-bezier(0.4, 0, 0.2, 1)`) | Hover, select |

## Accessibility

- Each choice group is a `role="radiogroup"` named by the option label; choices are `role="radio"` with `aria-checked`.
- ←/→/↑/↓ move between choices and pick (from `ChoiceGroup`).
- Show N more / Show fewer sets `aria-expanded`; arrow keys only move through the choices on screen.
- Swatches are named by `aria-label` (the value's label).

## Content

- Header: `option.label` (for example "Size", "Frame", "Mat", "Glazing", "File"); swatches add the value's label ("Natural Oak").
- Price change: "+$15".
- Size tile: value label and price ("8 × 10"" / "$65").
- File card: "3,600px long edge" / "No watermark" / "$12".
- Card: label, note and "+$35" or "Incl." (priced by variant: also "−$10").
- With `showPrices={false}` (every store screen) none of the prices above show: tiles carry the label only, cards the label and note.

## Usage

- **Do:** use `compact` in side panels 400–460px wide.
- **Do:** give `size` values a `note` only when they're file versions; the note switches the layout to cards.
- **Don't:** use it for options with many values; there's no scroll or overflow handling.

## Known gaps

- No disabled or sold-out state.
- Every choice is still a Tab stop (no roving `tabIndex`).
