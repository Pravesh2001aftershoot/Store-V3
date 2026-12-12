# Menu

A button that opens a list of actions: a popover on tablet and desktop, and a bottom sheet on phones (below 640px). Use it for "Add to", "⋯" and other action lists on the client side. For picking a value, use `Select`.

| | |
|---|---|
| Source | `src/components/ui/Menu.jsx` (`export function Menu`; internal `Item`), re-exported from `src/components/ui/index.jsx` |
| Used in | `SelectionBar` (`src/gallery/components/SelectionBar.jsx`): "Add to" → Favourites / New set |
| Built on | `Button` (trigger), `BottomSheet` (phones), framer-motion (`motion`, `AnimatePresence`), Phosphor `CaretDown`, a local `useIsPhone()` (`max-width: 639px`), `cn()` |

## Anatomy

1. **Wrapper**: a `relative inline-flex` box holding the trigger and the popover.
2. **Trigger**: a `Button` with the label and a 16px `CaretDown`, which turns 180° while open.
3. **Popover** (tablet / desktop): a `rounded-xl` `surface-1` card with a 1px `border`, 4px padding and a soft shadow, below or above the trigger.
4. **Sheet** (phones): a `BottomSheet` titled with `title` (or `label`).
5. **Item**: icon, label, and an optional hint line under the label.

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `label` | node | | Trigger text. |
| `title` | string | `label` | The sheet title and the menu's `aria-label`. |
| `items` | `[{ id, label, icon?, hint?, active?, disabled?, title?, onSelect }]` | | The actions, in order. `active` fills the icon in `destructive` (a favourite heart). Picking one closes the menu, then calls `onSelect`. |
| `side` | `'bottom'` · `'top'` | `'bottom'` | Where the popover opens. Use `top` in bars docked at the bottom of the screen. |
| `align` | `'start'` · `'end'` | `'start'` | Lines the popover up with the trigger's left or right edge. |
| `variant` / `size` | `Button` variant / size | `outline` / `md` | The trigger's look. |
| `disabled` | boolean | | Disables the trigger and closes an open menu. |
| `onOpenChange` | `(open) => void` | | Called when it opens or closes (for example so a parent's Esc handler can wait). |
| `className` | string | | Layout on the wrapper only. |

## Variants

| Variant | Background | Text / icon | Border | Shadow | Use for |
|---|---|---|---|---|---|
| Popover | `surface-1` | | 1px `border` | `0 20px 50px -20px rgba(0,0,0,.35)` | Tablet and desktop |
| Item | transparent; `surface-2` on hover / keyboard focus | `type-0` label, `type-1` icon, `type-2` hint | none | none | Every action |
| Item, active | | Filled icon in `destructive` | | | "Remove from favourites" |

## Sizes

| Scale | Prop value | Height | Padding (x / y) | Gap | Type token | Icon | Radius |
|---|---|---|---|---|---|---|---|
| S | — | — | — | — | — | — | — |
| M | popover item | min 40px | 12px / 6px | 12px | `text-14-r`, hint `text-12-r` | 18px | `rounded-lg` (8px) |
| L | sheet item | min 48px | 12px / 8px | 12px | `text-16-r`, hint `text-13-r` | 20px | `rounded-lg` |

Popover width: `w-max`, 220–320px, 8px from the trigger.

### Tokens (L1)

Colours come from its own L1 tokens in `src/index.css`, each pointing at an L0 primitive: `--ui--surface-menu` (grey-0), `--ui--border-menu` (grey-150), `--ui--text-menu-item` (grey-900), `--ui--text-menu-icon` (grey-700), `--ui--text-menu-icon-active` (red-600), `--ui--text-menu-hint` (grey-550), `--ui--surface-menu-item-hover` (grey-75), `--ui--surface-menu-item-focus` (grey-75). A disabled item still fades to 40% as a whole row. Full list: DesignSystem.md › Foundation component tokens.

## States

| State | Trigger | What changes |
|---|---|---|
| Open | Trigger click | Popover or sheet shows; caret turns 180°; `aria-expanded="true"`. |
| Close | Item pick, trigger click, a click outside, Esc (popover); ✕, backdrop, drag down or Esc (sheet) | Hides. |
| Disabled item | `disabled` | 40% opacity, no clicks. |
| Disabled trigger | `disabled` | `Button` disabled style; an open menu closes. |

## Motion

| What moves | Property | Duration | Easing | Trigger |
|---|---|---|---|---|
| Popover | `opacity 0 → 1`, `y ±4 → 0`, `scale 0.98 → 1` (from the edge nearest the trigger) | 0.15s | `[0.22, 1, 0.36, 1]` | Open; exit reverses |
| Caret | `rotate 0 → 180°` | 200ms | Tailwind default | Open |
| Sheet | `BottomSheet` | 0.35s | `[0.22, 1, 0.36, 1]` | Open on phones |

## Accessibility

- Trigger: `aria-haspopup="menu"` (`"dialog"` on phones), `aria-expanded`, `aria-controls` while the popover is open.
- List: `role="menu"` labelled with `title`; items are `role="menuitem"` buttons, with `title` for a longer hint.
- No arrow-key navigation yet; Tab moves through the items.

## Responsive behaviour

| Width | Behaviour |
|---|---|
| Phone (< 640) | Bottom sheet with 48px rows (CLAUDE.md rule 3). |
| Tablet / desktop | Popover anchored to the trigger. |

## Known gaps

- No arrow-key navigation or focus move into the list on open.
- `Select` switches to its sheet below 768px; `Menu` below 640px, matching the gallery's phone tier.
