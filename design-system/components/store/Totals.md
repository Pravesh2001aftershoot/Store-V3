# Totals

The price breakdown for the cart and checkout: subtotal, discount, shipping or delivery, tax, total and savings.

| | |
|---|---|
| Source | `src/components/OrderSummary.jsx` (`export function Totals`) |
| Used in | `Cart` page summary (`showShipping={false}`), `CheckoutShell` inside `OrderSummary` (`showShipping={step >= 1}`, so `true` on Checkout and Payment). 2 uses. |
| Built on | `useStore()` (`totals`, `promo`, `shipped`), `money()`, Phosphor `Tag` |

## Anatomy

1. **Rows**: label on the left, value on the right.
   1. Subtotal.
   2. Discount (only with a promo code).
   3. Delivery or Shipping.
   4. Estimated tax.
2. **Total row**: above a hairline.
3. **Savings note** (only when something is saved).

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `order` | object | | A placed order's snapshot (`totals`, `promo`, `shipped`), used instead of the live cart. `OrderConfirmation` passes it, since the cart is empty by then. |
| `showShipping` | boolean | `true` | `true`: the Shipping row shows the fee ("Free" at $0) and the total includes it. `false`: Shipping reads "Calculated next" and the total leaves shipping out. Ignored for file-only carts. |

## Variants

| Variant | Background | Text / icon | Border | Shadow | Use for |
|---|---|---|---|---|---|
| Ships, fee shown (`showShipping`) | none | Labels `type-2` (#71717a), values `type-0` (#181818) | Total row `border-t` (#e4e4e7) | none | Checkout, Payment |
| Ships, fee later (`showShipping={false}`) | none | Same; Shipping "Calculated next" | Same | none | Cart page |
| Files only (`shipped` false) | none | "Delivery" "Instant download" | Same | none | A cart of only digital products, either prop value |

## Sizes

Fixed size. One row.

| Scale | Prop value | Height | Padding (x / y) | Gap | Type token | Icon | Radius |
|---|---|---|---|---|---|---|---|
| — | — | Content height | Total row 12px top (`pt-3`); savings note 8px vertical (`py-2`) | 8px between rows (`space-y-2`) | Rows `14-R` (14/20, 400); total `16-SB` (16/20, 600); savings `13-R` (13/16, 400) | Tag 14px | Savings note `rounded-lg` (12px) |

## States

| State | Trigger | What changes |
|---|---|---|
| Default | | Subtotal, shipping/delivery, tax, total. |
| Promo applied | `promo` set | "Discount ({CODE})" row with "−$X" in `success` (#15803d). |
| Free shipping | `showShipping` and `totals.ship` is 0 | Shipping value "Free". |
| Saving | `totals.savings + totals.promoOff > 0` | Note on `success-bg` (#f0fdf4), `type-success` text, centred: "You’re saving $X on this order". |
| Hover, focus, pressed, selected, disabled, loading, error, empty | | Not handled. Static text. With an empty cart every value is $0. |

## Spacing and layout

- `space-y-2` stack.
- Each row: `flex items-center justify-between`.
- Total row: `border-t pt-3`.
- Savings note: `flex items-center justify-center gap-1.5` (6px), `rounded-lg`, `py-2`.

## Responsive behaviour

| Width | Behaviour |
|---|---|
| All | Fills its container. No breakpoints. |

## Motion

None. Values change instantly.

## Accessibility

Plain text in `div`s. Not a `<dl>` or table, so label–value pairs aren't linked for screen readers. The minus sign is U+2212 (−).

## Content

- "Subtotal", "Discount ({CODE})", "Shipping" / "Delivery", "Estimated tax", "Total".
- Shipping values: "$X", "Free", "Calculated next". Delivery value: "Instant download".
- Savings: "You’re saving $X on this order" (package savings plus promo discount).

## Usage

- **Do:** use `showShipping={false}` before the shipping method is chosen.
- **Do:** put it under `PromoField` so a new discount row appears right below the field.
- **Don't:** compute totals in the caller; everything comes from `useStore().totals`, or from `order` for a placed order.

## Known gaps

- Values aren't `tabular-nums` and don't roll with `AnimatedNumber`, against the DesignSystem.md rule for changing prices.
- The discount colour is set with an arbitrary selector (`[&>span:last-child]:text-success`).
- Rows aren't a `<dl>`.
