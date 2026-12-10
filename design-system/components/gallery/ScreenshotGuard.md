# ScreenshotGuard

A full-screen blur that covers the gallery whenever a screenshot is likely, for galleries with screenshot protection on.

| | |
|---|---|
| Source | `src/gallery/components/ScreenshotGuard.jsx` (`export default ScreenshotGuard`) |
| Used in | `GalleryPage` (`src/gallery/GalleryPage.jsx`), rendered only when `perms.screenshot` is on |
| Built on | framer-motion (`motion`, `AnimatePresence`), `createPortal` into `document.body`, Phosphor `ImageBroken` |

## Anatomy

1. **Shield**: a fixed full-screen layer, translucent page colour with a heavy backdrop blur.
2. **Icon circle**: 48px, `surface-1`, with a 22px `ImageBroken` icon.
3. **Title**: "Photos are protected".
4. **Line**: "Screenshots are turned off in this gallery."

## API

No props. Mounting it turns protection on; unmounting removes every listener.

| Listens for | Does |
|---|---|
| `keydown` / `keyup`: Print Screen, or ⌘⇧3 / 4 / 5 (`3`, `4`, `5`, `#`, `$`, `%`) | Shows the shield for 2.5s (`HOLD_MS`) and clears the clipboard (`writeText('')`). |
| `blur`, `visibilitychange` (hidden) | Shows the shield until focus returns. |
| `focus`, `visibilitychange` (visible) | Hides the shield after 250ms. |
| `contextmenu` on any `<img>` | Prevents the menu ("Save image"). |

## Variants

| Variant | Background | Text / icon | Border | Shadow | Use for |
|---|---|---|---|---|---|
| Shield | `surface-0-90` (#fafafa at 60%) + `backdrop-blur-2xl` (40px) | | none | none | The cover |
| Icon circle | `surface-1` (#ffffff) | `type-0` (#181818), 22px | none | `0 1px 2px rgba(0,0,0,.08)` | |
| Title | | `text-16-sb` (16/20, 600) `type-0` | | | |
| Line | | `text-13-r` (13/16, 400) `type-2` (#71717a) | | | |

## Sizes

| Scale | Prop value | Height | Padding (x / y) | Gap | Type token | Icon | Radius |
|---|---|---|---|---|---|---|---|
| XS | — | — | — | — | — | — | — |
| S | — | — | — | — | — | — | — |
| M | — | — | — | — | — | — | — |
| L | — | Full screen; 48px icon circle | 24px x (`px-6`) | 16px icon to title, 4px title to line | `text-16-sb`, `text-13-r` | 22px | full (circle) |

Fixed size: always the whole viewport.

## States

| State | Trigger | Background | Text / icon | Border / ring | Other |
|---|---|---|---|---|---|
| Hidden | Default | | | | Not rendered. |
| Shown, timed | Screenshot key | `surface-0-90` + blur | | | Hides after 2.5s; a new key press restarts the timer. |
| Shown, held | Window blur or tab hidden | same | | | Stays until focus returns, then hides 250ms later. |
| Hover / focus / pressed / selected / disabled / loading / error / empty | | | | | None. It has no controls. |

## Spacing and layout

- `fixed inset-0 z-[200]`, `grid place-items-center`, `text-center`, 24px side padding.
- Content column: `max-w-[320px]`, centred. Title `mt-4` (16px), line `mt-1` (4px).
- `z-[200]` is the highest layer in the gallery, above `BottomSheet` (`z-[80]`), toasts (`z-[60]`) and the lightbox (`z-50`).

## Responsive behaviour

| Width | Behaviour |
|---|---|
| Phone (< 640) | Same layout. Phones have no Print Screen; the long-press image menu is blocked, and switching apps (blur / hidden) shows the shield. |
| Tablet (640–1023) | Same. |
| Desktop (≥ 1024) | Same. Key shortcuts and window blur both trigger it. |

No buttons, so the CLAUDE.md phone rules don't apply.

## Motion

| What moves | Property | Duration | Easing / spring | Trigger |
|---|---|---|---|---|
| Shield | `opacity 0 → 1`; exit reverses | 0.15s | `[0.22, 1, 0.36, 1]` | Shown / hidden |

## Accessibility

- The shield is `role="alert"`, so its text is announced each time it shows.
- It has no controls and takes no focus.
- Blocking the context menu on images also removes "Copy image" and "Open image in new tab" for all visitors, including keyboard users who open the menu with the context-menu key.

## Content

- Title: "Photos are protected"
- Line: "Screenshots are turned off in this gallery."

## Usage

- **Do:** mount it only when the photographer's setting is on.
- **Don't:** present it as real protection; a browser can't block screenshots or screen recording. It deters casual capture only.

## Known gaps

- Overlap with `Photo`: the tile's long-press handler already blocks the touch image menu on grid tiles in every gallery, protection on or off. Only the mouse right-click menu, and images outside the grid (lightbox, cover), depend on this guard.
- `role="alert"` re-announces on every window blur, which can be noisy for screen reader users switching windows.
- Hard-coded icon-circle shadow `0 1px 2px rgba(0,0,0,.08)` (same value as the segmented pill in `NavBar`).
- Doesn't respond to Windows' Win+Shift+S or other OS tools until the window loses focus.
