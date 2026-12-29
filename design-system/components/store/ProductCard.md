# ProductCard

The catalogue tile for one product: picture, name, tagline, starting price, colour swatches and size count.

| | |
|---|---|
| Source | `src/components/ProductCard.jsx` (`export default ProductCard`) |
| Used in | `Shop.jsx` (product grid), `Product.jsx` (related products), `Home.jsx` (two product rows). 4 uses. |
| Built on | react-router `Link`, `ProductImage`, `Badge`, `fromPrice()` / `getOption()` from `src/lib/pricing.js`, `money()`, Phosphor `ArrowUpRight` |

## Anatomy

1. **Card link**: the whole tile, to `/product/{id}`.
2. **Media**: rounded, clipped box.
   1. `ProductImage` (zooms on hover).
   2. **Badge** (optional, top left): `product.badge`. Hidden for now (`SHOW_BADGE = false`).
   3. **Arrow disc** (bottom right): appears on hover.
3. **Text row**
   1. **Name** and **tagline** (left).
   2. **Price**: "from $X" (right).
4. **Swatch row** (always shown): one dot per colour value of the first swatch option, when the product has one, then "N sizes" ("1 size" for a single size). A product with no swatch option shows the size count alone.

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `product` | product | required | From `products` in `src/data/catalog.js`: `id`, `name`, `tagline`, `badge`, `options`, `images`. |

## Variants

One variant. Content changes with the product:

| Variant | Background | Text / icon | Border | Shadow | Use for |
|---|---|---|---|---|---|
| Default | Media from `ProductImage` (`.wall` mockup or `surface-2` #f6f6f6 photo) | Name `type-0` (#181818), tagline `type-2` (#71717a), price `type-1` (#474747) with "from" in `type-3` (#919191) | none | none | Every product |
| With badge (hidden for now, `SHOW_BADGE`) | + `Badge` default tone (`surface-1-90`, `type-0`, 1px `border` #e4e4e7, `backdrop-blur`) | | | | "Bestseller", "New", "Signature", "Best value" |
| With swatches | + 14px colour dots with a 1px `scrim-10` ring | "N sizes" `type-3` | | | Products with a `swatch` option (frames, canvas edge, album cover) |
| Sizes only | | "N sizes" `type-3`, no dots | | | Products with no `swatch` option (metal, layflat book, fine art print, acrylic block, digital) |

## Sizes

Fixed size. One row. Width from the grid; media is 4:5.

| Scale | Prop value | Height | Padding (x / y) | Gap | Type token | Icon | Radius |
|---|---|---|---|---|---|---|---|
| — | — | Media 4:5 + text | Text rows 2px sides (`px-0.5`) | Text row 14px below media (`mt-3.5`); name to price 12px (`gap-3`); swatch row 10px below (`mt-2.5`), dots 6px apart (`gap-1.5`) | Name `16-M` (16/20, 500); tagline `13-R` (13/16, 400); price `14-R` (14/20, 400); "N sizes" `12-R` (12/16, 400); badge `11-M` (11/12, 500) | Arrow 16px bold | Media `rounded-2xl` (16px); disc, dots and badge `rounded-full` |

The arrow disc is 40px (`h-10 w-10`), `type-0` with a white icon.

## States

| State | Trigger | Background | Text / icon | Border / ring | Other |
|---|---|---|---|---|---|
| Default | | | | | Arrow disc hidden (opacity 0, 12px down) |
| Hover | Pointer over the card | — | — | — | Media scales to 1.05; arrow disc fades in and rises to place |
| Focus-visible | Keyboard | — | — | Browser default outline | Hover effects don't run on focus |
| Pressed, selected, disabled, loading, error, empty | | | | | Not handled. |

## Spacing and layout

- Card: `group block`, `draggable={false}`.
- Media: `relative overflow-hidden rounded-2xl`. Badge `absolute left-3 top-3` (12px). Disc `absolute bottom-3 right-3` (12px).
- Text row: `flex items-start justify-between`; price `shrink-0`. Tagline 2px under the name (`mt-0.5`).
- Swatch row: `flex items-center`, on every card; "N sizes" 4px after the dots (`ml-1`), flush left when there are no dots.

## Responsive behaviour

| Width | Behaviour |
|---|---|
| All | No breakpoints of its own; the grid sets the width. On touch screens there's no hover, so the arrow disc never shows. |

Phone rules from CLAUDE.md: the card is a link, so the button rules don't apply.

## Motion

| What moves | Property | Duration | Easing / spring | Trigger |
|---|---|---|---|---|
| Media | scale 1 → 1.05 | 900ms | `cubic-bezier(.22,1,.36,1)` | Hover |
| Arrow disc | opacity 0 → 1, `translate-y` 12px → 0 | 500ms | CSS default (`transition-all`) | Hover |

## Accessibility

- One `<a>` per card. Its name is all the text inside: badge, name, tagline, "from $X", "N sizes".
- Swatch dots are `span`s with a `title` (the colour name) but no text, so screen readers skip them.
- The arrow disc is decorative.
- No custom focus style.

## Content

- Price: "from $X" (`money(fromPrice(product))`).
- Swatch row: "N sizes", or "1 size" (count of the `size` option's values; 1 if a product has no `size` option).
- Badges come from the catalog: "Bestseller", "New", "Signature", "Best value".

## Usage

- **Do:** place it in a grid; it has no fixed width.
- **Don't:** nest links or buttons inside it.

## Known gaps

- Only the first swatch option shows.
- No focus-visible style; zoom and arrow are hover-only.
- `duration-[900ms]` and `ease-[cubic-bezier(.22,1,.36,1)]` are arbitrary values (the curve matches the app curve); the disc uses the CSS default curve.
- The disc uses `bg-type-0 text-static-white` instead of `primary` / `primary-foreground`.
- Prices aren't `tabular-nums`.
