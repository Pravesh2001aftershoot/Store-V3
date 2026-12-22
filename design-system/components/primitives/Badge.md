# Badge

A small pill that tags a product, package or cart line with a short status or fact.

| | |
|---|---|
| Source | `src/components/ui/index.jsx` (`export function Badge`) |
| Used in | 20 places on the client side: `ProductCard`, `PackageCard`, `Product`, `PackageDetail`, `Cart`, `Builder` (7) and the `QuickBuy` product rows (2) |
| Built on | A plain `<span>`, classes merged with `cn()` |

## Anatomy

1. **Container**: an inline-flex box, a pill by default (`corner`), items centred, 4px gap.
2. **Leading icon** (optional): a Phosphor icon passed in `children`. Callers use `Tag` at 12px and `PackageIcon` at 11px.
3. **Label**: the text in `children`, one line in practice (no `whitespace-nowrap`, see Known gaps).

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `tone` | `default` · `dark` · `success` · `muted` | `default` | Colour treatment, see Variants. An unknown value gets no colour classes. |
| `corner` | `pill` · `rounded` · `sharp` | `pill` | Corner style, the same as `Button`: `rounded-full`, 4px (`rounded-[4px]`) or square (`rounded-none`). |
| `size` | `sm` · `md` | `sm` | `sm`: 11px type, 18px tall. `md`: 13px type, 14px icon, 12px / 4px padding, 26px tall. `Builder` uses `md` on phones. |
| `className` | string | | Merged last with `cn()`. Callers use it to position the badge (`absolute left-3 top-3`), stretch it (`w-full justify-center`) or override the type (`text-12-m`). |
| `icon` | Phosphor component or element | | 12px bold, in the text colour, 4px from the label. The side with the icon takes 8px padding (`pl-2` / `pr-2`). |
| `iconPosition` | `left` · `right` | `left` | Which side of the label the icon sits. |
| `children` | node | | The label. |

It takes no other props. `ref`, `title`, `aria-*` and event handlers are not passed through.

## Variants

Usage counts are from the client side.

| Variant | Background | Text / icon | Border | Shadow | Use for |
|---|---|---|---|---|---|
| `default` (4 uses) | `surface-1` (#ffffff) at 90%, `backdrop-blur` (8px) | `type-0` (#181818) | 0.5px (`--stroke`) `border` (#e4e4e7) | none | Labels laid over a photo or mockup: `product.badge` ("Bestseller", "New", "Signature", "Best value"; hidden on product cards and Quick buy rows for now, still on the product page), "× 2" (hidden on package cards for now), "2 × Canvas" |
| `dark` (2 uses) | `primary` (#181818) | `primary-foreground` (#fafafa) | 0.5px in its own fill (invisible) | none | The one highlight on a package: "Most loved" (hidden on package cards for now, still on the package page) |
| `success` (7 uses) | `success-bg` (#f0fdf4) | `type-success` (#15803d) | 0.5px in its own fill (invisible) | none | Savings and good news: "Save 20%", "You save $40", "Package", "New item" |
| `muted` (7 uses) | `surface-2` (#f6f6f6) | `type-1` (#474747) | 0.5px in its own fill (invisible) | none | Neutral facts in a row: "Qty 2", "12 photos", "$45 each", "+$10 extra photos", "Set by package", the QuickBuy product badge (hidden for now) |

## Sizes

The badge has two sizes, `sm` (default) and `md` (the one used on phones).

| Scale | Prop value | Height | Padding (x / y) | Gap | Type token | Icon | Radius |
|---|---|---|---|---|---|---|---|
| XS | (none) | 18px in every tone: each carries the 0.5px stroke (drawn only on `default`), so switching tone never changes the height | 10px / 2px (`px-2.5 py-0.5`) | 4px (`gap-1`) | `text-11-m` (11/12, 500) | 12px bold via `icon` | `rounded-full`; 4px with `corner="rounded"`, 0 with `sharp` |
| M | `md` | 26px | 12px / 4px (`px-3 py-1`) | 4px | `text-13-m` (13/16, 500) | 14px bold via `icon` | same as `sm` |

Two callers resize it through `className`: `PackageDetail` sets `text-12-m` (12/16, 500), so that badge is 20px tall; the `Builder` savings badge sets `py-1` on `sm`, so it's 20px tall too.

### Tokens (L1)

`--ui--{surface|text|border}-badge-{tone}` in `src/index.css`, each pointing at a semantic token. No states; only `default` has a border. `default` (on photos, so it stays white in any theme): `static-white-90` / `static-black` / `edge-4`, plus `backdrop-blur`. `dark`: `primary` / `type-inverse`. `success`: `success-bg` / `type-success`. `muted`: `surface-2` / `type-1`. Storybook: Foundations/Badge › Tokens (L1).

### Dark theme

Mapped to the dark theme: inside `data-theme="dark"` its tokens resolve against the dark L1 values (DesignSystem.md › L1 · Dark). `dark` turns into a light badge with dark text, `success` and `muted` follow their L1 tokens, `default` stays white (`static-*`). Dark-only choice: `border-badge-default` → `scrim-10` (a static tint), since `edge-4` turns dark grey. Storybook: every story has the **Theme** control.

## States

| State | Trigger | What changes |
|---|---|---|
| Default | | As in Variants. |
| Hover, focus, pressed | | None. The badge is not interactive. |
| Selected, disabled, loading, error | | Not built in. |
| Empty | No `children` | Renders an empty 16px pill (20px wide from the padding). Callers guard with a condition (`product.badge && …`, `packageSavePct(p) > 0 && …`) so this doesn't happen. |

## Spacing and layout

- Inline by default (`inline-flex`), so it sits in a text row or a flex row of other badges. `Builder` puts four `muted` badges in a wrapping row.
- On cards and images it is positioned by the caller: `absolute left-3 top-3` (12px in), `right-3 top-3`, `bottom-2 left-2` (8px), or `left-4 top-4` (16px) on the product page image.
- The `Builder` savings badge sits beside the package price in the banner and is `md` on phones.

## Responsive behaviour

| Width | Behaviour |
|---|---|
| Phone (< 640) | Same size, except the `Builder` savings badge, which uses `size="md"` (13px type). |
| Tablet (640–1023) | Same as desktop. |
| Desktop (≥ 1024) | Auto width. |

## Motion

None. The badge has no transitions. It moves only with its parent (for example a card's hover zoom).

## Accessibility

- Renders a `<span>`, read as plain text in order.
- Icons are decorative; the label carries the meaning ("Save 20%", not just a tag icon).
- `type-success` text (#15803d on #f0fdf4) and `muted` text (#474747 on #f6f6f6) both read well at 11px. Don't use it for text lighter than `type-1`.

## Content

- One to three words, sentence case: "Most loved", "New item", "Set by package".
- Numbers first where they matter: "Save 20%", "Qty 2", "12 photos". Prices go through `money()`.
- Product badges come from data (`product.badge`) and are capped at 16 characters by the store config (`LIMITS.badge` in `src/data/storeConfig.js`).

## Usage

- **Do:** use `default` on photos and mockups; its translucent white and blur keep it readable on any image.
- **Do:** use `success` for savings, `dark` for the single highlighted item, `muted` for facts.
- **Don't:** make a badge clickable. Use a chip or a `Button` for actions.
- **Don't:** put more than one `dark` badge on a card.

## Known gaps

- `default` is 2px taller than the other tones because of its border. Callers add `border-0` to `success` badges (`PackageCard`, `Builder`), which does nothing since `success` has no border.
- No `whitespace-nowrap`, so a long label can wrap inside the pill in a narrow card.
- No `...props` or `ref` pass-through, so a badge can't take a `title` or `aria-label`.
- `PackageDetail` overrides the type token (`text-12-m`) and `Builder` overrides the padding (`py-1`) instead of using a size variant. A second size (`sm` / `md`) would cover both.
- The website's pricing card writes its own "Most popular" pill (`rounded-full bg-white/15 px-2.5 py-1 text-11-m`) instead of using `Badge`.
