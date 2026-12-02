# Slider

A labelled range input with its current value on the right, styled with the shared `.range` class.

| | |
|---|---|
| Source | `src/gallery/templates/cover/controls.jsx` (`export function Slider`); track and thumb styles in `.range` in `src/index.css` |
| Used in | No client-side editor uses it. The cover editor's margins and overlay are `Segmented` presets instead. Dashboard only: `ProductEditor` ("Discount"), `PackageEditor` ("Package discount"), `LabFields` (markup, `format={(v) => \`${v}%\`}`) |
| Built on | Native `<input type="range">`, React `useId` |

## Anatomy

1. **Label row**: a `<label>` with the name on the left and the formatted value on the right.
2. **Track**: a 4px bar, filled `type-0` up to the value and `#e4e4e7` after it.
3. **Thumb**: an 18px white circle with a light border and shadow.

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `label` | string | | Name on the left. |
| `value` | number | | Current value. Also drives the fill (`--p`). |
| `onChange` | `(n: number) => void` | | Called with the new value as a number. |
| `min` | number | | Lowest value. |
| `max` | number | | Highest value. |
| `step` | number | `1` | Step size. |
| `format` | `(v) => node` | `(v) => v` | Formats the value on the right, for example `"25%"`. |

## Variants

| Variant | Background | Text / icon | Border | Shadow | Use for |
|---|---|---|---|---|---|
| Default | Track: `type-0` (#181818) fill, then `#e4e4e7`; thumb `#fff` | Label `type-0`, value `type-2` (#71717a) | Thumb 1px `#d4d4d8` | Thumb `0 1px 3px rgba(0,0,0,.15)` (WebKit only) | Percentages in the dashboard's store editors |

## Sizes

One size.

| Scale | Prop value | Height | Padding (x / y) | Gap | Type token | Icon | Radius |
|---|---|---|---|---|---|---|---|
| M | — | Track 4px; thumb 18×18px; label row 20px | 0 | 8px label → track (`mb-2`); 12px label → value (`gap-3`) | Label `13-M` (13/20, 500); value `12-R` (12/16, 400) `tabular-nums` | — | Track and thumb `999px` |

## States

| State | Trigger | What changes |
|---|---|---|
| Default | | Fill to `--p` = `(value − min) / (max − min) × 100%`. |
| Hover | Pointer over the thumb | Cursor `grab`. No colour change. |
| Dragging | Pointer down | Value and fill update live. Cursor stays `grab` (no `grabbing`). |
| Focus-visible | Keyboard | Browser default focus outline. Arrow keys move by `step`. |
| Disabled | | Not supported (no `disabled` prop). |
| Loading, error, empty | | Not handled. |

## Spacing and layout

- `<label htmlFor>` row: `mb-2 flex items-center justify-between gap-3`.
- Input: `range w-full`.
- `.range`: `appearance: none; height: 4px; border-radius: 999px; background: linear-gradient(to right, var(--type-0) var(--p), #e4e4e7 var(--p))`.

## Responsive behaviour

| Width | Behaviour |
|---|---|
| Phone (< 640) | Same, full width. The 18px thumb is below the 32px tap-target guideline. |
| Tablet (640–1023) | Same. |
| Desktop (≥ 1024) | Same. |

## Motion

None. The fill follows the value without a transition.

## Accessibility

- A native range input, so it has `role="slider"`, value announcements and arrow / Page / Home / End keys for free.
- The `<label>` wraps the name and the value, so the accessible name includes the formatted value (for example "Discount 25%").

## Content

The label names what's being set ("Discount", "Package discount"). The value uses `format` for units.

## Usage

- **Do:** use it for continuous numbers where the exact value matters less than the feel; show the value with `format`.
- **Don't:** use it for a few fixed presets; use `Segmented` (as the cover margins do).

## Known gaps

- `#e4e4e7` (the empty track) and `#d4d4d8` (the thumb border) are hard-coded in `src/index.css`; the first equals the `input` token.
- Firefox gets no thumb shadow (`::-moz-range-thumb` omits it), and there's no `::-moz-range-track` rule.
- No disabled state, no custom focus ring, no `grabbing` cursor while dragging.
- `max === min` divides by zero in the `--p` calculation.
- Exported from the cover controls but unused on the client side.
