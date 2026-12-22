# Composed

The fifteen gallery cover layouts that place the photos on a solid backdrop, plus `Pic`, the cropped photo frame they use.

| | |
|---|---|
| Source | `src/gallery/templates/cover/Composed.jsx` (`export default Composed`, `export function Pic`, `export const fluid`). Presets in `src/gallery/templates/cover/config.js` (`COMPOSED_TEMPLATES`, `SURFACES`, `SHAPES`, `PHOTO_SIZE`) |
| Used in | `Cover` (any `layout.composition` other than `overlay`); `CoverEditor` template cards (`ComposedThumb`, rendered `still` at 1200 × 900px and scaled into a 4:3 card). `fluid` is also used by `Cover` |
| Built on | framer-motion `motion`, `Button`, react-router `Link`, `PhotographerLink`, CSS size containers (`cqw` / `cqh`) |

## Anatomy

1. **Root**: `absolute inset-0 overflow-hidden`, `container-type: size`, backdrop colour and ink from `SURFACES`, `--mx` / `--my` margins.
2. **Photos** (`Pic`): one, or several in the multi-photo layouts (Porthole, Title card 2; Triptych, Masthead, Feature, Column, Spread, Journal 3; Collage, Binder 4; Contact sheet, Lookbook, Atelier 5; Index 6).
3. **Title**: `<h1>`, light (300) uppercase, line height 0.95.
4. **Eyebrow** (optional): the date and photo count.
5. **Subtitle** (optional, off by default on composed templates).
6. **Logo** (unless `layout.logo` is `hidden`): `BrandLogo` on the backdrop's tone (the brand kit's dark logo on a light backdrop, its light logo on Ink) × the kit's cover size.
7. **CTAs** (`Ctas`): primary and secondary `Button`s in the backdrop's colours. With `fill` (Framed, Corner print) they span their container at every cover size; otherwise they keep their own width from a 576px cover. Framed shows a thin line button instead when both are off.

The "Edit cover" and "Print store" actions are drawn by `Cover`, not here.

## API

### `Composed`

| Prop | Type | Default | What it does |
|---|---|---|---|
| `gallery` | object | | `client` (title fallback), `logo`, `studio`, `photographer`. |
| `slots` | photo[] | | Slot 0 is the main photo. Multi-photo layouts use slots 0 to `COMPOSITIONS[kind].photos - 1` (at most `MAX_PHOTOS`, 5). A missing slot falls back to slot 0. |
| `config` | `{ layout, show, content }` | | Same shape as `Cover`. Uses `composition`, `surface`, `titleSize`, `photoSize`, `shape`, `flip`, `logo`, `ctaLayout`, `ctaSize`, `marginX`, `marginY`. |
| `still` | boolean | | Thumbnail mode: no motion, buttons render as `<span>`s, the photographer name isn't a link, and `Pic` uses `photo.thumb`. |
| `onEnter` | function | | Primary CTA and Framed's line button. |

### `Pic`

| Prop | Type | Default | What it does |
|---|---|---|---|
| `photo` | `{ src, thumb?, focus? }` | | `focus` `{ x, y }` in % sets `object-position`; `CENTER` (50 / 50) when missing. |
| `className` | string | | Added to the frame. |
| `style` | object | | Usually the frame's size (`height`, `width`, `aspectRatio`). |
| `still` | boolean | | No entrance motion; uses `photo.thumb ?? photo.src`. |
| `delay` | number (s) | 0 | Entrance delay. |

### `fluid(px)`

`clamp(min(16, px)px, px/12.8 cqw, px px)`: a margin set for a 1280px cover that shrinks with it. See `Cover.md` › Margins.

## Variants

### Templates (`COMPOSED_TEMPLATES`)

Every composed template starts from the full-bleed layout with `ctaSize: 'md'`, `marginX: 32`, `marginY: 32`, `surface: 'paper'`, `shape: 'auto'`, `photoSize: 'm'`, and shows the eyebrow and both CTAs but not the subtitle.

| Template (`id`) | `composition` | Preset changes | Settings it uses (beyond common) | Description in config |
|---|---|---|---|---|
| Banner (`banner`) | `banner` | — | photo size, background, flip | "Wide photo, title below" |
| Split (`split`) | `split` | `titleSize: 'l'` | photo size, background, flip | "Title beside a tall photo" |
| Framed (`framed`) | `frame` | — | photo size, background, shape | "Centered print, title across" |
| Side title (`strip`) | `strip` | `photoSize: 'l'` | photo size, background, flip | "Vertical title, big photo" |
| Triptych (`triptych`) | `triptych` | `shape: 'square'`, `marginX: 96` | photo size, background, shape | "Three photos in a row" |
| Corner print (`corner-print`) | `corner` | `titleSize: 'l'` | photo size, background, shape, flip | "Small print, oversized title" |
| Stacked (`stacked`) | `stacked` | `titleSize: 's'` | photo size, background, shape | "Title over a centered print" |
| Collage (`collage`) | `collage` | `surface: 'linen'` | photo size, background | "Scattered prints, title card on top" |
| Contact sheet (`contact-sheet`) | `filmstrip` | `surface: 'white'` | photo size, background, flip | "Bold title over a numbered strip" |
| Masthead (`masthead`) | `masthead` | `titleSize: 'l'`, `surface: 'white'` | photo size, background | "Title across the top, photo and two details" |
| Feature (`feature`) | `feature` | — | photo size, background, flip | "One large photo, two details" |
| Porthole (`porthole`) | `porthole` | `surface: 'ink'` | photo size, background, flip | "Round photo over a print, oversized title" |
| Column (`column`) | `column` | `shape: 'landscape'`, `surface: 'white'` | photo size, background, shape | "Three stacked photos, title either side" |
| Spread (`spread`) | `spread` | `surface: 'white'` | photo size, background, flip | "Two photos, a tall one, then the title" |
| Lookbook (`lookbook`) | `lookbook` | `surface: 'white'` | photo size, background, flip | "Half photo, four more and the title" |
| Index (`index`) | `index` | `surface: 'white'` | photo size, background | "Six numbered photos over a huge title" |
| Binder (`binder`) | `binder` | `shape: 'portrait'` | photo size, background, shape | "Four prints ringed together, quiet type" |
| Title card (`title-card`) | `titlecard` | `surface: 'linen'` | photo size, background | "Two photos, title on a card between them" |
| Margin (`margin`) | `margin` | `shape: 'portrait'`, `surface: 'white'` | photo size, background, shape, flip | "Ruled frame, one print, title beside it" |
| Journal (`journal`) | `journal` | `surface: 'linen'` | photo size, background, flip | "Serif title, three captioned photos" |
| Atelier (`atelier`) | `atelier` | — | photo size, background | "Italic title over an edge-to-edge row" |

The last eight are editorial, multi-photo layouts taken from magazine and lookbook covers: scattered prints under a title card (Collage), a numbered contact strip (Contact sheet), a split masthead over a photo grid (Masthead), a feature spread (Feature), a round crop over a print (Porthole) a colour-trend column (Column), and two portfolio spreads (Spread, Lookbook). The six after them come from editorial portfolio pages and set the title in the collection-heading fonts (`font()` from `set-header/config.js`; `COMPOSITIONS[kind].type` records it for Match cover): a numbered index over a huge title (Index, Geist 600), ringed prints (Binder, Geist Mono), a ruled title card over two photos (Title card, Cormorant Garamond), a ruled frame with a vertical side rail (Margin), a journal page (Journal) and a studio page with an italic serif title over a photo row (Atelier).

Common settings on every cover: title size, logo, margins, eyebrow, subtitle, buttons, store link.

### Layouts

| Composition | Layout | Photo size Small / Medium / Large | Title base (cqw at M) | Flip |
|---|---|---|---|---|
| `banner` | Column: full-width photo on top, then a row with the text block (title, eyebrow, subtitle, CTAs) and the logo. Gap `clamp(14px, 2.4cqw, 32px)`. Below a 576px cover (`@xl`) the CTAs leave the text block and sit under the row at the full cover width, pinned to the bottom margin (`mt-auto`) when space is left under the text. | Photo height 56 / 70 / 80% | 3.6 | Text right-aligned on the right, logo on the left |
| `split` | Column below a 768px cover (photo on top, `order-first`); row from `@3xl`: text panel then photo. Text panel: logo and eyebrow (right-aligned) at the top, title, subtitle and CTAs at the bottom (`justify-between`). | Photo share 40 / 50 / 62% (height in column, width in row) | 6.6 | Photo on the left (`@3xl:flex-row-reverse`) |
| `frame` | Logo centred at the top; photo centred; title, eyebrow and subtitle centred on top of the photo in white with `mix-blend-difference`; CTAs at the bottom, filling the photo's width at every cover size (each button `flex-1`), so they line up with its edges. | Photo height 50 / 64 / 76 cqh, at most `min(84cqw, 100cqw - 2 × --mx)` wide | 4.6, tracking `0.32em` | — |
| `strip` | Column-reverse below 768px (panel under the photo); row from `@3xl`: panel then photo. Panel centred: logo at top, then title, eyebrow, subtitle, CTAs. From `@3xl` the title runs vertically (`writing-mode: vertical-rl`, rotated 180°, reads bottom to top). | Panel width 38 / 30 / 22% (smaller photo = wider panel) | 6.0 | Photo on the left |
| `triptych` | Centred column: header row (title, eyebrow, subtitle left; logo right), a 3-column photo grid (gap `clamp(4px, 1cqw, 14px)`), then CTAs left. Below a 576px cover (`@xl`) the photos stack in one column (10px gap, centred), each as wide as the column but no wider than lets all three fit in the height under the title. | Row width 0.70 / 0.84 / 0.96 × (`100cqw - 2 × --mx`), capped so three photos of the shape fit under the title | 3.6 | — |
| `corner` | Photo in the top corner with the eyebrow under it; logo in the opposite top corner; title, subtitle and CTAs in the opposite bottom corner; the CTAs fill the title block's width at every cover size (each button `flex-1`). | Photo height 40 / 55 / 68 cqh, at most `max(46cqw, min(72cqw, 300px))` wide | 7.4 | Photo top-left, text bottom-right |
| `stacked` (also the `default` case) | Centred column: title and eyebrow (side by side from `@xl` with a 1px divider, stacked below), subtitle, photo, CTAs, logo at the bottom. Gap `clamp(12px, 3cqh, 28px)`. | Photo height 46 / 58 / 68 cqh, at most 80cqw wide | 2.4, weight 400, tracking `0.26em` | — |

| `collage` | Four prints (`PRINTS`: slot order top left −6°, top right 5°, bottom left 4°, bottom right −4°; at 5–10% from the sides, 5–18% from the top or bottom), each a 4:5 `Pic` in a `static-white` mat (`clamp(4px, 0.7cqw, 10px)`) with `shadow-xl`. Logo top left. A title card centred on top: the backdrop's colour, `shadow-2xl`, `min(86cqw, max(40cqw, 420px))` wide, padding `clamp(24px, 4cqw, 56px)`, holding the eyebrow (uppercase, tracking `0.16em`), title, subtitle and CTAs, centred. | Print width `(100cqw + 100cqh) × 0.12 / 0.15 / 0.18` (the average side, so prints read the same on wide and tall covers) | 4.2 | — |
| `filmstrip` | Logo top left. Column from `BAR`: title (weight 600, line height 0.9), eyebrow and subtitle at the top; a strip of five frames running edge to edge (no side margin, gap `clamp(4px, 0.6cqw, 8px)`), each with its number (`01`–`05`, `clamp(10px, 0.9cqw, 12px)`, 70% opacity) above its right edge; CTAs at the bottom. Below a 576px cover only frames 1–3 show and the strip is 14cqh taller. | Strip height 34 / 44 / 54 cqh | 6.4 | Title, logo and CTAs on the right |
| `masthead` | Centred column: logo at the top (left below 576px, clear of the Edit / Print store buttons); the title split into two halves by words (`halves()`), weight 600, line height 0.9, first half at the left edge and second at the right (`justify-between`; if they don't fit on one line the second wraps to the right edge; a one-word title is centred); a photo grid: main photo spanning two rows beside two details (`2fr / 1fr`), or below 576px the main photo over the two details side by side (`2fr / 1fr` rows); eyebrow (italic), subtitle and CTAs centred under it. | Title and grid width 64 / 82 / 100% (100% below 576px) | 6.6 | — |
| `feature` | Column below a 768px cover; row from `@3xl`. Text panel: logo, then title, eyebrow, subtitle and CTAs at the top; two detail photos side by side at the bottom (`42%` of the height in a row, the rest of the height in a column). The large photo fills the other side (`order-first`, 42% tall, in a column). Gap `clamp(12px, 2cqw, 28px)`. | Large photo width 44 / 54 / 64% (in a row) | 5.2 | Large photo on the left |
| `porthole` | Column: logo and eyebrow at the top; a round photo (slot 0) centred in the space left, with a 2:3 print (slot 1, 41% of the group wide, 4% above it) set behind it on the side away from the title; title (with a closing rule `1.1em × 0.05em`) and subtitle at the bottom left, CTAs bottom right (under the title below 576px). | Group width `min(d × 1.22 cqh, 88cqw)` with d 44 / 56 / 64; circle 82% of it | 7.4 | Title bottom right, logo top right, print on the left |
| `column` | Logo top left. Three photos stacked in a centred column (gap `clamp(4px, 0.8cqh, 10px)`); the title split in two halves (`halves()`) and set vertically either side, hugging the column: the first reads bottom to top ending at its foot on the left, the second reads top to bottom from its head on the right. The full title is an `sr-only` `<h1>`. Eyebrow, subtitle and CTAs centred at the bottom. | Photo height 16 / 20 / 24 cqh each, at most 56cqw wide (`framed`) | 7.0, weight 300, line height 0.9 | — |

| `spread` | Logo in a top row (`min-h-10`, level with the Edit / Print store buttons; right-aligned when flipped). From a 768px cover a 3-column grid, two rows: slots 1 and 2 stacked in the first column, slot 0 spanning both rows in the second, then a text column with the title, subtitle, eyebrow and CTAs aligned to its foot (`justify-end`, 4–16px inset from the photos). Below 768px a 2-column grid: slot 0 across the top (`2fr`), slots 1 and 2 side by side (`1fr`), the text under them. Gap `clamp(6px, 1.2cqw, 16px)`. | Columns `1fr / {1 · 1.3 · 1.6}fr / 0.75fr` (the tall photo's share) | 2.8 | Text column on the left, the two stacked photos on the right |
| `index` | Logo row (`min-h-10`), then six photos in a grid (`grid-cols-6` from a 576px cover, `grid-cols-3` in two rows below), each `--h` tall (S 30 · M 38 · L 46 `cqh`; × 0.55 below 576px) with its number `01`–`06` (9–11px, 60% opacity) and its collection name (10–13px, uppercase, truncated) under it. At the foot: eyebrow and subtitle on the left, CTAs on the right (stacked under them below 576px), then the title, Geist 600, `leading-[0.84]`, tracking −0.02em. Padding `max(20px, --my) --mx --my`; gap `clamp(12px, 2.4cqh, 28px)`. |
| `binder` | Top-left block in Geist Mono (`max-w-[50%]` from 576px): logo, title, subtitle (uppercase). Four prints centred in the space left: `bg-static-white` mat (`clamp(3px, 0.5cqw, 8px)`), `shadow-lg`, tilts −1.2° · 0.8° · −0.6° · 1.4°. Row width `min((100cqw − 2·--mx) × w, 50cqh × 4r)` (w: S 0.66 · M 0.8 · L 0.94); column gap `--gap` = `clamp(14px, 1.8cqw, 26px)`. Two rings join each pair of neighbours at 28% and 72% of the height: `clamp(24px, 3cqw, 40px)` × `clamp(6px, 0.8cqw, 10px)`, `rounded-full border-2 border-current`, 60% opacity, centred on the gap. Below 576px: 2 × 2, width `min(100%, 44cqh × r)`, rings only within a row. Foot row: eyebrow (mono, uppercase) left, CTAs right. |
| `titlecard` | Slot 0 and slot 1 edge to edge: side by side from a 768px cover (slot 0 takes S 40 · M 50 · L 60%), stacked below (slot 0 on top). A card centred over the seam (padding `BAR --mx --my` around it): width `min(100%, max(44cqw, 440px))`, padding `clamp(28px, 4cqw, 56px)`, the backdrop colour, `shadow-2xl`, an inset rule (`border border-current`, 30% opacity, inset `clamp(6px, 0.7cqw, 10px)`). Inside, centred: logo, title (Cormorant Garamond 400, tracking 0.12em), eyebrow, subtitle (`max-w-[42ch]`), CTAs. |
| `margin` | A ruled frame (`border-current/25`): an 80px top band with the logo centred (left below 576px), then a side rail `clamp(36px, 4.4cqw, 60px)` wide with the eyebrow at the top and `gallery.photographer` at the foot, both vertical (`writing-mode: vertical-rl`, rotated 180°), Cormorant Garamond, uppercase, tracking 0.16em. The rest centres slot 0 (`min(100%, h × r cqh)` wide; h S 46 · M 58 · L 70, 18 less below 768px) with the text block beside its foot from 768px (`w-[min(30cqw,360px)]`) or under it below: title (Cormorant Garamond 400, tracking 0.06em), subtitle (italic), CTAs. Flip moves the rail to the right and the text to the left of the photo. |
| `journal` | A grid: from 768px two columns (the photo column takes S 50 · M 58 · L 66%), title top-left (Cormorant Garamond 300), the text block at the foot of that column (logo, eyebrow in tracked uppercase, subtitle, CTAs) and three photos along the bottom of the other. Each photo is headed `/ {collection}` (semibold) and `01 / 03` (70% opacity), both 9–12px uppercase, tracking 0.2em; square from 768px, 2:3 below. Below 768px: title, photos, then the text block at the foot. Flip swaps the columns (title right-aligned) and moves the Edit / Print store buttons to the left. |
| `atelier` | Logo top-left. A centred column (padding `BAR --mx clamp(12px, 2.4cqh, 28px)`): the title (Cormorant Garamond 300, italic, as typed, 70% opacity), eyebrow, subtitle; a thin "+" (40% opacity); CTAs. Then five photos edge to edge (`grid-cols-5`; the first three below 576px), each `--h` tall (S 36 · M 44 · L 52 `cqh`, 8 less below 576px) and headed by its collection (10–13px, medium, uppercase) and an italic serif "No. n" (50% opacity). |
| `lookbook` | Row from a 768px cover: slot 0 fills one side edge to edge (no margin); the other side is a centred panel (padding `max(56px, --my) --mx --my`) with the logo in its top-left corner, a 2×2 grid of square photos (slots 1–4, gap `clamp(6px, 1cqw, 14px)`), then the title, subtitle, eyebrow and CTAs, centred. Below 768px slot 0 is 38% of the height across the top and the panel fills the rest. | Photo width 42 / 50 / 58% (in a row). Grid width `min(76%, 40cqh)` from 768px, `min(100%, 26cqh)` below | 3.4 | Photo on the right |

Framed and Stacked offset their wide tracking with a matching negative right margin so the title stays centred.

### Backgrounds (`SURFACES`)

| Surface | Background | Ink | Dark | Logo | Primary CTA | Secondary CTA |
|---|---|---|---|---|---|---|
| Paper (default) | `#ebebea` | `#2f2f2f` | no | black at 85% | `default` (`primary` #181818) | `border-scrim-20`, ink text, `hover:bg-scrim-5` |
| Linen | `#eee7dc` | `#3a3128` | no | black at 85% | `default` | as Paper |
| White | `#fbfbfa` | `#1f1f1f` | no | black at 85% | `default` | as Paper |
| Ink | `#141414` | `#f1f1f1` | yes | white at 85% (`invert`) | `light` (white) | `border-static-white-35`, white text, `hover:bg-static-white-10` |

All backdrop and ink colours are hard-coded hex values, not tokens.

### Photo shapes (`SHAPES`)

| Shape | Ratio (w ÷ h) | Used by |
|---|---|---|
| Auto (default) | The photo's own `w / h` (2:3 when unknown). Hint: "Follows the photo’s own orientation" | Framed, Triptych, Corner print, Stacked, Column |
| Portrait | 2 / 3 | same |
| Square | 1 | same |
| Landscape | 3 / 2 | same |

Banner, Split, Side title, Collage (4:5 prints), Contact sheet, Masthead, Feature and Porthole (circle and 2:3 print) crop the photos to their own frames and ignore the shape. So do Spread, Lookbook, Index, Title card, Journal (square, 2:3 on phones) and Atelier. Binder and Margin follow the shape.

## Sizes

### Title

`fs(base × k)` = `clamp(base·k·5.6 px, base·k cqw, base·k·12.8 px)`, with `k` 0.75 / 1 / 1.3 for Small / Medium / Large. The cap is the title's size on a 1280px cover.

| Composition | S (`s`) | M (`m`) | L (`l`) |
|---|---|---|---|
| Banner, Triptych | `clamp(15.1px, 2.70cqw, 34.6px)` | `clamp(20.2px, 3.60cqw, 46.1px)` | `clamp(26.2px, 4.68cqw, 59.9px)` |
| Split | `clamp(27.7px, 4.95cqw, 63.4px)` | `clamp(37.0px, 6.60cqw, 84.5px)` | `clamp(48.0px, 8.58cqw, 109.8px)` |
| Framed | `clamp(19.3px, 3.45cqw, 44.2px)` | `clamp(25.8px, 4.60cqw, 58.9px)` | `clamp(33.5px, 5.98cqw, 76.5px)` |
| Side title | `clamp(25.2px, 4.50cqw, 57.6px)` | `clamp(33.6px, 6.00cqw, 76.8px)` | `clamp(43.7px, 7.80cqw, 99.8px)` |
| Corner print | `clamp(31.1px, 5.55cqw, 71.0px)` | `clamp(41.4px, 7.40cqw, 94.7px)` | `clamp(53.9px, 9.62cqw, 123.1px)` |
| Stacked | `clamp(10.1px, 1.80cqw, 23.0px)` | `clamp(13.4px, 2.40cqw, 30.7px)` | `clamp(17.5px, 3.12cqw, 39.9px)` |
| Collage | `clamp(17.6px, 3.15cqw, 40.3px)` | `clamp(23.5px, 4.20cqw, 53.8px)` | `clamp(30.6px, 5.46cqw, 69.9px)` |
| Contact sheet | `clamp(26.9px, 4.80cqw, 61.4px)` | `clamp(35.8px, 6.40cqw, 81.9px)` | `clamp(46.6px, 8.32cqw, 106.5px)` |
| Masthead | as Split | | |
| Feature | `clamp(21.8px, 3.90cqw, 49.9px)` | `clamp(29.1px, 5.20cqw, 66.6px)` | `clamp(37.9px, 6.76cqw, 86.5px)` |
| Porthole | as Corner print | | |
| Spread | `clamp(15.7px, 2.80cqw, 35.8px)` at M (S `2.10cqw`, L `3.64cqw`) | | |
| Lookbook | `clamp(19.0px, 3.40cqw, 43.5px)` at M (S `2.55cqw`, L `4.42cqw`) | | |
| Index | `clamp(44px, 11cqw, 190px)` at M (× 0.75 S, × 1.3 L) | | |
| Binder | `clamp(10.6px, 1.90cqw, 24.3px)` at M | | |
| Title card | `clamp(17.9px, 3.20cqw, 41.0px)` at M | | |
| Margin | `clamp(16.8px, 3.00cqw, 38.4px)` at M | | |
| Journal | `clamp(40.3px, 7.20cqw, 92.2px)` at M | | |
| Atelier | `clamp(47.0px, 8.40cqw, 107.5px)` at M | | |
| Column (each half) | `clamp(29.4px, 5.25cqw, 67.2px)` | `clamp(39.2px, 7.00cqw, 89.6px)` | `clamp(51.0px, 9.10cqw, 116.5px)` |

XS: — (not defined).

### Other text

| Piece | Size | Other |
|---|---|---|
| Eyebrow | `clamp(12px, 1.15cqw, 15px)` | `tracking-[0.04em]`, 75% opacity |
| Eyebrow (Framed) | `clamp(13px, 1.6cqw, 22px)` | `tracking-[0.12em]`, white, `mix-blend-difference` |
| Eyebrow (Stacked) | `clamp(13px, 1.4cqw, 18px)` | 90% opacity |
| Subtitle | `clamp(13px, 1.25cqw, 16px)` | 70% opacity (100% in Framed) |
| Logo | height `clamp(18px, 2.4cqw, 30px)`; `clamp(16px, 2cqw, 26px)` in Banner, Triptych, Stacked | `brightness-0`, 85% opacity |

### Buttons

| Scale | Prop value | Height | Type token |
|---|---|---|---|
| XS / S | — | — | — |
| M | `md` "Regular" (composed default) | 40px | `14-M` |
| L | `lg` "Large" | 48px | `16-M` |

## States

| State | Trigger | What changes |
|---|---|---|
| Default | | As in Variants. |
| Hover: primary CTA | Pointer over | `default`: `#181818 → #303030` (`primary-hover`). `light`: `static-white → static-white-90`. |
| Hover: secondary CTA | Pointer over | Light backdrops `→ scrim-5`; Ink `→ static-white-10`; arrow slides. |
| Hover: Framed line button | Pointer over | Opacity 50% → 100%. |
| Hover: photographer name | Pointer over | Underline (`PhotographerLink`). |
| Focus-visible | Keyboard | CTAs use the Button ring. The Framed line button has no focus style. |
| Pressed | `:active` | CTAs scale to 0.98. |
| Still (thumbnail) | `still` | No entrance motion. Buttons are `<span>`s with Button styling (no nested buttons in the card). The line button becomes a plain line. The thumbnail wrapper is `inert`. |
| No CTAs | Both CTAs off | `Ctas` renders nothing. Framed shows a 1px line, `clamp(20px, 5cqh, 40px)` tall, as a "View gallery" button at 50% opacity. |
| Empty pieces | Off or empty | Eyebrow and subtitle are left out; the logo is left out when `hidden` (Split and Side title keep an empty `<span>` so `justify-between` still works). |
| Missing photo | Image fails to load | `Pic` shows its `bg-scrim-10` frame. |
| Template switch | `composition` changes | `Cover` keys `Composed` on the composition, so the whole layout remounts and replays its entrance. |

## Spacing and layout

- `PAD` = `var(--my) var(--mx)`. `BAR` = `max(72px, var(--my))`: the top room kept clear for Edit cover and Print store in Framed, Corner print, Stacked, Contact sheet and Column. Collage, Contact sheet, Porthole and Column put the logo in the top corner at `max(20px, --my) --mx`, level with those buttons.
- `framed(h, r, maxW)` = `width: min(maxW, h·r cqh)`, `aspect-ratio: r`: a photo `h`cqh tall at ratio `r`, never wider than `maxW`.
- Banner: text row gap 24px (`gap-6`), text stack gap `clamp(6px, 1cqw, 14px)`, CTAs `mt-2` (8px), logo `pt-2`.
- Split: text panel `gap-6`; logo row `gap-4`; title stack gap `clamp(8px, 1.2cqw, 16px)`.
- Framed: overlaid text gap `clamp(10px, 3cqh, 32px)`; CTAs `padding-bottom: max(16px, --my × 0.6)`; line button `px-3 py-1`.
- Side title: panel `gap-5` (20px), inner gap `clamp(10px, 2cqh, 22px)`.
- Triptych: column gap `clamp(14px, 2.4cqw, 32px)`, header gap 16px, title stack gap `clamp(6px, 1cqw, 12px)`. Row width `min((100cqw - 2·--mx) × w, (100cqh - 2·--my - 6rem - head) × 3r)`, with `head` = `3.6 × k × 1.1 cqw`.
- Corner print: photo stack gap `clamp(8px, 1.4cqw, 16px)`; logo padding `max(20px, --my) --mx`; title stack gap `clamp(8px, 1.2cqw, 16px)`.
- Collage: card stack gap `clamp(8px, 1.4cqw, 16px)`, CTAs `mt-2`.
- Contact sheet: column gap `clamp(16px, 3cqh, 32px)`; title stack gap `clamp(6px, 1cqw, 12px)`; number to frame 6px.
- Masthead: column gap `clamp(10px, 2cqh, 24px)`; title words `gap-x-[0.4em]`; grid gap `clamp(6px, 1cqw, 14px)`; footer gap `clamp(8px, 1.4cqh, 14px)`.
- Feature: text stack gap `clamp(6px, 1cqw, 14px)`, logo `mb-[clamp(4px,2cqh,24px)]`; detail gap `clamp(6px, 1cqw, 14px)`.
- Porthole: column gap `clamp(12px, 2cqh, 24px)`; logo-to-eyebrow 8px; bottom row gap `clamp(10px, 1.6cqw, 20px)`.
- Spread: top row to grid `clamp(10px, 1.6cqw, 20px)`; text stack gap `clamp(6px, 1cqw, 12px)`, CTAs `mt-2`.
- Lookbook: panel gap `clamp(12px, 2.4cqh, 28px)`; text stack gap `clamp(6px, 1cqw, 12px)`.
- Column: words to photos `clamp(8px, 1.6cqw, 24px)`; footer gap `clamp(6px, 1.2cqh, 12px)`.
- Stacked: title row gap `clamp(16px, 3cqw, 36px)` × 8px; divider 1px wide, `clamp(28px, 3.4cqw, 44px)` tall, 30% opacity.
- CTAs: `gap-3` (12px); `flex flex-wrap` aligned to the layout's side (row) or `inline-grid` (stack). With `fill`: `flex w-full` (row) or `grid w-full` (stack), each button `flex-1`.
- `Pic`: `relative overflow-hidden bg-scrim-10`; image `absolute inset-0 object-cover`.

## Responsive behaviour

Everything is sized against the cover itself (`cqw`, `cqh`, `@` variants on the size container), so the editor preview and the template thumbnails match the real cover.

| Width | Behaviour |
|---|---|
| Phone (< 640) | Side title's text block spans the panel width so its CTAs fill it. Banner's CTAs span the full cover width, under the text and logo row, and stay at the bottom when space is left. Triptych stacks its three photos vertically, scaled to fit the height. Contact sheet shows three frames instead of five, in a taller strip. Masthead moves the two details under the main photo and the logo to the left. Feature stacks the large photo, the text and the two details. Index shows its six photos in two rows of three. Binder lays its prints two by two. Title card stacks its photos with the card over the seam. Margin puts the title and CTAs under the print. Journal shows the title, the three photos (2:3) and then the text. Atelier shows three photos. Porthole moves its CTAs under the title. Collage's prints overlap behind the title card. Column keeps its vertical title, with photos up to 56cqw wide. Spread puts the tall photo across the top, the two others side by side under it and the text below. Lookbook puts its photo across the top 38% and shrinks the grid of four to fit the height. Split and Side title stack (below a 768px cover). Stacked puts the eyebrow under the title (below 576px). Below a 576px cover the CTA row is full width with each button `flex-1`: side by side in `row`, a full-width one-column grid in `stack` (primary on top). Titles hit their `clamp()` floor. |
| Tablet (640–1023) | Split, Side title, Feature, Spread, Lookbook, Title card, Margin and Journal go side by side from a 768px cover; Index and Atelier show all their photos from 576px. Contact sheet shows all five frames and Masthead puts the details beside the main photo from a 576px cover. Stacked's title and eyebrow share a row from 576px. |
| Desktop (≥ 1024) | Sizes grow with the cover up to their 1280px caps. |

Phone rules (CLAUDE.md): no bottom fixed CTA (the buttons are content). In `row` mode the two buttons share a row instead of stacking. No dropdowns.

## Motion

| What moves | Property | Duration | Easing | Trigger |
|---|---|---|---|---|
| `Up` pieces | `opacity 0 → 1`, `y 16 → 0` | 0.9s | `[0.22, 1, 0.36, 1]`, delay 0.25s + own delay | Mount |
| Logo / title / eyebrow / subtitle / Framed line | as above | 0.9s | delays 0.30 / 0.35 / 0.45 / 0.53 / 0.75s | Mount |
| CTA row | `opacity`, `y 16 → 0` | 0.9s | app curve, delay 0.6s | Mount |
| `Pic` image | `scale 1.06 → 1`, `opacity 0 → 1` | 1.4s | app curve, `delay` (Triptych, Feature, Masthead, Collage, Column 0 / 0.08 / 0.16 (/ 0.24)s; Contact sheet 0.06s apart; Porthole's print 0.1s) | Mount, or new `photo.src` (keyed) |
| Framed line button | opacity | 150ms | Tailwind default | Hover |

Composed covers have no scroll parallax or scroll fade (the full-bleed cover has both).

## Accessibility

- The title is an `<h1>` (Column: an `sr-only` `<h1>` with the whole title; the two vertical halves are `aria-hidden`). Photos are decorative (`alt=""`, `draggable={false}`). The logo's `alt` is the studio name.
- Framed's line button has `aria-label="View gallery"`.
- In thumbnails (`still`) there are no links or buttons, and the card wrapper is `inert`.
- `mix-blend-difference` keeps the Framed title readable over both backdrop and photo, but its contrast depends on the photo.

## Content

Same words as `Cover` (see `Cover.md` › Content). The title is uppercased by CSS; the stored text keeps its case.

## Usage

- **Do:** use Auto shape unless a layout needs a fixed crop; set the photo's focal point.
- **Do:** use Ink when the photo is light, so the print stands off the backdrop.
- **Don't:** size anything inside a composed cover in `px` or viewport units; use `cqw` / `cqh` so thumbnails and previews stay true.
- **Don't:** add new backdrops as more hex values; they should become tokens first.

## Known gaps

- Collage uses Tailwind's `shadow-xl` / `shadow-2xl` (not tokens) for the prints and title card.
- Column's vertical halves can be taller than the photo column on long titles; the row grows to fit.

- `SURFACES` backdrops and inks (`#ebebea`, `#2f2f2f`, `#eee7dc`, `#3a3128`, `#fbfbfa`, `#1f1f1f`, `#141414`, `#f1f1f1`) are hard-coded and outside the palette.
- Eyebrow, subtitle and title sizes are `clamp()` values, not type tokens; line height is only set on the title (0.95).
- Stacked at Small can render the title at 10.1px on a narrow cover, below the smallest type token (10px tokens are labels).
- Entrance timings differ from the full-bleed cover (1.4s / 1.06 zoom vs 1.6s / 1.08) and composed covers have no parallax.
- The Framed line button has no focus style, and its text alternative relies on `aria-label` only.
- The secondary CTA restyles `Button` through `className` instead of a variant.
- Thumbnails render at 1200px wide in `CoverEditor` while footer and heading thumbnails (`FitThumb`) use 1280px.
