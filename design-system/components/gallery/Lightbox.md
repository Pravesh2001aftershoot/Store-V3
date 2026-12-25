# Lightbox

The gallery's full-screen photo viewer (the loupe): one photo on a dark background, a header of photo actions, previous and next buttons, and a film strip.

| | |
|---|---|
| Source | `src/gallery/components/Lightbox.jsx` (`export default Lightbox`; internal `FilmStrip`, `useCoarsePointer`) |
| Used in | `GalleryPage` (`src/gallery/GalleryPage.jsx`). The Builder has its own, separate `Lightbox` in `src/pages/Builder.jsx`. |
| Built on | The Foundations `Button` (`light`, Buy print) and `IconButton` (`dark`, header), framer-motion (`motion`, `AnimatePresence`, variants, `drag`), `LeftBadge` / `downloadLabel` (`Photo.jsx`), `useDownloadAction`, `usePermissions`, `downloadPhoto` / `sharePhoto`, Phosphor icons |

## Anatomy

1. **Viewer**: a fixed full-screen `type-0` panel with white text.
2. **Header**: the position ("3 / 120") and the file name on the left; icon buttons on the right: Favourite, Hide, Download (with `LeftBadge`), Share, **Buy print**, Close.
3. **Stage**: the photo, centred and contained, with **Previous** and **Next** buttons over its left and right edges. The brand kit's `Watermark` (`where="view"`) sits on the photo itself (its measured box, re-measured on load and resize), not on the black around it. See Watermark.
4. **Film strip**: a row of thumbnails along the bottom.

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `photos` | `{ id, src, thumb, name }[]` | | The list to page through (the current view). |
| `index` | number or `null` | | The open photo. `null` (or an index with no photo) closes the viewer. |
| `onIndex` | `(index) => void` | | Previous, next, keys, swipe and film strip. Wraps from last to first and back. |
| `onClose` | `() => void` | | Close button and Esc. |
| `favorites` / `hidden` | `Set` of ids | | Heart and hide state. |
| `onFavorite` / `onHide` | `(id) => void` | | Header actions. What happens after hiding (step to the next photo, close) is the parent's job. |
| `onBuy` | `(photo) => void` | | Buy print. |

Header actions follow the visitor's permissions: Favourite needs `can.favorites.on`, Hide `can.hide.on`, Share `can.share`, Download `dl.allowed` (or no download context). Download and Share also need the current photo's set to allow them (`setAllows(can, photo, 'download' | 'share')` from `src/gallery/lib/visitor.js`; dashboard Settings → Sets → Set settings), so paging onto a photo in a not-downloadable or not-shareable set drops that button. Buy print and Close always show.

## Variants

| Variant | Background | Text / icon | Border | Shadow | Use for |
|---|---|---|---|---|---|
| Viewer | `type-0` (#181818) | white | none | none | The whole screen |
| Header icon button | transparent | `static-white-80`, 20px icon | none | none | Favourite, Hide, Download, Share, Close |
| Favourited heart | transparent | filled heart in `destructive` (#dc2626) | none | none | |
| Prev / next | transparent | `static-white-80`, 24px caret | none | none | |
| Buy print | `Button variant="light" size="xl"`: `static-white` | `type-0`, `text-14-m`, 16px `Handbag` | none | none | The one filled action |
| Position / name | | `text-13-r` (13/16, 400) `static-white-60`, `tabular-nums` | | | |
| Film-strip thumb | | | 2px ring, `transparent`; current: white with a 2px `type-0` offset | none | |

## Sizes

| Scale | Prop value | Height | Padding (x / y) | Gap | Type token | Icon | Radius |
|---|---|---|---|---|---|---|---|
| XS | — | — | — | — | — | — | — |
| S | — | 56px (film-strip thumbs, phone) | 0 | 8px | — | — | none |
| M | — | 40px (header buttons, prev / next, Buy print) | 0 (icon buttons, 40px wide); 16px x (Buy print) | 4px between header buttons; 8px in Buy print | `text-14-m` (Buy print) | 20px (header), 22px (carets), 16px (Buy print) | full |
| L | — | 80px (film-strip thumbs from `md`) | 0 | 8px | — | — | none |

Fixed size: the viewer always fills the screen. Thumbs keep each photo's aspect ratio (`w-auto`).

## States

| State | Trigger | Background | Text / icon | Border / ring | Other |
|---|---|---|---|---|---|
| Default | `index` set | `type-0` | | | Body scroll locked (`overflow: hidden`). |
| Hover (icon buttons, prev / next) | Pointer over | `static-white-10` | white | | |
| Hover (Buy print) | Pointer over | `--ui--surface-light-hover` | | | |
| Hover (film-strip thumb) | Pointer over | | | | Opacity 50% → 80%. |
| Focus-visible | Keyboard focus | | | | Icon buttons (`IconButton variant="dark" size="lg"`): 2px `ring` with a 2px offset. Buy print: `Button`'s 2px outline with a 2px offset. |
| Pressed | | | | | None. |
| Selected / on: favourited | Photo in `favorites` | | Filled `destructive` heart | | `aria-pressed="true"`. |
| Selected / on: hidden | Photo in `hidden` | | `Eye` icon (Unhide) instead of `EyeSlash` | | `aria-pressed="true"`. |
| Current thumb | Its index is open | | | 2px white ring, 2px `type-0` offset | Opacity 100%, `aria-current="true"`. |
| Other thumbs | | | | transparent ring | Opacity 50%. |
| Download limit | `dl.left` is a number | | `LeftBadge dark` on Download | | |
| Swiping | Coarse pointer, drag | | | | Photo follows the finger (`dragElastic 0.7`) and snaps back. |
| Closed | `index == null` | | | | Not rendered. |
| Disabled / Loading / Error / Empty | | | | | None. The image has no loading state; it appears when the browser draws it. |

## Spacing and layout

- Viewer: `fixed inset-0 z-50 flex flex-col`.
- Header: `flex justify-between`, padding 12px (`px-3 py-3`), 24px sides from `md`. Buttons 4px apart (`gap-1`); Buy print has 4px extra each side (`mx-1`).
- Name: 8px after the position (`ml-2`).
- Stage: `flex-1 min-h-0`, photo centred, `max-h-full max-w-full object-contain`. Padding 8px sides (`px-2`), 80px from `md` (`md:px-20`), 16px bottom (`pb-4`).
- Prev / next: `absolute`, vertically centred, 8px from the edges (`left-2` / `right-2`), 24px from `md`.
- Film strip: `<nav>`, `overflow-x-auto` with no scrollbar, 12px sides and bottom (`px-3 pb-3`), 24px sides and 20px bottom from `md`. Inner row `mx-auto w-max`, 4px padding (keeps the ring from clipping), 8px gap. It centres when it fits and scrolls otherwise.

## Responsive behaviour

| Width | Behaviour |
|---|---|
| Phone (< 640) | Header shows only the position (name hidden) and Buy print reads "Buy" (" print" is `max-sm:hidden`). Swipe moves between photos on coarse pointers. Thumbs are 56px tall. Photo has 8px side padding. |
| Tablet (640–1023) | Name and "Buy print" label show. Thumbs 56px below `md` (768), 80px from `md`; padding steps up at `md`. Touch tablets can swipe. |
| Desktop (≥ 1024) | As tablet from `md`: 80px thumbs, 80px side padding, carets 24px from the edges. |

CLAUDE.md phone rules: the header buttons are compact icon toolbar buttons and Buy print is a compact header button, so the full-width and bottom-CTA rules don't apply. There are no dropdowns.

## Motion

| What moves | Property | Duration | Easing / spring | Trigger |
|---|---|---|---|---|
| Viewer | `opacity 0 → 1` | 0.25s | framer default tween | Open; exit reverses |
| Photo | Enter `x dir×80 → 0`, `opacity 0 → 1`; exit `x → dir×−80`, `opacity → 0` (`mode="popLayout"`, `initial={false}`) | 0.25s | `easeOut` | Previous / next (buttons, keys, swipe, film strip) |
| Photo | `x` under the finger, snaps back (`dragSnapToOrigin`) | spring | framer drag | Swipe; a swipe counts past 60px or 400px/s |
| Icon buttons, Buy print | colour, background | 150ms | Tailwind default `transition` | Hover |
| Thumbs | opacity, ring | 150ms | Tailwind default | Hover, current changes |
| Film strip | scroll to centre the current thumb | browser smooth scroll | browser | Index changes |

## Accessibility

- Viewer: `role="dialog" aria-modal="true"`, `aria-label` is the photo name.
- Keys (while open): Esc closes, ← / → step back and forward.
- Labels: "Favourite" (`aria-pressed`), "Hide photo" / "Unhide photo" (`aria-pressed`, `title` "Hide" / "Unhide"), Download from `downloadLabel(left)` ("Download photo · N downloads left"), "Share photo", "Close", "Previous photo", "Next photo".
- Buy print's name is its text: "Buy print", or "Buy" on phones.
- Film strip: `<nav aria-label="Film strip">`; thumbs are buttons labelled "View {name}", the current one `aria-current="true"`. Thumb images are `alt=""`.
- Focus isn't moved into the viewer on open, isn't trapped, and isn't returned to the tile on close.

## Content

- "{n} / {total}" and the file name.
- "Buy print"; `title`s "Favourite", "Hide", "Unhide", "Download" (+ " · N downloads left"), "Share".

## Usage

- **Do:** pass the current view's photos, so paging stays inside Favourites, a set or People.
- **Do:** handle hide in the parent: step to the next photo, or close when none are left.
- **Don't:** add a second filled button to the header; Buy print is the one primary action.

## Known gaps

- The photo slide uses `easeOut` and the viewer fade uses framer's default, not the app curve `[0.22, 1, 0.36, 1]`.
- No focus management: focus isn't moved in, trapped or restored. It isn't a Radix dialog, unlike the other gallery panes.
- The `FilmStrip` comment says the rail is vertical on desktop; the code always lays it out horizontally.
- Film-strip thumbs use `rounded-none` while tiles can be rounded (`corners: 'rounded'`).
- No loading state for the full-size image.
- The Builder has a different lightbox (crossfade with scale, no swipe).
