# Swatches

A row of colour tiles, each with a name under it, for picking a background.

| | |
|---|---|
| Source | `src/gallery/templates/cover/controls.jsx` (`export function Swatches`) |
| Used in | `CoverEditor` › Layout › Background (composed covers, `SURFACES` from `cover/config.js`) and `FooterEditor` › Style › Background (`SURFACES` from `footer/config.js`). Not imported by the dashboard. |
| Built on | Plain buttons, `cn()` |

## Anatomy

1. **Group**: a 4-column grid.
2. **Option**: a button holding the tile and its name.
3. **Tile**: a 40px-tall `rounded-lg` block filled with the option's `bg`, with a faint inset ring.
4. **Name**: `12-M` text under the tile.

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `options` | `[{ id, label, bg }]` | | The colours. `bg` is any CSS background (hex or `var(--token)`). |
| `value` | string | | The chosen `id`. |
| `onChange` | `(id) => void` | | Called with the clicked option's `id`. |
| `label` | string | | The group's `aria-label` ("Background" in both editors). |

## Variants

The component has one look. The colours come from the caller:

| Caller | Options (`bg`) |
|---|---|
| Cover backgrounds | Paper `#ebebea`, Linen `#eee7dc`, White `#fbfbfa`, Ink `#141414` (all hard-coded, not tokens) |
| Footer backgrounds | White `var(--surface-1)` (#ffffff), Page `var(--surface-0)` (#fafafa), Grey `var(--surface-2)` (#f6f6f6), Dark `var(--type-0)` (#181818) |

| Variant | Background | Text / icon | Border | Shadow | Use for |
|---|---|---|---|---|---|
| Default | Option's `bg` | Name `type-2` (#71717a) | 1px inset `scrim-10` ring | none | |

## Sizes

One size.

| Scale | Prop value | Height | Padding (x / y) | Gap | Type token | Icon | Radius |
|---|---|---|---|---|---|---|---|
| M | — | Tile 40px (`h-10`); option about 62px with the name | 0 | 8px between options (`gap-2`); 6px tile → name (`gap-1.5`) | `12-M` (12/16, 500) | — | Tile 12px (`rounded-lg`) |

Tiles are a quarter of the row each (about 84px wide in the 400px pane).

## States

| State | Trigger | Tile | Name | Other |
|---|---|---|---|---|
| Default | | 1px inset `scrim-10` ring | `type-2` | |
| Hover | Pointer over | Ring `scrim-20` | | `transition` (150ms) |
| Selected | `value === id` | 2px `type-0` (#181818) outline, 2px offset (`outline outline-2 outline-offset-2`) | `type-0` | `aria-checked="true"`. The hover ring change is dropped. |
| Focus-visible | Keyboard | Browser default outline on the button | | |
| Disabled, loading, error, empty | | | | Not handled |

## Spacing and layout

- Group: `grid grid-cols-4 gap-2`.
- Option: `group flex flex-col items-center gap-1.5`.
- Tile: `h-10 w-full rounded-lg ring-1 ring-inset ring-scrim-10 ring-offset-2`, `background` set inline.

## Responsive behaviour

| Width | Behaviour |
|---|---|
| Phone (< 640) | Same 4 columns; tiles about 82px wide in a 350px body. Inline choices, not a dropdown, so rule 3 doesn't apply. |
| Tablet (640–1023) | Same. |
| Desktop (≥ 1024) | Same. |

## Motion

| What moves | Property | Duration | Easing | Trigger |
|---|---|---|---|---|
| Tile ring / outline, name colour | colour | 150ms | CSS default (`transition`) | Hover, selection |

## Accessibility

- `role="radiogroup"` with `aria-label={label}`. Each option is `role="radio"` with `aria-checked`.
- The visible name is the button's accessible name.
- No arrow-key navigation; each option is a Tab stop.

## Content

One-word names: "Paper", "Linen", "White", "Ink" (cover); "White", "Page", "Grey", "Dark" (footer).

## Usage

- **Do:** keep it to four options; the grid is fixed at four columns.
- **Do:** give options token-based `bg` values, as the footer does.
- **Don't:** use it for colours without a name; the label is the only accessible name.

## Known gaps

- The cover's four backdrops are hard-coded hex values (`#ebebea`, `#eee7dc`, `#fbfbfa`, `#141414`), outside the palette.
- `ring-offset-2` on an inset ring has no visible effect.
- Selected uses an `outline` while every other selected tile in the editors uses `ring-2 ring-offset-2`.
- Fixed 4 columns: a fifth option wraps to a second row.
- No arrow-key handling for the `radiogroup`, and no custom focus ring.
