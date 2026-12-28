# SearchPill

"Search gallery": the gallery nav's way into search. It looks like a search field with the gallery's key faces at its end, but it's one button that opens the Search pane ([FacePane](FacePane.md) with `search`), where the typing happens.

| | |
|---|---|
| Source | `src/gallery/components/SearchPill.jsx` (`export const SearchPill`, forwards its ref) |
| Used in | `NavBar` on tablet and desktop, between the collection tabs and Hidden. Phones use Search in the dock instead. |
| Built on | [FaceStack](FaceStack.md) (`size="sm"`), Phosphor `MagnifyingGlass`, L1 tokens (`surface-2`, `surface-3`, `type-0` to `type-2`, `ring`) |

## Anatomy

1. **Pill**: `rounded-full`, `surface-2` fill, 44px tall (`h-11`).
2. **Magnifier**: 20px `MagnifyingGlass` in `type-1`.
3. **Text**: "Search gallery" placeholder in `14-R type-2`, or the applied search in quotes ("“flowers”") in `type-0`. Truncates. Left out when `compact`.
4. **Faces** (optional): `FaceStack size="sm"`, up to three 32px faces overlapping by 8px with a `surface-1` ring.

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `faces` | person id[] | `[]` | Key faces shown at the end. `NavBar` passes the first three of `people` when face search is on, `[]` when it's off. |
| `query` | string | | The applied search. Shows in place of the placeholder. `NavBar` passes `search.q` while the Search view is open. |
| `active` | boolean | `false` | The pane is open: `surface-3` fill. Also sets `aria-expanded`. |
| `compact` | boolean | `false` | Magnifier and faces only (tablet). The label becomes its tooltip. |
| `label` | string | "Search gallery" | Placeholder and accessible name. |
| `onClick` | function | | Opens the Search pane. |
| `className` | string | | Layout only. `NavBar` gives it `w-[240px] xl:w-[280px]` on desktop. |

## States

| State | What changes |
|---|---|
| Default | `surface-2`, "Search gallery" in `type-2`. |
| Hover | `surface-3`. |
| Focus-visible | 2px `ring`, 2px offset in `surface-0`. |
| Pressed | Scales to 0.98. |
| Active (pane open) | `surface-3`. |
| With query | The words in quotes, `type-0`. |
| No faces | Faces left out; right padding 16px instead of 6px. |

## Spacing and layout

Left padding 14px (`pl-3.5`), 8px gap between the parts, right padding 6px with faces (`pr-1.5`) or 16px without (`pr-4`).

## Responsive behaviour

| Width | Behaviour |
|---|---|
| Phone (< 640) | Not shown: the dock's Search button opens the pane. |
| Tablet (640–1023) | `compact`: magnifier and faces, no text, auto width. |
| Desktop (≥ 1024) | Full pill, 240px wide (280px from 1280px). |

## Motion

Fill change on hover and open is Tailwind's default 150ms transition. Press scales to 0.98.

## Accessibility

- A `button` with `aria-haspopup="dialog"` and `aria-expanded` (the pane's state).
- `aria-label` "Search gallery", or "Search gallery: {query}" with a search applied. The faces are decorative (`alt=""`).

## Content

"Search gallery"; with a search applied, the words in curly quotes.

## Usage

- **Do:** pass the key faces only when face search is on, so the faces don't promise a feature that's off.
- **Don't:** type into it. It only opens the pane.
