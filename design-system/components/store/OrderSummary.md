# OrderSummary

The checkout summary card: every cart line with its thumbnail and price, then a slot for totals.

| | |
|---|---|
| Source | `src/components/OrderSummary.jsx` (`export default OrderSummary`) |
| Used in | `CheckoutShell` only (with `<Totals>` as its child), so on `Checkout` and `Payment`. 1 use. |
| Built on | `useStore()`, `LineThumb` / `PartSummary` / `lineParts` / `lineTitle` from `CartBits`, `lineSubtotal()`, `money()` |

Not the same component as the gallery's `OrderSummary` in `src/gallery/components/BuyDownloads.jsx` (the high-res quote box in `DownloadPane` and `SizePrompt`).

## Anatomy

1. **Card**: bordered `surface-1` (#ffffff) box.
2. **Title**: "Order summary".
3. **Line list** (scrolls past 320px), per line:
   1. 56px `LineThumb`.
   2. Title and price on one row.
   3. One `PartSummary` per part.
4. **Children area**: below a hairline, for `Totals` (and anything else the caller adds).

## SummaryLine

Each line is `SummaryLine({ line, size })`, exported from the same file and shared with `OrderConfirmation`. `size="sm"` (default): 56px thumbnail, `rounded-lg`, 12px gap. `size="lg"`: 64px thumbnail, `rounded-xl`, 16px gap, text centred on the thumbnail. Prices are `tabular-nums`.

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `children` | node | | Rendered under the line list, in a 16px-spaced stack. `CheckoutShell` passes `<Totals showShipping={step >= 1} />`. |

Lines come from `useStore().lines`; there's no prop for them.

## Variants

One variant.

| Variant | Background | Text / icon | Border | Shadow | Use for |
|---|---|---|---|---|---|
| Default | `surface-1` | Title `type-0` (#181818), parts `type-2` (#71717a) | 1px `border` (#ebebeb) | none | Checkout and Payment sidebar |

## Sizes

Fixed size. One row. Width comes from the parent (400px column in `CheckoutShell` from `lg`).

| Scale | Prop value | Height | Padding (x / y) | Gap | Type token | Icon | Radius |
|---|---|---|---|---|---|---|---|
| — | — | Content height; list capped at 320px | 20px (`p-5`) | Lines 12px (`space-y-3`); children 16px (`space-y-4`) | Title `16-SB` (16/20, 600); line `13-R` (13/16, 400); line title `13-M` (13/20, 500); parts `12-R` (12/16, 400) | — | `rounded-2xl` (16px) |

## States

| State | Trigger | What changes |
|---|---|---|
| Default | | Lines listed. |
| Overflow | Lines taller than 320px | List scrolls (`overflow-y-auto`), with 4px right padding (`pr-1`) for the scrollbar. |
| Empty | No lines | Title, an empty list and the children. No empty message. |
| Hover, focus, pressed, selected, disabled, loading, error | | Not handled. Nothing in the card is interactive. |

## Spacing and layout

- Card `p-5`, `border`, `rounded-2xl`.
- Title `mb-4` (16px).
- List `max-h-[320px] space-y-3 overflow-y-auto pr-1`.
- Line row `flex gap-3` (12px); thumbnail `w-14` (56px) `shrink-0 rounded-lg overflow-hidden`; text column `min-w-0 flex-1`; title and price `justify-between gap-2` (8px).
- Children area `mt-5 pt-5` (20px each) with `border-t`, `space-y-4`.

## Responsive behaviour

| Width | Behaviour |
|---|---|
| Phone / tablet (< 1024) | Full width, below the checkout content. |
| Desktop (≥ 1024) | 400px column, sticky 32px from the top (set by `CheckoutShell`). |

## Motion

None of its own. `CheckoutShell` doesn't animate the summary either.

## Accessibility

- The title is a `<p>`, not a heading.
- Thumbnails are decorative (`alt=""`); the line title names each product.

## Content

- "Order summary".
- Line title from `lineTitle` (product name, or "{name} Package"); price from `money(lineSubtotal(line))`.

## Usage

- **Do:** pass `Totals` as the child.
- **Don't:** use it in the cart drawer or on the Cart page; those have their own layouts.

## Known gaps

- Shares its name with the gallery's `OrderSummary` in `BuyDownloads.jsx`.
- The title is a `<p>`, not a heading.
- No compare-at (struck) price per line, unlike `CartDrawer` and the Cart page.
- `max-h-[320px]` is a one-off value.
