# PhotoTile

One photo you pick from a grid: the photo fills a square, and the picked one gets a ring and a ✓. The cover and footer editors' photo pickers.

| | |
|---|---|
| Source | `src/components/ui/PhotoTile.jsx` (`export function PhotoTile`), re-exported from `src/components/ui/index.jsx` |
| Used in | Client: `CoverEditor` Photo › From this gallery (3 across, `badge` = the spot a photo already fills) and the uploaded photo (`h-14 w-20`); `FooterEditor` Style › Card photo (4 across, with a "Cover photo" text tile first) |
| Built on | Phosphor `Check`, `cn()` |

## Anatomy

1. **Tile**: a `<button>`, `aspect-square` and `w-full` (the width of its grid column or container; a size in `className` such as `h-14 w-20` replaces both), `rounded-lg` (12px), `surface-2`, `overflow-hidden`.
2. **Photo** (`src`): `object-cover`, filling the tile; `focus` sets its object-position. Or, without `src`, **text** (`children`): `11-M type-1`, centred, 4px side padding.
3. **✓ badge** (picked): a 20px `static-white` circle with a 12px bold `Check` in `static-black` and a shadow, 6px in from the top right.
4. **Badge** (`badge`, not picked): a 20px `scrim-60` circle with `11-SB static-white` text, same place.

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `src` | string | | The photo. Leave it out for a text tile. |
| `label` | string | | `aria-label` ("Use {photo name}"). A text tile is named by its text. |
| `selected` | boolean | `false` | The picked look and `aria-pressed`. |
| `onClick` | `() => void` | | Picks it. |
| `badge` | node | | A short mark shown while not picked (the cover editor: the spot number a photo already fills). |
| `focus` | `{ x, y }` (%) | | The photo's `object-position`. |
| `children` | node | | The text of a text tile. |
| `className` | string | | Layout only: grid placement, or another size (`h-14 w-20`). |

## States

| State | Trigger | What changes |
|---|---|---|
| Default | | |
| Hover | Pointer over | Photo brightens (`brightness-110`); a text tile fills `surface-3` |
| Focus-visible | Keyboard | 2px `edge-focus` ring with a 2px offset |
| Selected | `selected` | 2px `edge-0` ring with a 2px offset, ✓ badge, `aria-pressed="true"` |
| Badge | `badge` set and not selected | The dark number circle |

## Motion

Brightness filter, background and ring: Tailwind default `transition` (150ms).

## Accessibility

- A native `<button type="button">` with `aria-pressed`. Photo tiles need `label`; the image is decorative (`alt=""`).
- Badges are `aria-hidden`.

## Responsive behaviour

Fills its grid cell at every width; the editors set the columns (3 in the cover picker, 4 in the footer's).

## Usage

- **Do:** use it for picking one photo out of many, in a grid with `gap-1.5`.
- **Don't:** use it for selecting several photos (the gallery's `Photo` tile does multi-select).

## Tokens

Its own component tokens in `src/index.css`, each pointing at an L1 semantic token:

| Token | → L1 | Used for |
|---|---|---|
| `--ui--surface-photo-tile` | `surface-2` | The tile behind a photo, and a text tile |
| `--ui--surface-photo-tile-hover` | `surface-3` | A text tile on hover |
| `--ui--text-photo-tile` | `type-1` | A text tile's label |
| `--ui--border-photo-tile-selected` | `edge-0` | The 2px ring while picked |
| `--ui--border-photo-tile-focus` | `edge-focus` | The keyboard focus ring |
| `--ui--ring-photo-tile-offset` | `surface-1` | The 2px gap between the tile and its ring |
| `--ui--surface-photo-tile-check` / `--ui--text-photo-tile-check` | `static-white` / `static-black` | The ✓ badge |
| `--ui--surface-photo-tile-badge` / `--ui--text-photo-tile-badge` | `scrim-60` / `static-white` | The number badge |

## Known gaps

