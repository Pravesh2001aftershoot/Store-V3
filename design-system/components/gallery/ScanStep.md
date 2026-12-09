# ScanStep

The face-scan step: a round camera preview where a visitor takes or uploads a selfie, followed by a short simulated scan.

| | |
|---|---|
| Source | `src/gallery/components/FacePane.jsx` (`export function ScanStep`) |
| Used in | `FacePane` scan step ("Scan your face"), `SignIn` face-scan sign-in (`FaceStep`, remounted with a new `key` for "That’s not me, scan again") |
| Built on | `navigator.mediaDevices.getUserMedia`, `<canvas>`, `FileReader`, framer-motion, [Button](../primitives/Button.md), Phosphor `Camera`, `CameraSlash`, `UploadSimple`, `ArrowClockwise` |

## Anatomy

1. **Frame**: a square, up to 300px, holding a dark circle.
2. **Live preview**: the front camera `<video>`, mirrored.
3. **Still**: the captured or uploaded selfie, over the video.
4. **Placeholder icon**: camera (starting) or camera-slash (blocked).
5. **Scan band**: a soft white band that sweeps over the still (scanning only).
6. **Guide ring**: an SVG circle 8px outside the frame: dashed while waiting, one spinning arc while scanning.
7. **Message**: a title and hint, announced politely.
8. **Actions**: a primary and a ghost button, full width (hidden while scanning).
9. **Hidden file input**.
10. **Privacy line**.

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `total` | number | | Photo count in "Checking N photos". |
| `onFound` | `(image) => void` | | Called 2.2s (`SCAN_MS`) after the scan starts, with the selfie as a JPEG data URL (capture) or the uploaded file's data URL. |

## Variants

The internal `state` drives the look: `starting`, `live`, `blocked`, `scanning`.

| Variant | Circle | Guide ring | Message | Actions |
|---|---|---|---|---|
| `starting` | `#111`, 32px `Camera` in `white/70` | Dashed | "Starting the camera…" | Ghost "Upload a photo instead" |
| `live` | Mirrored camera at full opacity | Dashed | "Centre your face in the circle" / "Look straight at the camera, in good light." | Primary `2xl` "Take selfie", ghost "Upload a photo instead" |
| `blocked` | `#111`, 32px `CameraSlash` in `white/70` | Dashed | "We can’t use your camera" / "Allow camera access in your browser, or upload a selfie instead." | Primary `2xl` "Upload a selfie", ghost "Try the camera again" |
| `scanning` | The still, with the white band sweeping | One arc spinning | "Looking for you…" / "Checking N photos" | None |

## Sizes

Fixed size, one row.

| Scale | Prop value | Height | Padding (x / y) | Gap | Type token | Icon | Radius |
|---|---|---|---|---|---|---|---|
| M | — (fixed) | Frame `w-full max-w-[300px]`, square; ring box 16px larger | — | Buttons 8px apart | Title `16-SB` (16/20, 600); hint `13-R` (13/16, 400); waiting `14-R` (14/20, 400); privacy `12-R-P` (12/18, 400) | Placeholder 32px; button icons 18px (primary), 16px (ghost) | full (circle) |

Buttons: [Button](../primitives/Button.md) `default` `lg` (48px) and `ghost` `md` (40px), both full width.

## States

| State | Trigger | What changes |
|---|---|---|
| Waiting (starting) | Mounts; "Try the camera again" | Asks for the front camera (`facingMode: 'user'`, ideal 720×720, no audio). Video at 0 opacity, camera icon shows. |
| Live | Camera opens | Video fades to full opacity; "Take selfie" appears. |
| Blocked camera | No `getUserMedia`, or permission refused or failed | Camera-slash icon; upload becomes the primary action; ghost becomes "Try the camera again". |
| Scanning | "Take selfie", or an image file picked | Camera stops. Still shows (capture: centre square, mirrored, JPEG at 0.85). Buttons hide. The band sweeps and the ring spins for 2.2s, then `onFound`. |
| Hover / focus-visible / pressed | | Per Button. The frame isn't interactive. |
| Disabled | | None. "Take selfie" does nothing until the video has a size. |
| Error | A non-image file | Ignored silently; the state doesn't change. |
| Empty | | None. |

The camera stops on unmount, on capture, on upload and on retry. A camera that opens after the step was left or restarted is shut at once (`attempt` counter).

## Spacing and layout

- Root: `flex flex-col items-center text-center`.
- Frame: `relative mx-auto aspect-square w-full max-w-[300px]`; inner circle `absolute inset-0 overflow-hidden rounded-full bg-[#111]`.
- Video, still: `h-full w-full object-cover`; the video is mirrored (`-scale-x-100`).
- Guide ring: SVG `absolute -inset-2`, `h-[calc(100%+16px)] w-[calc(100%+16px)]` (8px outside the circle), `pointer-events-none`. Circle `r=49` in a 100 viewBox, `stroke="var(--type-0)"` (#181818), `strokeWidth 0.8` (about 2.5px at 316px), round caps. Dashes `2 4` waiting; `60 248` scanning (one arc of about 70°).
- Scan band: `absolute inset-x-0`, 64px tall (`h-16`), gradient `transparent → white/35 → transparent`.
- Message: 24px below the frame (`mt-6`), at least 64px tall so the layout doesn't jump; hint 4px below the title.
- Actions: 16px below (`mt-4`), `grid w-full gap-2`.
- Privacy line: 24px below (`mt-6`), `type-3` (#919191).
- Message colours: title `type-0`, hint and waiting text `type-2` (#71717a).

## Responsive behaviour

| Width | Behaviour |
|---|---|
| Phone (< 640) | The frame fills the width up to 300px (300px at 390px wide, inside 20px pane padding). Buttons are full width and stacked, primary on top, per CLAUDE.md rule 1. They sit in the scrolling body rather than a fixed bottom bar. |
| Tablet (640–1023) | Same; 300px frame. |
| Desktop (≥ 1024) | Same. |

## Motion

| What moves | Property | Duration | Easing / spring | Trigger |
|---|---|---|---|---|
| Live video | opacity 0 → 1 | 300ms | CSS default (`transition-opacity duration-300`) | Camera starts |
| Scan band | top -20% → 100% → -20% | 2.2s, once | `easeInOut` | Scanning |
| Guide ring | rotate 0 → 360°, dashes `2 4 → 60 248` | 1.1s per turn, repeating | linear | Scanning; snaps back (duration 0) otherwise |

The app curve `[0.22, 1, 0.36, 1]` isn't used here.

## Accessibility

- The message block is `aria-live="polite"`, so state changes are read out.
- The still is `alt="Your selfie"`. The video has no label. The ring and band are `aria-hidden`.
- The file input is hidden; the visible buttons open it, so it works by keyboard.
- `autoPlay playsInline muted` keeps iOS from going full screen.

## Content

- "Starting the camera…"
- "Centre your face in the circle" / "Look straight at the camera, in good light."
- "We can’t use your camera" / "Allow camera access in your browser, or upload a selfie instead."
- "Looking for you…" / "Checking N photos"
- Buttons: "Take selfie", "Upload a selfie", "Upload a photo instead", "Try the camera again".
- "Your selfie is only used to find you in this gallery. It isn’t saved or shared."

## Usage

- **Do:** remount it (`key`) to scan again; it starts the camera on mount.
- **Do:** keep the privacy line.
- **Don't:** assume the camera works; the upload path must stay.

## Known gaps

- Hard-coded `bg-[#111]` for the circle, plus `white/70` and `white/35`.
- `DesignSystem.md` calls the guide ring 1px; at 300px it renders about 2.5px (`strokeWidth 0.8` of a 100 viewBox).
- Motion uses `easeInOut`, linear and the CSS default, not the app curve.
- A non-image upload is ignored with no message.
- The scan is simulated: a fixed 2.2s, always the same match.
- "Checking N photos" isn't pluralised.
