# Slider

A range slider with an optional label and value above it, and optional − / + buttons either side.

| | |
|---|---|
| Source | `src/components/ui/Slider.jsx` (`export function Slider`, `SLIDER_SIZES`); track and thumb styles in `.range` in `src/index.css` |
| Used in | Client side: QuickBuy crop step ("Zoom", 100–300%, with `MagnifyingGlassMinus` / `MagnifyingGlassPlus`). Dashboard: `ProductEditor` ("Discount"), `PackageEditor` ("Package discount"), `LabFields` (markup), `OrderScreen` crop dialog ("Zoom"). |
| Built on | Native `<input type="range">`, `IconButton` (ghost), React `useId` |

## Anatomy

1. **Label row** (with `label`): a `<label>` with the name on the left and the formatted value on the right.
2. **Start button** (optional): a ghost `IconButton` that lowers the value by `nudge`.
3. **Track**: filled up to the value, empty after it.
4. **Thumb**: a white circle with a light edge and shadow.
5. **End button** (optional): raises the value by `nudge`.

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `label` | string | | Name on the left. Without it, pass `aria-label`. |
| `value` | number | | Current value. Also drives the fill (`--p`). |
| `onChange` | `(n: number) => void` | | Called with the new value as a number. |
| `min` / `max` | number | `0` / `100` | Range. |
| `step` | number | `1` | Step size. |
| `format` | `(v) => node` | `(v) => v` | Formats the value on the right ("25%"). |
| `showValue` | boolean | `true` | Show the value in the label row. |
| `size` | `sm` · `md` · `lg` · `xl` | `md` | Thumb and track size; `xl` also makes the row and the ± buttons 40px. |
| `disabled` | boolean | `false` | Swaps the label, value, track and thumb to their solid `-disabled` tokens and blocks input. |
| `startIcon` / `endIcon` | Phosphor component | | Adds − / + style buttons either side. |
| `startLabel` / `endLabel` | string | `"Decrease"` / `"Increase"` | Names of those buttons. |
| `nudge` | number | `step × 10` | How far the buttons move the value. |
| `className` | string | | Layout only. Other props go to the `<input>`. |

## Variants

| Variant | Background | Text / icon | Border | Shadow | Use for |
|---|---|---|---|---|---|
| Default | Fill `primary` (#181818), track `edge-4` (#ebebeb), thumb `static-white` | Label `type-0`, value `type-2` (#71717a) | Thumb 1px `control-off` (#d4d4d8) | Thumb `0 1px 3px rgba(0,0,0,.15)` | Percentages, discounts |
| With icons | Same | Icons per ghost `IconButton` | | | Crop zoom |

## Sizes

| Scale | Prop value | Height | Padding (x / y) | Gap | Type token | Icon | Radius |
|---|---|---|---|---|---|---|---|
| S | `sm` | Track 4px, thumb 16px | 0 | Label → track 8px; icons 8px | Label `13-M`, value `12-R` | 16px in 32px buttons | full |
| M | `md` (default) | Track 4px, thumb 18px | 0 | Same | Same | Same | full |
| L | `lg` | Track 6px, thumb 22px | 0 | Same | Same | Same | full |
| XL | `xl` | Track 6px, thumb 24px, input 40px tall | 0 | Same | Same | 20px in 40px buttons | full |

The size sets `--range-track` and `--range-thumb`, which `.range` reads. `xl` adds `.range-touch`: the input is 40px tall with a transparent background, and the track (fill and empty) is drawn on `::-webkit-slider-runnable-track` / `::-moz-range-track`, so a tap anywhere on the row moves the thumb.

### Tokens (L1)

`--ui--surface-slider-{fill|fill-disabled|track|track-disabled|thumb|thumb-disabled}`, `--ui--border-slider-{thumb|thumb-hover|thumb-disabled|focus}`, `--ui--text-slider-{label|value|label-disabled|value-disabled}` in `src/index.css`. Disabled: fill `control-off`, track `edge-5`, thumb `static-white` (`type-2` in dark) with an `edge-4` edge, label `type-2`, value `type-3`. Storybook: Foundations/Slider › Tokens (L1).

## States

| State | Trigger | What changes |
|---|---|---|
| Default | | Fill to `--p` = `(value − min) / (max − min) × 100%` (0 when `max === min`). |
| Hover | Pointer over | Thumb edge `edge-3`. |
| Dragging | Pointer down | Thumb scales to 1.1, cursor `grabbing`; value and fill update live. |
| Focus-visible | Keyboard | Thumb gets a 2px `surface-1` gap and a 2px `edge-focus` ring. Arrow keys move by `step`. |
| At a limit | `value` = `min` / `max` | The start / end button disables. |
| Disabled | `disabled` | Fill `control-off`, track `edge-5`, thumb edge `edge-4`, label `type-2`, value `type-3` (no fade); no thumb shadow, `not-allowed` cursor. |

## Spacing and layout

- Label row: `mb-2 flex items-center justify-between gap-3`.
- Track row: `flex items-center gap-2`; the input is `flex-1 min-w-0`.

## Responsive behaviour

| Width | Behaviour |
|---|---|
| Phone (< 640) | Same, full width. The store passes `xl` on phones (Builder and QuickBuy crop zoom) for 40px tap areas; other sizes keep 32px icon buttons. |
| Tablet / desktop | Same. |

## Motion

Thumb edge and scale: 150ms. The fill follows the value without a transition.

## Accessibility

- A native range input: `role="slider"`, value announcements and arrow / Page / Home / End keys.
- The `<label>` wraps the name and the value, so the accessible name includes the formatted value ("Zoom 100%").
- The icon buttons are named by `startLabel` / `endLabel` ("Zoom out", "Zoom in").

## Content

The label names what's being set ("Zoom", "Discount"). The value uses `format` for units.

## Usage

- **Do:** use it for continuous numbers where feel matters more than the exact value; show the value with `format`.
- **Don't:** use it for a few fixed presets; use `Tabs variant="fill"` (the editor `Segmented`).

## Known gaps

- The thumb shadow is a raw `rgba` (elevation, like the other shadows).
- The Builder page still uses a raw `.range` input.
