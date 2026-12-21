# OptionGroup

One product option (size, colour, segmented choice or card choice) as a labelled dropdown.

| | |
|---|---|
| Source | `src/components/OptionGroup.jsx` (`export default OptionGroup`) |
| Used in | `Product.jsx` (product page, full size), `Builder.jsx` (options panel, `compact`), `QuickBuy.jsx` twice (file versions and print options, `compact`). 4 uses, 3 of them `compact`; all pass `showPrices={false}`. |
| Built on | [Select](../primitives/Select.md) (a popover list on tablet and desktop, a bottom sheet on phones), [Tabs](../primitives/Tabs.md) (`fill`, the in / cm switch), `money()` and `cn()` from `src/lib/utils.js`, `sizeUnitPref` / `choiceLabel` from `src/lib/units.js` |

## Anatomy

1. **Header row**
   1. **Label**: the option name ("Size", "Frame", "Mat", "Glazing", "File").
   2. **Price change** (optional): "+$X" when the chosen value costs extra. Hidden with `showPrices={false}`.
   3. **Unit switch** (size options with dimensions only): `Tabs variant="fill" role="radiogroup"` with **in** / **cm**, 112px wide (`w-28`, so neither label is truncated), `sm` on tablet and desktop, `md` on phones. The row centres its items when it shows.
2. **Dropdown**: a full-width `Select` named by the option label, showing the chosen value. Every type uses it; there are no tiles, swatches or cards.

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `option` | `{ id, label, type, values }` | required | `type` is `size`, `swatch`, `segmented` or `card`. Each value has `id`, `label` and, by type, `hex`, `price`, `compareAt`, `note`, `delta`. `hex` and `compareAt` are no longer shown. |
| `value` | string | required | The chosen value's `id`. |
| `onChange` | `(id) => void` | required | Called with a value's `id` when a row is picked. |
| `compact` | boolean | `false` | A 36px (`sm`) select instead of 40px (`md`). For side panels (Builder, QuickBuy). Phones always use `md`. |
| `prices` | `{ [valueId]: number }` \| null | `null` | A product priced by variant (`choicePrices` in `src/lib/pricing.js`): a size's full price with the other current choices, any other choice's difference from the chosen one. Rows show it, and the header's "+$X" is hidden. |
| `showPrices` | boolean | `true` | `false` hides every price: the header's "+$X" and the price or add-on at the end of each row. Every store screen uses it (product page, Quick buy, Builder): each shows the whole combination's price once instead. |

## Rows

Each row is the choice's label plus what it carries, joined with " · ":

| Type | Row reads | Use for |
|---|---|---|
| `size` | "8 × 10"" (or "20 × 25 cm" with the unit switch), then "· $65" when `showPrices` | Print sizes |
| File (`size` with `note`) | "Original · 3,600px long edge · No watermark · $12" | Digital Download file versions |
| `segmented` | The label; an inch measurement follows the in / cm switch ("0.75" Gallery" ↔ "1.9 cm Gallery") | Mat, depth, finish, thickness, border, photobook cover |
| `card` | Label, note, then "+$X" / "−$X" / "Incl." when `showPrices` | Glazing, mount, paper |
| `swatch` | The label, then "+$X" / "Incl." when `showPrices`. The colour circle is not shown | Frame colour, canvas edge, album cover |

An unknown `type` still renders a dropdown of its values.

### Long lists

The list has a **maximum height of 288px** (`max-h-72`; 60% of the screen height in the phone sheet) and scrolls inside, so any number of choices fits. The chosen row is focused and scrolled into view when it opens. There is no "Show N more" fold and `OPTION_VISIBLE` / `visibleChoices` are gone. Story: Store/OptionGroup › Many choices (scrolls).

## Sizes

`compact` uses `Select size="sm"` (36px, `13-R`); the default is `md` (40px, `14-R`); phones are always `md`. Rows are 36px+ in the popover and 48px in the phone sheet.

## States

From [Select](../primitives/Select.md): hover darkens the trigger's edge, keyboard focus turns it `edge-focus`. Open, the chosen row has a ✓. No disabled or sold-out state.

## Spacing and layout

- **Header**: `flex justify-between`, `items-baseline` (`items-center` with the unit switch), 8px below (10px non-compact).
- **Dropdown**: as wide as its column (`w-full`).

## Responsive behaviour

| Width | Behaviour |
|---|---|
| Phone (< 768) | The trigger opens a bottom sheet titled with the option label, 48px rows, up to 60% of the screen tall, scrolling past that. |
| Tablet / desktop (≥ 768) | A popover list under the trigger, the trigger's width, up to 288px tall. |

## Motion

The popover fades and drops in (`0.15s`, `[0.22, 1, 0.36, 1]`); the sheet slides up (`0.35s`). See Select.

## Accessibility

- The trigger is a button named by the option label (`aria-haspopup`, `aria-expanded`); the list is a `listbox` of `option`s with `aria-selected`.
- ↑ ↓ move between rows, Enter picks, Esc closes.

## Content

- Header: `option.label`. Price change: "+$15".
- With `showPrices={false}` (every store screen) rows carry no price: the label, plus a file version's or card's note.

## Usage

- **Do:** use `compact` in side panels 400–460px wide.
- **Do:** give `size` values a `note` only when they're file versions; the note is added to each row.
- **Don't:** rely on a colour to tell choices apart: swatches show their name only.

## Known gaps

- Colour swatches and the struck compare-at price of a discounted file version are no longer shown.
- No disabled or sold-out state.
