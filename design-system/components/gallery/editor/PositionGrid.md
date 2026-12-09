# PositionGrid

A 3 × 3 grid drawn over a mini cover: tap a cell to move the cover's title block there.

| | |
|---|---|
| Source | `src/gallery/templates/cover/controls.jsx` (`export function PositionGrid`), positions from `POSITIONS` in `src/gallery/templates/cover/config.js` |
| Used in | `CoverEditor` › Layout › Text, only for the Full bleed (`overlay`) cover. Not used by the dashboard except through `CoverEditor`. |
| Built on | Plain buttons, `cn()` |

## Anatomy

1. **Frame**: a 16:9 `rounded-xl` box filled with `type-0` (#181818).
2. **Photo** (optional): the cover photo at 60% opacity, `object-cover`.
3. **Grid**: nine cells in a 3 × 3 grid.
4. **Cell**: a rounded button holding a two-bar glyph aligned to its corner or edge.
5. **Glyph**: a title bar over a shorter subline bar, standing in for the text block.

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `value` | `'top-left'` … `'bottom-right'` | | The chosen cell (`<vertical>-<horizontal>`). |
| `onChange` | `(position) => void` | | Called with the clicked cell's position. In `CoverEditor`, `setLayout` also sets `align` to the horizontal part. |
| `photo` | `{ src, thumb? }` | | Background photo. Without it the frame is plain `type-0`. |

## Variants

| Variant | Background | Text / icon | Border | Shadow | Use for |
|---|---|---|---|---|---|
| With photo | `type-0` under the photo at 60% | White bars | none | none | Default in the cover editor |
| No photo | `type-0` | White bars | none | none | No cover photo |

## Sizes

One size; it fills the width.

| Scale | Prop value | Height | Padding (x / y) | Gap | Type token | Icon | Radius |
|---|---|---|---|---|---|---|---|
| M | — | Width × 9/16 (about 203px in the 400px pane) | Grid 6px (`p-1.5`); cell 6px (`p-1.5`) | 4px between cells (`gap-1`); 4px between bars (`gap-1`) | — | — | Frame 12px (`rounded-xl`); cell 10px (`rounded-md`) |

Glyph bars:

| Bar | Height | Width (default → selected) | Colour (default → hover → selected) |
|---|---|---|---|
| Title | 6px (`h-1.5`) | 24px → 32px (`w-6` → `w-8`) | `static-white/40` → `static-white/70` → white |
| Subline | 4px (`h-1`) | 16px → 20px (`w-4` → `w-5`) | `static-white/30` → `static-white/50` → `static-white/80` |

## States

| State | Trigger | Background | Text / icon | Border / ring | Other |
|---|---|---|---|---|---|
| Default | | Transparent | Bars `static-white/40`, `static-white/30` | none | |
| Hover | Pointer over a cell | `static-white/10` | Bars `static-white/70`, `static-white/50` | none | `transition` (150ms) |
| Selected | `value === position` | `static-white/20` | Bars white and `static-white/80`, longer | 1px white ring (`ring-1 ring-static-white`) | `aria-checked="true"` |
| Focus-visible | Keyboard | | | Browser default outline only | |
| Disabled, loading, error, empty | | | | | Not handled |

## Spacing and layout

- Frame: `relative aspect-[16/9] overflow-hidden rounded-xl bg-type-0`.
- Grid: `absolute inset-0 grid grid-cols-3 grid-rows-3 gap-1 p-1.5`.
- Each cell aligns its glyph with flex: `items-start` / `items-center` / `items-end` for top / middle / bottom, and `justify-start` / `justify-center` / `justify-end` for left / center / right. The bars inside align the same way horizontally.

## Responsive behaviour

| Width | Behaviour |
|---|---|
| Phone (< 640) | Same, scaled to the sheet width (about 197px tall in a 350px body). Cells are about 110 × 60px, well above the 32px tap target. |
| Tablet (640–1023) | Same, in the 400px pane. |
| Desktop (≥ 1024) | Same. |

## Motion

| What moves | Property | Duration | Easing | Trigger |
|---|---|---|---|---|
| Cell, bars | background, colour, width | 150ms | CSS default (`transition`) | Hover, selection |

The cover's own text block glides to the new place (`layout="position"`, 0.5s, app curve) in `Cover.jsx`, not here.

## Accessibility

- `role="radiogroup"` with `aria-label="Text position"`. Each cell is `role="radio"` with `aria-checked` and an `aria-label` such as "bottom center" or "middle left".
- No arrow-key navigation; each cell is its own Tab stop.
- The photo is decorative (`alt=""`, `draggable={false}`).

## Content

No visible text. Its `Section` hint reads "Tap where the title block should sit."

## Usage

- **Do:** use it only where the text floats over a photo (the Full bleed cover). Composed covers place text by their layout and hide this control.
- **Don't:** use it for text alignment alone; alignment follows the chosen column.

## Known gaps

- Uses raw `static-white` / `white/NN` values (fine on a photo, but not tokens).
- The photo ignores the focal point, so the preview crop can differ from the cover's.
- No focus-visible ring and no arrow-key handling for a `radiogroup`.
- `aria-label`s are lowercase position ids ("middle center") rather than readable phrases.
