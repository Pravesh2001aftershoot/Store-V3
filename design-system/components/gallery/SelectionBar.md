# SelectionBar

The selection tray shown while multi-selecting photos: a white card docked at the bottom of the screen with the count, Select all / Clear selection, the bulk actions, and a film strip holding every selected photo. It also holds the "New set" name form.

| | |
|---|---|
| Source | `src/gallery/components/SelectionBar.jsx` (`export default SelectionBar`; internal `Strip`, `NameForm`, `NamePanel`) |
| Used in | `GalleryPage` (`src/gallery/GalleryPage.jsx`), shown while `selecting` |
| Built on | `Button`, `IconButton`, `Field`, `Menu`, `BottomSheet` (`src/components/ui`), framer-motion (`motion`, `AnimatePresence`), `useBreakpoint` (`src/gallery/lib/hooks.js`), `MAX_SETS` (`src/gallery/lib/actions.js`, `2`), Phosphor icons, `cn()` |

## Anatomy

1. **Wrapper**: fixed to the bottom of the screen, centred, `pointer-events-none` so the page stays clickable round it.
2. **Name panel** (tablet / desktop, while naming): a white card floating 8px above the tray, at its right edge.
3. **Tray**: a `surface-1` card, `role="toolbar"`.
   1. **Header row**: "N selected", then the **Select all N** and **Clear selection** links (phones: one link at the right edge, Clear selection, or Select all N when nothing is selected). On the right (tablet / desktop only): **Hide**, a hairline, **Download**, **Share**, the **Add to** menu, a hairline, and the **✕**.
   2. **Film strip**: the selected photos as thumbnails in gallery order, each with a ✕ to drop it. Empty: a dashed box, "Tap photos to add them here".
4. **Phone top bar** (phones only, replaces the tray's action icons): fixed over the nav's 64px name row: ✕, an outline **New set** button, then Favourite (heart), Hide, a hairline, Download, Share.
5. **Add to menu** (tablet / desktop): a `Menu` with **Favourites** (or **Remove from favourites**) and **New set** ("N of 2 sets").
6. **Name sheet** (phone, while naming): a `BottomSheet` titled "New set" holding the same form.

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `open` | boolean | | Shows the tray. Closing also closes the name form. |
| `photos` | `[{ id, thumb, src, name }]` | `[]` | The selected photos, in order. Their count is the "N selected"; none disables every action. |
| `total` | number | | Photos in view. "Select all N" hides once `photos.length === total`. |
| `allFavorite` | boolean | | Every selected photo is a favourite: the menu offers "Remove from favourites". |
| `setCount` | number | | The client's sets. Names the default ("Set N+1") and the hint "N of 2 sets". |
| `onSelectAll` / `onSelectNone` | `() => void` | | The links, and ⌘/Ctrl+A. |
| `onDeselect` | `(id) => void` | | A strip thumb's ✕. |
| `onShare` / `onFavorite` / `onHide` / `onDownload` | `() => void` | | Bulk actions. Leave one out to hide it (Favourite leaves the menu). |
| `onCreateSet` | `(name) => void` | | Create set. |
| `onSetLimit` | `() => void` | | New set at the limit (`setCount >= 2`): called instead of opening the form. |
| `onExit` | `() => void` | | ✕ and Esc. |

## Variants

| Variant | Background | Text / icon | Border | Shadow | Use for |
|---|---|---|---|---|---|
| Tray | `surface-1` | `type-0` | 1px `border` | `0 20px 50px -15px rgba(0,0,0,.3)` | The tray |
| Count | | `text-16-m` `type-0`, `tabular-nums` | | | |
| Links | | `Button variant="link" size="sm"` (`text-13-m type-0`, underline on hover) | | | Select all, Clear selection |
| Icon actions | `IconButton variant="ghost" size="lg"` | 20px icon, `type-2` → `type-0` | | | Hide, Download, Share, ✕ |
| Add to | `Menu` (outline `Button md` + caret) | | | | Favourites, New set |
| Hairline | `border` | | | | 24px tall, between Hide and Download, and before ✕ |
| Strip thumb | `surface-2` under the image | | | | Square corners, like the lightbox film strip |
| Strip ✕ | `IconButton variant="photo" size="sm"` | 16px `X` | | | |
| Empty strip | | `text-13-r type-2` | 1px dashed `input` | | Nothing selected |
| Name panel | `surface-1` | `type-0` | 1px `border` | `0 20px 50px -20px rgba(0,0,0,.35)` | New set, tablet / desktop |

## Sizes

| Part | Phone (< 640) | Tablet / desktop |
|---|---|---|
| Tray | full width minus 12px sides, 12px padding | up to 1040px, 20px sides / 12px top / 16px bottom padding |
| Header row | 40px | 40px |
| Strip thumbs | 96px tall, natural width | 80px tall |
| Strip gap | 8px | 8px |
| Icon buttons | 40px | 40px |
| Phone top bar | 64px + safe area, 16px sides, `surface-0`, `border-b` | — |
| Name field / Create set | 48px `Field size="xl"` (16px text so iOS doesn't zoom) and a `2xl` Button, full width (sheet) | 40px `Field size="md"`, 32px `md` Buttons |

## States

| State | Trigger | What changes |
|---|---|---|
| Default | `open` with photos | Actions enabled. |
| Nothing selected | `photos` empty (after Clear selection or dropping the last thumb) | Icon actions and Add to disabled; Clear selection hidden; dashed "Tap photos to add them here" box. |
| All selected | `photos.length === total` | "Select all N" hidden. |
| Remove from favourites | `allFavorite` | Menu item reads "Remove from favourites" with a filled `destructive` heart. |
| At set limit | `setCount >= 2` | New set hint "You already have 2 sets"; picking it calls `onSetLimit` (a toast). |
| Naming | New set picked | Panel above the tray (tablet / desktop) or the name sheet (phone). |
| Strip ✕ visibility | Hover or focus on a thumb | Hidden otherwise on pointer devices; always shown on touch (`@media (hover: none)`). |

## Spacing and layout

- Wrapper: `fixed inset-x-0 z-50`, bottom `12px` (16px from `sm`) `+ env(safe-area-inset-bottom)`, side padding 12px (16px from `sm`).
- Header: `flex items-center gap-2`; links 4px apart (8px from `sm`).
- Strip: 8px under the header, scrolls sideways (`no-scrollbar`), 4px inset so thumbs aren't clipped.
- Phone top bar: ✕ and New set on the left, the icons on the right.

## Responsive behaviour

| Width | Behaviour |
|---|---|
| Phone (< 640) | The actions move to a top bar fixed over the nav's name row (✕, New set, Favourite, Hide, Download, Share; no Add to menu). The tray holds only the count, one link and the strip, with 96px thumbs whose ✕ always shows. New set opens the name sheet. The tray replaces the phone dock (the dock hides while selecting); toasts sit above it at 224px. |
| Tablet / desktop | Everything in the header row; Add to opens a popover above the button; New set opens the floating panel. |

CLAUDE.md phone rules:
- **Full-width buttons:** "Create set" is full width in the phone sheet. The tray's icon buttons, links and Add to are compact toolbar controls, an exception.
- **Bottom fixed CTA:** the tray itself is the fixed bottom bar for bulk actions.
- **Dropdowns as bottom sheets:** phones have no Add to menu (its two actions are in the top bar); the name form opens as a bottom sheet.

## Motion

| What moves | Property | Duration | Easing | Trigger |
|---|---|---|---|---|
| Tray | `opacity 0 → 1`, `y 24 → 0` | 0.3s | `[0.22, 1, 0.36, 1]` | Selection starts; exit reverses |
| Phone top bar | `opacity 0 → 1`, `y -12 → 0` | 0.3s | `[0.22, 1, 0.36, 1]` | Selection starts on a phone; exit reverses |
| Strip thumb | `opacity 0 → 1`, `scale 0.9 → 1`, `layout` | 0.2s | `[0.22, 1, 0.36, 1]` | Selected / deselected |
| Strip scroll | `scrollTo` smooth, centring the new thumb | browser | | A newly selected photo is off the strip |
| Add to popover | see `Menu` | 0.15s | `[0.22, 1, 0.36, 1]` | Open |
| Name panel | `opacity 0 → 1`, `y 8 → 0`, `scale 0.98 → 1` | 0.2s | `[0.22, 1, 0.36, 1]` | New set |

## Accessibility

- Tray: `role="toolbar" aria-label="Selected photos"` (a `region` on phones, where the phone top bar is the `toolbar`, labelled "Selection actions"); the count is `aria-live="polite"`. The phone heart is "Add to favourites" / "Remove from favourites" with `aria-pressed`.
- Strip: `role="list"` labelled "Selected photos"; each thumb is a `listitem` with the photo's name as `alt`; its ✕ is "Remove `<name>` from the selection".
- Icon actions: `aria-label` and `title` ("Hide the selected photos", "Download", "Share"); ✕ is "Cancel selection" / "Cancel (Esc)".
- Add to: see `Menu` (`aria-haspopup`, `aria-expanded`, `role="menu"` / `menuitem`).
- Keys while open: Esc closes the menu or the name form if open, otherwise leaves selection. ⌘/Ctrl+A selects all, except while naming or typing.
- Name field: a Foundations `Field`, `aria-label="Set name"`, `maxLength` 40, `enterKeyHint="done"`; its text is selected on open.

## Content

- "{N} selected", "Select all {N}", "Clear selection", "Tap photos to add them here"; phone top bar "New set".
- Add to: "Favourites" / "Remove from favourites", "New set" with "{N} of 2 sets" or "You already have 2 sets".
- Name form: "New set", "{N} photo(s) · you can keep up to 2 sets", default "Set {N+1}", "Cancel", "Create set".

## Usage

- **Do:** leave out a handler to hide an action the photographer turned off (`onHide` also drops in the Hidden view).
- **Don't:** show it with the phone dock; the two swap.

## Known gaps

- The strip follows gallery order, not the order photos were picked.
- Strip thumbs don't open the photo; they only carry the ✕.
- The count's `text-16-m` and the 224px toast offset assume the tray's height; a taller tray would need the offset measured.
