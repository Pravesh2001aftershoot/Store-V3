# Galleries table

The table view of the Galleries page: name, created on and files, each row opening to the rest.

| | |
|---|---|
| Source | `src/photographer-dashboard/galleries/GalleriesTable.jsx` |
| Used in | Galleries (table view) |
| Built on | `Checkbox`, `Button`, `GalleryDetails`, `WithGallery`, framer-motion |

## Anatomy
1. Card. 2. Header (select all, Gallery, Created on, Files). 3. Row (checkbox, toggle button laid over the cells with the name link above it, ⋯ menu). 4. Expanded panel (`GalleryDetails` grid, Open gallery).

## API
| Prop | Type | Default | What it does |
|---|---|---|---|
| `items` | gallery[] | | Rows to show. |
| `selected` | Set of ids | | Ticked rows. |
| `onToggle(id)` / `onToggleAll(on)` | function | | Tick one / all. |
| `renderMenu(gallery)` | function | | The ⋯ menu at the row's end. |
| `onOpen(gallery)` | function | | The gallery name (a `link` `Button`) and the **Open gallery** button. |

## States
Name: `Button variant="link" size="lg" underline="always"`, `type-0`, always underlined; clicking it opens the gallery, clicking anywhere else in the row toggles the details. Selected row: `surface-2-60`. Open row: caret turned 180°, panel opens in height (0.3s, app curve), one row at a time. Header checkbox shows a dash when only some are ticked.

## Spacing and layout
`rounded-2xl border bg-surface-1`; header 44px; rows `min-h-16`; Created on column 128px from 640px (the date moves under the name on phones); Files 88px (64px on phones); panel indented 52px from `sm`; **Open gallery** is full width on phones.

## Tokens
`surface-1`, `surface-2-60`, `border`, `type-0`, `type-1`, `type-3` (L1).
