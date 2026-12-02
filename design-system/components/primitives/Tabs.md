# Tabs

Text tabs with a 2px underline that slides to the chosen tab.

| | |
|---|---|
| Source | `src/components/ui/atoms.jsx` (`export function Tabs`) |
| Used in | Storybook only so far. The same pattern is hand-written three times: gallery collection tabs (`NavBar`), portfolio genre tabs (`WorkGrid`) and editor tabs (`EditorPane`). |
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

## Variants

One visual variant: underline. For a pill row use `Chip`; for 2–4 equal options use `Segmented`.

## Sizes

| Scale | Prop value | Row height | Type token | Gap | Use |
|---|---|---|---|---|---|
| S | `sm` | 40px (`h-10`) | `13-M` (13/20, 500) | 24px | Editor panes |
| M | `md` (default) | 48px (`h-12`) | `14-R` (14/20, 400) | 24px | Page nav (collections, genres) |

## States

| State | Trigger | Text | Underline |
|---|---|---|---|
| Default | | `type-2` (#71717a) | none |
| Hover | Pointer over | `type-0` (#181818) | none |
| Focus-visible | Keyboard | `type-0`, underlined text | none |
| Selected | `value === id` | `type-0` | 2px `type-0` bar, `aria-selected="true"` |

There is no disabled state.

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
- When the tabs are page navigation rather than panels, the gallery and portfolio use `<nav>` with `aria-current`; adopt `Tabs` there only after deciding which semantics to keep.

## Content

Short nouns: "Golden Hour", "Weddings 18", "Layout".

## Usage

- **Do:** use `md` for page navigation and `sm` inside panes.
- **Don't:** use it for more than about 8 tabs on phones; long rows are hard to scan.

## Known gaps

- No arrow-key navigation.
- `NavBar`, `WorkGrid` and `EditorPane` still hand-write this pattern.
