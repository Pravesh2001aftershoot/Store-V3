# ProjectRow

A compact list row for a portfolio gallery: thumbnail, title, genre, location, photo count and an arrow. The faster way to scan many galleries.

| | |
|---|---|
| Source | `src/portfolio/components/ProjectCard.jsx` (`export function ProjectRow`) |
| Used in | `WorkGrid` list view (`?view=list`). The view toggle is hidden today (`SHOW_CONTROLS = false`), so the list is reachable only by URL |
| Built on | react-router `Link`, Phosphor `ArrowUpRight` |

## Anatomy

1. **Row**: a `Link` to `/portfolio/<slug>`, a grid.
2. **Thumbnail**: square, `rounded-md`.
3. **Title** (and, on phones, "Genre · Location" under it).
4. **Genre** (from `md`).
5. **Location** (from `md`).
6. **Count**: the year on phones ("’24"), "{count} photos" from `md`.
7. **Arrow** (from `md`).

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `g` | gallery | | Uses `slug`, `title`, `genreLabel`, `location`, `count`, `year`, `cover.src`. |

## Variants

| Variant | Background | Text / icon | Border | Shadow | Use for |
|---|---|---|---|---|---|
| Default | transparent | Title `type-0` (#181818); genre `type-1` (#474747); location and phone genre line `type-2` (#71717a); count and arrow `type-3` (#919191) | Rows divided by `divide-border` (#e4e4e7) in `WorkGrid` | none | List view |

## Sizes

| Scale | Piece | Size | Type token |
|---|---|---|---|
| XS | — | — | — |
| S | Phone genre line, year | | `13-R` (13/16) |
| M | Genre, location, count (`md`) | | `14-R` (14/20) |
| L | Title | | `16-M` (16/20, 500) |
| Thumbnail | | 56px, 72px from `md` | — |
| Arrow | | 18px | — |

## States

| State | Trigger | What changes |
|---|---|---|
| Default | | As above. |
| Hover | Pointer over the row | Fill `→ surface-2` (#f6f6f6). Arrow `type-3 → type-0` and moves 2px right and 2px up. |
| Focus-visible | Keyboard | No style of its own (browser outline round the row). |
| Missing thumbnail | Image fails | `surface-2` square. |
| Pressed / disabled / selected / loading / error / empty | | Not built in. |

## Spacing and layout

- Row: `-mx-3 px-3 py-3` (bleeds 12px into the gutter so the hover fill has room), `rounded-lg` (12px).
- Phone grid: `56px 1fr auto`, 16px gap (`gap-4`).
- From `md`: `72px minmax(0,2fr) minmax(0,1fr) minmax(0,1fr) 80px 24px`, 24px gap (`gap-6`).
- Thumbnail `aspect-square w-full object-cover`. Texts `truncate`; title stack `min-w-0`, genre line `mt-0.5`.
- Count right-aligned, `tabular-nums`.

## Responsive behaviour

| Width | Behaviour |
|---|---|
| Phone (< 640) | Thumbnail, title with "Genre · Location" under it, and the two-digit year on the right. No arrow. |
| Tablet (640–1023) | Same as phone until 768px; then the full six-column row. |
| Desktop (≥ 1024) | Six columns. |

Phone rules (CLAUDE.md): a row link, none apply.

## Motion

| What moves | Property | Duration | Easing | Trigger |
|---|---|---|---|---|
| Row | fill | 150ms | Tailwind default | Hover |
| Arrow | `translate 2px, -2px`, colour | 150ms | Tailwind default | Row hover |

## Accessibility

- One link per row; its name is all the visible text (title, genre, location, count, and on phones the year).
- Thumbnail `alt=""`, lazy loaded.
- The phone year is written "’24", which screen readers may read awkwardly.

## Content

"{genreLabel} · {location}", "’{YY}", "{count} photos".

## Usage

- **Do:** use inside a `divide-y divide-border` list.
- **Don't:** use outside a padded container; the row bleeds 12px either side.

## Known gaps

- No `focus-visible` style.
- `DesignSystem.md` says the phone row shows "thumbnail, title and year", but it also shows the "Genre · Location" line.
- List view is unreachable from the UI while `SHOW_CONTROLS` is false.
