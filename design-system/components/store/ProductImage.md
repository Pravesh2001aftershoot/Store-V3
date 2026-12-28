# ProductImage

A product's cover picture for cards: the photographer's first uploaded image, or the mockup when there isn't one (for Framed Print, WHCC's product photo with a gallery photo in it; for the rest, drawn in CSS).

| | |
|---|---|
| Source | `src/components/ProductMockup.jsx` (`export function ProductImage`) |
| Used in | `ProductCard` only. 1 use. |
| Built on | `ProductMockup`, `cn()` |

## Anatomy

**With an uploaded image**

1. **Frame**: 4:5, `surface-2` (#f6f6f6).
2. **Image**: `product.images[0].src`, covering the frame.

**Without one**

1. `ProductMockup` with the default variant and default photos (Framed Print: the WHCC Natural frame shot, see ProductScene.md).

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `product` | product | required | Uses `product.images?.[0]` if present. |
| `className` | string | | Merged onto the frame, or passed to `ProductMockup`. `ProductCard` passes none. |

## Variants

| Variant | Background | Text / icon | Border | Shadow | Use for |
|---|---|---|---|---|---|
| Uploaded image | `surface-2` behind the image | — | none | none | A photographer's own product with images |
| Mockup | `.wall` gradient (#ffffff → #f3f3f2 → #ebeae8), `surface-2` for digital products, or the WHCC photo (Framed Print) | — | none | Mockup's own | Delivered products and custom products without images (see ProductMockup.md) |

## Sizes

Fixed 4:5 (`aspect-[4/5] w-full`). Width from the parent.

| Scale | Prop value | Height | Padding (x / y) | Gap | Type token | Icon | Radius |
|---|---|---|---|---|---|---|---|
| — | — | Width × 5/4 | 0 | — | — | — | None (the card clips it to 16px) |

## States

| State | Trigger | What changes |
|---|---|---|
| Default | | Image or mockup. |
| Loading | Uploaded image loading | `surface-2` shows until the image paints. No fade. |
| Error | Image fails | Not handled: `surface-2` box with a broken image. |
| Hover, focus, pressed, selected, disabled, empty | | Not handled. `ProductCard` scales its wrapper on hover. |

## Spacing and layout

- Frame: `relative aspect-[4/5] w-full overflow-hidden`.
- Image: `absolute inset-0 h-full w-full object-cover`.

## Responsive behaviour

| Width | Behaviour |
|---|---|
| All | Scales with its container. |

## Motion

None for the uploaded image. The mockup keeps its own motion.

## Accessibility

Decorative: `alt=""`, `draggable={false}`. The card's text names the product.

## Content

None.

## Usage

- **Do:** use it wherever a product needs one cover picture.
- **Don't:** use it to show the client's own photos in a product; use `ProductMockup` with `items`.

## Known gaps

- Only the first uploaded image is used.
- No load fade or error state, unlike `CroppedImage`.
