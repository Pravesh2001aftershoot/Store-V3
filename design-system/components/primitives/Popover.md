# Popover

A panel that opens from a trigger: anchored to it on tablet and desktop, a bottom sheet on phones (below 640px). Use it for a small panel of controls that isn't a list of actions (the gallery's Grid layout settings). For a list of actions use `Menu`, which is built on it; for picking one value use `Select`.

| | |
|---|---|
| Source | `src/components/ui/Popover.jsx` (`export function Popover`, `export function useIsPhone`), re-exported from `src/components/ui/index.jsx` |
| Used in | Client: the gallery `NavBar` Grid layout (`heading`, `padded`, 320px, `align="end"`; the phone dock's Layout opens the same panel as a sheet). Every `Menu`. |
| Built on | `BottomSheet` (phones), `IconButton` (the ✕), `createPortal`, framer-motion (`motion`, `AnimatePresence`), Phosphor `X`, `cn()` |

## Anatomy

1. **Wrapper**: a `relative inline-flex` box holding the trigger (`className` adds layout, e.g. `flex-1` in the phone dock).
2. **Trigger**: whatever `trigger({ open, toggle, id })` renders, usually a ghost `Button` or `IconButton` with `active={open}` and `aria-expanded={open}`.
3. **Popover** (tablet / desktop): a `rounded-xl` `surface-1` card with a 0.5px (`--stroke`) `edge-4` border and a soft shadow, portalled to `document.body` and fixed 8px below (or above) the trigger.
4. **Heading** (optional): `label` in `14-SB` and a ghost `sm` ✕ `IconButton`; 16px above the content when `padded`.
5. **Sheet** (phones): a `BottomSheet` titled with `label` (its own ✕, drag handle and backdrop).

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `label` | string | | Names it: `aria-label` on the panel, the sheet title, and the heading. |
| `trigger` | `({ open, toggle, id }) => node` | required | Renders the control that opens it. `id` is the panel's id while the popover is open (for `aria-controls`). |
| `children` | node, or `({ close, sheet }) => node` | | The content. The function form can close it from inside or lay out the sheet differently (`sheet` is true on phones). |
| `heading` | boolean | `false` | Shows `label` with a ✕ at the top of the popover. |
| `width` | number (px) | | The popover's width, kept 32px inside the screen. Without it, `w-max`, 220–320px. |
| `padded` | boolean | `false` | 16px inside (a panel of controls); off, 4px (a list of rows). |
| `side` | `bottom` · `top` | `bottom` | Opens below or above the trigger (`top` for bars docked at the bottom). |
| `align` | `start` · `end` | `start` | Lines the popover up with the trigger's left or right edge. |
| `role` | `dialog` · `menu` | `dialog` | The panel's role. |
| `disabled` | boolean | | `toggle` does nothing and an open popover closes. |
| `open` | `boolean` | | Controlled: holds the panel open (or shut) from outside. Leave it out (default) and the trigger toggles it. An outside click or Esc still calls `onOpenChange(false)`. Story: Foundations/Popover › Held open (controlled). |
| `onOpenChange` | `(open) => void` | | Called when it opens or closes. |
| `className` | string | | Layout on the wrapper only. |

## Variants

| Variant | Background | Text / icon | Border | Shadow | Use for |
|---|---|---|---|---|---|
| Panel (`padded`, `heading`) | `surface-1` (`--ui--surface-menu`) | Title `type-0` (`--ui--text-sheet-title`) | 0.5px `edge-4` (`--ui--border-menu`) | `0 20px 50px -20px rgba(0,0,0,.35)` | Grid layout |
| List (default) | same | | same | same | `Menu` |

## Sizes

Width: `width` px (Grid layout: 320px), or `w-max` 220–320px. Height: up to `min(520px, 100vh − 96px)`, then it scrolls. Padding: 16px (`padded`) or 4px. Radius 12px. 8px from the trigger.

## States

| State | Trigger | What changes |
|---|---|---|
| Open | `toggle()` from the trigger | The popover (or sheet) shows; the trigger shows `active`. |
| Close | Trigger again, a click outside the trigger and the panel, Esc, the heading ✕, or `close()` from the content (popover); ✕, backdrop, drag down or Esc (sheet) | Hides. |

## Motion

| What moves | Property | Duration | Easing | Trigger |
|---|---|---|---|---|
| Popover | `opacity 0 → 1`, `y ±4 → 0`, `scale 0.98 → 1` from the edge nearest the trigger | 0.15s | `[0.22, 1, 0.36, 1]` | Open; exit reverses |
| Sheet | `BottomSheet` | 0.35s | `[0.22, 1, 0.36, 1]` | Open on phones |

## Accessibility

- The trigger names itself and passes `aria-expanded={open}` (and `aria-haspopup="dialog"`).
- The panel is `role="dialog"` (or `menu`) with `aria-label={label}`. Focus isn't moved into it on open.

## Responsive behaviour

| Width | Behaviour |
|---|---|
| Phone (< 640) | Bottom sheet (CLAUDE.md rule 3). |
| Tablet / desktop | Popover anchored to the trigger; follows it on scroll and resize. |

## Usage

- **Do:** use it for a few settings that apply straight away (Grid layout).
- **Don't:** use it for a list of actions (`Menu`), one value from a list (`Select`) or a task with steps or a submit (`Dialog`).

## Known gaps

- No focus trap or focus move into the panel; Tab from the trigger reaches the panel only after the rest of the page (it's portalled).
