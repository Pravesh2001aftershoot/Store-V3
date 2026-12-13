# Tabs

Text tabs with a 2px underline that slides to the chosen tab. Two exports: `Tabs` (a whole tablist from `items`) and `Tab` (one tab, for a row you build yourself, such as a `<nav>`).

| | |
|---|---|
| Source | `src/components/ui/atoms.jsx` (`export function Tabs`, `export const Tab`) |
| Used in | `Tabs size="sm"`: editor tabs (`EditorPane`). `Tab` inside a `<nav>` with `aria-current`: gallery collection tabs (`NavBar`, `group="collection-underline"`) and portfolio genre tabs (`WorkGrid`, `group="genre-underline"`, with counts). |
| Built on | framer-motion `layoutId` (one per instance via `useId`), `cn()` |

## Anatomy

1. **Row**: a `role="tablist"` flex row, 24px gaps, scrolls sideways with no scrollbar.
2. **Tab**: a text button that fills the row's height.
3. **Count** (optional): the item's `count` in `type-3` `tabular-nums` after the label.
4. **Underline**: a 2px `type-0` bar at the bottom of the chosen tab.

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `items` | `[{ id, label, count? }]` | | The tabs. |
| `value` | id | | The chosen tab. |
| `onChange` | `(id) => void` | | Called with the tab's id. |
| `size` | `sm` · `md` | `md` | Row height and type token. |
| `label` | string | | `aria-label` for the tablist. |
| `className` | string | | Merged onto the row. |

`Tab` props:

| Prop | Type | Default | What it does |
|---|---|---|---|
| `selected` | boolean | `false` | Shows the underline and `type-0` text. |
| `group` | string | | framer-motion `layoutId` for the underline. Tabs that share it slide one line between them. |
| `size` | `sm` · `md` | `md` | Type token (`13-M` / `14-R`). The tab fills its row's height. |
| `count` | number | | Shown after the label in `type-3`. |
| `...props` | | | `onClick`, `role`, `aria-selected`, `aria-current`. Renders `type="button"`. |

## Variants

One visual variant: underline. For a pill row use `Chip`; for 2–4 equal options use `Segmented`.

## Sizes

| Scale | Prop value | Row height | Type token | Gap | Use |
|---|---|---|---|---|---|
| S | `sm` | 40px (`h-10`) | `13-M` (13/20, 500) | 24px | Editor panes |
| M | `md` (default) | 48px (`h-12`) | `14-R` (14/20, 400) | 24px | Page nav (collections, genres) |

### Tokens (L1)

`--ui--text-{tab|tab-selected}[-{hover|active|focus|disabled}]` in `src/index.css` for the label, plus two parts: `--ui--text-tab-count` (`type-3`) and `--ui--surface-tab-indicator` (the 2px underline, `edge-0`). 12 tokens, each pointing at a semantic token. Unselected: `type-2`, `type-0` on hover, pressed and focus, `type-disabled` when disabled. Selected: `type-0` in every state, `type-disabled` when disabled. Focus also underlines the label. Storybook: Foundations/Tabs › Tokens (L1).

## States

| State | Trigger | Text | Underline |
|---|---|---|---|
| Default | | `type-2` (#71717a) | none |
| Hover / pressed | Pointer over / down | `type-0` (#181818) | none |
| Focus-visible | Keyboard | `type-0`, underlined text | none |
| Selected | `value === id` | `type-0` in every state | 2px `edge-0` bar, `aria-selected="true"` |
| Disabled | `disabled` on a `Tab` | `type-disabled`, no pointer events | none |

`Tabs` never disables a tab; a standalone `Tab` can take `disabled`.

## Spacing and layout

- Tabs are `shrink-0` and `h-full`; the row scrolls sideways when they don't fit (`overflow-x-auto no-scrollbar`).
- Put the row on a `border-b border-border` so the underline sits on the line, as all three screens do.

## Responsive behaviour

| Width | Behaviour |
|---|---|
| Phone (< 640) | Same row; scrolls sideways. |
| Tablet / desktop | Same. |

## Motion

| What moves | Property | Duration | Easing | Trigger |
|---|---|---|---|---|
| Underline | position and width (`layoutId`) | 0.4s | `[0.22, 1, 0.36, 1]` | Changing tab |
| Text | colour | 150ms | CSS default | Hover, select |

## Accessibility

- `role="tablist"` with `aria-label`; each tab `role="tab"` with `aria-selected`.
- Arrow-key movement between tabs isn't built in (Tab moves between them).
- When the tabs are page navigation rather than panels, use `Tab` inside a `<nav>` and pass `aria-current` instead of `role="tab"`, as the gallery collections and portfolio genres do.

## Content

Short nouns: "Golden Hour", "Weddings 18", "Layout".

## Usage

- **Do:** use `md` for page navigation and `sm` inside panes.
- **Don't:** use it for more than about 8 tabs on phones; long rows are hard to scan.

## Known gaps

- No arrow-key navigation.
