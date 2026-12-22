# FocalPoint

The whole photo with a draggable marker: the marked point is what stays in view when the cover crops the photo to its frame.

| | |
|---|---|
| Source | `src/gallery/templates/cover/controls.jsx` (`export function FocalPoint`) |
| Used in | `CoverEditor` › Photo › "Set focal point" dialog (`FocalDialog`). Not used by the dashboard except through `CoverEditor`. |
| Built on | Pointer events with pointer capture, a `div` with `role="slider"` |

## Anatomy

1. **Backdrop**: a `rounded-xl` `surface-2` (#f6f6f6) strip that centres the photo.
2. **Photo box**: the photo at its own aspect ratio, `cursor-crosshair`.
3. **Thirds guide**: two vertical and two horizontal `static-white-35` lines at 33.3% and 66.6%, shown on hover or press.
4. **Crosshair**: a full-height and a full-width 1px `static-white-60` line through the point.
5. **Marker**: a 28px circle with a 2px white border on `scrim-20`, and a 6px white dot in the middle.

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `photo` | `{ src, thumb?, w?, h? }` | | The photo. `w / h` sets the aspect ratio (3:2 when missing). |
| `value` | `{ x, y }` | | The point, in whole percent across and down (0–100). |
| `onChange` | `({ x, y }) => void` | | Called on press, drag and arrow keys, with values clamped to 0–100 and rounded. |

## Variants

| Variant | Background | Text / icon | Border | Shadow | Use for |
|---|---|---|---|---|---|
| Landscape photo | `surface-2` behind | White marker | Marker 2px white | Marker `0 1px 6px rgba(0,0,0,.45)` | Fills the width up to `220 × ratio` px |
| Portrait photo | `surface-2` shows either side | Same | Same | Same | Narrower box, 220px tall, centred |

## Sizes

One size; the box height is capped.

| Scale | Prop value | Height | Padding (x / y) | Gap | Type token | Icon | Radius |
|---|---|---|---|---|---|---|---|
| M | — | Up to 220px (width = `min(100%, round(220 × ratio) px)`, height from `aspect-ratio`). A 3:2 photo in the 360px pane body is 330 × 220px. | 0 | — | — | Marker 28px (`h-7 w-7`), dot 6px (`h-1.5 w-1.5`) | Backdrop 12px (`rounded-xl`); photo box square-cornered |

## States

| State | Trigger | What changes |
|---|---|---|
| Default | | Crosshair and marker at `value`. Thirds guide hidden. |
| Hover | Pointer over the photo | Thirds guide fades in (`opacity-0 → 100`, `group-hover`). |
| Pressed / dragging | Pointer down (captured), then move | The point jumps to the pointer and follows it, even outside the box (pointer capture). Thirds guide stays on (`group-active`). |
| Focus-visible | Keyboard | 2px `type-0` ring with a 2px offset (`focus-visible:ring-2 ring-edge-0 ring-offset-2`). |
| Keyboard move | Arrow keys | ±2% per press; with Shift ±10%. The page doesn't scroll (`preventDefault`). |
| Centred | `value` is 50 / 50 | No change here; `CoverEditor` disables its "Center" button. |
| Disabled, loading, error, empty | | Not handled. A photo is required. |

## Spacing and layout

- Backdrop: `flex justify-center rounded-xl bg-surface-2`.
- Photo box: `relative overflow-hidden`, `aspect-ratio` from the photo, `touch-none select-none` so a drag doesn't scroll or select.
- Lines and marker are `pointer-events-none` and positioned with `left` / `top` percentages; the marker is centred on the point (`-translate-x-1/2 -translate-y-1/2`).

## Responsive behaviour

| Width | Behaviour |
|---|---|
| Phone (< 640) | Same. A 3:2 photo is still 330 × 220px in a 350px body; wider panoramas shrink to the body width. Touch drags work because the box is `touch-none`. |
| Tablet (640–1023) | Same, in the 400px pane. |
| Desktop (≥ 1024) | Same. |

## Motion

| What moves | Property | Duration | Easing | Trigger |
|---|---|---|---|---|
| Thirds guide | opacity 0 ↔ 1 | 150ms | CSS default (`transition`) | Hover, press |
| Marker and crosshair | position | none | | Follows the pointer instantly |

## Accessibility

- `role="slider"`, `tabIndex={0}`, `aria-label="Focal point"`, `aria-valuenow={x}`, `aria-valuetext="{x}% across, {y}% down"`.
- Arrow keys move it; Shift moves in bigger steps.
- The image is decorative (`alt=""`).

## Content

No text of its own. In `CoverEditor` it sits under the hint "Tap or drag to the part that should stay in view when the photo is cropped." and above a `12-R type-2 tabular-nums` readout, "50% across · 50% down".

## Usage

- **Do:** show the whole uncropped photo here, so the photographer can see what may be cut off.
- **Don't:** use it to crop; it only sets what stays in view.

## Known gaps

- `aria-valuenow` reports only `x`; the vertical position is only in `aria-valuetext`. No `aria-valuemin` / `aria-valuemax`.
- The marker uses raw `static-white` / `scrim-20` and a custom shadow `0 1px 6px rgba(0,0,0,.45)`.
- The thirds guide is a long hard-coded gradient with `rgba(255,255,255,.35)`.
- No hint that arrow keys or Shift work.
