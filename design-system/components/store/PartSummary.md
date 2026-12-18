# PartSummary

One line of text that says what a cart part is: how many, which product and which size.

| | |
|---|---|
| Source | `src/components/CartBits.jsx` (`export function PartSummary`) |
| Used in | `CartDrawer` (one per part under the title), `OrderSummary` (one per part), `Cart` page (package lines, one per slot). 3 uses. |
| Built on | `lineQty()` and `sizeOf()` from `src/lib/pricing.js`, `plural()` from `src/lib/utils.js`, `sizeUnitPref` / `sizeLabel()` from `src/lib/units.js` |

## Anatomy

1. **Span**: a single inline `<span>` of text. It has no styling of its own.

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `part` | `{ product, variant, photos }` | required | One part from `lineParts(line)`. |

## Variants

The text depends on the product. Style is inherited from the caller.

| Variant | Background | Text / icon | Border | Shadow | Use for |
|---|---|---|---|---|---|
| Whole gallery (`mode: 'gallery'`) | none | "Every photo in your gallery · {size}" | none | none | Whole Gallery Download |
| Digital (`digital: true`) | none | "{n} high-res file(s) · {size}" | none | none | Digital Download |
| Physical | none | "{qty} × {product name} {size}", the size in the client's unit ("2 × Framed Print 8 × 10"" or "2 × Framed Print 20 × 25 cm") | none | none | Prints, frames, canvas, metal, triptych, acrylic, desk frame |
| Book (`mode: 'book'`) | none | Physical text + " · {n} photo(s)" | none | none | Heirloom Album, Layflat Photo Book |

`qty` comes from `lineQty`: the photo count for `unit` products, photo count ÷ `setSize` (rounded down) for `set`, 1 for a book with photos, 1 for `gallery`.

## Sizes

No size of its own. Callers set the type:

| Scale | Prop value | Height | Padding (x / y) | Gap | Type token | Icon | Radius |
|---|---|---|---|---|---|---|---|
| S | — (`CartDrawer`, `OrderSummary`) | 16px line | 0 | — | `12-R` (12/16, 400) `type-2` (#71717a) | — | — |
| M | — (`Cart` page package slots) | 20px line | 0 | — | `13-M` (13/20, 500) `type-1` (#474747) | — | — |

## States

Static text. No interactive, loading, error or empty state.

## Spacing and layout

Inline. Callers wrap each one in a `<p>`.

## Responsive behaviour

| Width | Behaviour |
|---|---|
| All | Wraps with its container. No breakpoints. |

## Motion

None.

## Accessibility

Plain text. The "×" is a multiplication sign (U+00D7), read as "times" by most screen readers.

## Content

Examples from the catalog:

- "2 × Framed Print 8 × 10""
- "1 × Heirloom Album 10 × 10" · 24 photos"
- "3 high-res files · 3,600px long edge"
- "Every photo in your gallery · Original resolution"

## Usage

- **Do:** use it with `lineParts(line)` to list every part of a package.
- **Don't:** add styling inside it; set type and colour on the wrapper.

## Known gaps

- There's no separator between the product name and the size ("Framed Print 8 × 10""), while the other forms use " · ".
- For a `set` product, `qty` rounds down, so a partial set isn't shown.
