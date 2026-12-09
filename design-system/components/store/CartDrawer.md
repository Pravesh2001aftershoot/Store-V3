# CartDrawer

The slide-in cart panel: the lines in the cart, their prices, and the way to checkout.

| | |
|---|---|
| Source | `src/components/CartDrawer.jsx` (`export default CartDrawer`) |
| Used in | `Layout` (mounted once for every store page). Opened by the header cart button (`Layout`), by `Product.jsx` after Add to cart, and by `Builder.jsx` 350ms after adding to cart. |
| Built on | Radix Dialog (`@radix-ui/react-dialog`), framer-motion (`AnimatePresence`, `motion`), `Button`, `LineThumb` / `PartSummary` and the `lineParts` / `lineTitle` / `lineEditable` helpers from `CartBits`, `lineSubtotal` / `lineCompareAt` from `src/lib/pricing.js`, `money()`, Phosphor icons |

## Anatomy

1. **Overlay**: full-screen dim with a light blur.
2. **Panel**: right-hand sheet, a flex column.
3. **Header**: title "Your cart (N)" and a round close button.
4. **Body**, one of:
   - **Empty state**: icon circle, title, line, "Start shopping" button.
   - **Line list**: one row per cart line (thumbnail, title, price, compare-at price, part summaries, Edit and Remove).
5. **Footer** (with lines): package savings strip, Subtotal row, tax/shipping note, Continue shopping and Checkout buttons.

## API

`CartDrawer` takes no props. It reads `useStore()`:

| Field | What it does |
|---|---|
| `drawer` / `setDrawer` | Open state. Passed to `Dialog.Root` as `open` / `onOpenChange`. |
| `lines` | The cart lines to list. |
| `totals` | `itemCount` in the title, `savings` for the strip, `subtotal` for the footer. |
| `dispatch` | `{ type: 'remove', id }` from Remove. |
| `shipped` | Picks the footer note (prints vs files only). |

Internally `go(to)` closes the drawer, then navigates.

## Variants

| Variant | Background | Text / icon | Border | Shadow | Use for |
|---|---|---|---|---|---|
| With lines | Panel `surface-1` (#ffffff) | Title `type-0` (#181818) | Header and footer hairlines `border` (#ebebeb) | `shadow-2xl` | Any cart with at least one line |
| Empty | Panel `surface-1` | `type-0` title, `type-2` (#71717a) line | Header hairline only | `shadow-2xl` | `lines.length === 0` |

## Sizes

Fixed size. One row.

| Scale | Prop value | Height | Padding (x / y) | Gap | Type token | Icon | Radius |
|---|---|---|---|---|---|---|---|
| — | — | Full viewport (`inset-y-0`); 16px shorter from `sm` (`sm:inset-y-2`) | Header 20 / 16px (`px-5 py-4`), list 12px (`p-3`), footer 20px (`p-5`) | List rows 4px (`space-y-1`), footer 12px (`space-y-3`) | Title `16-SB` (16/20, 600) | Close 16px | 0 on phones, `rounded-2xl` (16px) from `sm` |

Width: full width, capped at 440px (`max-w-[440px]`).

## States

| State | Trigger | Background | Text / icon | Border / ring | Other |
|---|---|---|---|---|---|
| Default (open) | `drawer` true | Overlay `black/30` with 2px blur | | | Panel slides in from the right |
| Hover: line row | Pointer over a row | `surface-2` (#f6f6f6) | | | |
| Hover: close | Pointer over ✕ | `surface-2` → `#ececec` (hard-coded) | | | |
| Hover: Edit | Pointer over Edit | | `type-3` (#919191) → `type-1` (#474747) | | |
| Hover: Remove | Pointer over Remove | | `type-3` → `destructive` (#dc2626) | | |
| Hover / press / focus: buttons | | | | | From `Button` (see Button.md) |
| Focus-visible: close | Keyboard | | | 2px `ring`, 2px offset (`IconButton`) | |
| Focus-visible: Edit, Remove | Keyboard | | | Browser default outline | No custom ring |
| Empty | No lines | | | | Empty state replaces list and footer |
| Savings | `totals.savings > 0` | `success-bg` (#ecfdf3) strip | `success` (#15803d) | | Strip appears above Subtotal |
| Removing a line | Remove | | | | Row fades and slides 40px right; others close the gap (`layout`) |
| Edit hidden | `lineEditable(line)` false (Whole Gallery Download only) | | | | No Edit link on that row |
| Disabled, loading, error | | | | | Not handled. |

## Spacing and layout

- **Overlay**: `fixed inset-0 z-50 bg-black/30 backdrop-blur-[2px]`.
- **Panel**: `fixed inset-y-0 right-0 z-50 flex w-full max-w-[440px] flex-col`. From `sm`: `inset-y-2 right-2` (8px from the edges) and `rounded-2xl`.
- **Header**: `flex justify-between`, `px-5 py-4`, `border-b`. Close: 36px circle (`h-9 w-9`), `surface-2`.
- **Empty state**: `flex-1`, centred, `gap-3` (12px), `px-8` (32px). Icon circle 56px (`h-14 w-14`) `surface-2` with a 22px `Handbag`. Button `mt-2` (8px extra).
- **List**: `flex-1 overflow-y-auto p-3 space-y-1`.
- **Line row**: `flex gap-3` (12px), `rounded-xl` (12px), `p-2` (8px).
  - Thumbnail: `LineThumb`, 80px wide (`w-20`), `rounded-lg`, square.
  - Title `14-SB` (14/20, 600); price `14-M` (14/20, 500), right-aligned; compare-at `12-R` (12/16, 400) `type-3` struck through.
  - Part summaries: `mt-1` (4px), `space-y-0.5` (2px), `12-R type-2`, one `PartSummary` per part.
  - Actions: `mt-1.5` (6px), `gap-x-3 gap-y-1` (12 / 4px), each `12-R type-3` with a 12px icon and a 4px gap.
- **Footer**: `border-t p-5 space-y-3`.
  - Savings strip: `rounded-lg` (12px) `px-3 py-2` (12 / 8px), `13-R` (13/16, 400), 14px `Tag`, amount `font-medium`.
  - Subtotal row: label `16-R` (16/20, 400) `type-1`, value `20-M` (20/24, 500).
  - Note: `12-R type-3`.
  - Buttons: `grid gap-2` (8px), two columns from `sm`. Both `size="lg"` (48px).

## Responsive behaviour

| Width | Behaviour |
|---|---|
| Phone (< 640) | Full-screen sheet with square corners. The two footer buttons stack full width, Checkout on top (`max-sm:order-first`), Continue shopping below. This follows CLAUDE.md rule 1, and the footer sits at the bottom of the sheet, which satisfies rule 2. The empty state's "Start shopping" button stays auto width, which breaks rule 1. |
| Tablet / desktop (≥ 640) | 440px floating panel, 8px from the top, right and bottom, `rounded-2xl`. Footer buttons side by side: Continue shopping left, Checkout right. |

## Motion

| What moves | Property | Duration | Easing / spring | Trigger |
|---|---|---|---|---|
| Overlay | opacity 0 → 1 (reverse on close) | framer-motion default (no transition set) | framer-motion default | Open / close |
| Panel | `x` 100% → 0 (reverse on close) | 550ms | `[0.22, 1, 0.36, 1]` | Open / close |
| Line row | opacity 0 → 1, `y` 12 → 0 (not on first open: `initial={false}`) | 400ms | App curve | Line added while open |
| Line row | exit: opacity → 0, `x` → 40 | 400ms | App curve | Remove |
| Other rows | position (`layout`) | 400ms | App curve | A row above is removed |
| Row, links, close | colour | 150ms | Tailwind default `transition` | Hover |

## Accessibility

- Radix Dialog: focus is trapped in the panel, Esc and an overlay click close it (`onOpenChange`), and focus returns to the trigger.
- `Dialog.Title` labels the dialog ("Your cart (N)"). `aria-describedby={undefined}` turns off Radix's missing-description warning.
- The close button (`Dialog.Close`) holds only an `X` icon and has no `aria-label`, so it has no accessible name.
- Edit and Remove are text buttons with visible labels. Remove acts at once, with no confirmation and no undo.

## Content

- Title: "Your cart (N)" (count in `type-3`).
- Empty: "Your cart is empty" / "Turn your favourite photos into something you can hold." / "Start shopping".
- Row actions: "Edit", "Remove".
- Savings: "Package savings" "−$X".
- "Subtotal".
- Note: "Shipping and taxes calculated at checkout." when anything ships, otherwise "Taxes calculated at checkout. Downloads unlock as soon as you pay."
- Buttons: "Continue shopping" (outline, to `/shop`), "Checkout" (primary with the `slide` arrow, to `/checkout`).
- Edit goes to `/build/edit/{line.id}`.

## Usage

- **Do:** open it with `setDrawer(true)` from the store; don't mount a second copy.
- **Do:** keep Checkout as the only primary button in the footer.
- **Don't:** use it as a full cart editor; quantities and crops are changed on `/cart` and in the Builder.

## Known gaps

- Close button has no `aria-label`.
- Close hover `#ececec` is hard-coded (candidate `surface-3` token).
- The empty state's "Start shopping" button isn't full width on phones (CLAUDE.md rule 1).
- The empty-state line wraps but uses `14-R` instead of `14-R-P`.
- Prices aren't `tabular-nums` and the subtotal doesn't use `AnimatedNumber`, unlike other changing prices.
- The overlay fade has no explicit duration or easing, so it uses framer-motion's default instead of the app curve.
- Remove has no undo or toast.
