# CropEditor

The interactive crop stage: drag to pan, scroll or pinch to zoom, with the trimmed area shown dimmed around the print.

| | |
|---|---|
| Source | `src/components/CropEditor.jsx` (`export default CropEditor`) |
| Used in | `Builder.jsx` (crop step), `QuickBuy.jsx` (gallery Buy panel crop step). 2 uses. |
| Built on | Pointer events with pointer capture, a non-passive `wheel` listener, `ResizeObserver`, framer-motion `motion.div`, `clampCrop()` / `imageStyle()` from `src/lib/crop.js`, `cn()` |

## Anatomy

1. **Stage**: the caller-sized box that takes all pointer and wheel input.
2. **Frame**: the print area, centred in the stage and sized to the print's aspect.
   1. **Ghost photo**: the whole photo at 25% opacity, showing what gets trimmed.
   2. **Printed area**: the photo clipped to the frame, with a white hairline and a drop shadow.
   3. **Thirds grid**: two vertical and two horizontal white lines, shown only while dragging.
   4. **Corner ticks**: four white L-shaped marks at the frame's corners.

Callers add everything else on top: the hint pill ("Drag to reposition · scroll or pinch to zoom"), zoom controls, quality badge and the stage background.

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `photo` | `{ id, src, w, h }` | required | The photo to crop. `src` is the full-size image. |
| `crop` | `{ zoom, ox, oy }` | required | Current crop: `zoom` 1–3, `ox` / `oy` image-centre offsets as fractions of the frame's width / height. |
| `aspect` | number | required | Frame width ÷ height (from `cellAspect`). |
| `onChange` | `(crop) => void` | required | Called with every clamped crop while dragging, pinching or scrolling. Controlled: the editor shows whatever `crop` it gets back. |
| `className` | string | | Merged onto the stage. Callers set the height here. |

## Variants

One variant.

| Variant | Background | Text / icon | Border | Shadow | Use for |
|---|---|---|---|---|---|
| Default | Transparent (callers wrap it in `bg-[#ececec]`) | — | Frame: 1px `rgba(255,255,255,.9)` ring; corner ticks 2px white | Frame: `0 20px 50px -20px rgba(0,0,0,.5)` | Every crop step |

## Sizes

The stage takes the caller's size. The frame is the largest box of the right aspect that fits within 84% of the stage's width and 76% of its height: `width = min(stageW × 0.84, stageH × 0.76 × aspect)`.

| Scale | Prop value | Height | Padding (x / y) | Gap | Type token | Icon | Radius |
|---|---|---|---|---|---|---|---|
| S | `className="h-[clamp(160px,45svh,340px)]"` (QuickBuy) | 160–340px, 45% of the small viewport height | Frame margin: at least 8% each side / 12% top and bottom | — | — | — | Stage clipped by the caller's `rounded-xl` (12px) |
| L | `className="h-[48svh] min-h-[320px] lg:h-[calc(100svh-300px)]"` (Builder) | 48svh, at least 320px; viewport minus 300px from `lg` | Same | — | — | — | Caller's `rounded-2xl` (16px) |

Corner ticks are 16px (`h-4 w-4`). Grid lines are 1px.

## States

| State | Trigger | What changes |
|---|---|---|
| Measuring | Before `ResizeObserver` reports a size | Nothing renders inside the stage. |
| Default | | `cursor-grab`. Grid hidden (opacity 0). |
| Dragging | Pointer down (mouse, pen or one finger) | `cursor-grabbing`. Thirds grid fades in to 100% (lines `white/60`). Moving the pointer pans the photo by the pointer's travel ÷ frame size. |
| Pinching | Two pointers down | Zoom scales by the change in distance between them; the midpoint also pans. |
| Wheel | Scroll over the stage | Zoom × (1 − `deltaY` × 0.0015). The page doesn't scroll. |
| At limits | Zoom below 1 or above 3, or panning past an edge | `clampCrop` holds zoom in 1–3 and keeps the photo covering the frame. No visual cue. |
| New photo or aspect | `photo.id` or `aspect` changes | Frame re-mounts and fades in. |
| Hover, focus-visible, selected, disabled, loading, error, empty | | Not handled. |

## Spacing and layout

- Stage: `relative overflow-hidden touch-none select-none`. `touch-none` stops the browser scrolling or zooming the page on touch.
- Frame: `absolute left-1/2 top-1/2`, with width, height and negative margins set inline to centre it.
- Ghost image and printed image are absolutely placed by `imageStyle()` (percent width, height, left, top, `translate(-50%, -50%)`), so the crop looks the same at any size.
- Grid lines at 1/3 and 2/3 of the frame.

## Responsive behaviour

| Width | Behaviour |
|---|---|
| All | The frame re-fits on every stage resize (`ResizeObserver`). Touch, pen and mouse all use the same pointer handlers. Callers set the height per breakpoint. |

## Motion

| What moves | Property | Duration | Easing / spring | Trigger |
|---|---|---|---|---|
| Frame | opacity 0 → 1, scale 0.97 → 1 | 450ms | `[0.22, 1, 0.36, 1]` | Mount, new photo or new aspect |
| Thirds grid | opacity 0 ↔ 1 | 300ms | CSS default (`transition-opacity duration-300`) | Drag start / end |
| Photo | position and zoom | none (follows the pointer) | — | Drag, pinch, wheel |

## Accessibility

- A plain `div` with pointer handlers. No role, label or keyboard support: the crop can't be changed with a keyboard here. Callers give keyboard users the zoom buttons or slider (Builder, QuickBuy), but there's no keyboard pan.
- Images are `alt=""` and `draggable={false}`.
- Pointer capture keeps a drag working when the pointer leaves the stage.

## Content

None inside the component. Callers show "Drag to reposition · scroll or pinch to zoom".

## Usage

- **Do:** keep it controlled: store `crop` and pass it back from `onChange`.
- **Do:** give it a height with `className` and a background on the wrapper.
- **Do:** pair it with visible zoom controls for keyboard and mouse users without a wheel.
- **Don't:** put scrollable content inside it; the wheel listener cancels page scroll over the stage.

## Known gaps

- No keyboard panning or zooming, and no ARIA role or label.
- Both callers set the stage colour to a hard-coded `#ececec` instead of a token.
- Frame shadow and hairline (`rgba(255,255,255,.9)`, `rgba(0,0,0,.5)`) are hard-coded.
- No feedback when a drag hits the edge or zoom hits 1× or 3×.
- The wheel zoom rate (0.0015 per pixel) is the same for trackpads and mouse wheels.
