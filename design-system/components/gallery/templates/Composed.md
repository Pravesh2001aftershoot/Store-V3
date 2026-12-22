# Composed

The seven gallery cover layouts that place the photo on a solid backdrop, plus `Pic`, the cropped photo frame they use.

| | |
|---|---|
| Source | `src/gallery/templates/cover/Composed.jsx` (`export default Composed`, `export function Pic`, `export const fluid`). Presets in `src/gallery/templates/cover/config.js` (`COMPOSED_TEMPLATES`, `SURFACES`, `SHAPES`, `PHOTO_SIZE`) |
| Used in | `Cover` (any `layout.composition` other than `overlay`); `CoverEditor` template cards (`ComposedThumb`, rendered `still` at 1200 × 900px and scaled into a 4:3 card). `fluid` is also used by `Cover` |
| Built on | framer-motion `motion`, `Button`, react-router `Link`, `PhotographerLink`, CSS size containers (`cqw` / `cqh`) |

## Anatomy

1. **Root**: `absolute inset-0 overflow-hidden`, `container-type: size`, backdrop colour and ink from `SURFACES`, `--mx` / `--my` margins.
2. **Photo** (`Pic`): one, or three in Triptych.
3. **Title**: `<h1>`, light (300) uppercase, line height 0.95.
4. **Eyebrow** (optional): the date and photo count.
5. **Subtitle** (optional, off by default on composed templates).
6. **Logo** (unless `layout.logo` is `hidden`): `BrandLogo` on the backdrop's tone (the brand kit's dark logo on a light backdrop, its light logo on Ink) × the kit's cover size.
7. **CTAs** (`Ctas`): primary and secondary `Button`s in the backdrop's colours. Framed shows a thin line button instead when both are off.

The "Edit cover" and "Print store" actions are drawn by `Cover`, not here.

## API

### `Composed`

| Prop | Type | Default | What it does |
|---|---|---|---|
| `gallery` | object | | `client` (title fallback), `logo`, `studio`, `photographer`. |
| `slots` | photo[] | | Slot 0 is the main photo. Triptych uses slots 0–2. |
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

Common settings on every cover: title size, logo, margins, eyebrow, subtitle, buttons, store link.

### Layouts

| Composition | Layout | Photo size Small / Medium / Large | Title base (cqw at M) | Flip |
|---|---|---|---|---|
| `banner` | Column: full-width photo on top, then a row with the text block (title, eyebrow, subtitle, CTAs) and the logo. Gap `clamp(14px, 2.4cqw, 32px)`. Below a 576px cover (`@xl`) the CTAs leave the text block and sit under the row at the full cover width, pinned to the bottom margin (`mt-auto`) when space is left under the text. | Photo height 56 / 70 / 80% | 3.6 | Text right-aligned on the right, logo on the left |
| `split` | Column below a 768px cover (photo on top, `order-first`); row from `@3xl`: text panel then photo. Text panel: logo and eyebrow (right-aligned) at the top, title, subtitle and CTAs at the bottom (`justify-between`). | Photo share 40 / 50 / 62% (height in column, width in row) | 6.6 | Photo on the left (`@3xl:flex-row-reverse`) |
| `frame` | Logo centred at the top; photo centred; title, eyebrow and subtitle centred on top of the photo in white with `mix-blend-difference`; CTAs centred at the bottom. | Photo height 50 / 64 / 76 cqh, at most `min(84cqw, 100cqw - 2 × --mx)` wide | 4.6, tracking `0.32em` | — |
| `strip` | Column-reverse below 768px (panel under the photo); row from `@3xl`: panel then photo. Panel centred: logo at top, then title, eyebrow, subtitle, CTAs. From `@3xl` the title runs vertically (`writing-mode: vertical-rl`, rotated 180°, reads bottom to top). | Panel width 38 / 30 / 22% (smaller photo = wider panel) | 6.0 | Photo on the left |
| `triptych` | Centred column: header row (title, eyebrow, subtitle left; logo right), a 3-column photo grid (gap `clamp(4px, 1cqw, 14px)`), then CTAs left. Below a 576px cover (`@xl`) the photos stack in one column (10px gap, centred), each as wide as the column but no wider than lets all three fit in the height under the title. | Row width 0.70 / 0.84 / 0.96 × (`100cqw - 2 × --mx`), capped so three photos of the shape fit under the title | 3.6 | — |
| `corner` | Photo in the top corner with the eyebrow under it; logo in the opposite top corner; title, subtitle and CTAs in the opposite bottom corner. | Photo height 40 / 55 / 68 cqh, at most `max(46cqw, min(72cqw, 300px))` wide | 7.4 | Photo top-left, text bottom-right |
| `stacked` (also the `default` case) | Centred column: title and eyebrow (side by side from `@xl` with a 1px divider, stacked below), subtitle, photo, CTAs, logo at the bottom. Gap `clamp(12px, 3cqh, 28px)`. | Photo height 46 / 58 / 68 cqh, at most 80cqw wide | 2.4, weight 400, tracking `0.26em` | — |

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
| Auto (default) | The photo's own `w / h` (2:3 when unknown). Hint: "Follows the photo’s own orientation" | Framed, Triptych, Corner print, Stacked |
| Portrait | 2 / 3 | same |
| Square | 1 | same |
| Landscape | 3 / 2 | same |

Banner, Split and Side title crop the photo to their own frame and ignore the shape.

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

- `PAD` = `var(--my) var(--mx)`. `BAR` = `max(72px, var(--my))`: the top room kept clear for Edit cover and Print store in Framed, Corner print and Stacked.
- `framed(h, r, maxW)` = `width: min(maxW, h·r cqh)`, `aspect-ratio: r`: a photo `h`cqh tall at ratio `r`, never wider than `maxW`.
- Banner: text row gap 24px (`gap-6`), text stack gap `clamp(6px, 1cqw, 14px)`, CTAs `mt-2` (8px), logo `pt-2`.
- Split: text panel `gap-6`; logo row `gap-4`; title stack gap `clamp(8px, 1.2cqw, 16px)`.
- Framed: overlaid text gap `clamp(10px, 3cqh, 32px)`; CTAs `padding-bottom: max(16px, --my × 0.6)`; line button `px-3 py-1`.
- Side title: panel `gap-5` (20px), inner gap `clamp(10px, 2cqh, 22px)`.
- Triptych: column gap `clamp(14px, 2.4cqw, 32px)`, header gap 16px, title stack gap `clamp(6px, 1cqw, 12px)`. Row width `min((100cqw - 2·--mx) × w, (100cqh - 2·--my - 6rem - head) × 3r)`, with `head` = `3.6 × k × 1.1 cqw`.
- Corner print: photo stack gap `clamp(8px, 1.4cqw, 16px)`; logo padding `max(20px, --my) --mx`; title stack gap `clamp(8px, 1.2cqw, 16px)`.
- Stacked: title row gap `clamp(16px, 3cqw, 36px)` × 8px; divider 1px wide, `clamp(28px, 3.4cqw, 44px)` tall, 30% opacity.
- CTAs: `gap-3` (12px); `flex flex-wrap` aligned to the layout's side (row) or `inline-grid` (stack).
- `Pic`: `relative overflow-hidden bg-scrim-10`; image `absolute inset-0 object-cover`.

## Responsive behaviour

Everything is sized against the cover itself (`cqw`, `cqh`, `@` variants on the size container), so the editor preview and the template thumbnails match the real cover.

| Width | Behaviour |
|---|---|
| Phone (< 640) | Side title's text block spans the panel width so its CTAs fill it. Banner's CTAs span the full cover width, under the text and logo row, and stay at the bottom when space is left. Triptych stacks its three photos vertically, scaled to fit the height. Split and Side title stack (below a 768px cover). Stacked puts the eyebrow under the title (below 576px). Below a 576px cover the CTA row is full width with each button `flex-1`: side by side in `row`, a full-width one-column grid in `stack` (primary on top). Titles hit their `clamp()` floor. |
| Tablet (640–1023) | Split and Side title go side by side from a 768px cover. Stacked's title and eyebrow share a row from 576px. |
| Desktop (≥ 1024) | Sizes grow with the cover up to their 1280px caps. |

Phone rules (CLAUDE.md): no bottom fixed CTA (the buttons are content). In `row` mode the two buttons share a row instead of stacking. No dropdowns.

## Motion

| What moves | Property | Duration | Easing | Trigger |
|---|---|---|---|---|
| `Up` pieces | `opacity 0 → 1`, `y 16 → 0` | 0.9s | `[0.22, 1, 0.36, 1]`, delay 0.25s + own delay | Mount |
| Logo / title / eyebrow / subtitle / Framed line | as above | 0.9s | delays 0.30 / 0.35 / 0.45 / 0.53 / 0.75s | Mount |
| CTA row | `opacity`, `y 16 → 0` | 0.9s | app curve, delay 0.6s | Mount |
| `Pic` image | `scale 1.06 → 1`, `opacity 0 → 1` | 1.4s | app curve, `delay` (Triptych 0 / 0.08 / 0.16s) | Mount, or new `photo.src` (keyed) |
| Framed line button | opacity | 150ms | Tailwind default | Hover |

Composed covers have no scroll parallax or scroll fade (the full-bleed cover has both).

## Accessibility

- The title is an `<h1>`. Photos are decorative (`alt=""`, `draggable={false}`). The logo's `alt` is the studio name.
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

- `SURFACES` backdrops and inks (`#ebebea`, `#2f2f2f`, `#eee7dc`, `#3a3128`, `#fbfbfa`, `#1f1f1f`, `#141414`, `#f1f1f1`) are hard-coded and outside the palette.
- Eyebrow, subtitle and title sizes are `clamp()` values, not type tokens; line height is only set on the title (0.95).
- Stacked at Small can render the title at 10.1px on a narrow cover, below the smallest type token (10px tokens are labels).
- Entrance timings differ from the full-bleed cover (1.4s / 1.06 zoom vs 1.6s / 1.08) and composed covers have no parallax.
- The Framed line button has no focus style, and its text alternative relies on `aria-label` only.
- The secondary CTA restyles `Button` through `className` instead of a variant.
- Thumbnails render at 1200px wide in `CoverEditor` while footer and heading thumbnails (`FitThumb`) use 1280px.
