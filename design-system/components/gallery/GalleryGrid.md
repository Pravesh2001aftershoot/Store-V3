# GalleryGrid

The gallery's photo grid: masonry columns or justified rows, split into titled collection sections, with infinite scroll.

| | |
|---|---|
| Source | `src/gallery/components/GalleryGrid.jsx` (`export default GalleryGrid`, `export const sectionId`) |
| Used in | `GalleryPage` (`src/gallery/GalleryPage.jsx`), under the `NavBar`, for all photos, Favourites, Hidden, People and sets |
| Built on | `Photo`, `SectionHeader` (`src/gallery/templates/set-header/`), `COLUMNS` / `GAP` / `MARGIN` (`src/gallery/lib/settings.js`), `masonry` / `justifiedRows` (`src/gallery/lib/layout.js`), `useBreakpoint` / `useInfinite` (`src/gallery/lib/hooks.js`) |

## Anatomy

1. **Section**: `<section aria-label="Photos">`, max 1800px, centred, padded by the page margin on the top and sides.
2. **Block** (one per collection): an optional **collection heading** (`SectionHeader`, `id` from `sectionId(title)`), then the photos.
3. **Layout**: one of a single column, masonry columns, or justified rows of `Photo` tiles.
4. **Spacers** (justified rows only): empty flex cells that pad a short last row so it keeps the row height.
5. **Footer line**: a 112px area that holds the loading spinner, "You’ve seen all N photos", or the empty message. It is also the infinite-scroll sentinel.

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `photos` | `{ id, w, h, thumb, name, … }[]` | | One flat list. Indexes passed back are into this list. |
| `sections` | `{ title, start, end }[]` | | Splits `photos` into titled blocks. Leave it out for one untitled block (Search). The gallery passes one section over the whole list for Favourites, Hidden and an open set (titled with the set's name), so they get a heading too. |
| `settings` | `{ orientation, size, spacing, hover, corners, reveal }` | | Grid look. See Variants. |
| `favorites` / `hidden` | `Set` of ids | | Passed to each tile. |
| `onFavorite` / `onHide` | `(id) => void` | | Tile actions. |
| `onOpen` | `(index) => void` | | Opens the lightbox. |
| `onBuy` | `(photo) => void` | | Tile Buy action. |
| `selecting` | boolean | `false` | Multi-select mode for every tile. |
| `selected` | `Set` of ids | | Which tiles are selected. |
| `onSelect` | `(index, event) => void` | | Leave it out to turn off multi-select (a client's own set). |
| `headings` | `{ styleFor(title), words(title, count) }` | | Heading styles from `useSectionConfig`. Required when `sections` are passed. |
| `onEditHeading` | `(title) => void` | | Adds the heading's edit pencil. |
| `resetKey` | any | | Changing it resets infinite scroll to the first batch. |
| `minCount` | number | `0` | Shows at least this many photos (used to jump to a section further down). |
| `emptyMessage` | string | `'No photos here yet'` | Shown when `photos` is empty. |

## Variants

The grid has no colours of its own. Tiles sit on `surface-2` (#f6f6f6) until they load. Its variants are the five grid settings, saved per gallery by the photographer (`useGridDefaults`) and overridable by the client for orientation, size and spacing (`useGridSettings`, in the URL).

### Orientation

| Value | Layout | Use for |
|---|---|---|
| `vertical` (default) | Masonry: equal-width columns; each photo goes into the shortest column (`masonry()`), so appending never moves placed photos. | Mixed portrait and landscape sets |
| `horizontal` | Justified rows: exactly N photos per row, all the same height, filling the width (`flex: <w/h> 1 0%`). A short last row is padded with spacers at the row's average ratio. | A calmer, row-by-row read |
| either, with 1 per row | A single column; each photo is full width at its own aspect ratio. | Large size on phones |

### Size (photos per row)

| Value | Phone | Tablet | Desktop |
|---|---|---|---|
| `small` | 2 | 3 | 4 |
| `medium` (default) | 2 | 3 | 3 |
| `large` | 1 | 2 | 2 |

### Spacing

| Value | Gap (phone / tablet / desktop) | Page margin (phone / tablet / desktop) |
|---|---|---|
| `airy` | 16 / 32 / 48px | 16 / 32 / 48px |
| `thin` (default) | 4 / 4 / 4px | 4 / 16 / 16px |
| `none` | 0 | 0 |

### Corners, hover and reveal

| Setting | Values | Effect |
|---|---|---|
| `corners` | `edgy` (default), `rounded` | Square tiles, or `rounded-lg` (12px) tiles that clip the image. |
| `hover` | `true` (default), `false` | Tile image zooms to 1.02 and a `scrim-35 → transparent` bottom gradient fades in on hover. Off, neither happens. See `Photo`. |
| `reveal` | `none` (default), `blur`, `color`, `pop`, `align`, `zoom`, `parallax`, `unveil` (`REVEAL`; labels None, Basic - Blur, Basic - Color, Pop, Align, Zoom, Parallax, Unveil) | How each tile arrives as the grid loads and as it scrolls into view, from the interaction library's `REVEALS` (Interactions.md › Reveals). Tiles in a row step in one `stagger` apart: the grid passes each `Photo` its column (masonry) or its place in the row (justified rows) as `order`. |

`corners`, `hover` and `reveal` always come from the photographer's defaults; the client can't change them.

## Sizes

| Scale | Prop value | Height | Padding (x / y) | Gap | Type token | Icon | Radius |
|---|---|---|---|---|---|---|---|
| XS | — | — | — | — | — | — | — |
| S | — | — | — | — | — | — | — |
| M | — | Fills its container; tile heights follow each photo's aspect ratio | page margin (see Spacing) | see Spacing | `text-13-r` (footer line) | 20px spinner | per `corners` |
| L | — | — | — | — | — | — | — |

Fixed size: the grid fills the width. Tile size comes from the Size setting, not a size prop.

## States

| State | Trigger | Background | Text / icon | Border / ring | Other |
|---|---|---|---|---|---|
| Default | | none (page `surface-0` shows through gaps) | | | First 24 photos shown. |
| Hover / focus / pressed | | | | | Per tile; see `Photo`. |
| Selecting | `selecting` | | | | Passed to every tile: taps toggle selection; see `Photo`. |
| Selected | `selected` has the id | | | | Per tile; see `Photo`. |
| Loading | The sentinel comes within 1200px of the viewport | | 20px spinner: 2px `type-3/30` ring with a `type-2` (#71717a) top | | Spins (`animate-spin`). After a 350ms simulated delay the next 24 photos appear. |
| Done | Every photo is shown | | "You’ve seen all N photos", `text-13-r` (13/16, 400) `type-3` (#919191) | | |
| Empty | `photos` is empty | | `emptyMessage` in `text-13-r type-3` | | |
| Disabled / Error | | | | | None. |

## Spacing and layout

- Section: `mx-auto w-full max-w-[1800px]`, padding `margin margin 0` (inline style from `MARGIN`). No bottom padding; the footer line provides it.
- Gaps between columns, rows and tiles are an inline `gap` from `GAP`.
- Masonry: a `flex items-start` row of `flex-1 min-w-0` columns, each `flex-col`.
- Justified: a `flex-col` of `flex` rows; each cell's flex grow is its width ÷ height.
- Headings render above their block and carry the section `id` (`collection-<slug>`, from `sectionId(name)`), which the nav jumps to and scroll-spies.
- Footer line: `flex h-28` (112px), centred.
- Blocks with no loaded photos yet are skipped, so a heading never shows without photos under it.

## Responsive behaviour

| Width | Behaviour |
|---|---|
| Phone (< 640) | 2 per row (1 for Large, as a single full-width column). Thin: 4px gaps and 4px margin. Airy: 16px. |
| Tablet (640–1023) | 3 per row (2 for Large). Thin: 4px gaps, 16px margin. Airy: 32px. |
| Desktop (≥ 1024) | 4 / 3 / 2 per row. Thin: 4px gaps, 16px margin. Airy: 48px. |

The tiers come from `useBreakpoint()` in JavaScript, not CSS breakpoints. The grid has no buttons of its own, so the CLAUDE.md phone rules don't apply to it directly.

## Motion

| What moves | Property | Duration | Easing / spring | Trigger |
|---|---|---|---|---|
| Spinner | rotate | 1s, infinite | linear (`animate-spin`) | Loading next batch |
| Layout change | none | instant | — | Orientation, size or spacing changes; tiles remount, but already-loaded images don't fade in again (`Photo`'s `seen` cache). With a `reveal` set, the remounted tiles in view play it again. |
| Tiles | per `reveal` (Interactions.md › Reveals) | 700–1400ms, `order × stagger` delay | app curve `[0.22, 1, 0.36, 1]` | Each tile's first time in view (10% above the bottom edge). New batches play as they scroll in. Changing `reveal` remounts the tiles (the run's key includes it), so the editor preview replays it. Off under reduced motion. |

Tile motion is in `Photo`.

## Accessibility

- The grid is a `<section aria-label="Photos">`.
- Collection headings are `<h2>`s (in `SectionHeader`) with the section `id`.
- The spinner has `aria-label="Loading more photos"` but no role, so it isn't announced.
- Justified-row spacers are `aria-hidden`.
- Tile labels and keyboard support are in `Photo`.

## Content

- "You’ve seen all {N} photos"
- Default empty: "No photos here yet". `GalleryPage` passes:
  - Favourites: "No favourites yet. Tap the heart on any photo to add it here."
  - Hidden: "No hidden photos. Photos you hide will wait here."
  - People, all together: "No photos with all of these people together. Try showing any of them."
  - People, any: "No photos of these people right now — they may be hidden."
  - A set: "Nothing in this set right now — its photos may be hidden."

## Usage

- **Do:** pass `resetKey` (the view) so switching views starts at the top batch.
- **Do:** leave out `onSelect` where multi-select isn't offered.
- **Do:** use `sectionId(name)` to build links or scroll targets for a collection.
- **Don't:** set tile widths yourself; the grid gives each tile its width or flex share.
- **Don't:** add new spacing or size values outside `settings.js`.

## Known gaps

- The empty state is a single `13-R type-3` line in the 112px footer area, not the designed empty state (title, explanation, action) in DesignSystem.md.
- The spinner isn't announced (no `role="status"`).
- Layout changes (orientation, size, spacing) and hiding a photo reflow instantly, with no motion.
- Infinite scroll uses a simulated 350ms delay (`useInfinite`), standing in for a paginated API.
