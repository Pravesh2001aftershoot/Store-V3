# ProductScene

A lab's product photo (WHCC) with the client's own photos painted into it. The sample photo in the lab's shot is replaced by the client's photo and crop, in an opening re-cut to the print's ratio.

| | |
|---|---|
| Source | `src/components/ProductScene.jsx` (`export default ProductScene`, `export slotWindow`) |
| Data | `src/data/vendorScenes.js` (`VENDOR_SCENES`, `vendorScenes(product, variant)`); images in `public/vendor/whcc/` |
| Used in | `ProductMockup`, for products listed in `VENDOR_SCENES` (Framed Print), so every place that shows the mockup shows the scene: Product page carousel, `ProductCard` / `ProductImage`, cart and order thumbnails, Builder, Quick buy, package pages, Home |
| Built on | SVG (`<svg preserveAspectRatio="xMidYMid slice">`, `<image>`, `<clipPath>`), framer-motion `motion.image` / `motion.rect`, `clampCrop` / `coverBase` from `src/lib/crop.js`, `getPhoto` from `src/data/gallery.js` |

## Anatomy

1. **Plate**: the lab's photo with the sample photo painted out (the mat filled in from the mat around it). Covers the box, cropping its sides or top and bottom.
2. **Slot** (one per photo the shot holds): the area inside the frame (`mat`), the sample photo's opening (`photo`) and, where something stands in front, a `clip`.
3. **Opening**: a clip rectangle the client's photo shows through.
4. **Photo**: the client's photo, placed by its stored crop.
5. **Cut edge**: a 3px `rgba(0,0,0,.16)` line round the opening and a 4px `rgba(0,0,0,.10)` band along its top (the mat's bevel shadow). With no mat, 6px and 10px (the frame's lip). A bare print (`print` slot) has a 2px `rgba(0,0,0,.08)` paper edge instead.
6. **Over** (scenes with `over`): a transparent PNG drawn above the photos, e.g. the thumb holding the print (`{size}-hand.png`).

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `scene` | scene | required | One scene from `VENDOR_SCENES`: `{ id, label, src, w, h, slots: [{ mat, photo, clip?, print? }], over?, turn? }`, boxes as `[x0, y0, x1, y1]` in the image's pixels. `print` slots always fill `mat`; `over` is `{ src, box }`; `turn` turns the shot 90° for a landscape print. |
| `photos` | `[{ photoId, crop? }]` | `[]` | One per slot; a slot with no photo of its own takes the first. |
| `aspect` | number | `0.8` | The print's width / height (`cellAspect`). The opening is re-cut to it. In a `turn` scene, above 1 the whole shot turns 90° clockwise and the photo is drawn upright, landscape, on the turned sheet. |
| `mat` | boolean | `true` | `false` fills the whole area inside the frame with the photo. |
| `filter` | string | | A CSS filter on the photos (a tone option, `TONE_FILTER`). |
| `className` | string | | Merged onto the `<svg>` (`absolute inset-0 h-full w-full`). |

## Opening

With a mat, the opening keeps the narrowest margin the sample photo had (`m`, the least of its four margins to `mat`). It is as large as fits in the mat less `m` on every side, at `aspect`, and keeps the sample's offset from the mat's centre (mats are cut with a heavier bottom). With no mat, the opening is the whole `mat` box and the photo is cropped to that box's ratio.

| Scene | `mat` box | Sample opening | Opening at 4:5 | At 2:3 |
|---|---|---|---|---|
| Natural (`natural.jpg`, 870 × 870) | 215,181 → 648,728 | 279,255 → 587,644 (4:5) | 311 × 389 | 283 × 425 |
| Walnut (`walnut.jpg`, 870 × 870) | 185,243 → 671,719 | 251,297 → 608,655 (1:1) | 294 × 368 | 245 × 368 |

## Variants

| Scene | Slots | Use for |
|---|---|---|
| `natural`, `walnut` | 1 | The main shot for the chosen Frame (`main['natural-oak']`, `main.walnut`) |
| `pair` | 2: Walnut in front, Natural behind (clipped at x 595, where the Walnut frame ends) | Product page slide 3 |
| `corner`, `back` | 0 (plain lab photos, 1000 × 1000) | Product page slides 4 and 5 |
| `size-8x10`, `size-11x14`, `size-16x20`, `size-20x30` (`sizes[sizeId]`, WHCC's size pictures, 1024 × 1024) | 1 `print` slot on the sheet (8 × 10: 282,272 → 743,848; 11 × 14: 266,363 → 748,976; 16 × 20: 154,96 → 865,984; 20 × 30: 232,157 → 799,1005), `over` the thumb, `turn` | Product page slide 2: the print held in a hand, to scale |

## States

| State | Trigger | What changes |
|---|---|---|
| Default | | The plate with the photos in their openings. |
| Scene change | New `scene.src` (Frame choice) | The plates cross-fade. |
| Ratio or mat change | New `aspect` or `mat` | The opening and photo move and re-size. |
| Turned | `turn` scene and `aspect` > 1 | The shot (plate, photo, thumb) turns 90° clockwise, so the hand comes in from the left; the photo stays upright. No transition. |
| Crop | `photos[i].crop` | The photo moves inside the opening (same maths as `CroppedImage`). |
| Loading | Images loading | Nothing shows until each image loads; the caller's background (`surface-2`) shows through. |
| Hover, focus, pressed, selected, disabled, error, empty | | Not handled. |

## Motion

| What moves | Property | Duration | Easing | Trigger |
|---|---|---|---|---|
| Plate | opacity 0 → 1, the old one → 0 (`AnimatePresence`, no entrance on first render) | 400ms | default | `scene.src` changes |
| Opening, cut edge, photo | `x`, `y`, `width`, `height` attributes (`attrX` / `attrY`) | 600ms | `[0.22, 1, 0.36, 1]` | `aspect`, `mat`, crop or scene changes |

## Accessibility

- `role="img"` with `aria-label` set to the scene's label ("Natural frame", "Walnut and Natural frames", "Frame corners up close", "The back, with hanging wire", "16 × 20" print in a hand").

## Usage

- **Do:** reach it through `ProductMockup`, which picks the scene from the variant and falls back to the CSS mockup.
- **Do:** add a product by putting clean plates in `public/vendor/<lab>/` and its slots in `VENDOR_SCENES`.
- **Don't:** use a lab shot whose sample photo is in perspective; slots are flat rectangles.

## Known gaps

- Only white mats exist in the shots: a mat choice with a black or cream look shows white.
- The frame in the shot keeps its shape whatever the size: only the opening changes, and "no mat" crops the photo to the shot's frame.
- Plates were made by hand from WHCC's downloads (sample photo painted out, sparkle watermark removed, the thumb cut out by its warm skin tone); there's no script in the repo for them.
- The size pictures are to scale against the hand, not against each other: WHCC shot them at different distances, so the 20 × 30" sheet fills less of the frame than the 16 × 20" (its hand is smaller).
- Only Framed Print's four sizes have a size picture; WHCC has 56 more in its `OptionImages/size` folder.
- Shadows on the cut edge are raw `rgba` values, like `ProductMockup`'s.
