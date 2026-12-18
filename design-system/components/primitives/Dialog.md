# Dialog

Every modal surface on both sides: a centred dialog (a sheet from the bottom on phones) or a full-height panel from the side. Built on Radix Dialog, so it traps focus, closes on Esc and the backdrop, locks page scroll and is `aria-modal`.

| | |
|---|---|
| Source | `src/components/ui/Dialog.jsx` (`Dialog`, `DialogHeader`, `DialogBody`, `DialogFooter`, `DialogClose`, `DIALOG_VARIANTS`, `DIALOG_SIZES`, `DIALOG_SIDES`) |
| Story | Foundations/Dialog |
| Used in | **Centre:** every dashboard dialog (new gallery, gallery settings, add person, save changes, save as template, copy or move photos, contacts: add / edit / add to a gallery / import, new album, catalogs: new / duplicate / rename, markup, reorder categories, order crop (`lg`) and tracking link, disconnect a payment account, analytics person) and the gallery's Download photo (`SizePrompt`, `sm`). **Panel:** Download (`DownloadPane`), Find people (`FacePane`), Buy (`QuickBuy`, `lg`), the store cart (`CartDrawer`), and the dashboard's phone menu (`side="left" size="sm"`). |
| Built on | `@radix-ui/react-dialog`, framer-motion, `IconButton` |
| Replaces | The dashboard's `Modal` (`components/Modal.jsx`, deleted) and the shells each gallery panel drew by hand |

## Anatomy

1. **Backdrop**: `--ui--surface-dialog-backdrop` with a 2px blur over the page. A click on it closes the Dialog.
2. **Surface**: `--ui--surface-dialog`. A card, a sheet or a panel (see Variants).
3. **Handle** (phone sheet only): a 40 × 4px pill, 12px from the top. Drag it down to close.
4. **Header** (`DialogHeader`, fixed), left to right: an optional ← back (`IconButton` ghost); an optional **icon** (a 40px `surface-2` circle with a 20px icon, or any element such as an `Avatar`); the **title** with its **sub-text** (`description`) under it; an **actions** slot (more `IconButton`s, text `Button`s, a `Menu`), 4px apart; and ✕ (`IconButton` muted, hidden with `closable={false}`). `children` sit under the row (Quick buy's step bars). Panels draw a divider under it.
5. **Body** (`DialogBody`): a slot for any content. It takes the height between header and footer and is the only part that scrolls.
6. **Footer** (`DialogFooter`, fixed, optional): two slots, **start** on the left and **end** on the right (`children` also go to the right), 12px apart; inside each slot 8px. Either takes a `Checkbox`, `IconButton`s, text `Button`s, a note or a total. Usual layout: icon CTAs then a checkbox in **start**, the text CTAs (secondary, then primary) in **end**. Panels draw a divider above it.

Build a Dialog from these three parts as its children, or pass `title`, `footer` and `footerStart` to `Dialog` and it lays out the same three parts around `children`:

```jsx
<Dialog open={open} onClose={close}>
  <DialogHeader title="Add to a gallery" description="Pick where Jane Cooper's photos go" />
  <DialogBody>{/* anything */}</DialogBody>
  <DialogFooter>
    <Button variant="ghost" onClick={close}>Cancel</Button>
    <Button onClick={add}>Add</Button>
  </DialogFooter>
</Dialog>
```

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `open` | bool | | Shows it. |
| `onClose` | `() => void` | | ✕, Esc, the backdrop or a drag down. |
| `onOpenChange` | `(open) => void` | | Instead of `onClose` (called with `false`). |
| `variant` | `center` · `panel` | `center` | See Variants. |
| `size` | `sm` · `md` · `lg` | `md` | Width (see Sizes). |
| `side` | `right` · `left` | `right` | Panels only. |
| `touch` | boolean | `false` | On phones (< 640) the header's ← and ✕ are 40px (`IconButton size="lg"`) instead of 36px. The store's cart drawer and QuickBuy set it. |
| `title` | node | | Shortcut: builds `DialogHeader`, `DialogBody` (around `children`) and `DialogFooter` (`footer` on the right, `footerStart` on the left). Without it, `children` are the parts themselves. |
| `description` | node | | A line under the title. |
| `onBack` | `() => void` | | Shows ← before the title. |
| `header` | node | | Under the header row. |
| `footer` | node | | The text CTAs, in the footer's right slot. Write the secondary first. |
| `footerStart` | node | | The footer's left slot with the shortcut: icon CTAs (`IconButton variant="clear"`) and/or a `Checkbox`. The footer shows when `footer` or `footerStart` is set. |
| `label` | string | | The accessible name when there's no header (the phone menu). |
| `initialFocus` | bool | `true` for `center`, `false` for `panel` | Focus the first field (input, textarea, select) on open. Otherwise, or with no field, focus goes to the surface itself, never ✕. |
| `className`, `bodyClassName` | string | | Layout only. |

| Part | Props |
|---|---|
| `DialogHeader` | `title`, `description` (sub-text), `icon` (Phosphor component or element), `actions` (slot before ✕), `onBack`, `backLabel` (`Back`), `closable` (`true`), `children` (under the row), `className` |
| `DialogBody` | `padded` (default `true`: 20px sides; 12px top and bottom in a card, 16px in a panel; 20px at the bottom when it's the last part), `className`, `ref` (to reset its scroll), any `div` props |
| `DialogFooter` | `start` (left slot), `end` or `children` (right slot), `stack` (`true`: on phones `start` sits on top and the `end` buttons stack full width, primary on top, so write the secondary first; `false`: one row on phones, for icon buttons or "Clear" + one action, and the `end` text buttons grow to fill the row beside `start`, full width when there's no `start`; icon buttons keep their size), `className`. Items in `start` may be pulled to the edge with a negative margin (a ghost "Clear" at `-ml-2`) without truncating: the slot sets `max-w-none` on them |
| `DialogClose` | Wraps a button that closes the Dialog (`<DialogClose asChild>`) |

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

Header: 20px side padding. Centre: 20px top, title `20-M` (`16-SB` at `sm` and in the phone sheet), and the title wraps. Panel: 16px top, 12px bottom, title `16-SB`, one line, truncated. Description `12-R`. Body: 20px side padding (12px top and bottom in a card, 16px in a panel; 20px under the last line when there's no footer). Footer: 20px sides; a card 12px top and 20px bottom; a panel 12px top, 12px plus the safe area at the bottom, and a divider above.

### Tokens (L1)

`--ui--surface-dialog` (`surface-1`), `--ui--surface-dialog-backdrop` (`scrim-35`), `--ui--surface-dialog-handle` (`surface-3`), `--ui--border-dialog-header` (`edge-4`), `--ui--text-dialog-title` (`type-0`), `--ui--text-dialog-description` (`type-2`), `--ui--surface-dialog-icon` (`surface-2`, the header icon circle), `--ui--text-dialog-icon` (`type-0`). The ✕ and ← are `IconButton`s and read the icon button tokens. Storybook: Foundations/Dialog › Tokens (L1).

## States

| State | What happens |
|---|---|
| Opening | The backdrop fades in; the surface moves in (see Variants). Focus moves into it: to the first field in a centred dialog, otherwise to the surface itself (never ✕). |
| Open | Tab stays inside. The page behind doesn't scroll. |
| Closing | ✕, Esc, a backdrop click, a drag down (phone sheet), or `DialogClose`. Plays the motion in reverse; focus goes back to what opened it. |

## Responsive

- Under 640px a centred Dialog is a bottom sheet; a `md` / `lg` panel fills the screen. With `touch`, the header's ← and ✕ grow to 40px there.
- Footers stack full width on phones, primary on top (`max-sm:flex-col-reverse`, 48px buttons), per the phone rules.

## Accessibility

- `role="dialog"`, `aria-modal`, named by its title (or `label`). The description isn't linked as `aria-describedby`.
- ✕ is named "Close", ← "Back"; both show their name as a `Tooltip`.

## Do and don't

- Do use `center` for a short form or a choice, and `panel` for a flow with steps or a list (download, buy, cart).
- Do build from `DialogHeader`, `DialogBody` and `DialogFooter` when the parts change with a step (Download, Find people, Buy).
- Do keep header `actions` to one or two on phones: the title gets the rest of a 390px row. Put more in a ⋯ `Menu`.
- Don't put the primary action in the header; it goes in the footer's `end`.
- Don't build a backdrop and panel by hand. Use `BottomSheet` for a phone list of options (Select, Menu, the gallery's Grid layout).

## Gaps

- The Builder's full-screen photo preview and the gallery `Lightbox` are their own full-screen viewers, not Dialogs.
- The gallery editors' `EditorPane` is a docked, non-modal pane with its own peek behaviour.
- No `prefers-reduced-motion` handling.
