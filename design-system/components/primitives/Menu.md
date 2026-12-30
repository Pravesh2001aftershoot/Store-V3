# Menu

A button that opens a list of actions: a popover on tablet and desktop, and a bottom sheet on phones (below 640px). Use it for "Add to", "⋯" and other action lists on both sides (the dashboard's own Menu was merged into it). For picking a value, use `Select`.

| | |
|---|---|
| Source | `src/components/ui/Menu.jsx` (`export function Menu`; internal `Item`), re-exported from `src/components/ui/index.jsx` |
| Used in | Client: `SelectionBar` ("Add to" → Favourites / New set), the gallery `NavBar` account menu (a ghost `IconButton` trigger, `header` with the `Avatar`, email and "Viewing as …", one item: Sign out). Dashboard (with a custom `trigger`): gallery, album, catalog and contact card ⋯, collection and set options, Move to, the photo tile ⋮, the catalog fulfilment filter, the Publish status, + Variable, parcel options, and the sidebar account menu (with a `header`) |
| Built on | `Popover` (the popover, the phone sheet, placement, outside click and Esc; `role="menu"`, 264px wide with a `header`), `Button` (default trigger), Phosphor `CaretDown`, `cn()` |

## Anatomy

1. **Wrapper**: a `relative inline-flex` box holding the trigger.
2. **Trigger**: a `Button` with the label and a 16px `CaretDown`, which turns 180° while open; or whatever `trigger` renders.
3. **Popover** (tablet / desktop): a `rounded-xl` `surface-1` card with a 0.5px (`--stroke`) `edge-4` border, 4px padding and a soft shadow, rendered in a portal on `document.body` and fixed 8px below or above the trigger, so a card or table with `overflow-hidden` can't clip it. It follows the trigger on scroll and resize.
4. **Header** (optional): content above the items (the account menu's avatar, name and email) over a 0.5px divider.
5. **Sheet** (phones): a `BottomSheet` titled with `title` (or `label`); the header first.
6. **Item**: icon, label, and an optional hint line under the label. A `null` item is a 0.5px divider (4px above and below).

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `label` | node | | Trigger text. |
| `title` | string | `label` | The sheet title and the menu's `aria-label`. |
| `items` | `[{ id?, label, icon?, hint?, active?, danger?, disabled?, title?, onSelect }]`, or `null` for a divider | | The actions, in order. `active` fills the icon in `type-error` (a favourite heart); `danger` turns the label and icon `type-error` (Delete, Remove). `id` is the key (the label when there's none). Picking one closes the menu, then calls `onSelect`. |
| `trigger` | `({ open, toggle }) => node` | | Your own trigger in place of the Button: a row's ⋯ `IconButton` (pass `aria-expanded={open}` so it keeps its pressed look), a status `Button`. |
| `header` | node | | Content above the items, then a divider; the popover becomes 264px wide. |
| `side` | `'bottom'` · `'top'` | `'bottom'` | Where the popover opens. Use `top` in bars docked at the bottom of the screen. |
| `align` | `'start'` · `'end'` | `'start'` | Lines the popover up with the trigger's left or right edge. |
| `variant` / `size` | `Button` variant / size | `outline` / `xl` | The default trigger's look. |
| `disabled` | boolean | | Disables the trigger and closes an open menu. |
| `open` | `boolean` | | Holds the menu open (or shut) from outside, e.g. the dashboard feature tour showing the account menu. Leave it out and the trigger opens and closes it. Stories: Foundations/Menu › Held open (controlled); Primitives/Dashboard menu › Feature tour: account button → menu. |
| `onOpenChange` | `(open) => void` | | Called when it opens or closes (for example so a parent's Esc handler can wait). |
| `className` | string | | Layout on the wrapper only. |

## Variants

| Variant | Background | Text / icon | Border | Shadow | Use for |
|---|---|---|---|---|---|
| Popover | `surface-1` | | 0.5px (`--stroke`) `border` | `0 20px 50px -20px rgba(0,0,0,.35)` | Tablet and desktop |
| Item | transparent; `surface-2` on hover, press and keyboard focus | `type-0` label, `type-1` icon, `type-2` hint | none | none | Every action |
| Item, active | | Filled icon in `type-error` | | | "Remove from favourites" |
| Item, danger | | `type-error` label and icon | | | Delete, Remove from gallery |
| Divider (`null`) | `edge-4`, 0.5px | | | | Between groups (Delete last) |

## Sizes

| Scale | Prop value | Height | Padding (x / y) | Gap | Type token | Icon | Radius |
|---|---|---|---|---|---|---|---|
| S | — | — | — | — | — | — | — |
| M | popover item | min 40px | 12px / 6px | 12px | `text-14-r`, hint `text-12-r` | 20px | `rounded-lg` (8px) |
| L | sheet item | min 48px | 12px / 8px | 12px | `text-16-r`, hint `text-13-r` | 20px | `rounded-lg` |

Popover width: `w-max`, 220–320px (264px with a `header`), up to 520px tall (less on short screens; it scrolls), 8px from the trigger.

### Tokens (L1)

`--ui--{surface|text|border}-menu[-{part}][-{state}]` in `src/index.css`, each pointing at a semantic token. Popover: `surface-1` fill, `edge-4` border, `edge-4` divider (`--ui--surface-menu-divider`). Item: transparent, `surface-2` on hover, press and keyboard focus; label `type-0` (`type-error` for `danger`, `--ui--text-menu-item-danger`), hint `type-2`, icon `type-1` (`type-error` when `active`, e.g. a favourited heart). A disabled item's label, icon and hint all turn `type-3` (`--ui--text-menu-item-disabled`), with no fade. Storybook: Foundations/Menu › Tokens (L1).

## States

| State | Trigger | What changes |
|---|---|---|
| Open | Trigger click | Popover or sheet shows; caret turns 180°; `aria-expanded="true"`. A custom ⋯ `IconButton` keeps its pressed colours while open. |
| Close | Item pick, trigger click, a click outside the trigger and the popover, Esc (popover); ✕, backdrop, drag down or Esc (sheet) | Hides. |
| Disabled item | `disabled` | Label, icon and hint `type-3` (`--ui--text-menu-item-disabled`, a `danger` item too), no clicks. |
| Disabled trigger | `disabled` | `Button` disabled style; an open menu closes. |

## Motion

| What moves | Property | Duration | Easing | Trigger |
|---|---|---|---|---|
| Popover | `opacity 0 → 1`, `y ±4 → 0`, `scale 0.98 → 1` (from the edge nearest the trigger) | 0.15s | `[0.22, 1, 0.36, 1]` | Open; exit reverses |
| Caret | `rotate 0 → 180°` | 200ms | Tailwind default | Open |
| Sheet | `BottomSheet` | 0.35s | `[0.22, 1, 0.36, 1]` | Open on phones |

## Accessibility

- Trigger: `aria-haspopup="menu"`, `aria-expanded`, `aria-controls` while the popover is open. A custom `trigger` must name itself (`label` on an `IconButton`) and pass `aria-expanded={open}`.
- List: `role="menu"` labelled with `title`; items are `role="menuitem"` buttons; an item's `title` shows as a longer hint in a `Tooltip`; dividers are `role="separator"`.
- No arrow-key navigation yet; Tab moves through the items.

## Responsive behaviour

| Width | Behaviour |
|---|---|
| Phone (< 640) | Bottom sheet with 48px rows (CLAUDE.md rule 3). |
| Tablet / desktop | Popover anchored to the trigger. |

## Known gaps

- No arrow-key navigation or focus move into the list on open.
- Because the popover is portalled, Tab from the trigger doesn't reach the items before the rest of the page.
- `Select` switches to its sheet below 768px; `Menu` below 640px, matching the gallery's phone tier.
