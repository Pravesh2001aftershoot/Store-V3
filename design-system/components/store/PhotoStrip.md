# PhotoStrip

A row of small thumbnails showing the photos in one cart part, cropped as they'll be printed.

| | |
|---|---|
| Source | `src/components/CartBits.jsx` (`export function PhotoStrip`) |
| Used in | `Cart` page `CartLine`: product lines (`max={10}`, default size) and package slots (`max={8} size="h-8"`). 2 uses. |
| Built on | `CroppedImage`, `getPhoto()` from `src/data/gallery.js`, `cellAspect()` from `src/lib/pricing.js` |

## Anatomy

1. **Row**: a wrapping flex row.
2. **Thumbnails**: up to `max`. Prints use `CroppedImage` with the stored crop and the print's aspect. Digital files use a plain `<img>` of the whole photo.
3. **Overflow count** (optional): "+N" after the last thumbnail when there are more photos than `max`.

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `part` | `{ product, variant, photos }` | required | One part from `lineParts(line)`. Each photo has `photoId`, and for prints `crop` and `orientation`. |
| `max` | number | `8` | How many thumbnails to show before "+N". |
| `size` | Tailwind height class | `'h-9'` | Height of each thumbnail. Width follows the aspect ratio. |

## Variants

| Variant | Background | Text / icon | Border | Shadow | Use for |
|---|---|---|---|---|---|
| Print | `surface-3` placeholder (from `CroppedImage`) | — | 1px `scrim-5` ring | none | Physical products: cropped to `cellAspect(product, variant, orientation)` |
| Digital | none | — | 1px `scrim-5` ring | none | Digital products: the photo's thumbnail uncropped (`w-auto object-cover`) |

## Sizes

| Scale | Prop value | Height | Padding (x / y) | Gap | Type token | Icon | Radius |
|---|---|---|---|---|---|---|---|
| XS | — | — | — | — | — | — | — |
| S | `size="h-8"` (package slots) | 32px | 0 | 4px (`gap-1`) | "+N" `12-R` (12/16, 400) | — | 3px (`rounded-[3px]`) |
| M | `'h-9'` (default; product lines) | 36px | 0 | 4px | "+N" `12-R` | — | 3px |
| L | — | — | — | — | — | — | — |

## States

| State | Trigger | What changes |
|---|---|---|
| Default | | Thumbnails in order. |
| Overflow | `photos.length > max` | "+N" in `type-2` (#71717a), 4px left margin (`ml-1`). |
| Loading | Image not loaded (prints) | `surface-3` placeholder; the photo fades in over 500ms (see CroppedImage.md). Digital thumbnails have no placeholder or fade. |
| Empty | `photos` is empty | Renders an empty row. Callers don't render it for whole-gallery lines. |
| Hover, focus, pressed, selected, disabled, error | | Not handled. The strip isn't interactive. |

## Spacing and layout

- `flex flex-wrap items-center gap-1` (4px both ways), so a long strip wraps onto more rows.
- The Cart page puts it 8px (`space-y-2`) under the quantity line, or 6px (`mb-1.5`) under a slot's variant text.

## Responsive behaviour

| Width | Behaviour |
|---|---|
| All | Wraps to the container width. No breakpoints. |

## Motion

| What moves | Property | Duration | Easing / spring | Trigger |
|---|---|---|---|---|
| Print thumbnail | opacity 0 → 1 | 500ms | CSS default | Image load |

## Accessibility

Decorative: every image has `alt=""`. "+N" is plain text with no label saying what it counts.

## Content

"+N" (for example "+4").

## Usage

- **Do:** keep `max` small enough for one or two rows (8–10).
- **Do:** pass `size` as a height class (`h-8`, `h-9`).
- **Don't:** use it for whole-gallery products; there are no picked photos.

## Known gaps

- `size` takes a raw Tailwind class, joined with a template string instead of `cn()`.
- Digital thumbnails have no placeholder colour or fade, unlike print thumbnails.
- `Builder.jsx` draws a near-copy of this strip inline (`h-12` `CroppedImage`s with the same 3px radius and ring) instead of reusing it.
- `rounded-[3px]` is a one-off radius.
