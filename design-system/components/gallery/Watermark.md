# Watermark

The brand kit's watermark drawn over a photo: text or an image, placed on a 3 × 3 grid, with size, opacity, rotation and flips.

| | |
|---|---|
| Source | `src/components/Watermark.jsx` (`export default Watermark`); settings in `src/data/brandKits.js` (`WATERMARK_DEFAULT`) |
| Used in | `Photo` (grid tiles, `where="grid"`), `Lightbox` (over the open photo, `where="view"`) |
| Built on | `useBrandKit()`, container query units (`cqw`) so it scales with the photo |

## Anatomy

1. **Frame**: `absolute inset-0` over the photo, `pointer-events-none`, clipped, `container-type: inline-size`.
2. **Mark**: the kit's text (500 weight; white with a 1px soft shadow, or black) or its image.

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `where` | `'grid' \| 'view'` | | Where it is drawn. Nothing shows unless the kit's Show on switch for it is on. |
| `studio` | string | the studio's name | The text used when the kit's text is empty. |
| `className`, `style` | | | The Lightbox passes the photo's measured box as `style` so the mark sits on the photo, not the black around it. |

The parent must be `relative`. Everything else comes from the kit's `watermark`:

| Setting | Range | Effect |
|---|---|---|
| `on` | | Off draws nothing. A kit starts with it off. |
| `kind` | `text` · `image` | An image watermark with no image draws nothing. |
| `size` | 5–80 % | Width of the mark as a share of the photo's width (text is sized to span about that much). |
| `opacity` | 5–100 % | |
| `rotation` | −180–180° | `rotate()` on the mark. |
| `flipH`, `flipV` | | `scale(-1, 1)` / `scale(1, -1)` on each mark. |
| `position` | 9 cells | `top-left` … `bottom-right`. |
| `margin` | 0–15 % | Padding from the photo's edge. |
| `grid`, `view` | | Show on the photo grid, and in the full-size view. |

## States

None: it is display only. Downloads are watermarked by Settings › Downloads › Watermark web-size downloads, which uses this mark in production (the prototype doesn't render the download file).

## Tokens

`static-white` / `static-black` text. No component tokens.
