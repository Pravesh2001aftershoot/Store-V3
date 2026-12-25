# Photo

One gallery tile: the photo at its own aspect ratio, hover actions, the select check, the favourite badge, and a long press into multi-select.

| | |
|---|---|
| Source | `src/gallery/components/Photo.jsx` (`export default Photo`; also exports `downloadLabel` and `LeftBadge`; internal `useLongPress`) |
| Used in | `GalleryGrid` (every tile in the client gallery) |
| Built on | `useDownloadAction` (`src/gallery/lib/downloads.js`), `usePermissions` (`src/gallery/lib/visitor.js`), `downloadPhoto` / `sharePhoto` (`src/gallery/lib/actions.js`), `LeftBadge`, Phosphor icons, `cn()` |

## Anatomy

1. **Tile**: a `<figure>` (rendered by `Reveal` with `as="figure"`, so it plays the grid's reveal) at the photo's aspect ratio, `surface-2` behind the image, clipped (`overflow-hidden`).
2. **Open button**: a full-tile `<button>` holding the image. Opens the lightbox, or toggles selection while selecting.
3. **Image**: `object-cover`, fades in once loaded. Wrapped in `RevealMedia`, which zooms or drifts it inside the tile for the `zoom`, `unveil` and `parallax` reveals.
4. **Bottom gradient** (hover effect on): `scrim-35 → transparent` from the bottom.
5. **Hide button** (top right): a 32px circle with an eye-slash (or an eye in the Hidden view).
6. **Action row** (bottom right): 32px circles for Favourite, Download (with `LeftBadge`), Share and Buy.
7. **Select check** (top left): a 24px circle with a tick.
8. **Favourite badge**: a 16px white filled heart, top left (bottom left while selecting).
9. **Watermark**: the brand kit's `Watermark` (`where="grid"`) over the image, under the hover actions; nothing unless the kit's watermark is on and shows on the grid. See Watermark.

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `photo` | `{ id, w, h, thumb, name }` | | Image, aspect ratio and labels. |
| `favorite` | boolean | | Fills the heart and shows the badge. |
| `onFavorite` | `() => void` | | Heart button. |
| `hidden` | boolean | | Swaps the hide icon to an eye ("Unhide"). |
| `onHide` | `() => void` | | Hide button. |
| `onOpen` | `(event) => void` | | Tile click when not selecting. |
| `onBuy` | `() => void` | | Buy button. |
| `selecting` | boolean | | Multi-select mode. |
| `selected` | boolean | | Selected look. |
| `onSelect` | `(event) => void` | | Tile click while selecting, the check, and long press. Leave it out to drop the check and long press. |
| `hoverEffect` | boolean | `true` | Zoom and gradient on hover (the grid's Hover effect setting). |
| `rounded` | boolean | `false` | 12px corners (the grid's Corners setting). |
| `reveal` | key of `REVEALS` | `'none'` | How the tile arrives as it scrolls into view (the grid's Reveal setting). See Interactions.md › Reveals. |
| `order` | number | `0` | The tile's place in its row; delays the reveal by `order × stagger`. |
| `style` | object | | Merged after the aspect ratio. The grid passes `width` or `flex`. |
| `className` | string | | Merged onto the figure with `cn()`. |

Which actions show also depends on the visitor's permissions: Hide needs `can.hide.on`, Favourite `can.favorites.on`, Share `can.share`, and Download `dl.allowed` (or no download context). Download and Share also need the photo's set to allow them: `setAllows(can, photo, 'download' | 'share')` from `src/gallery/lib/visitor.js` is false for photos in a set the photographer made not downloadable / not shareable (dashboard Settings → Sets → Set settings), so those buttons aren't rendered. Buy always shows.

## Variants

| Variant | Background | Text / icon | Border | Shadow | Use for |
|---|---|---|---|---|---|
| Edgy tile (default) | `surface-2` (#f6f6f6) | | none | none | Square-cornered grids |
| Rounded tile (`rounded`) | `surface-2` | | none | none | `rounded-lg` (12px) corners; the image clips to them |
| Action / hide button | `surface-1-90` (#ffffff at 90%) + `backdrop-blur` (8px) | `type-0` (#181818), 16px icon | none | none | Tile actions over the photo |
| Favourited heart (button) | `surface-1-90` | 16px filled heart in `destructive` (#dc2626) | none | none | |
| Select check, off | `scrim-20` | tick `transparent` | 2px `static-white-90` | `0 1px 4px rgba(0,0,0,.25)` | |
| Select check, on | `primary` (#181818) | 12px bold tick `primary-foreground` (#fafafa) | 2px white | `0 1px 4px rgba(0,0,0,.3)` | |
| Favourite badge | | 16px filled white heart, `drop-shadow` | | Tailwind `drop-shadow` | A favourite, at a glance |

## Sizes

| Scale | Prop value | Height | Padding (x / y) | Gap | Type token | Icon | Radius |
|---|---|---|---|---|---|---|---|
| XS | — | 24px (select check, `h-6 w-6`) | 0 | — | — | 12px | full |
| S | — | 32px (action and hide buttons, `h-8 w-8`) | 0 | 6px between actions (`gap-1.5`) | — | 15px | full |
| M | — | — | — | — | — | — | — |
| L | — | — | — | — | — | — | — |

The tile itself has no size prop: its width comes from the grid and its height from `aspect-ratio: w / h`. Grid size, spacing and corners are documented as variants in `GalleryGrid`.

## States

| State | Trigger | Background | Text / icon | Border / ring | Other |
|---|---|---|---|---|---|
| Default | | `surface-2` until the image loads | | | Actions, hide and check hidden (`opacity-0`). Cursor `zoom-in`. |
| Loading | Image not yet loaded | `surface-2` | | | Image `opacity-0`, then fades to 1. Images already loaded once (module-level `seen` set) start visible. |
| Hover (tile) | Pointer over | | | | Image scales to 1.02 and the gradient fades in (only with `hoverEffect`). Action row, hide button and check fade in. Favourite badge hides. |
| Hover (action / hide button) | Pointer over | `surface-1` (solid) | | | |
| Hover (select check, off) | Pointer over | `scrim-35` | | | |
| Focus-visible | Keyboard focus | | | | The action row shows when focus is inside it (`focus-within`); hide and check show on their own `focus-visible`. The hide button and the action row are `IconButton`s (`photo`, `sm`) with a 2px `ring` (#181818) and 2px offset; the open button and check have the browser default outline. |
| Pressed | | | | | No pressed style. |
| Favourited | `favorite` | | Button heart filled `destructive`; badge shows top left | | |
| Hidden view | `hidden` | | Hide icon becomes `Eye` ("Unhide") | | |
| Selecting | `selecting` | | | | Action row, gradient and hide button are removed. Hover zoom is off. Check always visible but ignores pointer (the whole tile toggles), and leaves the tab order. Favourite badge moves to bottom left. Cursor `pointer`. |
| Selected | `selected` | grey tile shows round the image | Check `primary` with white tick | | Image scales to 0.9 with 4px corners (`rounded-[4px]`). |
| Touch screens | `(hover: none)` | | | | Gradient, action row, hide button and the unselected check are hidden (`[@media(hover:none)]:hidden`). The lightbox carries the actions. |
| Long press | Touch held 450ms without moving 10px | | | | Calls `onSelect`, vibrates 10ms, and swallows the click that follows. The system image menu is suppressed. |
| Disabled / Error / Empty | | | | | None. A missing permission removes the button. |

## Spacing and layout

- Figure: `relative overflow-hidden`, `aspect-ratio` inline.
- Open button: `absolute inset-0`, image `h-full w-full object-cover`, `select-none`, `-webkit-touch-callout: none`, `draggable={false}`.
- Hide button: `absolute right-2 top-2` (8px).
- Action row: `absolute bottom-2 right-2` (8px), `flex gap-1.5` (6px). Order: Favourite, Download, Share, Buy.
- Select check: `absolute left-2 top-2` (8px).
- Favourite badge: `left-2 top-2`, or `bottom-2 left-2` while selecting. `pointer-events-none`.
- `LeftBadge` sits on the Download button's top-right corner; see `LeftBadge`.

## Responsive behaviour

| Width | Behaviour |
|---|---|
| Phone (< 640) | Same tile. On touch screens the hover layers are hidden; tap opens the lightbox and long press starts selection. |
| Tablet (640–1023) | Same. Touch tablets behave as phones; with a mouse, hover shows the actions and the check. |
| Desktop (≥ 1024) | Hover actions and check on pointer devices. |

The tile's layout doesn't change with width; only the input type matters. Its buttons are icon-only, so the full-width and bottom-CTA phone rules don't apply.

## Motion

| What moves | Property | Duration | Easing / spring | Trigger |
|---|---|---|---|---|
| Image | `opacity 0 → 1` | 500ms | `ease-out` | Image loads |
| Image | `scale 1 → 1.02` | 500ms | `ease-out` | Tile hover (`hoverEffect`, not selecting) |
| Tile and image | per `reveal` (Interactions.md › Reveals) | 700–1400ms after `order × stagger` | app curve | First time in view; none with `reveal` `none` or under reduced motion |
| Image | `scale → 0.9`, `border-radius 0 → 4px` | 500ms | `ease-out` | Selected / deselected |
| Bottom gradient | `opacity 0 → 1` | 300ms | Tailwind default curve | Tile hover |
| Action row | `opacity 0 → 1` | 300ms | Tailwind default curve | Tile hover / focus inside |
| Hide button | `opacity`, background | 150ms | Tailwind default `transition` | Tile hover / focus; button hover |
| Action buttons | background | 150ms | Tailwind default | Hover |
| Select check | opacity, background, border | 200ms | Tailwind default curve | Tile hover / focus; selected |
| Favourite badge | `opacity → 0` | 150ms | Tailwind default | Tile hover |

## Accessibility

- Open button: `aria-label="Open {name}"`; while selecting `aria-label="Select {name}"` with `aria-pressed`.
- Image: `alt="{name}"`, `loading="lazy"`, `decoding="async"`.
- Hide: `aria-label` "Hide photo" / "Unhide photo", `aria-pressed={hidden}`, `title` "Hide" / "Unhide".
- Favourite: `aria-label` and `title` "Add to favourites" / "Remove from favourites", `aria-pressed`.
- Download: `aria-label` from `downloadLabel(left)`, for example "Download photo · 12 downloads left"; `title` uses "Download" in place of "Download photo".
- Share: "Share photo" (`title` "Share"). Buy: "Buy a print of this photo" (`title` "Buy a print").
- Select check: `aria-label` "Select {name}" / "Deselect {name}", `aria-pressed`, `title` "Select" / "Deselect". `tabIndex={-1}` while selecting.
- Keyboard: Tab reaches the open button, the hide button, the actions and the check; Enter or Space activates.
- Shift-click range selection is handled by the parent through the event passed to `onSelect`.

## Content

- `title`s: "Hide", "Unhide", "Add to favourites", "Remove from favourites", "Download" (+ " · N downloads left" / " · no downloads left"), "Share", "Buy a print", "Select", "Deselect".

## Usage

- **Do:** let the grid set the width; the tile keeps its own aspect ratio.
- **Do:** leave out `onSelect` where multi-select isn't offered (a client's set).
- **Don't:** show tile actions on touch screens; the lightbox is the touch path.
- **Don't:** add a fifth action to the hover row; four 32px buttons already crowd small tiles.

## Known gaps

- No focus-visible ring on the open button or the check.
- The hide button fades at 150ms while the action row fades at 300ms, so they don't appear together.
- Image transitions are 500ms; Interaction.md says 700ms.
- Motion uses `ease-out` and Tailwind's default curve, not the app curve `[0.22, 1, 0.36, 1]`.
- Hard-coded shadows on the check (`0 1px 4px rgba(0,0,0,.25)` / `.3`).
- Hiding a photo removes the tile instantly, with no motion.
- Buy has no permission check and always shows.
