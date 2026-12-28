# ProductMockup

A product preview with the client's own photos and crops, reacting to the chosen options. A product with lab photos (Framed Print → WHCC Wooden Frames) shows the lab's shot with the photo painted in ([ProductScene](ProductScene.md)); every other product is drawn in CSS: a frame, canvas, metal panel, album, print, acrylic block or file stack.

| | |
|---|---|
| Source | `src/components/ProductMockup.jsx` (`export default ProductMockup`) |
| Used in | 17 render sites: `QuickBuy.jsx` (5: 84px product rows, 5:4 previews), `Builder.jsx` (3, square), `Product.jsx` (3: main preview with `zoom`, the lab-shot carousel with `shot`, 64px thumbnail), `PackageDetail.jsx` (2), `Home.jsx` (2), `LineThumb`, `PackageCollage`, `ProductImage` |
| Built on | `ProductScene` + `vendorScenes` from `src/data/vendorScenes.js` (lab shots), `CroppedImage`, framer-motion `motion.div`, `looksOf` / `MAT_HEX` / `SHEEN` / `TONE_FILTER` / `isSolid` from `src/lib/looks.js`, `cellAspect` / `defaultVariant` / `defaultOrientation` / `getOption` / `getValue` from `src/lib/pricing.js`, `getPhoto` / `gallery` from `src/data/gallery.js`, container queries (`@container`) |

## Anatomy

1. **Scene**: a 4:5 box. The `.wall` gradient behind physical products, `surface-2` (#f6f6f6) behind digital ones.
2. **Table** (some styles): a band across the bottom 30% for products that stand on a surface.
3. **Zoom layer**: scales the whole piece for the product page's detail view.
4. **Layout layer**: animates size and position when the variant changes.
5. **Piece**: the product, drawn by `product.style` (see Variants), holding one or more `CroppedImage`s.
6. **File pill** (digital only): names the chosen file version.

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `product` | product | required | Decides the style (`style`, `category`, `digital`, `mode`) and options. |
| `variant` | object | `defaultVariant(product)` | Chosen option values, for example `{ size: '11x14', frame: 'natural-oak', mat: 'white' }`. |
| `items` | `[{ photoId, crop?, orientation? }]` | Per-product default photos (`DEFAULT_PHOTOS`, else `p1043`) | The client's photos and crops. The first one sets the orientation. |
| `scene` | boolean | `true` | Draws the wall, table and file pill, and lets a product with lab shots show them. `false` leaves the background to the caller and always draws in CSS (QuickBuy file rows, the dashboard's store page picker). |
| `shot` | `'size' \| 'pair' \| 'corner' \| 'back'` | | A product with lab shots: one of its other shots in place of the main one (the Product page carousel's slides 2–5). `'size'` is the print held in a hand at the chosen size (falls back to the main shot when that size has no picture). Ignored for other products. |
| `zoom` | number | `1` | Scales the piece around 30% / 30%. `Product.jsx` passes `2.1` in the Detail view. |
| `className` | string | | Merged onto the scene. Callers change the aspect (`aspect-square`, `aspect-[5/4]`, `aspect-[4/3] md:aspect-[5/4]`, `md:aspect-[5/5]`, `!aspect-auto h-full`), width and radius. |

## Variants

**Lab scene** (`vendorScenes(product, variant)` finds one: the product is in `VENDOR_SCENES` and the chosen value of its scene option has a shot). Framed Print's Frame picks the shot: Natural → `natural.jpg`, Walnut → `walnut.jpg` (WHCC Wooden Frames). The shot covers the box on `surface-2`; the first photo sits in an opening re-cut to the print's ratio (`cellAspect`), and Mat "No mat" fills the frame with it. Tone options filter the photo. A Frame choice with no shot (one the photographer adds) is drawn in CSS. See [ProductScene](ProductScene.md).

Physical pieces are sized as a percentage of the scene's width: 70% for landscape prints (aspect > 1.05), 50% for portrait (< 0.95), 58% for square, times a size factor from 0.82 (smallest size) to 1.0 (largest).

What options change (from `looksOf`):

- **Colour** (`frame`, `edge`, `cover` swatches, or any option with look `color`): paints the frame, canvas edge or album cover with the value's `hex`.
- **Mat** (`mat`, `border`, or look `mat`): white `#fbfaf7`, cream `#efe8d8`, black `#1f1f1f`.
- **Tone** (look `tone`): a CSS filter on the photo. B&W `grayscale(1) contrast(1.05)`, Sepia `sepia(0.75) contrast(0.95)`, Warm `sepia(0.25) saturate(1.15) hue-rotate(-6deg)`, Cool `saturate(0.9) hue-rotate(10deg) brightness(1.03)`.
- **Sheen** (`finish`, or look `finish`): a white diagonal glare over the photo at 0 (matte), 0.12 (satin) or 0.38 (gloss) opacity.

| Variant | Background | Text / icon | Border | Shadow | Use for |
|---|---|---|---|---|---|
| `frame` | Frame colour from the swatch (Desk Frame: Black Oak `#1d1d1d`, Natural Oak `#c8a679`, White Ash `#efece6`, Walnut `#5a3a25`; Framed Print, when drawn in CSS: Natural `#dcc7a6`, Walnut `#7a573f`); `#1d1d1d` when the product has no colour option. Frame width 4.2% padding (6% for `desk-gifts`). Mat adds 11% padding in the mat colour. | — | Inset 1px `rgba(255,255,255,.12)`; inner inset `1px 2px 4px rgba(0,0,0,.25)`; with a mat, a 1px `rgba(0,0,0,.06)` line round the photo | `0 30px 50px -18px rgba(0,0,0,.45)`, `0 2px 4px rgba(0,0,0,.12)` | Framed Print, Desk Frame (on a table), custom "Framed" |
| `canvas` | Photo only; edge drawn as a solid offset shadow: Mirror `#8a847c`, White `#ededeb`, Black `#232323`, or a solid colour from an added option | — | none | Edge `5px 5px 0` (0.75" Gallery) or `9px 9px 0` (1.5" Thick) + `0 34px 50px -16px rgba(0,0,0,.4)` | Gallery Canvas, custom "Canvas" |
| `metal` | Photo, `rounded-[2px]`; glare gradient at 118° (sheen, then 0 at 38% and 70%, then sheen ÷ 3), gloss 0.38 by default, satin 0.12 | — | `0 0 0 1px rgba(255,255,255,.4)` | `0 40px 60px -20px rgba(0,0,0,.45)` | Metal Print, custom "Metal / flat panel" |
| `triptych` | Three portrait panels, each 28% wide in an 84% row with 3% gaps; frame colour (`#1d1d1d` without a colour option) at 5% padding; mat 9% | — | Inner inset `1px 2px 4px rgba(0,0,0,.25)` | `0 24px 40px -16px rgba(0,0,0,.45)` per panel | Framed Triptych. Missing photos are filled from the defaults. |
| `album` | Square cover, 60% wide × size factor. Cover colour from the swatch (Charcoal Linen `#3b3b3b`, the first value, Sand Linen `#d6ccbb`, Ivory Leather `#efe8dc`, Black Leather `#151515`); `#d6ccbb` when there's no solid colour. Linen texture overlay at 40%. Photo window 46% wide, 18% from the top, `static-white-90` with 2% padding. | Client name, uppercase, `4.2cqw`, `font-medium`, `0.3em` tracking, 11% from the bottom: `static-white-60` on Charcoal and Black, `scrim-35` otherwise | Photo window inset `0 1px 3px rgba(0,0,0,.3)` | Page edges: stacked offsets `#fbfbfa` / `#dcdad6` / `#d6d4cf` / `#f7f6f3` / `#cfcdc8` at 2–9px, + `0 40px 50px -18px rgba(0,0,0,.45)`. Spine shade: left 7%, `scrim-35 → scrim-5 → transparent`. | Heirloom Album (on a table) |
| `photobook` | As `album`. "Photo wrap" cover: `#ddd` behind a full-cover photo, no texture or name. "Linen" cover: the album treatment at `#d6ccbb`. | As `album` (Linen only) | As `album` | As `album` | Layflat Photo Book, custom "Book cover" (on a table) |
| `print` | Two loose prints: the second photo behind (moved 14% right, 6% up, turned 7°), the first in front (turned −2°). White border option adds 5% padding in the mat colour. | — | none | Back `0 14px 30px -12px rgba(0,0,0,.35)`; front `0 20px 36px -12px rgba(0,0,0,.4)` | Fine Art Print, custom "Loose print" (on a table) |
| `acrylic` | Glass block: `static-white-80 → static-white-35 → static-white-60` gradient with `backdrop-blur`, 5% padding (7% for 1" thickness), `rounded-[6px]`; photo `rounded-[2px]`; glare at 120°, `static-white-60 → 0` by 35% | — | 1px white border; inset 1px `rgba(255,255,255,.9)` | `0 30px 40px -18px rgba(0,0,0,.4)`, inset `0 -6px 12px rgba(0,0,0,.06)` | Acrylic Block (on a table) |
| Default (`plain` or any other style) | The photo alone, with a 7% mat if one is set | — | none | none | Custom "Photo only" |
| Digital (`digital: true`) | `surface-2` scene. Up to three photos as white cards (`rounded-[4px]`, `p-[2.5%]`), uncropped at their own aspect, 62% wide (landscape) or 44% (portrait), fanned 7° and 14% apart | File pill: `11-SB` (11/12, 600) uppercase `type-1` (#474747) on `surface-1-90` (#ffffff at 90%) with `backdrop-blur` | none | Cards `0 24px 40px -16px rgba(0,0,0,.4)`, `0 1px 2px rgba(0,0,0,.12)`; pill `shadow-sm` | Digital Download (`style: 'digital'`), Whole Gallery Download (`style: 'digital-gallery'`) |

**Table** (`scene` and style `album`, `photobook`, `acrylic` or `print`, or category `desk-gifts`): a bottom 30% band, `#e8e6e2 → #e1dfda` with a `rgba(255,255,255,.8)` 1px top highlight; the piece is lifted by 8% bottom padding.

**Wall** (`.wall`): `radial-gradient(120% 80% at 50% 30%, #ffffff 0%, #f3f3f2 55%, #ebeae8 100%)`.

## Sizes

The scene is fluid: `w-full` at 4:5 unless the caller changes the aspect. Real sizes in use:

| Scale | Prop value | Height | Padding (x / y) | Gap | Type token | Icon | Radius |
|---|---|---|---|---|---|---|---|
| XS | `LineThumb` in `OrderSummary` | 56px square | 0 | — | — | — | Caller's (`rounded-xl`) |
| S | QuickBuy rows `w-[84px] aspect-square`; `LineThumb` 80–128px; Product thumbnail 64px | 64–128px square | 0 | — | — | — | `rounded-lg` / `rounded-xl` |
| M | QuickBuy previews `aspect-[5/4]`; Builder and PackageDetail `aspect-square`; `PackageCollage` cells | Width of the panel or grid cell | 0 | — | File pill from 180px wide | — | `rounded-xl` or none |
| L | Product page main preview (4:5, `md:aspect-[5/5]`); Home hero cards | Column width | 0 | — | File pill | — | Caller's |

Inside the piece, all sizes are percentages, so it looks the same at every size. The album name is `4.2cqw` (4.2% of the cover's width).

## States

| State | Trigger | What changes |
|---|---|---|
| Default | | Piece in the default or given variant with the default or given photos. |
| Variant change | New `variant` | Piece resizes and recolours; the layout layer animates the size change. Digital cards re-fan. Lab scene: a new Frame cross-fades the shot; size, orientation and mat move and re-cut the opening. |
| Zoomed | `zoom` > 1 | Piece scales up around 30% / 30% (Product page Detail view, 2.1×). |
| No scene | `scene={false}` | No wall, table or file pill; the caller sets the background. |
| Narrow | Digital scene under 180px wide | File pill hidden (`@[180px]:block`). |
| Loading | Photos loading | Each photo shows `surface-3` and fades in over 500ms (from `CroppedImage`). |
| Hover, focus, pressed, selected, disabled, error, empty | | Not handled. Callers add hover zooms (cards) and selection rings (thumbnails). With no `items` it never looks empty: it uses the default photos. |

## Spacing and layout

- Scene: `relative aspect-[4/5] w-full overflow-hidden`. Tone and sheen are set as CSS variables (`--photo-filter`, `--photo-sheen`) on the scene and applied to each photo with `[filter:var(--photo-filter)]` and an `::after` overlay.
- Zoom layer: `absolute inset-0 flex items-center justify-center`, `transform-origin: 30% 30%`.
- Layout layer: `flex w-full items-center justify-center`.
- File pill: `absolute bottom-[6%] left-1/2 -translate-x-1/2`, `rounded-full px-2.5 py-1` (10 / 4px), one line.

## Responsive behaviour

| Width | Behaviour |
|---|---|
| All | Scales with its container. Callers change the aspect per breakpoint (`md:aspect-[5/5]` on the Product page, `aspect-[4/3] md:aspect-[5/4]` on Home). The file pill responds to the scene's own width, not the viewport. |

## Motion

| What moves | Property | Duration | Easing / spring | Trigger |
|---|---|---|---|---|
| Zoom layer | scale to `zoom` | 800ms | `[0.22, 1, 0.36, 1]` | `zoom` changes |
| Layout layer | size and position (`layout`) | 600ms | App curve | Variant or photo changes |
| Lab shot | opacity cross-fade | 400ms | default | Frame changes (lab scene) |
| Lab opening and photo | `x`, `y`, `width`, `height` | 600ms | App curve | Size, orientation, mat or crop changes (lab scene) |
| Digital cards | rotate, `x` | 500ms | App curve | Number of photos changes (`initial={false}`, so no entrance) |
| Photos | opacity 0 → 1 | 500ms | CSS default | Image load (from `CroppedImage`) |

## Accessibility

- Decorative. Every image is `alt=""` and not draggable; the scene has no role or label (a lab scene is `role="img"` named after the shot, e.g. "Natural frame"). Callers name the product in nearby text.
- The album's client name and the file pill are real text and are read out.

## Content

- Album and linen book covers: `gallery.client` ("Lexie & Taylor"), uppercase.
- File pill: "{res} · JPG" plus " · Watermarked" for watermarked files; "Whole gallery · {res}" for the whole gallery. `{res}` is the long edge ("3,600px") or "Original". Examples: "Original · JPG", "3,600px · JPG", "Whole gallery · Original".

## Usage

- **Do:** pass `items` with crops whenever the client has chosen photos, so the preview matches the order.
- **Do:** set the aspect and radius with `className`; the piece re-centres in any box.
- **Do:** use `scene={false}` when the mockup sits on a card that already has a background.
- **Don't:** use it for a photographer's uploaded product photos; use `ProductImage`.

## Known gaps

- Only Framed Print has lab shots so far. Its CSS frame (scene off, or a Frame choice the photographer adds) is the only place the drawn frame still shows for it.

- Many hard-coded colours: frame fallback `#1d1d1d`, canvas edges `#8a847c` / `#ededeb` / `#232323`, album fallback `#d6ccbb`, photo-wrap `#ddd`, page edges, table `#e8e6e2` / `#e1dfda`, and every shadow. They imitate materials, but none are tokens.
- The Mirror canvas edge is a fixed `#8a847c`, though the code comment says it shows the photo's average tone.
- Album text colour switches only for two exact hexes (`#3b3b3b`, `#151515`), so a dark cover added by a photographer gets dark text.
- `triptych` panels are a fixed 28% wide and ignore the size factor.
- In `print` without a border, the paper colour is set but not visible.
- Every photo loads at full size (`hi`), even in 56px cart thumbnails.
- DesignSystem.md gives the whole-gallery pill as "Whole gallery · JPG"; the code shows "Whole gallery · {res}" ("Whole gallery · Original").
- The album name uses `4.2cqw` and `0.3em` tracking, outside the type scale.
