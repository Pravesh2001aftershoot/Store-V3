# ProjectCard

A portfolio gallery card: a 4:5 cover that scrubs through preview photos on mouse hover, with the title, genre, location and photo count below.

| | |
|---|---|
| Source | `src/portfolio/components/ProjectCard.jsx` (`export function ProjectCard`) |
| Used in | `WorkGrid` (grid view on `/portfolio`), `ProjectPage` ("More …" row on `/portfolio/:slug`), `WebsitePage` (Portfolio section on `/site`) |
| Built on | react-router `Link`, Phosphor `ArrowUpRight`, `cn()` |

## Anatomy

1. **Card**: a `Link` to `/portfolio/<slug>`, the hover and focus group.
2. **Cover frame**: 4:5, `surface-2` behind the image.
3. **Cover image**.
4. **Scrub frames** (mounted on first mouse hover): up to four more photos stacked on the cover.
5. **Hover bar**: a bottom gradient holding the progress bars (left) and a white arrow disc (right).
6. **Meta row**: title and "Genre · Location" on the left, photo count on the right.

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `g` | gallery | | Uses `slug`, `title`, `genreLabel`, `location`, `count`, `cover.src` and `previews` (cover first, then up to 4 photos). |
| `eager` | boolean | | `loading="eager"` on the cover when true (the first 6 in `WorkGrid`), `lazy` otherwise. |

## Variants

| Variant | Background | Text / icon | Border | Shadow | Use for |
|---|---|---|---|---|---|
| Default | Cover on `surface-2` (#f6f6f6) | Title `type-0` (#181818), genre and location `type-2` (#71717a), count `type-3` (#919191) | none | none | Every gallery card |

The cover is square-cornered, like the gallery grid.

## Sizes

| Scale | Piece | Size | Type token |
|---|---|---|---|
| XS | Progress bar | 20 × 2px (`w-5 h-0.5`), `rounded-full` | — |
| S | Genre · location, count | | `13-R` (13/16) |
| M | Title | | `16-M` (16/20, 500) |
| L | Arrow disc | 36px (`h-9 w-9`), 16px bold arrow | — |

The card has no size prop; its width comes from the grid.

## States

| State | Trigger | What changes |
|---|---|---|
| Default | | Cover only; hover bar at opacity 0. |
| Hover | Pointer over the card | Cover zooms to 1.03. Hover bar fades in. |
| Scrub | Mouse moves across the cover (`pointerType === 'mouse'`) | Frame = `floor(x / width × frames)`. That frame shows at opacity 100 (others 0), pre-scaled to 1.03. Its progress bar turns `static-white` (others `static-white/40`). |
| Leave | Pointer leaves | Back to the cover (frame 0); scrub frames stay mounted but hidden. |
| Focus-visible | Keyboard focus on the card | 2px `ring` (#181818) round the cover with a 2px `surface-0` offset (`group-focus-visible:ring-2`). The link's own outline is off (`outline-none`). |
| Touch / pen | Non-mouse pointer | No scrub, no frames mounted; hover styles may still apply on tap. |
| Single photo | `previews` has one photo | One progress bar; nothing to scrub. |
| Missing cover | Image fails | `surface-2` frame. |
| Pressed / disabled / selected / loading / error | | Not built in. |

## Spacing and layout

- Cover frame: `relative aspect-[4/5] overflow-hidden`.
- Images: `absolute inset-0 h-full w-full object-cover`, `decoding="async"`.
- Hover bar: `absolute inset-x-0 bottom-0`, `p-3` (12px), `pt-12` (48px), `bg-gradient-to-t from-scrim/45 to-transparent`, `pointer-events-none`. Bars 4px apart (`gap-1`).
- Arrow disc: `rounded-full bg-static-white text-type-0`.
- Meta row: `mt-3` (12px), 12px gap; title and genre line `truncate`; genre line `mt-0.5` (2px); count `shrink-0 tabular-nums`.

## Responsive behaviour

| Width | Behaviour |
|---|---|
| Phone (< 640) | Full column width (one per row below 480px in `WorkGrid`, two in `ProjectPage` and `WebsitePage`). No scrub on touch. |
| Tablet (640–1023) | Two per row in `WorkGrid`. |
| Desktop (≥ 1024) | Three per row (four from 1536px in `WorkGrid`). Mouse scrub works. |

Phone rules (CLAUDE.md): the card is a link, not a button; none apply.

## Motion

| What moves | Property | Duration | Easing | Trigger |
|---|---|---|---|---|
| Cover | `scale 1 → 1.03` | 700ms | `cubic-bezier(.22,1,.36,1)` | Card hover |
| Hover bar | `opacity 0 → 1` | 300ms | Tailwind default | Card hover |
| Scrub frames | opacity 0 / 100 | instant | — | Frame change |
| Progress bar | colour `static-white/40 ↔ static-white` | 150ms | Tailwind default | Frame change |

## Accessibility

- The whole card is one link; its name is the meta row's text (title, genre, location, count).
- Images are `alt=""`: the title carries the meaning.
- The scrub is mouse only and has no keyboard or touch equivalent.
- The focus ring is drawn on the cover, not the whole card.

## Content

"{genreLabel} · {location}", "{count} photos".

## Usage

- **Do:** pass `eager` only for cards above the fold.
- **Do:** keep `previews` to five or fewer; each becomes a band of the cover's width.
- **Don't:** round the cover; portfolio work is square-cornered.

## Known gaps

- The scrub is mouse only; touch and keyboard users see the cover only.
- Covers don't fade in when loaded (gallery tiles do).
- With one preview the progress bar still shows a single bar.
- The arrow disc uses `bg-static-white` rather than `surface-1`.
