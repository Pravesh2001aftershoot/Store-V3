# SelectionBar

The dark floating toolbar shown while multi-selecting photos: the count, select all / none, and the bulk actions. It also holds the "New set" name form.

| | |
|---|---|
| Source | `src/gallery/components/SelectionBar.jsx` (`export default SelectionBar`; internal `Action`, `NameForm`, `NamePanel`) |
| Used in | `GalleryPage` (`src/gallery/GalleryPage.jsx`), shown while `selecting` |
| Built on | framer-motion (`motion`, `AnimatePresence`), `BottomSheet` (`src/components/ui`), `useBreakpoint` (`src/gallery/lib/hooks.js`), `MAX_SETS` (`src/gallery/lib/actions.js`, `2`), Phosphor icons, `cn()` |

## Anatomy

1. **Wrapper**: fixed to the bottom of the screen, centred, `pointer-events-none` so the page stays clickable round it.
2. **Name panel** (tablet / desktop, while naming): a white card floating 8px above the bar.
3. **Toolbar**: a `type-0` pill.
   1. **Cancel** ✕: a 40px circle.
   2. **Count**: "N selected", over (or beside, from `md`) the **Select all N / Select none** link.
   3. **Divider**: a 24px `white/15` hairline.
   4. **Actions**: Share, Favourite (or Unfavourite), Hide, Download, New set. Each is left out when its handler isn't passed, except New set, which always shows.
4. **Name sheet** (phone, while naming): a `BottomSheet` titled "New set" holding the same form.

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `open` | boolean | | Shows the bar. Closing also closes the name form. |
| `count` | number | | Photos selected. `0` disables every action. |
| `total` | number | | Photos in view. When `count === total` the link reads "Select none". |
| `allFavorite` | boolean | | Every selected photo is a favourite: Favourite becomes Unfavourite. |
| `setCount` | number | | The client's sets. Names the default ("Set N+1") and shows "New set N/2". |
| `onSelectAll` / `onSelectNone` | `() => void` | | The link, and ⌘/Ctrl+A. |
| `onShare` / `onFavorite` / `onHide` / `onDownload` | `() => void` | | Bulk actions. Leave one out to hide its button. |
| `onCreateSet` | `(name) => void` | | Create set. |
| `onSetLimit` | `() => void` | | New set at the limit (`setCount >= 2`): called instead of opening the form. |
| `onExit` | `() => void` | | Cancel ✕ and Esc. |

## Variants

| Variant | Background | Text / icon | Border | Shadow | Use for |
|---|---|---|---|---|---|
| Toolbar | `type-0` (#181818) | white | none | `0 20px 50px -15px rgba(0,0,0,.5)` | The bar |
| Action | transparent | `text-13-m` (13/20, 500) `white/85`, 18px icon | none | none | Share, Favourite, Hide, Download, New set |
| Action, active (Unfavourite) | transparent | white text, 18px filled heart in `destructive` (#dc2626) | none | none | All selected are favourites |
| Cancel ✕ | transparent | `white/80`, 18px `X` | none | none | |
| Count | | `text-14-m` (14/20, 500) white, `tabular-nums` | | | |
| Select all / none | | `text-12-r` (12/16, 400) `white/60` | | | |
| Name panel | `surface-1` (#ffffff) | `type-0` | 1px `border` (#ebebeb) | `0 20px 50px -20px rgba(0,0,0,.35)` | New set, tablet / desktop |
| Name field | `surface-1` | `type-0` | 1px `input` (#e4e4e7); `type-0` on focus | none | |
| "Create set" | `primary` (#181818) | `primary-foreground` (#fafafa) | none | none | |
| "Cancel" (panel only) | transparent | `text-13-m type-1` (#474747) | none | none | |

## Sizes

| Scale | Prop value | Height | Padding (x / y) | Gap | Type token | Icon | Radius |
|---|---|---|---|---|---|---|---|
| XS | — | — | — | — | — | — | — |
| S | — | 36px (panel Cancel and Create set, `h-9`) | 16px x (`px-4`) | 8px | `text-13-m` | — | full |
| M | — | 40px (actions, ✕, panel name field); bar 48px | Actions 10px x, 12px from `md`; ✕ 0 | 8px inside an action | `text-13-m`, `text-14-r` (field) | 18px | full; field `rounded-lg` (12px) |
| L | — | 48px (sheet name field and Create set, `h-12`) | 12px x (field) | — | `text-16-r` (field), `text-16-m` (button) | — | full; field `rounded-lg` |

Fixed size: the bar has one size; its width follows its contents up to the screen width.

## States

| State | Trigger | Background | Text / icon | Border / ring | Other |
|---|---|---|---|---|---|
| Default | `open` | `type-0` pill | | | |
| Hover (action, ✕) | Pointer over | `white/10` | white | | |
| Hover (Select all / none) | Pointer over | | white | | Underline, 2px offset. |
| Hover (Create set) | Pointer over | `#2c2c2c` (hard-coded) | | | |
| Hover (Cancel in panel) | Pointer over | `surface-2` (#f6f6f6) | `type-0` | | |
| Focus (name field) | Focus | | | `type-0` border | No ring. Name is pre-selected on open. |
| Focus-visible (buttons) | Keyboard focus | | | | Cancel (`IconButton variant="dark" size="lg"`): 2px `ring` with a 2px offset. Other buttons: browser default outline. |
| Pressed | | | | | None. |
| Active (Unfavourite) | `allFavorite && count > 0` | | White label, filled `destructive` heart | | |
| Disabled | `count === 0` | | | | Every action at 35% opacity, `pointer-events: none`. The name form closes. Cancel and Select all stay active. |
| At set limit | `setCount >= 2` | | | | New set stays enabled; clicking calls `onSetLimit` (a toast) instead of opening the form. Its `title` explains why. |
| Naming | New set clicked | | | | Tablet / desktop: the panel floats above the bar. Phone: the name sheet opens. |
| Loading / Error / Empty | | | | | None. An empty name falls back to the default ("Set N"). |

## Spacing and layout

- Wrapper: `fixed inset-x-0 z-50`, bottom `16px + env(safe-area-inset-bottom)`, `flex flex-col items-center`, 16px side padding (`px-4`).
- Toolbar: `rounded-full`, 4px padding (`p-1`), 2px gap (`gap-0.5`), 4px from `md`, `max-w-full`.
- Count block: 4px left, 8px right padding (`pl-1 pr-2`), 12px right from `md`; stacked with `leading-tight`, or in a row with a 12px gap from `md` (`md:flex-row md:items-baseline md:gap-3`).
- Divider: 24px tall, 1px wide, 2px side margins.
- Name panel: `w-full max-w-[360px]`, `rounded-2xl` (16px), 16px padding, 8px above the bar (`mb-2`). Title `text-14-sb`, then the count line 2px below (`mt-0.5`), field 12px below, buttons 12px below, right-aligned, 8px apart.
- Name sheet: no title line (the sheet has one); count line `text-14-r type-2`; field 12px below; Create set 16px below, full width.

## Responsive behaviour

| Width | Behaviour |
|---|---|
| Phone (< 640) | Icon-only actions. Count stacked over the link. The bar replaces the phone dock (the dock hides while selecting); toasts sit above it at 96px. New set opens a `BottomSheet` with a 48px field and a full-width 48px "Create set"; the sheet closes from its ✕, backdrop or drag, so it has no Cancel. |
| Tablet (640–1023) | Icon-only below `md` (768); labels and the side-by-side count from `md`. New set opens the floating panel. |
| Desktop (≥ 1024) | Labelled actions; floating panel. |

CLAUDE.md phone rules:
- **Full-width buttons:** "Create set" is full width in the phone sheet. The bar's actions are compact toolbar buttons, an exception.
- **Bottom fixed CTA:** the bar itself is the fixed bottom bar for bulk actions, and it takes the dock's place.
- **Dropdowns as bottom sheets:** the name form opens as a `BottomSheet` on phones.

## Motion

| What moves | Property | Duration | Easing / spring | Trigger |
|---|---|---|---|---|
| Bar | `opacity 0 → 1`, `y 24 → 0` | 0.3s | `[0.22, 1, 0.36, 1]` | Selection starts; exit reverses |
| Name panel | `opacity 0 → 1`, `y 8 → 0`, `scale 0.98 → 1` | 0.2s | `[0.22, 1, 0.36, 1]` | New set; exit reverses |
| Name sheet | `BottomSheet`: backdrop 0.25s, sheet `y 100% → 0` | 0.35s | `[0.22, 1, 0.36, 1]` | New set on phones |
| Actions, link, buttons, field | colour, background, border | 150ms | Tailwind default `transition` | Hover, focus |

## Accessibility

- Toolbar: `role="toolbar" aria-label="Selected photos"`.
- The count is `aria-live="polite"`.
- Every action has `aria-label` (its label) and a `title` (hint): "Add to favourites" / "Remove from favourites", "Hide the selected photos", "Create a new set from the selection", or "You already have 2 sets — delete one to make another".
- Cancel: `aria-label="Cancel selection"`, `title="Cancel (Esc)"`.
- Keys while open: Esc closes the name form if open, otherwise leaves selection. ⌘/Ctrl+A selects all, except while naming or typing in an input.
- Name field: `aria-label="Set name"`, `maxLength` 40, `enterKeyHint="done"`. Enter submits.
- Disabled actions use the native `disabled` attribute.

## Content

- "{N} selected", "Select all {N}", "Select none".
- Actions: "Share", "Favourite" / "Unfavourite", "Hide", "Download", "New set {N}/2".
- Name form: "New set" (panel title), "{N} photo(s) · you can keep up to 2 sets", placeholder and default "Set {N+1}", "Cancel", "Create set".

## Usage

- **Do:** leave out a handler to hide an action the photographer turned off (`onHide` also drops in the Hidden view).
- **Do:** keep it to one row; labels drop to icons on narrow screens.
- **Don't:** show it with the phone dock; the two swap.
- **Don't:** add new colours; this is the one dark surface in the gallery.

## Known gaps

- "Create set" uses a hard-coded `hover:bg-[#2c2c2c]` and hand-built pills instead of `Button`.
- The count block's `leading-tight` overrides the type tokens' line heights.
- Labels appear at `md` (768), not at the gallery's tablet tier (640), so 640–767 is icon only.
- `aria-label` on New set includes the counter ("New set 0/2").
- No focus-visible style on the bar's buttons except Cancel; the name field has no focus ring (only a border colour change).
- No drag-select.
