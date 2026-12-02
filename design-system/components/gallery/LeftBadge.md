# LeftBadge

A small count of downloads left, pinned to the corner of a download button when the gallery has a download limit.

| | |
|---|---|
| Source | `src/gallery/components/Photo.jsx` (`export function LeftBadge`; companion `export const downloadLabel`) |
| Used in | `Photo` (tile Download button) and `Lightbox` (header Download button, `dark`) |
| Built on | A plain `<span>`; classes joined with a template string, not `cn()` |

## Anatomy

1. **Pill**: a 16px-tall rounded pill on the button's top-right corner.
2. **Count**: the number left, `0`, or `999+`.

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `left` | number or `null` / `undefined` | | Downloads left. `null` or `undefined` renders nothing (no limit). |
| `dark` | boolean | `false` | For buttons on a dark background: white pill, dark text. |

The parent button must be `relative`.

## Variants

| Variant | Background | Text / icon | Border | Shadow | Use for |
|---|---|---|---|---|---|
| Light (default) | `type-0` (#181818) | white | none | none | Tile download button (`surface-1/90` circle) |
| `dark` | white | `type-0` | none | none | Lightbox download button (on `type-0`) |

## Sizes

| Scale | Prop value | Height | Padding (x / y) | Gap | Type token | Icon | Radius |
|---|---|---|---|---|---|---|---|
| XS | — | 16px (`h-4`), min width 16px (`min-w-4`) | 4px / 0 (`px-1`) | — | `text-11-sb` (11px, 600, +0.5% tracking) with `leading-none` | — | full |
| S | — | — | — | — | — | — | — |
| M | — | — | — | — | — | — | — |
| L | — | — | — | — | — | — | — |

Fixed size: one row. The width grows with the number.

## States

| State | Trigger | Background | Text / icon | Border / ring | Other |
|---|---|---|---|---|---|
| Default | `left` ≥ 1 | per variant | the number, `tabular-nums` | | |
| None left | `left === 0` | per variant | `0` | | Same look; no warning colour. |
| Over 999 | `left > 999` | per variant | `999+` | | |
| No limit | `left == null` | | | | Not rendered. |
| Hover / focus / pressed / disabled / loading / error | | | | | None of its own; it follows the parent button. |

## Spacing and layout

- `absolute -right-1 -top-1`: 4px outside the button's top and right edges.
- `grid place-items-center`, so one digit sits centred in a 16px circle.

## Responsive behaviour

| Width | Behaviour |
|---|---|
| Phone (< 640) | Shows in the lightbox. The tile's button is hidden on touch screens, so its badge is too. |
| Tablet (640–1023) | Same as phone on touch, same as desktop with a mouse. |
| Desktop (≥ 1024) | On the tile download button (on hover) and in the lightbox. |

Not a button, so the CLAUDE.md phone rules don't apply.

## Motion

None. The number changes instantly.

## Accessibility

- `aria-hidden`. The count is read from the parent button's `aria-label`, built by `downloadLabel(left)`: "Download photo · 12 downloads left", "Download photo · 1 download left", "Download photo · no downloads left", or "Download photo" with no limit.

## Content

- The number with locale grouping in the label (`left.toLocaleString()`); the badge itself shows the raw number up to 999, then `999+`.

## Usage

- **Do:** use `dark` on the lightbox and any dark surface.
- **Do:** pass `left` straight from `useDownloadAction()` so it hides when there's no limit.
- **Don't:** use it for other counts (favourites, hidden); the dock has its own badge.

## Known gaps

- `leading-none` overrides the `11-SB` token's 12px line height.
- Classes are joined with a template string, not `cn()`, so a caller can't override them.
- No warning colour at `0`.
- The dock's count badge (`NavBar`) is a separate implementation with different size (18px) and type (raw 10px semibold).
