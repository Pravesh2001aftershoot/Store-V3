# Dialog

Every modal surface on both sides: a centred dialog (a sheet from the bottom on phones) or a full-height panel from the side. Built on Radix Dialog, so it traps focus, closes on Esc and the backdrop, locks page scroll and is `aria-modal`.

| | |
|---|---|
| Source | `src/components/ui/Dialog.jsx` (`Dialog`, `DialogHeader`, `DialogClose`, `DIALOG_VARIANTS`, `DIALOG_SIZES`, `DIALOG_SIDES`) |
| Story | Foundations/Dialog |
| Used in | **Centre:** every dashboard dialog (new gallery, gallery settings, add person, save changes, save as template, copy or move photos, contacts: add / edit / add to a gallery / import, new album, catalogs: new / duplicate / rename, markup, reorder categories, order crop (`lg`) and tracking link, disconnect a payment account, analytics person) and the gallery's Download photo (`SizePrompt`, `sm`). **Panel:** Download (`DownloadPane`), Find people (`FacePane`), Buy (`QuickBuy`, `lg`), the store cart (`CartDrawer`), and the dashboard's phone menu (`side="left" size="sm"`). |
| Built on | `@radix-ui/react-dialog`, framer-motion, `IconButton` |
| Replaces | The dashboard's `Modal` (`components/Modal.jsx`, deleted) and the shells each gallery panel drew by hand |

## Anatomy

1. **Backdrop**: `--ui--surface-dialog-backdrop` with a 2px blur over the page. A click on it closes the Dialog.
2. **Surface**: `--ui--surface-dialog`. A card, a sheet or a panel (see Variants).
3. **Handle** (phone sheet only): a 40 × 4px pill, 12px from the top. Drag it down to close.
4. **Header** (`DialogHeader`): an optional ← back (`IconButton` ghost), the title, an optional description line, and ✕ (`IconButton` muted). `children` sit under the row (Quick buy's step bars). Panels draw a divider under it.
5. **Body**: scrolls. `children`.
6. **Footer** (optional): actions on the right, 8px apart.

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `open` | bool | | Shows it. |
| `onClose` | `() => void` | | ✕, Esc, the backdrop or a drag down. |
| `onOpenChange` | `(open) => void` | | Instead of `onClose` (called with `false`). |
| `variant` | `center` · `panel` | `center` | See Variants. |
| `size` | `sm` · `md` · `lg` | `md` | Width (see Sizes). |
| `side` | `right` · `left` | `right` | Panels only. |
| `title` | node | | Draws the header, a scrolling body and the footer. Without it, `children` fill the surface and render their own `DialogHeader`. |
| `description` | node | | A line under the title. |
| `onBack` | `() => void` | | Shows ← before the title. |
| `header` | node | | Under the header row. |
| `footer` | node | | The actions. Write the secondary first. |
| `label` | string | | The accessible name when there's no header (the phone menu). |
| `initialFocus` | bool | `true` for `center`, `false` for `panel` | Focus the first field (input, textarea, select) on open. Otherwise, or with no field, focus goes to the surface itself, never ✕. |
| `className`, `bodyClassName` | string | | Layout only. |

`DialogHeader`: `title`, `description`, `onBack`, `backLabel` (`Back`), `children`. `DialogClose`: wrap a button that closes the Dialog (`<DialogClose asChild>`).

## Variants

| Variant | Where | Surface | Motion |
|---|---|---|---|
| `center` | Tablet and desktop | A card in the middle, `rounded-2xl`, shadow `0 30px 80px -20px rgba(0,0,0,.4)`, up to 86% of the screen tall. `z-70`, so it opens over a panel | Fades in, rising 10px and scaling from 0.97, `0.25s` |
| `center` (sheet) | Phones | From the bottom, full width, `rounded-t-3xl`, up to 92% tall, safe-area padding. Handle on top | Slides up, `0.4s`; drag down 80px (or flick) to close |
| `panel` | All | Full height from `side`, shadow-2xl. From 640px it's inset 8px with `rounded-2xl`; below it fills the screen (a `sm` panel stays 300px / 86vw, flush). `z-50` | Slides in from `side`, `0.5s` |

All motion uses the app curve `[0.22, 1, 0.36, 1]`. The backdrop fades in and out over `0.25s`.

## Sizes

| Size | `center` | `panel` |
|---|---|---|
| `sm` | 400px (Download photo) | 300px, at most 86vw (the dashboard menu) |
| `md` | 520px (dashboard forms) | 440px (Download, Find people, cart) |
| `lg` | 880px (order crop) | 460px (Buy) |

Centre widths never go past the screen less 32px.

Header: 20px side padding. Centre: 20px top, title `20-M` (`16-SB` at `sm` and in the phone sheet), and the title wraps. Panel: 16px top, 12px bottom, title `16-SB`, one line, truncated. Description `12-R`. Body: 20px side padding (12px top and bottom in a card, 16px in a panel; 20px under the last line when there's no footer). Footer: 12px top, 20px bottom.

### Tokens (L1)

`--ui--surface-dialog` (`surface-1`), `--ui--surface-dialog-backdrop` (`scrim-35`), `--ui--surface-dialog-handle` (`surface-3`), `--ui--border-dialog-header` (`edge-4`), `--ui--text-dialog-title` (`type-0`), `--ui--text-dialog-description` (`type-2`). The ✕ and ← are `IconButton`s and read the icon button tokens. Storybook: Foundations/Dialog › Tokens (L1).

## States

| State | What happens |
|---|---|
| Opening | The backdrop fades in; the surface moves in (see Variants). Focus moves into it: to the first field in a centred dialog, otherwise to the surface itself (never ✕). |
| Open | Tab stays inside. The page behind doesn't scroll. |
| Closing | ✕, Esc, a backdrop click, a drag down (phone sheet), or `DialogClose`. Plays the motion in reverse; focus goes back to what opened it. |

## Responsive

- Under 640px a centred Dialog is a bottom sheet; a `md` / `lg` panel fills the screen.
- Footers stack full width on phones, primary on top (`max-sm:flex-col-reverse`, 48px buttons), per the phone rules.

## Accessibility

- `role="dialog"`, `aria-modal`, named by its title (or `label`). The description isn't linked as `aria-describedby`.
- ✕ is named "Close", ← "Back"; both show their name as a `Tooltip`.

## Do and don't

- Do use `center` for a short form or a choice, and `panel` for a flow with steps or a list (download, buy, cart).
- Do let a flow render its own `DialogHeader` when its title changes per step.
- Don't build a backdrop and panel by hand. Use `BottomSheet` for a phone list of options (Select, Menu, the gallery's Grid layout).

## Gaps

- The Builder's full-screen photo preview and the gallery `Lightbox` are their own full-screen viewers, not Dialogs.
- The gallery editors' `EditorPane` is a docked, non-modal pane with its own peek behaviour.
- No `prefers-reduced-motion` handling.
