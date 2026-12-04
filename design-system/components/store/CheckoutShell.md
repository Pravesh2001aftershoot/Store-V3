# CheckoutShell

The page frame for checkout and payment: a minimal header with the step indicator, the page content, and the sticky order summary.

| | |
|---|---|
| Source | `src/components/CheckoutShell.jsx` (`export default CheckoutShell`) |
| Used in | `Checkout.jsx` (`step={1}`), `Payment.jsx` (`step={2}`, and `step={3} summary={false}` around `OrderConfirmation` once the order is placed). 3 uses. |
| Built on | `Wordmark`, `OrderSummary` + `Totals`, react-router `Link`, framer-motion `motion.div`, Phosphor `Lock` and `CaretRight`, `cn()` |

## Anatomy

1. **Page**: full-height `surface-0` (#fafafa) background.
2. **Header**: 64px `surface-1` (#ffffff) bar with a bottom border.
   1. `Wordmark` (left).
   2. **Step indicator** (centre, from `sm`): Cart › Details › Payment.
   3. **Secure checkout** label with a lock (right).
3. **Body grid**:
   1. **Content**: the page's `children`, faded in.
   2. **Summary** (optional): an `<aside>` with `OrderSummary` and `Totals`.

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `step` | `0`–`3` | required | Index of the current step in Cart (0), Details (1), Payment (2). Steps before it are links; the step itself is bold. `3` makes every step a link (order paid). |
| `summary` | boolean | `true` | Shows the order summary column. `false` drops it and the content takes the full width. |
| `children` | node | | The page content. |

Passes `showShipping={step >= 1}` to `Totals`, which is always true for the steps used today (1, 2).

## Variants

| Variant | Background | Text / icon | Border | Shadow | Use for |
|---|---|---|---|---|---|
| With summary (2 uses) | Page `surface-0`, header `surface-1` | — | Header `border-b` (#ebebeb) | none | Details and Payment |
| Without summary (`summary={false}`, 1 use) | Same | — | Same | none | Payment's paid step |

## Sizes

Fixed size. One row.

| Scale | Prop value | Height | Padding (x / y) | Gap | Type token | Icon | Radius |
|---|---|---|---|---|---|---|---|
| — | — | Header 64px (`h-16`) | 16px (`px-4`), 32px from `md`; body 40px top and bottom (`py-10`) | Steps 8px (`gap-2`); body columns 40px (`gap-10`) | Steps `13-R` (13/16, 400); lock label `12-R` (12/16, 400) | Caret 12px, lock 14px | — |

## States

Step indicator, per step:

| State | Trigger | Text / icon | Other |
|---|---|---|---|
| Done | index < `step` | `type-1` (#474747) link; hover `type-0` (#181818) | Links back to `/cart`, `/checkout` or `/payment` |
| Current | index = `step` | `type-0`, `font-medium` | Plain text |
| Upcoming | index > `step` | `type-3` (#919191) | Plain text |
| Separator | between steps | 12px `CaretRight` in `type-3` | |

Focus-visible: browser default outline on the step links. Pressed, selected, disabled, loading, error and empty: not handled by the shell (the summary shows an empty list when the cart is empty).

## Spacing and layout

- **Header row**: `mx-auto max-w-[1200px] h-16 justify-between`, `px-4 md:px-8`.
- **Lock label**: `gap-1.5` (6px), `12-R type-2` (#71717a).
- **Body**: `mx-auto max-w-[1200px] grid grid-cols-1 gap-10 px-4 py-10 md:px-8`. With the summary, from `lg`: `grid-cols-[minmax(0,1fr)_400px]` (content flexes, summary 400px).
- **Summary aside**: from `lg`, `sticky top-8` (32px) and `self-start`.

## Responsive behaviour

| Width | Behaviour |
|---|---|
| Phone (< 640) | Step indicator hidden; the header shows only the logo and "Secure checkout". One column: the summary comes after the content. |
| Tablet (640–1023) | Step indicator shows. Still one column. Gutters 32px from `md`. |
| Desktop (≥ 1024) | Two columns, summary on the right at 400px and sticky. |

Phone rules from CLAUDE.md: the shell doesn't place a bottom fixed CTA. Each page's primary action (Continue to payment, Pay) is in `children`, so the page is responsible for rule 2.

## Motion

| What moves | Property | Duration | Easing / spring | Trigger |
|---|---|---|---|---|
| Content | opacity 0 → 1, `y` 14 → 0 | 600ms | `[0.22, 1, 0.36, 1]` | Mount |
| Step link | colour | Tailwind default | Tailwind default | Hover |

## Accessibility

- `<header>`, `<nav>` (steps) and `<aside>` (summary) landmarks. The step `<nav>` has no `aria-label` and the current step has no `aria-current="step"`.
- The step indicator is hidden on phones with `hidden`, so phone screen-reader users get no progress either.
- "Secure checkout" is text with a decorative icon.

## Content

- Steps: "Cart", "Details", "Payment".
- "Secure checkout".

## Usage

- **Do:** use it for every screen between the cart and the paid confirmation.
- **Do:** set `summary={false}` once the order is complete.
- **Don't:** nest it inside `Layout`; it replaces the store header and footer.

## Known gaps

- No step indicator at all below 640px.
- No `aria-current` on the current step.
- At `step={3}` "Payment" becomes a link back to `/payment`, and no step reads as current.
- The `Wordmark` links to `/store`, which leaves checkout with no warning.
- On phones the order summary sits below the whole form, so the total isn't visible next to the pay action.
