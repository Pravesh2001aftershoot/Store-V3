# Badge

A short, non-interactive label: a status, price or fact next to a title, or a label over a photo. There is no separate Tag component: statuses, prices, store facts and photo labels all use this one.

| | |
|---|---|
| Source | `src/components/ui/index.jsx` (`export function Badge`, `BADGE_TONES`, `BADGE_SIZES`, `BADGE_ICON_POSITIONS`) |
| Used in | **Client side:** `ProductCard`, `PackageCard`, `Product`, `PackageDetail`, `Cart`, `Builder`, the `QuickBuy` product rows, the footer editor's "Live preview" (`FooterSection`), `SearchBox` (`md` set chips). **Dashboard:** order and item statuses (`OrderParts.jsx`, `OrderScreen`), the plan and billing statuses in Account, Store settings; at `size="md"` in rows and tiles: Hidden, Edited, Yours, Published, Draft, album and campaign statuses, Cover, Optional, New, Best match. |
| Built on | A plain `<span>`, classes merged with `cn()` |

## Anatomy

1. **Container**: an inline-flex box, a pill by default (`corner`), items centred, 4px gap.
2. **Icon** (optional): a Phosphor icon passed as `icon` (12px bold, 14px at `lg`), on either side of the label. Callers may also pass an icon in `children` (`PackageIcon` at 11px, `Lightning` at 12px).
3. **Label**: the text in `children`, one line in practice (no `whitespace-nowrap`, see Known gaps).

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `tone` | `muted` · `neutral` · `dark` · `success` · `warn` · `danger` · `info` · `overlay` | `neutral` | Colour treatment, see Variants. An unknown value falls back to `neutral`. |
| `size` | `xs` · `sm` · `md` · `lg` | `sm` | Height 16 / 18 / 20 / 30px, see Sizes. |
| `corner` | `pill` · `rounded` · `sharp` | `pill` | Corner style, the same as `Button`: `rounded-full`, 4px (`rounded-[4px]`) or square (`rounded-none`). |
| `icon` | Phosphor component or element | | 12px bold (14px at `lg`), in the text colour, 4px from the label. The side with the icon takes 8px padding (`pl-2` / `pr-2`). |
| `iconPosition` | `left` · `right` | `left` | Which side of the label the icon sits. |
| `className` | string | | Merged last with `cn()`. For layout only: position it (`absolute left-3 top-3`), stretch it, hide it (`max-sm:hidden`). |
| `children` | node | | The label. |

It takes no other props. `ref`, `title`, `aria-*` and event handlers are not passed through.

## Variants

| Tone | Background | Text / icon | Edge | Use for |
|---|---|---|---|---|
| `muted` | `surface-2` (#f6f6f6) | `type-2` (#717171) | none | Quiet labels and facts: Hidden, Edited, Optional, Draft (on white), "Qty 2", "12 photos", "$45 each", "Set by package" |
| `neutral` (default) | `surface-1` (#ffffff) | `type-1` (#474747) | 0.5px `edge-4` ring (#e4e4e7) | "Free", Cancelled, Refunded, the plan name; Draft and comment counts on grey cards |
| `dark` | `primary` (#181818) | `type-inverse` (#fafafa) | none | Prices ("$15", "from $9"), Yours, Cover, Client, and the one highlight on a package ("Most loved") |
| `success` | `success-bg` (#f0fdf4) | `type-success` (#15803d) | none | Savings and good news: "Save 20%", "You save $40", "New item", Confirmed, Delivered, Published |
| `warn` | `warning-bg` (#fffbeb) | `type-warning` (#b45309) | none | Needs attention: Pending, Awaiting payment, Not set up |
| `danger` | `destructive-bg` (#fef2f2) | `type-error` (#dc2626) | none | Went wrong: Failed, Not charged |
| `info` | `info-bg` (#eff6ff) | `type-info` (#2563eb) | none | On its way: Shipped, In transit |
| `overlay` | `static-white-90` (white at 90%) + `backdrop-blur` (8px) | `static-black` (#181818) | 0.5px `edge-4` ring | Over a photo or mockup: `product.badge` ("Bestseller", "New"), "× 2", "2 × Canvas", "Live preview". White in any theme |

## Sizes

| Scale | Prop value | Height | Padding (x / y) | Type | Icon | Use |
|---|---|---|---|---|---|---|
| XS | `xs` | 16px | 8px / 2px (`px-2 py-0.5`) | `11-SB` + `tabular-nums` | 12px | Statuses and prices next to a title (order statuses, ChoiceCard prices, the plan name) |
| S | `sm` (default) | 18px | 10px / 2px (`px-2.5 py-0.5`) + 0.5px stroke | `11-M` | 12px | Store labels on cards, product pages and cart lines |
| M | `md` | 20px (`h-5`) | 8px (`px-2`) | `11-SB` + `tabular-nums` | 12px | Dashboard list rows and tiles, gallery search set chips |
| L | `lg` | 30px | 12px / 4px (`px-3 py-1`) + 0.5px stroke | `13-M` | 14px | Store labels on phones, where `sm` is hard to read (`Builder` savings, the `Product` mockup label) |

`xs` and `md` don't shrink in a flex row (`shrink-0`). At `sm` and `lg` every tone carries the 0.5px stroke in its own fill, so swapping tones never changes the height; `neutral` and `overlay` draw their edge as a ring, which takes no space. Two callers resize it through `className`: `PackageDetail` sets `text-12-m` (20px tall), the `Builder` savings badge sets `py-1` on `sm` (20px).

### Tokens (L1)

`--ui--{surface|text|border}-badge-{tone}` in `src/index.css`, each pointing at a semantic token. No states; only `neutral` and `overlay` have a border token. `muted`: `surface-2` / `type-2`. `neutral`: `surface-1` / `type-1` / `edge-4`. `dark`: `primary` / `type-inverse`. `success`: `success-bg` / `type-success`. `warn`: `warning-bg` / `type-warning`. `danger`: `destructive-bg` / `type-error`. `info`: `info-bg` / `type-info`. `overlay` (on photos, so it stays white in any theme): `static-white-90` / `static-black` / `edge-4`, plus `backdrop-blur`. Storybook: Foundations/Badge › Tokens (L1).

### Dark theme

Mapped to the dark theme: inside `data-theme="dark"` its tokens resolve against the dark L1 values (DesignSystem.md › L1 · Dark). `dark` turns into a light badge with dark text; the other tones follow their L1 tokens; `overlay` stays white (`static-*`). Dark-only choice: `border-badge-overlay` → `scrim-10` (a static tint), since `edge-4` turns dark grey. Storybook: every story has the **Theme** control.

## States

| State | Trigger | What changes |
|---|---|---|
| Default | | As in Variants. |
| Hover, focus, pressed | | None. The badge is not interactive. |
| Selected, disabled, loading, error | | Not built in. Callers switch `tone` (a ChoiceCard row's badge is `dark` when picked, `muted` otherwise). |
| Empty | No `children` | Renders an empty pill. Callers guard with a condition (`product.badge && …`) so this doesn't happen. |

## Spacing and layout

- Inline by default (`inline-flex`), so it sits in a text row or a flex row of other badges, 8px after a label (`gap-2`). `Builder` puts four `muted` badges in a wrapping row.
- On cards and images it is positioned by the caller: `absolute left-3 top-3` (12px in), `right-3 top-3`, `bottom-2 left-2` (8px), or `left-4 top-4` (16px) on the product page image.

## Responsive behaviour

| Width | Behaviour |
|---|---|
| Phone (< 640) | Same size, except the `Builder` savings badge, which switches to `size="lg"`. Some dashboard badges hide (`max-sm:hidden`). |
| Tablet (640–1023) | Same as desktop. |
| Desktop (≥ 1024) | Auto width. |

## Motion

None. It moves only with its parent (a card's hover zoom); the dashboard photo tile's `dark` badge fades with the tile's hover.

## Accessibility

- Renders a `<span>`, read as plain text in order.
- Icons are decorative; the label carries the meaning ("Save 20%", not just a tag icon).
- All tone pairs read at 11px. Don't fade the text below its tone's token.

## Content

- One to three words, sentence case: "Most loved", "New item", "Set by package", "Awaiting payment".
- Numbers first where they matter: "Save 20%", "Qty 2", "12 photos". Prices go through `money()`.
- Product badges come from data (`product.badge`) and are capped at 16 characters by the store config (`LIMITS.badge` in `src/data/storeConfig.js`).

## Usage

- **Do:** use `overlay` on photos and mockups; its translucent white and blur keep it readable on any image.
- **Do:** use `xs` beside titles and prices, `md` in dashboard rows and tiles, `sm` (and `lg` on phones) in the store.
- **Do:** use `success` for savings and done, `warn` / `danger` / `info` for order states, `dark` for prices and the single highlight, `muted` for facts.
- **Don't:** make a badge clickable. Use a `Chip` or a `Button` for actions.
- **Don't:** put more than one `dark` badge on a card.
- **Don't:** use it for a bare number on an icon; that's `CountBadge`.

## Known gaps

- No `whitespace-nowrap`, so a long label can wrap inside the pill in a narrow card (`StoreSettingsTab` adds it itself).
- No `...props` or `ref` pass-through, so a badge can't take a `title` or `aria-label`.
- `PackageDetail` overrides the type token (`text-12-m`) and `Builder` overrides the padding (`py-1`) instead of using a size.
- `PackageCard` and `Builder` add `border-0` to `success` badges, which only drops the invisible stroke (the badge is 1px shorter).
- The website's pricing card writes its own "Most popular" pill (`rounded-full bg-white/15 px-2.5 py-1 text-11-m`) instead of using `Badge`.
