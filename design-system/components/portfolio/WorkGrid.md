# WorkGrid

The portfolio's "Selected work" section: a title with the gallery count, a sticky genre tab bar, then every visible gallery grouped by year in an infinite grid (or list).

| | |
|---|---|
| Source | `src/portfolio/components/WorkGrid.jsx` (`export default WorkGrid`) |
| Used in | `PortfolioPage` (`/portfolio`), after `Hero` |
| Built on | `ProjectCard`, `ProjectRow`, `Select` (`src/components/ui/Select.jsx`), `useInfinite` (`src/gallery/lib/hooks.js`), react-router `useSearchParams`, framer-motion, Phosphor `MagnifyingGlass` / `X` / `SquaresFour` / `ListBullets` |

## Anatomy

1. **Section**: `<section id="work">`.
2. **Heading**: `<h2>` with the title and "(N)" count.
3. **Toolbar** (sticky under the header):
   1. **Genre tabs**: "All" plus each visible genre with its count; a 2px underline under the chosen one.
   2. **Controls** (hidden while `SHOW_CONTROLS` is `false`): search field, sort `Select`, grid/list toggle.
4. **Year groups**: a heading row (year, "N galleries", hairline), then cards (grid) or rows (list). One group with no heading when sorted by Most photos.
5. **Sentinel**: a 64px row that loads more and shows the loading or end text.
6. **No results** (instead of 4–5): title, hint, "Clear filters".

## API

No props. Data comes from `usePortfolio()` (`galleries`, `genres`, `workTitle`). Filter state lives in the URL so a filtered view can be shared:

| Param | Values | Default (left out of the URL) |
|---|---|---|
| `genre` | `all` or a genre id | `all` |
| `sort` | `newest` · `oldest` · `largest` ("Most photos") | `newest` |
| `view` | `grid` · `list` | `grid` |
| `q` | search text, matched against title, location, genre label and year | empty |

Params are set with `replace: true, preventScrollReset: true`. Batches: 12 cards (grid) or 30 rows (list).

## Variants

| Variant | Results | Use for |
|---|---|---|
| Grid (default) | `ProjectCard`s | Browsing |
| List (`view=list`) | `ProjectRow`s in a `divide-y divide-border` list | Scanning many galleries |

| Part | Background | Text / icon | Border |
|---|---|---|---|
| Toolbar | `surface-0` (#fafafa), solid | Tabs `type-2` (#71717a), chosen `type-0` (#181818), counts `type-3` (#919191) | Tabs row `border-b border-border` (#ebebeb) below `lg` |
| Search field | `surface-1` (#ffffff) | `type-0`, placeholder and icon `type-3` | 1px `input` (#e4e4e7) |
| Sort trigger | inherits `Select` | `type-0` | `input` |
| View toggle | `surface-2` (#f6f6f6) track; chosen chip `surface-1` with `0 1px 2px rgba(0,0,0,.08)` | `type-2`, chosen `type-0` | none |
| Year heading | — | Year `type-0`, count `type-3` | 1px `border` rule |

## Sizes

| Scale | Piece | Height | Type token |
|---|---|---|---|
| XS | Clear search ✕ | 24px (12px icon) | — |
| S | Search, sort, view toggle | 36px (`h-9`); toggle buttons 36px wide | Search `14-R` (14/20) |
| M | Genre tabs | 48px (`h-12`), 56px from `lg` (`lg:h-14`) | `14-R` |
| L | Section title | | `36-SB` (36/40), `48-SB` (48/52) from `md`; count `16-M`, `20-M` from `md` |
| — | Year heading | | Year `24-M` (24/28), count `13-R` (13/16) |

## States

| State | Trigger | What changes |
|---|---|---|
| Default | | First batch, grouped by year. |
| Hover: tab | Pointer over | Text `type-2 → type-0`. |
| Active tab | `genre` matches | Text `type-0`, 2px `type-0` underline (`layoutId="genre-underline"`), `aria-current`. |
| Focus: search | Focus | Border `input → type-0`. No ring. |
| Hover: sort / clear search | Pointer over | Fill `→ surface-2` (clear search has no transition). |
| View toggle chosen | `view` matches | White chip with shadow, `type-0` icon, `aria-pressed`. Hover on the other: `type-2 → type-0`. |
| Filter change while stuck | Genre, sort or view change with the section's top above the viewport | Scrolls smoothly to 8px above the section top. Search doesn't scroll. |
| Loading | Sentinel within 1200px of the viewport | "Loading more galleries…" for 350ms, then the next batch. |
| All shown | Every result rendered | "Showing all N galleries" (or "gallery"). |
| Reset | `genre`, `sort`, `q` or `view` change | Back to one batch. |
| No results | No gallery matches | "No galleries match “{q}”", hint, and "Clear filters" (`surface-2`, hover `#ededed`), which clears `q` and the genre. |
| Focus-visible (tabs, toggle, clear) | Keyboard | No style of their own (browser outline). |
| Disabled / error | | Not built in. |

## Spacing and layout

- Section: `mx-auto max-w-[1800px] scroll-mt-16 px-4 md:px-8`, `pt-16` (64px), `md:pt-24` (96px).
- Count: `ml-2` (8px) after the title, baseline-aligned.
- Toolbar: `sticky top-16 z-30` (64px, under the header), `mt-6` (24px), bleeds to the screen edge (`-mx-4 px-4`, `md:-mx-8 md:px-8`). Column below `lg`; row from `lg` with 24px gap.
- Tabs: 24px apart (`gap-6`), scroll sideways (`no-scrollbar`, `overflow-x-auto`), each `shrink-0`. Edge to edge with its own border below `lg`; no border from `lg`.
- Controls row: 8px gap, `py-3` (12px) below `lg`. Search `flex-1`, 256px (`lg:w-64`) from `lg`; icon at 12px left, input `pl-9 pr-8`. View toggle `p-0.5` (2px) track.
- Results: `pt-6` (24px), `md:pt-8` (32px). Groups `mb-10` (40px), `md:mb-14` (56px). Year row `mb-4` / `md:mb-5`, 12px gap.
- Grid: 1 column; 2 from 480px (`min-[480px]`); 3 from `lg`; 4 from `2xl` (1536px). Gaps `gap-x-4 gap-y-8` (16 / 32px), `lg:gap-x-6 lg:gap-y-10` (24 / 40px).
- No results: `py-24` (96px), centred; title `16-M`, hint `14-R type-2` `mt-1`, button `mt-5 rounded-full px-4 py-2 text-14-m`.
- Sentinel: `h-16` (64px), `13-R type-3`, centred.

## Responsive behaviour

| Width | Behaviour |
|---|---|
| Phone (< 640) | Title `36-SB`. Tabs 48px tall, scrolling sideways edge to edge. One card per row below 480px, two from 480px. (With controls on: search fills the row beside sort and the toggle; sort opens a bottom sheet titled "Sort by".) |
| Tablet (640–1023) | Two cards per row. Title `48-SB` from 768px. Sort is a native `<select>`. |
| Desktop (≥ 1024) | Tabs and controls share one 56px row. Three cards per row, four from 1536px. |

Phone rules (CLAUDE.md): the sort `Select` opens as a bottom sheet on phones (rule 3). "Clear filters" keeps its own width on phones (an empty-state action that should go full width per rule 1). Tabs and the toggle are exempt.

## Motion

| What moves | Property | Duration | Easing | Trigger |
|---|---|---|---|---|
| Tab underline | position (`layoutId`) | 0.4s | `[0.22, 1, 0.36, 1]` | Genre change |
| Grid card | `opacity 0 → 1`, `y 16 → 0` | 0.6s | app curve, no stagger | Mount (each batch, filter change) |
| Filter scroll | `scrollTo` smooth | browser | native | Genre, sort, view change while stuck |
| Tabs, toggle, search border | colour | 150ms | Tailwind default | Hover, focus |

List rows don't animate in.

## Accessibility

- `<section id="work">` with an `<h2>`.
- Genre tabs are buttons in `<nav aria-label="Genres">`, the chosen one with `aria-current`.
- Search has `aria-label="Search galleries"`; clear has `aria-label="Clear search"`.
- Sort uses `Select` with `title="Sort by"` (the `aria-label` of the native select).
- The view toggle is `role="group" aria-label="View"`, each button with `aria-label`, `title` and `aria-pressed`.
- Loading and end text are not announced (no live region).

## Content

- Title: `workTitle`, default "Selected work" (limit 30).
- Tabs: "All {N}", "{Genre} {N}".
- Search placeholder: "Search galleries". Sort: "Newest", "Oldest", "Most photos". View: "Grid view", "List view".
- Year count: "{N} gallery" / "{N} galleries".
- Loading: "Loading more galleries…". End: "Showing all {N} galleries".
- No results: "No galleries match “{q}”", "Try a client name, a place or a year.", "Clear filters".

## Usage

- **Do:** keep filter state in the URL so a filtered portfolio can be shared.
- **Do:** keep the toolbar solid `surface-0`, so cards don't show through it.
- **Don't:** add controls to the toolbar on phones beyond one row.

## Known gaps

- `SHOW_CONTROLS = false` hides search, sort and the grid/list toggle; list view and search are reachable only by URL.
- The no-results title reads "No galleries match “”" when the cause is the genre, not a search.
- "Clear filters" hovers to hard-coded `#ededed` and isn't full width on phones.
- `Interaction.md` says the sort is a native `<select>` at every breakpoint; the code uses `Select`, which is a bottom sheet on phones.
- No `focus-visible` styles on tabs, toggle or clear search.
- The toggle's chip shadow `rgba(0,0,0,.08)` is hard-coded, and the chip jumps rather than slides like the gallery's segmented control.
