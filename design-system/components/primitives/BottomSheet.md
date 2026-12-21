# BottomSheet

A panel that slides up from the bottom of the screen on phones, over a dimmed backdrop, for options, small forms and menus.

| | |
|---|---|
| Source | `src/components/ui/Select.jsx` (`export function BottomSheet`), re-exported from `src/components/ui/index.jsx` |
| Used in | Client: `Select` on phones, `SelectionBar` ("New set" form), `NavBar` account menu ("Your account"), `SizePrompt` ("Download photo" / "Download size"). Dashboard: `Select` and `Menu` in `src/photographer-dashboard/components/ui.jsx` |
| Built on | `createPortal` to `document.body`, framer-motion (`AnimatePresence`, `motion.div`, `drag="y"`), Phosphor `X` |
| Story | Foundations/BottomSheet |

## Anatomy

1. **Layer**: a fixed, full-screen box at `z-[80]`, portalled to `<body>`. With `container`: an absolute box at `z-10` filling that element, portalled into it.
2. **Backdrop**: `scrim` at 40% (`bg-scrim-40`) over the whole screen. Tapping it closes the sheet.
3. **Sheet**: pinned to the bottom edge, full width, rounded top corners, scrolls when its content is taller than 85% of the screen.
4. **Handle**: a 40×4px `border`-coloured bar, centred at the top, showing that the sheet can be dragged.
5. **Header** (only with `title`): the title on the left and a 32px close button (✕) on the right.
6. **Content**: the `children`.

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `open` | boolean | | Shows the sheet. Opening and closing animate. |
| `onClose` | `() => void` | | Called on backdrop tap, ✕, Esc, or a drag down past the threshold. The caller sets `open` to `false`. |
| `title` | string | | Header text and the dialog's `aria-label`. Without it there is no header and no ✕. Every caller passes one. |
| `container` | element | | Shows the sheet inside this element (it needs `position: relative` and `overflow: hidden`) instead of over the screen: the layer is `absolute`, the sheet's max height is 85% of the element, and the page's scroll isn't locked. For previews in a phone frame; the stories use it so the Docs page renders them inline. |
| `children` | node | | The sheet content. Callers add their own padding on top (`NavBar` wraps it in `pt-4`). |

## Variants

One look.

| Variant | Background | Text / icon | Border | Shadow | Use for |
|---|---|---|---|---|---|
| Default | Sheet `surface-1` (#ffffff); backdrop `scrim-40` | Title `type-0` (#181818); ✕ `type-2` (#71717a); handle `border` (#e4e4e7) | none | `0 -20px 50px -20px rgba(0,0,0,.25)` (hard-coded) | Any list of options, menu or short form on a phone |

## Sizes

One fixed size, no size variants. Height follows the content.

| Scale | Prop value | Height | Padding (x / y) | Gap | Type token | Icon | Radius |
|---|---|---|---|---|---|---|---|
| (one size) | (none) | Content height, at most 85% of the viewport (`max-h-[85vh]`) | 16px sides (`px-4`); bottom 24px plus the safe area (`pb-[calc(24px+env(safe-area-inset-bottom))]`) | Handle row 12px above, 8px below (`pt-3 pb-2`); 12px under the header (`mb-3`) | Title `text-16-sb` (16/20, 600) | ✕ 16px in a 32px circle (`h-8 w-8`) | Top corners `rounded-t-2xl` (16px); ✕ `rounded-full` |

### Tokens (L1)

`--ui--*-sheet-*` in `src/index.css`, each pointing at a semantic token: `surface-sheet` → `surface-1`, `surface-sheet-backdrop` → `scrim-40`, `surface-sheet-handle` → `surface-3`, `text-sheet-title` → `type-0`. The ✕ is the shared `IconButton` (`ghost`, `sm`: 32px with a 16px icon), so it uses the `icon-ghost` tokens. Storybook: Foundations/Select › Tokens (L1).

## States

| State | Trigger | What changes |
|---|---|---|
| Closed | `open` is `false` | Nothing rendered (only the empty portal). |
| Open | `open` becomes `true` | Backdrop fades in, sheet slides up. Page scroll is locked (`document.body.style.overflow = 'hidden'`), restored on close; not with `container`. |
| Dragging | Drag the sheet down | It follows the finger with 60% resistance (`dragElastic` bottom 0.6). It can't be dragged up (top 0). |
| Drag release | Let go | Closes if dragged more than 80px down or flicked faster than 500px/s; otherwise springs back. |
| ✕ hover | Pointer over ✕ | `IconButton` `ghost`: background `surface-2` (#f6f6f6), icon `type-0`. |
| Close | Backdrop tap, ✕, Esc, or drag | Sheet slides down, backdrop fades out, `onClose` runs. |
| Focus-visible | Keyboard focus on ✕ | The `IconButton` focus outline: 2px `edge-focus`, 2px offset. |
| Disabled, loading, error, empty | | Not built in. With no `children`, it shows just the handle and header. |

## Spacing and layout

- Layer: `fixed inset-0 z-[80]`. This sits above Radix dialogs and the dashboard's modals (`z-70`), so a `Select` inside a dialog opens on top. The gallery's own layout sheet (`LayoutSheet` in `NavBar.jsx`) is a separate copy at `z-[60]`.
- Sheet: `absolute inset-x-0 bottom-0`, edge to edge, `overflow-y-auto` inside the 85vh cap.
- Header: `flex items-center justify-between`, title left, ✕ right.
- Bottom padding includes `env(safe-area-inset-bottom)`, so the content clears the home indicator.

## Responsive behaviour

| Width | Behaviour |
|---|---|
| Phone (< 640) | This is the phone pattern from CLAUDE.md: dropdowns, menus and pickers open here instead of a popover. Callers decide when to use it: `SelectionBar` and `NavBar` use `useBreakpoint() === 'mobile'` (< 640), `SizePrompt` its own `(max-width: 639px)` query, and `Select` `(max-width: 767px)`. |
| Tablet / desktop | Not used by any caller. If rendered, it would span the full window width with no max width. |

Footer actions inside a sheet stack full width (for example the "New set" form drops Cancel and makes "Create set" full width; `SizePrompt` keeps Cancel and Download side by side with `flex-1`).

## Motion

| What moves | Property | Duration | Easing | Trigger |
|---|---|---|---|---|
| Sheet | `y` `100%` → `0` | 350ms | app curve `[0.22, 1, 0.36, 1]` | Open |
| Sheet | `y` → `100%` | 350ms | app curve | Close |
| Backdrop | `opacity` 0 → 1, and back | 250ms | framer-motion default tween (no `ease` set) | Open / close |
| Sheet | `y` follows the drag, springs back on release | | framer-motion drag spring | Drag |
| ✕ background | none (no transition class) | | | Hover |

## Accessibility

- The sheet is `role="dialog"` with `aria-modal="true"` and `aria-label={title}`.
- Esc closes it (a `keydown` listener on `document` while open).
- The ✕ is a `<button>` with `aria-label="Close"`.
- Focus is not managed: it doesn't move into the sheet on open, isn't trapped inside it, and doesn't return to the trigger on close. Content behind the backdrop stays in the tab order.
- Drag-to-close has keyboard and button equivalents (Esc, ✕).

## Content

- `title` is a short heading in sentence case. Real titles: "New set", "Your account", "Download photo", "Download size", and `Select` titles such as "Sort by", "Collection", "Font family", "Weight".
- The close button has no visible text; its label is "Close".

## Usage

- **Do:** use it for every list of options or menu on phones, through `Select` (client) or `Select` / `Menu` (dashboard), instead of a popover or native picker (tablet and desktop use `Select`'s own popover list).
- **Do:** always pass `title`, so the sheet has a header, a ✕ and an accessible name.
- **Do:** keep sheet content short; put the main action at the bottom of the content, full width.
- **Don't:** render it on tablet or desktop; use a popover or a centred dialog there.
- **Don't:** build another sheet. `NavBar`'s `LayoutSheet` is a copy that should move onto this one.

## Known gaps

- No focus trap, no initial focus and no focus return, unlike the Radix dialogs used elsewhere (`CartDrawer`, `SizePrompt` on desktop).
- The phone breakpoint isn't shared: `Select` switches at 767px, `SizePrompt` at 639px, gallery callers via `useBreakpoint()` at 639px.
- `max-h-[85vh]` uses `vh`, which on mobile Safari includes the area behind the toolbar; `svh` or `dvh` would be safer.
- The whole sheet is draggable, including scrolling content, so a downward swipe inside a long list can drag the sheet instead of scrolling.
- The shadow `rgba(0,0,0,.25)` is hard-coded, and the backdrop fade doesn't use the app curve.
- `NavBar.jsx` has its own `LayoutSheet` (same look, at `z-[60]`) instead of using this component.
- The `onClose` dependency in the effect means callers that pass an inline function re-run the scroll lock and Esc listener on every render.
