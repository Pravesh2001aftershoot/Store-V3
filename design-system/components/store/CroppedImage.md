# CroppedImage

A photo shown inside a frame of a given aspect, using a stored crop. Percent-based, so it looks the same at any size.

| | |
|---|---|
| Source | `src/components/CroppedImage.jsx` (`export default CroppedImage`) |
| Used in | `ProductMockup` (every print photo, with `hi`), `PhotoStrip` (cart thumbnails), `Builder.jsx` (64px slot thumbnails and 48px review strips). 4 render sites. |
| Built on | `imageStyle()` from `src/lib/crop.js`, `cn()` |

## Anatomy

1. **Frame**: a clipping `div` at the crop's aspect ratio, with a placeholder colour.
2. **Image**: the photo, absolutely placed and scaled by `imageStyle()`; fades in when loaded.

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `photo` | `{ src, thumb, w, h }` | required | The photo. `w` / `h` give its aspect. |
| `crop` | `{ zoom, ox, oy }` | `DEFAULT_CROP` (`{ zoom: 1, ox: 0, oy: 0 }`) when missing | The stored crop. It's clamped before use. |
| `aspect` | number | required | Frame width ÷ height. Sets `aspect-ratio` on the frame. |
| `hi` | boolean | `false` | Uses `photo.src` (full size) instead of `photo.thumb`. Only `ProductMockup` passes it. |
| `fill` | boolean | `false` | Sets the frame to `100%` × `100%` instead of using `aspect-ratio`. No caller uses it. |
| `style` | object | | Merged into the frame's inline style. No caller uses it. |
| `className` | string | | Merged onto the frame. Callers set height (`h-9`, `h-12`, `h-16`), radius and rings, or the mockup's tone and sheen classes. |

## Variants

| Variant | Background | Text / icon | Border | Shadow | Use for |
|---|---|---|---|---|---|
| Thumbnail (default) | `#e7e6e3` until loaded | — | none (callers add `ring-1 ring-black/5`) | none | Cart and Builder strips |
| `hi` | `#e7e6e3` until loaded | — | none | none | Inside `ProductMockup` |

## Sizes

No size of its own. Height (or width) comes from `className` or the parent; the other side follows `aspect`.

| Scale | Prop value | Height | Padding (x / y) | Gap | Type token | Icon | Radius |
|---|---|---|---|---|---|---|---|
| S | `h-8` (via `PhotoStrip`) | 32px | 0 | — | — | — | Caller's (`rounded-[3px]`) |
| M | `h-9` (via `PhotoStrip`) | 36px | 0 | — | — | — | Caller's |
| L | `h-12`, `h-16` (Builder) | 48px, 64px | 0 | — | — | — | Caller's |
| Fluid | width from parent (`ProductMockup`) | follows `aspect` | 0 | — | — | — | Mockup's |

## States

| State | Trigger | What changes |
|---|---|---|
| Loading | Before the image's `onLoad` | Image at opacity 0; frame shows `#e7e6e3`. |
| Loaded | `onLoad` | Image fades to opacity 100. |
| Error | Image fails to load | Not handled: the placeholder stays. |
| Hover, focus, pressed, selected, disabled, empty | | Not handled. Not interactive. |

## Spacing and layout

- Frame: `relative overflow-hidden`, `aspect-ratio: {aspect}` (or 100% × 100% with `fill`).
- Image: `position: absolute`, width and height as a percentage of the frame (`base × zoom × 100%`), `left` / `top` at `50% + offset`, `translate(-50%, -50%)`, `max-width: none`.

## Responsive behaviour

| Width | Behaviour |
|---|---|
| All | Scales with its container. The crop is percent-based, so the framing is identical at any size. |

## Motion

| What moves | Property | Duration | Easing / spring | Trigger |
|---|---|---|---|---|
| Image | opacity 0 → 1 | 500ms | CSS default (`transition-opacity duration-500`) | Image load |

## Accessibility

Decorative: `alt=""`, `draggable={false}`, `select-none`. The image is `loading="lazy"`.

## Content

None.

## Usage

- **Do:** pass the same `aspect` the crop was made for (from `cellAspect`), or the framing shifts.
- **Do:** use `hi` only where the image is shown large.
- **Don't:** set the frame's width and height both in `className` unless you want to override the aspect.

## Known gaps

- The placeholder `#e7e6e3` is hard-coded, not a token.
- `fill` and `style` props have no callers.
- No error state: a broken image leaves a grey box.
- The fade uses the CSS default curve, not the app curve.
- The `onLoad` flag isn't reset when `photo` changes, so a new photo appears without the fade.
