# Tabs

Tabs in two variants: `underline` (text tabs with a 2px underline that slides to the chosen tab) and `fill` (equal options on a grey track, with a white thumb that slides to the chosen one). Two exports: `Tabs` (a whole tablist or radiogroup from `items`) and `Tab` (one tab, for a row you build yourself, such as a `<nav>`).

| | |
|---|---|
| Source | `src/components/ui/atoms.jsx` (`export function Tabs`, `export const Tab`) |
| Used in | `Tabs variant="fill"`: QuickBuy crop orientation (`md`, icons), the editor `Segmented` (`sm`, radiogroup; cover, footer, heading editors and many dashboard settings). `Tabs size="sm"`: editor tabs (`EditorPane`, the dashboard store `EditorScreen`), the dashboard portfolio genre filter, QuickBuy's category tabs (`label="Categories"`) and the dashboard Analytics person dialog's activity tabs (`label="Activity"`, with counts), each on a `border` hairline that bleeds to the panel edges. `Tab` inside a `<nav>` with `aria-current`: gallery collection tabs (`NavBar`, `group="collection-underline"`) and portfolio genre tabs (`WorkGrid`, `group="genre-underline"`, with counts). |
| Built on | framer-motion `layoutId` (one per instance via `useId`), `cn()` |

## Anatomy

Underline:
1. **Row**: a `role="tablist"` flex row, 24px gaps, scrolls sideways with no scrollbar.
2. **Tab**: a text button that fills the row's height; an optional 16px icon before the label.
3. **Count** (optional): the item's `count` in `type-3` `tabular-nums` after the label.
4. **Underline**: a 2px `type-0` bar at the bottom of the chosen tab.

Fill:
1. **Track**: a `surface-2` grid, one equal column per item, 4px padding and gap. Fills its container.
2. **Tab**: a centred button; icon (16px) and/or label, truncated.
3. **Thumb**: a `surface-1` shape with a soft shadow behind the chosen tab; it slides between tabs.

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `items` | `[{ id, label, count?, icon?, iconOnly?, hint?, disabled? }]` | | The tabs. `icon`: a Phosphor component before the label. `iconOnly`: show only the icon; `label` becomes its `aria-label` and `title`. `hint`: shown as the tab's `Tooltip`. |
| `value` | id | | The chosen tab. |
| `onChange` | `(id) => void` | | Called with the tab's id. |
| `variant` | `underline` · `fill` | `underline` | See Variants. |
| `size` | `sm` · `md` · `lg` | `md` | See Sizes. |
| `corner` | `pill` · `rounded` · `sharp` | `pill` | Fill only: track and thumb shape (`rounded`: 6px track, 4px thumb). |
| `role` | `tablist` · `radiogroup` | `tablist` | `radiogroup` for a setting: tabs become `role="radio"` with `aria-checked`. |
| `label` | string | | `aria-label` for the row. |
| `className` | string | | Merged onto the row. |

`Tab` props:

| Prop | Type | Default | What it does |
|---|---|---|---|
| `selected` | boolean | `false` | Shows the underline (or thumb) and `type-0` text. |
| `group` | string | | framer-motion `layoutId` for the underline or thumb. Tabs that share it slide one between them. |
| `variant` | `underline` · `fill` | `underline` | |
| `size` | `sm` · `md` · `lg` | `md` | See Sizes. An underline tab fills its row's height. |
| `corner` | `pill` · `rounded` · `sharp` | `pill` | Fill thumb shape. |
| `icon` / `iconOnly` | Phosphor component / boolean | | As on `items`. |
| `count` | number | | Shown after the label in `type-3`. |
| `...props` | | | `onClick`, `role`, `aria-selected`, `aria-current`. Renders `type="button"`. |

## Variants

| Variant | Background | Text / icon | Border | Shadow | Use for |
|---|---|---|---|---|---|
| `underline` | none | `type-2` (#71717a); chosen `type-0` (#181818) | 2px `edge-0` underline on the chosen tab | none | Page nav, editor pane tabs |
| `fill` | Track `surface-2` (#f6f6f6); thumb `surface-1` (#ffffff) | Same | none | Thumb `0 1px 2px rgba(0,0,0,.08)` | 2–4 equal options: settings, orientation, device toggles |

For a pill row that scrolls, use `Chip`.

## Sizes

| Scale | Prop value | Variant | Height | Padding (x) | Type token | Gap | Use |
|---|---|---|---|---|---|---|---|
| S | `sm` | underline | 40px row (`h-10`) | 0 | `13-M` (13/20, 500) | 24px | Editor panes, QuickBuy categories, Analytics person dialog, portfolio genres |
| M | `md` (default) | underline | 48px row (`h-12`) | 0 | `14-R` (14/20, 400) | 24px | Page nav (collections, genres), dashboard filters (Store categories, Albums status, Contacts type) |
| S | `sm` | fill | 32px option, 40px track | 8px | `12-M` | 4px | Editor settings (`Segmented`) |
| M | `md` (default) | fill | 36px option, 44px track | 12px | `13-M` | 4px | QuickBuy and Builder orientation, Builder steps, the product view switch |
| L | `lg` | underline | 48px row (`h-12`), each tab at least 40px wide (`min-w-10`) | 0 | `14-R` | 24px | The store's phone size for `md` rows (Builder collections) |
| L | `lg` | fill | 40px option, 48px track | 12px | `14-M` | 4px | The store's phone size (< 640) for the `md` uses above: a 40px tap area |

Icons are 16px at every size, 6px from the label.

### Tokens (L1)

`--ui--text-{tab|tab-selected}[-{hover|active|focus|disabled}]` in `src/index.css` for the label, plus two parts: `--ui--text-tab-count` (`type-3`) and `--ui--surface-tab-indicator` (the 2px underline, `edge-0`). 12 tokens, each pointing at a semantic token. The fill variant adds `--ui--surface-tab-fill-track` (`surface-2`), `--ui--surface-tab-fill-thumb` (`surface-1`) and `--ui--border-tab-fill-focus` (`edge-focus`). Unselected: `type-2`, `type-0` on hover, pressed and focus, `type-disabled` when disabled. Selected: `type-0` in every state, `type-disabled` when disabled. Focus also underlines the label. Storybook: Foundations/Tabs › Tokens (L1).

### Dark theme

Mapped to the dark theme: inside `data-theme="dark"` its tokens resolve against the dark L1 values (DesignSystem.md › L1 · Dark). Labels follow the type tokens. Dark-only choice: the fill variant's thumb (`--ui--surface-tab-fill-thumb`) → `surface-3` (`grey-800`), because `surface-1` is darker than the `surface-2` track in dark. Storybook: every story has the **Theme** control.

## States

| State | Trigger | Text | Underline variant | Fill variant |
|---|---|---|---|---|
| Default | | `type-2` (#71717a) | none | on the track |
| Hover / pressed | Pointer over / down | `type-0` (#181818) | none | no fill change |
| Focus-visible | Keyboard | `type-0` | text underlined | 2px inset `edge-focus` ring |
| Selected | `value === id` | `type-0` in every state | 2px `edge-0` bar | white thumb |
| Disabled | `disabled` on an item or `Tab` | `type-disabled`, no pointer events | none | none |

## Spacing and layout

- Underline: tabs are `shrink-0` and `h-full`; the row scrolls sideways when they don't fit (`overflow-x-auto no-scrollbar`). Put the row on a `border-b border-border` so the underline sits on the line.
- Fill: `grid` with `repeat(n, minmax(0, 1fr))`, `p-1 gap-1`; it takes its container's width (set a width on the parent for a compact toggle). Labels truncate.

## Responsive behaviour

| Width | Behaviour |
|---|---|
| Phone (< 640) | Same row; scrolls sideways. |
| Tablet / desktop | Same. |

## Motion

| What moves | Property | Duration | Easing | Trigger |
|---|---|---|---|---|
| Underline | position and width (`layoutId`) | 0.4s | `[0.22, 1, 0.36, 1]` | Changing tab |
| Fill thumb | position (`layoutId`) | 0.35s | `[0.22, 1, 0.36, 1]` | Changing tab |
| Text | colour | 150ms | CSS default | Hover, select |

## Accessibility

- `role="tablist"` with `aria-label`; each tab `role="tab"` with `aria-selected`. With `role="radiogroup"`, each tab is `role="radio"` with `aria-checked` (settings, QuickBuy orientation).
- `iconOnly` tabs carry their label as `aria-label` and show it as a `Tooltip`; a `hint` shows as the tab's `Tooltip` too. `Tab` takes a `title` for the same.
- Arrow-key movement between tabs isn't built in (Tab moves between them).
- When the tabs are page navigation rather than panels, use `Tab` inside a `<nav>` and pass `aria-current` instead of `role="tab"`, as the gallery collections and portfolio genres do.

## Content

Short nouns: "Golden Hour", "Weddings 18", "Layout".

## Usage

- **Do:** use underline `md` for page navigation and `sm` inside panes; use `fill` for 2–4 equal choices.
- **Don't:** use `fill` for more than 4–5 options, or for navigation between pages.
- **Don't:** use it for more than about 8 tabs on phones; long rows are hard to scan.

## Known gaps

- No arrow-key navigation.
