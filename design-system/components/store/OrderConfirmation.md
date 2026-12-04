# OrderConfirmation

The end of checkout, after **Pay online** or **Place order** (offline): a thank-you column with the client's details and the next actions, beside a receipt card with the order number, the lines bought and a collapsible price summary.

| | |
|---|---|
| Source | `src/components/OrderConfirmation.jsx` (`export default OrderConfirmation`, `export orderDate`) |
| Used in | `Payment.jsx` `DoneStep`, inside `CheckoutShell step={3} summary={false}`. 1 use. |
| Built on | `SummaryLine` and `Totals` (with `order`) from `OrderSummary.jsx`, `CollapsibleCard flush`, framer-motion `motion.span`, Phosphor `Check`, `money()`, `plural()` |

## Anatomy

1. **Thank-you column** (left on desktop):
   1. Heading "Thank you for your order!".
   2. "We’ve emailed your receipt to {email}" (offline: "your order details").
   3. Hairline, then "Your details": a `<dl>` of Name, Email, Ship to + Delivery (or Delivery "Instant download in your gallery" for files only), Phone (when given), Payment ("Paid online" / "Pay your photographer directly"). Empty rows are left out.
   4. Optional `note` box (`surface-2`).
2. **Receipt card** (right on desktop):
   1. 56px `success` circle with a bold check.
   2. "Order confirmed" (online) or "Order placed" (offline), then "Paid $X" or "$X to pay your photographer".
   3. "Order #{number}" and the date ("Dec 4, 2026"), above a hairline.
   4. "{n} items", then one `SummaryLine size="lg"` per line (list scrolls past 360px).
   5. "Price summary": a `CollapsibleCard flush`, open by default, holding `Totals order={order}`.
   6. "Didn’t get the email? Check your spam or junk folder."
3. **Actions**: whatever the caller passes.

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `order` | object | required | Snapshot taken as the order is placed (the cart is emptied right after): `{ number, placedAt (ISO), method: 'online' \| 'offline', email, name, phone, address, delivery, shipped, lines, totals, promo }`. |
| `note` | node | | Quiet box under the details (what happens next). |
| `actions` | node | | Buttons. Write the secondary first and the primary last. |

## Variants

| Variant | Trigger | Card title | Card subline | Details "Payment" |
|---|---|---|---|---|
| Online | `method: 'online'` | "Order confirmed" | "Paid $X" | "Paid online" |
| Offline | `method: 'offline'` | "Order placed" | "$X to pay your photographer" | "Pay your photographer directly" |

## Sizes

Fixed size.

| Part | Type token | Spacing |
|---|---|---|
| Heading | `36-SB`, `48-SB` from `md` | |
| Email line | `16-R type-1` | 12px above |
| "Your details" | `20-M` | 32px hairline gap above (`mt-8 pt-8`) |
| Detail rows | label `14-M type-0`, value `14-R type-1` | label column 96px (128px from `sm`), 16px gap, rows 14px apart |
| Note | `13-R type-1` | `rounded-xl p-4`, 24px above |
| Card | | `rounded-2xl border surface-1`, `p-5` (`md:p-8`) |
| Card title | `24-M` | 16px under the 56px circle |
| Order # / date | `16-SB` / `14-R type-2` | |
| Lines | `SummaryLine size="lg"`: 64px thumb, `rounded-xl`, 16px gap | 12px apart |
| Footnote | `12-R type-3`, centred | |

## Responsive behaviour

| Width | Behaviour |
|---|---|
| Desktop (≥ 1024) | Two columns, `minmax(0,1fr) 440px`, 64px apart. The card spans both rows; the actions sit under the details (`grid-rows-[auto_1fr]`, actions `self-start`). |
| Tablet (640–1023) | One column: details, card, then the actions side by side. |
| Phone (< 640) | One column. Actions stack full width, primary on top (`max-sm:flex-col-reverse`, each `w-full`). |

## Motion

The check pops in: `scale 0.4 → 1`, `opacity 0 → 1`, 0.35s on the app curve. The price summary opens and closes as `CollapsibleCard` does. `CheckoutShell` fades the whole page up.

## Accessibility

- One `<h1>` (the thank-you); "Your details" is an `<h2>`, and so is the Price summary header (inside `CollapsibleCard`).
- Details are a `<dl>`.
- Thumbnails are decorative; line titles name the products.

## Usage

- **Do:** take the snapshot before emptying the cart; the component never reads the store.
- **Don't:** show it with `CheckoutShell`'s summary column; the receipt card replaces it.

## Known gaps

- The order number is random and the order isn't stored: a reload goes back to the empty cart.
- "Price summary" says nothing about prints being charged only once the photographer approves them.
