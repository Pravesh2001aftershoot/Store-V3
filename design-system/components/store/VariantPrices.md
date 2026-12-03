# VariantPrices

The end of the dashboard product editors' Options tab: a Pricing switch (by option or by variant) and, by variant, a price for every combination of choices.

| | |
|---|---|
| Source | `src/photographer-dashboard/store/VariantPrices.jsx` (`PricingMode`, `VariantPrices`, `showsPricing`) |
| Used in | `ProductEditor.jsx` and `CustomProductEditor.jsx`, Options tab, after the options |
| Built on | `Section`, `Segmented` (cover-editor controls), dashboard `Chip` and `PriceInput`, `Button` (`outline`, `sm`); `allVariants`, `optionsPrice`, `variantCount` from `src/lib/pricing.js` |

## Anatomy

1. **PRICING** `Section`: a `Segmented` labelled "Price" with **By option** / **By variant** and the chosen mode's hint under it.
2. **Too many warning** (by variant, over `LIMITS.variants`): amber note with a 16px `Warning` icon.
3. **VARIANT PRICES** `Section` (by variant only), with its hint.
   1. **Size chips** (two or more sizes): one dashboard `Chip` per size; `count` shows how many of its combinations have their own price.
   2. **Combination list**: a filled card of rows. Each row: the other choices' names joined by " · " (one size: the size under it), a "was $X ↺" link when the price differs from its price by option, and a pill `PriceInput`.
   3. **Footer**: "3 of 32 combinations have their own price." and, when any are set, **Reset variant prices**.

## API

`PricingMode`

| Prop | Type | Default | What it does |
|---|---|---|---|
| `product` | product | required | The live product (offered choices only); used to count combinations. |
| `mode` | `'options' \| 'variants'` | `'options'` | The stored setting (`pricing` on the edit or own product). |
| `onChange` | `(mode) => void` | required | Called with the new mode. |

`VariantPrices`

| Prop | Type | Default | What it does |
|---|---|---|---|
| `product` | product | required | The live product. Renders nothing unless `product.pricing === 'variants'` and `canPriceVariants(product)`. Reads `product.variantPrices`. |
| `onChange` | `(key, price \| null) => void` | required | One combination's own price (`key` from `variantKey`); `null` goes back to its price by option. |
| `onReset` | `() => void` | required | Clears every own price. |

`showsPricing(product)`: true for printed products with at least one option besides size.

## Variants

| Variant | Background | Text / icon | Border | Shadow | Use for |
|---|---|---|---|---|---|
| By option | — | Segmented only | — | — | The default: size price + add-ons |
| By variant | Card `surface-0` | Row name `14-R type-0`, sub-line `12-R type-2` | Card 1px `border`, `rounded-2xl` | none | One price per combination |
| Too many | `amber-50` | `12-R-P amber-800`, 16px icon | none | none | Over 200 combinations |

## Sizes

| Scale | Prop value | Height | Padding (x / y) | Gap | Type token | Icon | Radius |
|---|---|---|---|---|---|---|---|
| XS | — | — | — | — | — | — | — |
| S | — | — | — | — | — | — | — |
| M | default | Rows follow `PriceInput` (36px); chips 36px | Card 16px | Rows 16px (`space-y-4`); chips 8px; row 12px | `14-R`, `12-R`, chips `13-M` | 11px ↺, 14px on Reset | Card 16px, chips and fields full |
| L | — | — | — | — | — | — | — |

## States

| State | Trigger | Background | Text / icon | Border / ring | Other |
|---|---|---|---|---|---|
| Default | Combination at its price by option | — | No sub-line | `PriceInput` `border-border` | |
| Own price | A price typed that differs | — | "was $X ↺" under the name | `PriceInput` border `type-2` | Chip count goes up |
| Chip selected | Its size shown | `primary` | `primary-foreground` | — | |

## Spacing and layout

Sections follow the editor `Section` (20px vertical padding, hairline between). Chips wrap. The price field is 96px, 112px from 640px; the name truncates with its full text in `title`.

## Responsive behaviour

Same layout at every width. Under 640px **Reset variant prices** is full width and 40px tall. At 390px a row fits the name (truncated) and the 96px price field.

## Motion

The `Segmented` thumb slides (0.35s, `[0.22, 1, 0.36, 1]`). Nothing else animates.

## Accessibility

Chips sit in a `role="group"` labelled "Size". Each price field's label names the size and choices ("11 × 14\" Walnut · White mat · Museum glass price"). The ↺ link's `title` is "Back to the price by option".

## Content

- Modes: "By option" — "Each size has a price and each choice adds its own price on top."; "By variant" — "Each combination of choices, like 10 × 10\" + Matte + Walnut, can have its own price."
- Hint: "Each combination starts at its size price plus its add-ons. Change the ones that cost differently."
- Footer: "{n} of {m} combinations have their own price." / "{m} combinations, all priced by option."
- Warning: "These choices make {n} combinations. Pricing by variant works with up to 200: switch off some sizes or choices. Until then it’s priced by option."

## Usage

- **Do:** keep the option prices filled in: every combination without its own price uses them.
- **Don't:** show it for digital products; their files are priced in Files.

## Known gaps

- No bulk edit (set a price for a whole size or a whole choice at once).
- Combinations a photographer priced are matched by choice ids; renaming a choice keeps its prices, but removing and re-adding it doesn't.
