# TemplateThumb

A gallery template drawn as a small page — cover, a collection heading, the grid and the footer — so a template can be told apart at a glance.

| | |
|---|---|
| Source | `src/photographer-dashboard/templates/TemplateThumb.jsx` (default export); helpers in `templates/summary.js` |
| Used in | Dashboard › Templates (card previews, details dialog); Design › Gallery info › Template |
| Built on | `TemplateCard` (it goes inside one), the cover, footer and collection-heading configs (`SURFACES`, `font`) |

## Anatomy

1. **Page**: a 3:4 `rounded-[10px]` box on `surface-1`.
2. **Cover** (34% of the height): full bleed is a photo with a `scrim-60` fade and the title in `static-white`; composed covers (banner, split, side title, framed, corner print, stacked, triptych) sit on their backdrop colour with a photo and the title, flipped when the template flips.
3. **Heading sample**: "Ceremony" in `11-SB type-0`, in the template's heading font, weight and case, centred when its heading template is.
4. **Grid**: two rows of photos; 4, 3 or 2 columns for small, medium and large; gap 0 / 2 / 5px for none / thin / airy; 3px corners when rounded.
5. **Footer bar** (14%): the footer's background, with three short rounded lines drawn in `surface-1` on a dark footer and `type-0` otherwise.

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `data` | `{ cover, grid, sections, footer }` | required | The template's four parts (`dataOf(template)` in `src/data/galleryTemplates.js`). |
| `className` | string | — | Layout only (width). |

## States

Not interactive: `aria-hidden`, no hover, focus or selected state. The `TemplateCard` around it supplies those (ring, ✓ badge).

## Tokens

The page chrome uses only `surface-1`, `type-0`, `scrim-60` and `static-white`. The cover's and footer's backdrop colours come from the template's data: the cover's hex swatches (`paper`, `linen`, `white`, `ink`) and the footer's `surface-*` / `type-0` variables.
