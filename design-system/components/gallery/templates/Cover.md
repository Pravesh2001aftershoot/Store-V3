# Cover

The full-screen first screen of a client gallery: a full-bleed photo with text on top, or (through `Composed`) a photo placed on a solid backdrop.

| | |
|---|---|
| Source | `src/gallery/templates/cover/Cover.jsx` (`export default Cover`). Settings and presets in `src/gallery/templates/cover/config.js` |
| Used in | `CoverSection` (`src/gallery/templates/cover/CoverSection.jsx`), which `GalleryPage` renders at the top of `/g/:galleryId` |
| Built on | framer-motion (`useScroll`, `useTransform`, `motion`), `Button` (`light` and a custom outline), react-router `Link`, `PhotographerLink`, Phosphor `PencilSimple` / `Handbag`, `Composed` for every non-overlay cover |

## Anatomy

1. **Section**: `<section>`, `100svh` tall (at least 520px; from 1024px wide at most 62.5vw, a 16:10 screen, so a tall preview frame doesn't stretch it), `bg-type-0` (#181818) behind the photo, white text.
2. **Frame**: an absolutely placed `@container` box. Its `left` and `bottom` come from `inset`, so it shrinks beside or above the editor.
3. **Photo** (full bleed): `object-cover`, centred on `photo.focus` when set.
4. **Overlay** (full bleed): a gradient that is darkest where the text sits.
5. **Top bar**: a 3-column grid (`1fr auto 1fr`) holding the logo in its slot and the actions on the side away from the logo.
6. **Actions**: "Edit cover" pill (only with `onEdit` and not while `editing`) and the "Print store" link (when `show.storeLink`).
7. **Text block**: inline logo (optional), eyebrow, title (`<h1>`), subtitle, CTA row.
8. **CTA row**: primary `Button` (`light`, calls `onEnter`) and secondary `Button` (outline on white, links to `/store`, `slide` arrow). Sizes come from `layout.ctaSize` (`md` / `lg`) through `CTA_BUTTON_SIZE` (`xl` 40px / `2xl` 48px).

For any `layout.composition` other than `overlay`, parts 3–8 are replaced by `<Composed>` plus the actions pinned to the top (see `Composed.md`).

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `gallery` | object | | Uses `logo`, `studio` (logo alt), `client` (title fallback) and `photographer` (linked in the subtitle). |
| `photo` | `{ src, focus?, w?, h? }` | | The main photo for the full-bleed cover. `focus` is `{ x, y }` in %. |
| `slots` | photo[] | `[photo]` | Photos for composed covers (slot 0 main; up to 5 slots, see `COMPOSITIONS[kind].photos`). |
| `config` | `{ layout, show, content }` | | From `useCoverConfig()`. See Variants. |
| `inset` | `{ left, bottom }` | `{ left: 0, bottom: 0 }` | Shrinks the frame for the live preview beside or above the editor. |
| `editing` | boolean | | Hides "Edit cover" while the editor is open. |
| `onEnter` | function | | Primary CTA (and Framed's line button) click. `GalleryPage` scrolls to the grid. |
| `onEdit` | function | | Shows "Edit cover". Left out when the gallery is embedded in the dashboard preview. |

### `config.layout` (full bleed)

| Key | Values | Default |
|---|---|---|
| `composition` | `overlay` (this file) · `banner` · `split` · `frame` · `strip` · `triptych` · `corner` · `stacked` · `collage` · `filmstrip` · `masthead` · `feature` · `porthole` · `column` · `spread` · `lookbook` · `index` · `binder` · `titlecard` · `margin` · `journal` · `atelier` | `overlay` |
| `position` | 3×3: `top-left` … `bottom-right` | `bottom-center` |
| `align` | `left` · `center` · `right`. Set to the position's column when the position changes. | `center` |
| `logo` | `top-left` · `top-center` · `top-right` · `inline` · `hidden` | `top-left` |
| `titleSize` | `s` · `m` · `l` | `m` |
| `width` | `narrow` (520px) · `medium` (720px) · `wide` (960px) | `wide` |
| `ctaLayout` | `row` ("Side by side") · `stack` ("Stacked") | `row` |
| `ctaSize` | `md` ("Regular") · `lg` ("Large") | `lg` |
| `marginX` | 0 · 16 · 32 · 64 · 96 (px at a 1280px cover) | 32 |
| `marginY` | 0 · 16 · 32 · 64 · 120 | 64 |
| `overlay` | 0 ("None") · 25 ("Light") · 50 ("Medium") · 75 ("Strong") | 50 |

`show`: `eyebrow`, `subtitle`, `primaryCta`, `secondaryCta`, `storeLink`, all `true` by default. `content`: `eyebrow`, `title`, `subtitle`, `primaryCta`, `secondaryCta`; unedited fields fall back to the gallery's words (see Content).

Saved per gallery under `galleryKey(id, 'cover')` (`store-v3:gallery-cover` for the default gallery, `store-v3:gallery:<id>:cover` otherwise).

## Variants

The cover has one full-bleed template ("Full bleed") and fifteen composed templates. The composed ones are documented in `Composed.md`.

| Variant | Background | Text / icon | Border | Shadow | Use for |
|---|---|---|---|---|---|
| Full bleed (`overlay`) | Photo over `type-0` (#181818), plus the overlay gradient | White; eyebrow `static-white-80`, subtitle `static-white-80` | none | none | The default cover. Photo fills the screen, text on top. |
| Composed (any other `composition`) | A `SURFACES` backdrop (see `Composed.md`) | The backdrop's `ink` colour | none | none | Photo placed on a solid backdrop. |

### Overlay strength

`overlay(strength, vertical)` scales alphas by `strength / 50`, capped at 0.92.

| Text row | Gradient | Alpha at Medium (50) |
|---|---|---|
| Bottom | `linear-gradient(to bottom, far, 0.1·k at 45%, near)` | top 0.35, 45% 0.10, bottom 0.65 |
| Top | Same, `to top` | bottom 0.35, 45% 0.10, top 0.65 |
| Middle | `radial-gradient(120% 90% at 50% 50%, …)` | centre 0.45, edge 0.25 |

None (0) removes it. Light (25) halves the Medium alphas. Strong (75) multiplies them by 1.5 (the bottom stop caps at 0.92).

### Text position and alignment

- `position` places the block with `justify-*` (top / middle / bottom) and `items-*` (left / center / right).
- `align` sets `text-align` and the CTA row's `justify-*` inside the block.
- `width` caps the block at 520, 720 or 960px (`maxWidth`).

### Logo

| `layout.logo` | Where | Height |
|---|---|---|
| `top-left` / `top-center` / `top-right` | Top bar slot | 28px (`h-7`), 32px (`@3xl:h-8`) |
| `inline` | Above the eyebrow, 24px gap (`mb-6`) | 32px (`h-8`), 40px (`@3xl:h-10`) |
| `hidden` | Not drawn | — |

The logo is `BrandLogo` on a dark tone: the brand kit's light logo (or whichever image it has, recoloured white, or the white text logo), at the heights below × the kit's cover size (Small 0.75, Medium 1, Large 1.4). The actions take the side the logo isn't on: right, or left when the logo is `top-right`.

### Actions (top bar)

| Action | Full bleed | Composed |
|---|---|---|
| "Edit cover" | `Button` `glass` `lg` with PencilSimple; on phones an `IconButton` `glass` (36px) named "Edit cover" | `Button` `light` `lg`; on phones `IconButton` `photo` |
| "Print store" | `Button as={Link}` `glass` `lg` with Handbag, to `/store` | `Button` `light` `lg` |

`glass` is white at 10% with a blur and a 0.5px white-at-35% edge (20% on hover); `light` is solid white (90% on hover). Both come from the Foundations Button and IconButton, with their focus ring.

### Buttons

| Button | Variant | Classes |
|---|---|---|
| Primary ("View gallery") | `light` (white, `type-0` text) | `@max-xl:flex-1` |
| Secondary ("Shop prints") | Custom outline over `default` | `border border-static-white-35 bg-transparent text-static-white shadow-none hover:bg-static-white-10`, `arrow` |

## Sizes

### Title (`titleSize`, container queries on the frame)

| Scale | Prop value | < 576px | ≥ 576px (`@xl`) | ≥ 1024px (`@5xl`) |
|---|---|---|---|---|
| XS | — | — | — | — |
| S | `s` "Small" | `36-SB` (36/40) | `48-SB` (48/52) | `48-SB` |
| M | `m` "Medium" | `48-SB` (48/52) | `60-SB` (60/64, -3%) | `72-SB` (72/72, -3%) |
| L | `l` "Large" | `48-SB` | `72-SB` | `96-SB` (96/92, -4%) |

### Buttons (`ctaSize`)

The saved value stays `md` / `lg`; `CTA_BUTTON_SIZE` (`config.js`) maps it to a `Button` size.

| Saved value | Button size | Height | Padding x (text only) | Type token |
|---|---|---|---|---|
| `md` "Regular" | `xl` | 40px | 20px | `14-M` (14/20, 500) |
| `lg` "Large" (default) | `2xl` | 48px | 24px | `16-M` (16/20, 500) |

### Margins (`marginX`, `marginY`)

Each preset is set for a 1280px-wide cover and shrinks with it: `fluid(px)` = `clamp(min(16, px)px, px/12.8 cqw, px px)`.

| Preset | Value | Rendered |
|---|---|---|
| None | 0 | 0 |
| S | 16 | 16px |
| M | 32 | `clamp(16px, 2.50cqw, 32px)` |
| L | 64 | `clamp(16px, 5.00cqw, 64px)` |
| XL | 96 (X) / 120 (Y) | `clamp(16px, 7.50cqw, 96px)` / `clamp(16px, 9.38cqw, 120px)` |

They are set as `--mx` and `--my` on the text layer.

## States

| State | Trigger | What changes |
|---|---|---|
| Default | | As in Variants. |
| Hover: Edit cover | Pointer over | Photo cover `glass` fill `static-white-10 → static-white-20`; composed `light` `static-white → static-white-90`. |
| Hover: Print store | Pointer over | Same as Edit cover. |
| Hover: secondary CTA | Pointer over | Fill `→ static-white-10`, arrow slides (Button). |
| Hover: primary CTA | Pointer over | `light` Button: `static-white → static-white-90`. |
| Hover: photographer name | Pointer over (subtitle) | Underlined (`PhotographerLink`, 2px offset); `hover:text-static-white` on full bleed. |
| Focus-visible | Keyboard | CTAs: Button ring (2px `ring` #181818, 2px white offset). Edit cover and Print store use the same Button / IconButton ring. |
| Pressed | `:active` | CTAs scale to 0.98 (Button). |
| Editing | `editing` true | "Edit cover" is removed. The frame shrinks to `inset` (see `CoverSection`). The top bar still shows (it shows whenever `editing` is false, the logo is in the bar, or the store link is on). |
| Not editable | `onEdit` undefined | No "Edit cover". |
| Empty pieces | `show.*` off or the text is empty | The eyebrow, subtitle and each CTA are left out. The CTA row disappears with both. An empty title falls back to `gallery.client`. |
| Missing photo | `photo.src` fails | The `type-0` section background shows through the overlay. No placeholder. |
| Disabled / loading / selected / error | | Not built in. |

## Spacing and layout

- Section: `relative h-[100svh] min-h-[520px] overflow-hidden lg:h-[min(100svh,62.5vw)]`.
- Frame: `absolute right-0 top-0`, `left` and `bottom` from `inset`.
- Top bar: `absolute inset-x-0 top-0 z-10`, `py-5` (20px), side padding `max(16px, var(--mx))`, 12px column gap (`gap-3`).
- Text layer padding: sides `--mx`, bottom `--my`. Top is `calc(var(--my) + 72px)` for top positions with the bar, `72px` for middle positions with the bar, else `--my`.
- Text block: `flex w-full flex-col`, `maxWidth` 520 / 720 / 960px.
- Eyebrow `12-SB` (12/16, 600, +0.5%) uppercase, 16px below (`mb-4`).
- Title `max-w-full break-words`.
- Subtitle `16-R` (16/20, 400), 12px above (`mt-3`).
- CTA row 32px above (`mt-8`), 12px gap (`gap-3`); `flex flex-wrap` (row) or `inline-grid` (stack).
- Edit cover: `rounded-full px-3 py-2` (12 / 8px), 6px gap, `13-M` (13/20, 500), 16px icon. Below 640px: `p-2.5` (10px), icon only.
- Print store: `rounded-full px-3.5 py-2` (14 / 8px), 8px gap, `13-M`, 16px `Handbag`, `whitespace-nowrap`.

## Responsive behaviour

The type, CTA width and logo height follow the frame's width (container queries), not the window, so the preview beside the editor matches what a client sees at that width.

| Width | Behaviour |
|---|---|
| Phone (< 640) | Title `36-SB` / `48-SB`. Frame < 576px (`@max-xl`): the CTA row goes full width and each button is `flex-1`; `row` keeps both buttons side by side (wrapping when they don't fit), `stack` gives a full-width one-column grid, primary on top. "Edit cover" is icon only (viewport `max-sm`). Margins shrink to their 16px floor. |
| Tablet (640–1023) | Title steps up at a 576px frame. Logo grows at 768px (`@3xl`). CTAs size to content. |
| Desktop (≥ 1024) | Medium and Large titles step up again at a 1024px frame (`@5xl`). Margins reach their full value at a 1280px frame. |

Phone rules (CLAUDE.md): the cover's CTAs are content, not a screen's primary action, so there's no bottom fixed bar. In `row` mode the two CTAs share one row on phones instead of stacking (see Known gaps). There are no dropdowns.

## Motion

| What moves | Property | Duration | Easing | Trigger |
|---|---|---|---|---|
| Photo | `scale 1.08 → 1`, `opacity 0 → 1` | 1.6s | `[0.22, 1, 0.36, 1]` | Mount, or a new `photo.src` (keyed) |
| Photo | `y 0% → 18%` | scroll-linked | linear | `scrollYProgress 0 → 1`, offset `['start start', 'end start']` |
| Text layer | `opacity 1 → 0` | scroll-linked | linear | `scrollYProgress 0 → 0.6` |
| Text block | position (`layout="position"`) | 0.5s | app curve | Position, alignment or width change |
| Inline logo | `opacity 0 → 1`, `y 12 → 0` | 0.9s | app curve, delay 0.2s | Mount |
| Eyebrow | `opacity`, `y 12 → 0` | 0.9s | app curve, delay 0.3s | Mount |
| Title | `opacity`, `y 24 → 0` | 1s | app curve, delay 0.4s | Mount |
| Subtitle | `opacity`, `y 16 → 0` | 0.9s | app curve, delay 0.55s | Mount |
| CTA row | `opacity`, `y 16 → 0` | 0.9s | app curve, delay 0.7s | Mount |
| Frame | `left`, `bottom` | 550ms | `cubic-bezier(0.22,1,0.36,1)` | `inset` changes |
| Edit cover, Print store | colour | 150ms | Tailwind default (`transition`) | Hover |

## Accessibility

- `<section>` with no label. The title is the page's `<h1>`.
- The photo is decorative (`alt=""`). The logo uses the studio name as `alt`.
- "Edit cover" is a `<button>` with `aria-label="Edit cover"`, so it keeps its name when the label hides on phones.
- "Print store" and "Shop prints" are router links to `/store`. "View gallery" is a button.
- The photographer's name in the subtitle is `PhotographerLink`: a link to `/portfolio` with a `Tooltip` "View `<photographer>`’s portfolio".
- No `prefers-reduced-motion` handling.

## Content

| Piece | Default | Limit |
|---|---|---|
| Eyebrow | "{date} · {N} photos" | 40 |
| Title | The client name (`gallery.client`) | 40 |
| Subtitle | "Photographed by {photographer}" | 80 |
| Primary CTA | "View gallery" | 20 |
| Secondary CTA | "Shop prints" | 20 |
| Top bar | "Edit cover", "Print store" | — |

## Usage

- **Do:** keep the overlay on (Light or more) when the text sits on a busy part of the photo.
- **Do:** set `photo.focus` so the subject stays in view at every frame shape.
- **Do:** pass `inset` rather than resizing the section, so the preview stays a true container width.
- **Don't:** use viewport breakpoints for anything inside the frame; use `@` container variants.
- **Don't:** put the logo and the actions on the same side; the code already moves the actions.

## Known gaps

- "Edit cover" switches to icon only with the viewport `max-sm`, while everything else in the cover follows the container.
- Edit cover and Print store have no `focus-visible` style.
- On phones in `row` mode the two CTAs sit side by side (each `flex-1`), not stacked full width as CLAUDE.md asks; only `stack` stacks them.
- The secondary CTA restyles `Button` with `className` (`border-static-white-35`, `hover:bg-static-white-10`) instead of a variant.
- The Button focus ring is `#181818` with a white offset, which is hard to see on a dark photo.
- No reduced-motion support for the 1.6s zoom and the parallax.
- The top bar's 72px clearance is a hard-coded number, not tied to the bar's real height.
