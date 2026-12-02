# LineThumb

The square product picture for one cart line, drawn with the client's own photos and options.

| | |
|---|---|
| Source | `src/components/CartBits.jsx` (`export function LineThumb`) |
| Used in | `CartDrawer` (80px), `OrderSummary` (56px), `Cart` page `CartLine` (96px, 128px from `sm`). 3 uses. |
| Built on | `ProductMockup`, `lineParts()` from the same file |

## Anatomy

1. **Wrapper**: a `div` that takes the caller's `className` (width, radius, clipping).
2. **Mockup**: a square `ProductMockup` of the line's first part, with its variant and photos.

For a package, the first part is the package's first slot, so a package thumbnail shows only that product.

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `line` | cart line | required | A product line (`kind`, `productId`, `variant`, `photos`) or a package line (`kind: 'package'`, `packageId`, `slots`). |
| `className` | string | | Applied to the wrapper. Callers set the width and radius here. |

Helpers exported from the same file and used with it:

| Helper | Returns |
|---|---|
| `lineParts(line)` | `[{ product, variant, photos }]`: one part for a product line, one per slot for a package. |
| `lineTitle(line)` | The product name, or "{package name} Package". |
| `lineEditable(line)` | `false` only when every part is a whole-gallery product (`mode: 'gallery'`). |
| `lineEditLabel(line)` | "Edit photos" when every part is digital, otherwise "Edit crops & options". |
| `lineDuplicable(line)` | `false` when every part is digital (a file can't be bought twice). |
| `partVariantText(part)` | The variant's option labels without the size, joined with " · ". |

## Variants

The look comes from `ProductMockup` (see ProductMockup.md). The wrapper itself has no variants.

| Variant | Background | Text / icon | Border | Shadow | Use for |
|---|---|---|---|---|---|
| Print / product line | `.wall` gradient (#ffffff → #f3f3f2 → #ebeae8) | — | none | The mockup's own | Any physical product |
| Digital line | `surface-2` (#f6f6f6) | — | none | Fanned file cards | Digital Download and Whole Gallery Download. The file-size pill is hidden (the thumbnail is under 180px). |
| Package line | As the first slot's product | — | none | | Packages (shows slot 1 only) |

## Sizes

Square at every size (`aspect-square` on the mockup). Width comes from the caller.

| Scale | Prop value | Height | Padding (x / y) | Gap | Type token | Icon | Radius |
|---|---|---|---|---|---|---|---|
| XS | — | — | — | — | — | — | — |
| S | `w-14` (`OrderSummary`) | 56px | 0 | — | — | — | Wrapper `rounded-lg` (12px) |
| M | `w-20` (`CartDrawer`) | 80px | 0 | — | — | — | Wrapper `rounded-lg` (12px) |
| L | `w-24 sm:w-32` (`Cart` page) | 96px, 128px from `sm` | 0 | — | — | — | Wrapper `rounded-xl` (12px) |

The mockup inside is `rounded-xl` (12px); every caller also adds `overflow-hidden` to clip it.

## States

Static. No hover, focus, pressed, selected, disabled, loading, error or empty state. The photos inside fade in as they load (see CroppedImage.md).

## Spacing and layout

- No padding. Callers add `shrink-0` so the thumbnail keeps its width beside the text.

## Responsive behaviour

| Width | Behaviour |
|---|---|
| Phone (< 640) | 96px on the Cart page; 80px in the drawer; 56px in the order summary. |
| Tablet / desktop | 128px on the Cart page from `sm`; others unchanged. |

## Motion

Inherits `ProductMockup`'s layout motion (600ms, `[0.22, 1, 0.36, 1]`) if the variant changes while shown. Nothing of its own.

## Accessibility

Decorative. All images inside have `alt=""`. The line title next to it names the product.

## Content

None.

## Usage

- **Do:** set width, radius and `overflow-hidden` with `className`.
- **Don't:** use it for a package where every slot matters; it only shows the first slot.

## Known gaps

- A package shows only its first slot, unlike `PackageCollage`.
- The mockup loads full-size photos (`hi`) even at 56px.
- The radius is split between the wrapper (caller) and the mockup (`rounded-xl`), so both must agree.
