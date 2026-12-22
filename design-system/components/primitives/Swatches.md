# Swatches

Pick one colour: rounded tiles with a name under each (backgrounds), or round swatches (frame colours).

| | |
|---|---|
| Source | `src/components/ui/Swatches.jsx` (`export function Swatches`, `SWATCH_SIZES`, `SWATCH_SHAPES`), re-exported from `src/components/ui/index.jsx` |
| Used in | Client side: `CoverEditor` › Layout › Background (composed covers, `SURFACES` from `cover/config.js`), `FooterEditor` › Style › Background (`SURFACES` from `footer/config.js`), `OptionGroup` `swatch` options (frame colours, `shape="circle"`; product page, Quick buy, Builder). Dashboard: `AlbumDesigner` › Background (`size="sm"`, `columns={3}`, fills from `bgClass(id)`) |
| Built on | [ChoiceGroup](ChoiceCard.md) (the `radiogroup` and its arrow keys), `cn()` |
| Story | Foundations/Swatches |

## Anatomy

1. **Group**: a `ChoiceGroup`. Tiles sit in a grid of `columns`; circles in a wrapping row.
2. **Option**: a `role="radio"` button.
3. **Fill**: a tile (`rounded-lg`, full width) or a circle, filled with the option's `bg` (any CSS background) or `className` (a fill class), with a faint inset ring.
4. **Name** (tiles only): `12-M` under the tile. Circles have no visible name: the label is their `Tooltip` and accessible name.

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `options` | `[{ id, label, bg?, className? }]` | | The colours. `bg` is any CSS background (hex or `var(--token)`); `className` is a fill class instead. |
| `value` | string | | The chosen `id`. |
| `onChange` | `(id) => void` | | Called with the picked option's `id`. |
| `label` | string | | The group's `aria-label` ("Background", "Frame"). |
| `shape` | `tile` · `circle` | `tile` | Tiles with names, or round swatches. |
| `size` | `sm` · `md` | `md` | See Sizes. |
| `columns` | number | 4 | Tile columns. Ignored by circles. |
| `className` | string | | Layout only. |

## Variants

| Variant | Fill | Name | Ring | Use for |
|---|---|---|---|---|
| `tile` | Option's `bg` / `className` | `type-2`, `type-0` when chosen | 1px inset `--ui--border-swatch` | Backgrounds and surfaces with a name worth showing |
| `circle` | Option's `bg` / `className` | none (tooltip) | 1px inset `--ui--border-swatch` | Product colours (frames) |

Colours come from the caller:

| Caller | Options |
|---|---|
| Cover backgrounds | Paper `#ebebea`, Linen `#eee7dc`, White `#fbfbfa`, Ink `#141414` (content presets, not tokens) |
| Footer backgrounds | White `var(--surface-1)`, Page `var(--surface-0)`, Grey `var(--surface-2)`, Dark `var(--type-0)` |
| Frame colours | The product's `hex` values |
| Album backgrounds | `bgClass(id)` fills |

## Sizes

| Scale | Prop value | Tile height | Circle (button / fill) | Gap | Type token | Radius |
|---|---|---|---|---|---|---|
| S | `sm` | 36px (`h-9`) | 32px / 24px | Tiles 8px, circles 10px | `12-M` | Tile 12px (`rounded-lg`), circle full |
| M | `md` | 40px (`h-10`) | 40px / 32px | Tiles 8px, circles 10px | `12-M` | Tile 12px, circle full |

### Tokens (L1)

| Part | Token → semantic |
|---|---|
| Ring | `--ui--border-swatch` → `scrim-10` |
| Ring, hover | `--ui--border-swatch-hover` → `scrim-20` |
| Chosen outline | `--ui--border-swatch-selected` → `edge-0` |
| Focus ring | `--ui--border-swatch-focus` → `edge-focus` |
| Focus ring gap | `--ui--ring-swatch-offset` → `surface-1` |
| Name | `--ui--text-swatch` → `type-2`; chosen `--ui--text-swatch-selected` → `type-0` |

### Dark theme

Mapped to the dark theme: inside `data-theme="dark"` its tokens resolve against the dark L1 values (DesignSystem.md › L1 · Dark). The swatch fills are the option's own colours. Dark-only choice: the inner edge `--ui--border-swatch` / `-hover` → `static-white-20` / `static-white-35`, since black tints vanish on a dark page. The editor's background swatches (White / Page / Grey / Dark) are painted from L1 surfaces, so they flip inside a dark scope (DesignSystem.md › Backlog). Storybook: every story has the **Theme** control.

## States

| State | Trigger | Fill | Name | Other |
|---|---|---|---|---|
| Default | | Inset ring `--ui--border-swatch` | `type-2` | |
| Hover | Pointer over | Ring `--ui--border-swatch-hover` | | `transition` (150ms) |
| Selected | `value === id` | 2px `edge-0` outline with a 2px gap | `type-0` | `aria-checked="true"` |
| Focus-visible | Keyboard | 2px `edge-focus` ring with a 2px offset on the button | | |
| Disabled, loading, error, empty | | | | Not handled |

## Spacing and layout

- Tiles: a grid of `columns` equal columns, 8px gap; each option `flex flex-col items-center gap-1.5` (6px tile → name).
- Circles: `flex flex-wrap gap-2.5`; the fill is 8px smaller than the button, so the outline sits in the gap.

## Responsive behaviour

| Width | Behaviour |
|---|---|
| Phone (< 640) | Same; tiles shrink with the column. Inline choices, not a dropdown, so phone rule 3 doesn't apply. |
| Tablet (640–1023) | Same. |
| Desktop (≥ 1024) | Same. |

## Motion

| What moves | Property | Duration | Easing | Trigger |
|---|---|---|---|---|
| Ring, outline, name colour | colour | 150ms | CSS default (`transition`) | Hover, selection |

## Accessibility

- `role="radiogroup"` with `aria-label={label}`; each option is `role="radio"` with `aria-checked`.
- ←/→/↑/↓ move to the next or previous option and pick it (from `ChoiceGroup`).
- Tiles are named by their visible name; circles by `aria-label` (and `title`).

## Content

One-word names: "Paper", "Linen", "White", "Ink"; "White", "Page", "Grey", "Dark"; frame names such as "Black Oak".

## Usage

- **Do:** use `tile` when the name helps (surfaces), `circle` for product colours shown next to the chosen name.
- **Do:** give options token-based `bg` values where the colour is interface, not content.
- **Don't:** use it for colours without a name; the label is the only accessible name.

## Known gaps

- The cover's four backdrops are hard-coded hex values (content presets).
- Every option is still a Tab stop (no roving `tabIndex`).
