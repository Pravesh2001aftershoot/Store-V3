# Selection bar (dashboard)

The floating bar for bulk actions on the photographer dashboard (Photos, Galleries).

| | |
|---|---|
| Source | `src/photographer-dashboard/components/SelectionBar.jsx` (`SelectionBar`, `BarButton`) |
| Used in | Photos (`PhotoSelectionBar`), Galleries (grid and table) |
| Built on | framer-motion, `Tooltip` |

## Anatomy
1. Pill. 2. ✕ clear. 3. "N selected". 4. "Select all N". 5. Actions (`BarButton`).

## API
| Prop | Type | Default | What it does |
|---|---|---|---|
| `count` | number | | Selected items; the bar shows while it is above 0. |
| `total` | number | | Items that can be selected; "Select all N" shows while `count < total`, from 640px. |
| `onAll` / `onClear` | function | | Select all / clear. |
| `children` | node | | The actions: `BarButton`s (`icon`, `label`, `danger`), or a `Menu` whose trigger is one. |

## Variants
One look: `type-0` fill, `static-white` text, `0 20px 50px -15px` shadow. `BarButton` `danger` uses `type-error-on-dark`.

## States
Hover on a button: `static-white-10` fill. Enter / exit: slides 24px and fades (0.3s, `[0.22, 1, 0.36, 1]`).

## Spacing and layout
Fixed, 20px from the bottom, 12px side inset, 720px max, centred, `z-50`. 6px padding; buttons 36px tall, 12px side padding (10px on phones, where labels become screen-reader text and the tooltip). Hide the page's `BottomCTA` while it shows.

## Tokens
`type-0`, `static-white`, `static-white-80`, `static-white-10`, `type-error-on-dark` (L1).
