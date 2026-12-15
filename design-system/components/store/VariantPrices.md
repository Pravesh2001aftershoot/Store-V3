# VariantPrices

The dashboard product editors' Pricing tab. Printed products are priced by variant only: a price for every combination of the offered choices, with a bulk "same price for all of this size" control.

| | |
|---|---|
| Source | `src/photographer-dashboard/store/VariantPrices.jsx` (`VariantPrices`, `showsPricing`, `PriceList`) |
| Used in | `ProductEditor.jsx` and `CustomProductEditor.jsx`, Pricing tab (`PriceList` on a digital product's Price section in Options) |
| Built on | `Section` (cover-editor controls, untitled), dashboard `Chip` and `PriceInput`, `Button` (`outline`, `sm`; and `link` `xs` for "was $X ↺"); `allVariants`, `optionsPrice`, `variantCount` from `src/lib/pricing.js`; `notify` |

## Anatomy

1. **Size chips** (options besides size and two or more sizes): one dashboard `Chip` per offered size; `count` shows how many of its combinations have their own price.
2. **Same price bar** (options besides size): `rounded-xl surface-2` row with "Same price for all 8 × 10\"" (`13-M type-1`, truncates), a `blankZero` pill `PriceInput` (placeholder "Price") and **Apply**.
3. **Combination list**: a filled card of rows. Each row: the other choices' names joined by " · " (one size: the size under it; size-only product: the size), a "was $X ↺" link (`Button` `link` `xs`, the ↺ on the right, a `Tooltip` from its `title`) when the price differs from its starting price, and a pill `PriceInput`.
4. **Footer**: "3 of 32 combinations have their own price." / "32 combinations, all at their starting price." (size-only: "sizes") and, when any are set, **Reset prices**.
5. **Too many** (over `LIMITS.variants`): the section holds only an amber note with a 16px `Warning` icon.

## API

`VariantPrices`

| Prop | Type | Default | What it does |
|---|---|---|---|
| `product` | product | required | The live product (offered choices only). Reads `product.variantPrices`. Renders nothing for digital products. |
| `onChange` | `(key, price \| null) => void` | required | One combination's own price (`key` from `variantKey`); `null` goes back to its starting price. Apply calls it once per listed combination, so the setter must use a functional update. |
| `onReset` | `() => void` | required | Clears every own price. |

`PriceList`

| Prop | Type | Default | What it does |
|---|---|---|---|
| `items` | `[{ id, label, hex?, value, original?, hint? }]` | required | One row per price. `original` turns on "was $X ↺"; `hint` shows otherwise. |
| `prefix` | string | `'$'` | `'+$'` for add-ons. |
| `onChange` | `(id, price \| null) => void` | required | `null` (↺, or a cleared field) goes back to `original`. |

`showsPricing(product)`: true for printed products (they get a Pricing tab).

## Variants

| Variant | Background | Text / icon | Border | Shadow | Use for |
|---|---|---|---|---|---|
| With options | Card `surface-0`, bar `surface-2` | Row name `14-R type-0`, sub-line `12-R type-2` | Card 1px `border`, `rounded-2xl` | none | Chips, bar, one size's combinations |
| Size only | Card `surface-0` | Size name `14-R type-0` | as above | none | No chips or bar; one row per size |
| Too many | `warning-bg` | `12-R-P type-warning`, 16px icon | none | none | Over 200 combinations |

## Sizes

| Scale | Prop value | Height | Padding (x / y) | Gap | Type token | Icon | Radius |
|---|---|---|---|---|---|---|---|
| M | default | Rows follow `PriceInput` (36px); chips 36px; bar 52px | Card 16px; bar 12px left, 8px right / 8px | Rows 16px; chips 8px; row 12px; bar 8px | `14-R`, `13-M`, `12-R` | 11px ↺, 14px on Reset | Card 16px, bar 12px, chips and fields full |

## States

| State | Trigger | Background | Text / icon | Border / ring | Other |
|---|---|---|---|---|---|
| Default | Combination at its starting price | — | No sub-line | `PriceInput` `border-border` | |
| Own price | A price typed that differs | — | "was $X ↺" under the name | `PriceInput` border `type-2` | Chip count goes up |
| Apply disabled | Same-price field empty | — | Button at 50% | — | |
| Chip selected | Its size shown | `primary` | `primary-foreground` | — | Same-price field empties |

## Spacing and layout

One untitled `Section` (20px vertical padding). Chips wrap. Price fields are 96px, 112px from 640px; names truncate with the full text in `title`.

## Responsive behaviour

Same layout at every width. Under 640px **Reset prices** is full width and 40px tall; **Apply** stays beside its field (a button attached to a text field). At 390px a row fits the name (truncated) and the 96px price field.

## Motion

None.

## Accessibility

Chips sit in a `role="group"` labelled "Size". Each price field's label names the size and choices ("11 × 14\" Walnut · White mat · Museum glass price"); the bar's field is "Price for every 8 × 10\" combination". The ↺ link's `title` is "Back to the starting price".

## Content

- Bar: "Same price for all `<size>`" / "Same price for all combinations". Toast: "`<size>`: `<n>` combinations at `$<price>`".
- Footer: "{n} of {m} combinations have their own price." / "{m} combinations, all at their starting price."
- Reset toast: "Prices reset".
- Warning: "These choices make {n} combinations. Prices can be set for up to 200: switch off some sizes or choices on the Options tab. Until then each combination sells at its starting price."

## Usage

- **Do:** use the same-price bar for a size, then adjust the few combinations that differ.
- **Don't:** show it for digital products; their files are priced in Files.

## Known gaps

- The starting price of an added size or choice can't be edited (it's 1.4× the last size, and +$0 for a choice); set the combinations instead.
- No lab cost per combination is shown.
- Combinations are matched by choice ids; renaming a choice keeps its prices, but removing and re-adding it doesn't.
