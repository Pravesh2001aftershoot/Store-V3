# PackageCard

The catalogue tile for a package: a collage of its products, what's included, and the price. Its badges are hidden for now.

| | |
|---|---|
| Source | `src/components/PackageCard.jsx` (`export default PackageCard`) |
| Used in | `Packages.jsx` (light), `PackageDetail.jsx` "other packages" (light), `Home.jsx` packages section (`dark`, inside `Reveal`, `md:grid-cols-2 xl:grid-cols-4`). 3 uses, 1 dark. |
| Built on | react-router `Link`, `PackageCollage`, `Badge`, `packagePrice` / `packageValue` / `packageSavePct` / `sizeOf` / `defaultVariant` from `src/lib/pricing.js`, `money()`, Phosphor `ArrowUpRight` and `Check` |

The dashboard has an unrelated local `PackageCard` in `src/photographer-dashboard/store/StoreTab.jsx`.

## Anatomy

1. **Card link**: the whole card, to `/packages/{id}`.
2. **Media**: rounded, clipped box.
   1. `PackageCollage` (zooms on hover), with `counts={SHOW_BADGES}`: its "× N" badges are hidden for now.
   2. **Save badge** (top right): "Save N%". Hidden for now (`SHOW_PACKAGE_SAVE_BADGE = false` in `src/lib/pricing.js`).
   3. **Popular badge** (top left): "Most loved". Hidden for now (`SHOW_BADGES = false` in `PackageCard.jsx`).
3. **Body**
   1. **Name** and **tagline**.
   2. **Arrow disc** (top right of the body).
   3. **Included list**: a check and "{qty} × {product} · {size}" per slot.
   4. **Price row**: package price and the full value struck through.

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `pkg` | package | required | From `packages` in `src/data/catalog.js`: `id`, `name`, `tagline`, `slots`, `discount`, `popular`. |
| `dark` | boolean | `false` | Light text and a translucent fill for dark sections. |

## Variants

| Variant | Background | Text / icon | Border | Shadow | Use for |
|---|---|---|---|---|---|
| Light (default, 2 uses) | `surface-1` (#ffffff) | Name and price `type-0` (#181818), tagline `type-2` (#71717a), list `type-1` (#474747), checks and struck value `type-3` (#919191). Arrow disc `type-0` with a white icon. | 1px `border` (#e4e4e7) | none; on hover `0 20px 50px -20px rgba(0,0,0,.18)` | Pages on light surfaces |
| `dark` (1 use) | `white/[0.06]` | Name and price white, tagline `static-white-60`, list `static-white-80`, checks `static-white-40`, struck value `static-white-35`. Arrow disc white with a `type-0` icon. | none | none | The home page's dark packages band |

Badges (all hidden for now): "Save N%" is `Badge tone="success"` (`success-bg` #f0fdf4, `success` #15803d text). "Most loved" is `Badge tone="dark"` (`primary` #181818, `primary-foreground` #fafafa).

## Sizes

Fixed size. One row. Width follows the grid; height fills the row (`h-full`) so cards in a row line up.

| Scale | Prop value | Height | Padding (x / y) | Gap | Type token | Icon | Radius |
|---|---|---|---|---|---|---|---|
| — | — | Collage 4:3 + body | Card 8px (`p-2`); body 12px, 16px top (`p-3 pt-4`) | Name block to disc 12px (`gap-3`); list rows 6px (`space-y-1.5`); price items 8px (`gap-2`) | Name `20-M` (20/24, 500); tagline and list `13-R` (13/16, 400); price `24-M` (24/28, 500); struck value `14-R` (14/20, 400); badges `11-M` (11/12, 500) | Arrow 15px bold; checks 13px bold | Card `rounded-2xl` (16px); media `rounded-xl` (12px); disc and badges `rounded-full` |

The arrow disc is 36px (`h-9 w-9`).

## States

| State | Trigger | Background | Text / icon | Border / ring | Other |
|---|---|---|---|---|---|
| Default | | Per variant | | | |
| Hover (light) | Pointer over the card | — | — | — | Shadow `0 20px 50px -20px rgba(0,0,0,.18)`; collage scales to 1.04; arrow disc rotates 45° |
| Hover (dark) | Pointer over the card | `white/[0.06]` → `white/[0.1]` | — | — | Collage scales to 1.04; arrow disc rotates 45° |
| Discounted | `packageSavePct(pkg) > 0` | | | | "Save N%" badge would show (hidden for now, `SHOW_PACKAGE_SAVE_BADGE`); the compare-at price is struck through |
| Popular | `pkg.popular` | | | | "Most loved" badge would show (hidden for now, `SHOW_BADGES`) |
| Below value | `packageValue > packagePrice` | | | | Full value shown struck through |
| Focus-visible | Keyboard | — | — | Browser default outline | Hover effects don't run on focus |
| Pressed, selected, disabled, loading, error, empty | | | | | Not handled. |

## Spacing and layout

- Card: `group flex h-full flex-col overflow-hidden`.
- Media: `relative overflow-hidden rounded-xl`. Badges are `absolute`, 12px in (`top-3 right-3`, `top-3 left-3`). The success badge adds `border-0`.
- Body: `flex flex-1 flex-col`. The name row is `flex items-start justify-between`; the disc is `shrink-0`.
- Tagline 2px under the name (`mt-0.5`).
- List 16px under the name row (`mt-4`); each item `flex items-center gap-2` (8px).
- Price row pinned to the bottom (`mt-auto`), 20px above it (`pt-5`), `items-baseline`.

## Responsive behaviour

| Width | Behaviour |
|---|---|
| All | The card has no breakpoints of its own. Callers set the columns: Home is 1 column, 2 from `md`, 4 from `xl`. |

Phone rules from CLAUDE.md: the card is a link, not a button, so the full-width and bottom-CTA rules don't apply.

## Motion

| What moves | Property | Duration | Easing / spring | Trigger |
|---|---|---|---|---|
| Card | background, shadow (`transition-all`) | 500ms | CSS default | Hover |
| Collage | scale 1 → 1.04 | 900ms | `cubic-bezier(.22,1,.36,1)` | Hover |
| Arrow disc | rotate 0 → 45° | 500ms | CSS default | Hover |

On Home, `Reveal` also fades each card in with an 80ms stagger.

## Accessibility

- The whole card is one `<a>`. Its accessible name is all the text inside it (badges, name, tagline, list, prices), which is long.
- The arrow disc and checks are decorative icons with no label.
- No custom focus style; hover effects (zoom, rotate) don't run on keyboard focus.

## Content

- Badges (hidden for now): "Save N%", "Most loved", and the collage's "× N". The card shows no badge; the included list still gives each quantity.
- List items: "{qty} × {product name} · {size}", for example "4 × Fine Art Print · 5 × 7"".
- Price: `money(packagePrice(pkg))`, with `money(packageValue(pkg))` struck through.

## Usage

- **Do:** use `dark` only on `type-0` or similarly dark sections.
- **Do:** put cards in a grid row so `h-full` lines up the price rows.
- **Don't:** nest other links or buttons inside; the card is already a link.

## Known gaps

- Dark variant uses raw `static-white` / `white/NN` and `text-type-0` on `bg-static-white` instead of tokens.
- The hover shadow `rgba(0,0,0,.18)` is hard-coded.
- The collage zoom uses an arbitrary `ease-[cubic-bezier(.22,1,.36,1)]` and `duration-[900ms]`; card and disc transitions use the CSS default curve, not the app curve.
- No focus-visible style; hover-only effects.
- `border-0` on the success badge does nothing (the `success` tone has no border).
- Prices aren't `tabular-nums`.
