# FaceAvatar

A person's face, cropped from their best photo into a circle, used wherever the gallery shows who is in it.

| | |
|---|---|
| Source | `src/gallery/components/FacePane.jsx` (`export function FaceAvatar`) |
| Used in | `FacePane` face grid and match step, [FaceStack](FaceStack.md) (the People view header in `NavBar`), `SignIn` face-scan "Is this you?" step |
| Built on | A plain `<span>` and `<img>`; `cn()`. Face data (`photo`, `box`) from `src/gallery/data/faces.js` |

## Anatomy

1. **Frame**: a `rounded-full` `surface-2` span that clips.
2. **Image**: the person's photo thumbnail, absolutely positioned and scaled so the face sits in the centre.

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `person` | `{ photo: { thumb, w, h }, box: [x, y, w, h] }` | | The face. `box` is the face rectangle as fractions of the photo. `w` / `h` fall back to 3 / 2. |
| `className` | string | | Merged with `cn()`. Sets the size (it has none of its own), rings and any shape override. |

### Crop maths

- The visible square is `max(box w × W, box h × H) × 1.7` photo pixels, so hair and chin fit.
- It's centred on the face box, nudged up by 5% of the face height ("hair reads better than neck").
- Width, height, left and top are set in percentages, so the crop scales with whatever size the caller gives.

## Variants

| Variant | Background | Text / icon | Border | Shadow | Use for |
|---|---|---|---|---|---|
| Default | `surface-2` (#f6f6f6) behind the image | — | none (callers add rings) | none | Every use |

The look comes from the caller's rings: see Sizes and States.

## Sizes

No size of its own. Sizes callers use:

| Scale | Prop value (`className`) | Height | Padding (x / y) | Gap | Type token | Icon | Radius | Where |
|---|---|---|---|---|---|---|---|---|
| XS | `h-6 w-6` (FaceStack default) | 24px | 0 | — | — | — | full | People view header, `ring-2 ring-surface-0` |
| S | `aspect-square w-full` | Column width: about 91px in the 440px pane, about 78px at 390px | 0 | — | — | — | full | `FacePane` face grid |
| M | `h-24 w-24` | 96px | 0 | — | — | — | full | `SignIn` "Is this you?", `-ml-4 ring-4 ring-surface-1` |
| L | `h-32 w-32` | 128px | 0 | — | — | — | full | `FacePane` match step, `ring-4 ring-surface-1` |

## States

| State | Trigger | What changes |
|---|---|---|
| Default | | Image on the `surface-2` circle. |
| Loading | Image not loaded yet (`loading="lazy"`) | Shows the plain `surface-2` circle. |
| Hover / focus / selected | | None built in. In the `FacePane` grid the caller adds a 1px `border` (#ebebeb) ring with a 2px `surface-1` offset, `type-3` (#919191) on hover, and a 2px `type-0` (#181818) ring when chosen. |
| Disabled / error / empty | | None. A missing image leaves the grey circle. |

## Spacing and layout

- `relative block overflow-hidden rounded-full`.
- The image is `absolute max-w-none select-none`, `draggable={false}`, positioned with inline percentage styles.

## Responsive behaviour

| Width | Behaviour |
|---|---|
| Phone (< 640) | Same. The grid avatar shrinks with its column; fixed sizes stay fixed. Not a button, so the CLAUDE.md phone rules don't apply. |
| Tablet (640–1023) | Same. |
| Desktop (≥ 1024) | Same. |

## Motion

None built in. Callers animate around it (the `FacePane` ring colour transition and check badge, the match step slide).

## Accessibility

- The image is `alt=""`: the avatar is decorative. Callers name the person (the `FacePane` face button's `aria-label="{name}, in N photos"`).

## Content

None.

## Usage

- **Do:** always set a size in `className`; the component has none.
- **Do:** add a ring in the surface colour behind it when avatars overlap (`ring-2 ring-surface-0`, `ring-4 ring-surface-1`).
- **Don't:** pass a person without a `box`; the crop needs it.

## Known gaps

- No loading or error fallback beyond the grey circle (no initials).
- `alt=""` everywhere, even where the avatar is the only sign of who was matched (match step).
- The `1.7` padding factor and `0.05` nudge are fixed in code.
