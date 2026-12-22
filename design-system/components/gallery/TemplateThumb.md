# TemplateThumb

A gallery template drawn as a small page — cover, a collection heading and the grid — so a template can be told apart at a glance.

| | |
|---|---|
| Source | `src/photographer-dashboard/templates/TemplateThumb.jsx` (default export); helpers in `templates/summary.js` |
| Used in | Dashboard › Templates (card previews, details dialog); Design › Gallery info › Template |
| Built on | `TemplateCard` (it goes inside one), the cover and collection-heading configs (`SURFACES`, `font`) |

## Anatomy

1. **Page**: a 3:4 `rounded-[10px]` box on `surface-1`.
2. **Cover** (34% of the height): full bleed is a photo with a `scrim-60` fade and the title in `static-white`; composed covers sit on their backdrop colour with the title, flipped when the template flips: one photo for banner, split, side title, framed, corner print and stacked; a row of up to four square photos for the multi-photo covers (`COMPOSITIONS[kind].photos > 1`: triptych, collage, contact sheet, masthead, feature, porthole, column, spread, lookbook).
3. **Heading sample**: "Ceremony" in `11-SB type-0`, in the template's heading font, weight and case, centred when its heading template is.
4. **Grid**: two rows of photos filling the rest of the page, 8px in from the sides and bottom; 4, 3 or 2 columns for small, medium and large; gap 0 / 2 / 5px for none / thin / airy; 3px corners when rounded.

The footer isn't drawn, so the grid ends the page. The details dialog lists the footer by name.

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `data` | `{ cover, grid, sections, footer }` | required | The template's four parts; `footer` isn't drawn (`dataOf(template)` in `src/data/galleryTemplates.js`). |
| `className` | string | — | Layout only (width). |

## States

Not interactive: `aria-hidden`, no hover, focus or selected state. The `TemplateCard` around it supplies those (ring, ✓ badge).

## Tokens

The page chrome uses only `surface-1`, `type-0`, `scrim-60` and `static-white`. The cover's backdrop colour comes from the template's data: its hex swatches (`paper`, `linen`, `white`, `ink`).
