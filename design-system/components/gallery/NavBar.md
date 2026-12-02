# NavBar

The sticky gallery nav: the client and photographer names, the collection tabs (or the header of an open view), the grid and view actions, the account menu, Shop, and the phone dock.

| | |
|---|---|
| Source | `src/gallery/components/NavBar.jsx` (`export default NavBar`; internal `Segmented`, `LayoutControls`, `LayoutSheet`, `LayoutMenu`, `AccountMenu`, `DockButton`, `useDockVisible`) |
| Used in | `GalleryPage` (`src/gallery/GalleryPage.jsx`), between the cover and the grid, on `/g/:galleryId` |
| Built on | framer-motion (`motion`, `AnimatePresence`, `layoutId`), `createPortal`, react-router `Link`, `BottomSheet` (`src/components/ui`), `FaceStack` / `MATCH` (`FacePane.jsx`), `useBreakpoint` (`src/gallery/lib/hooks.js`), `ORIENTATION` / `SIZE` / `SPACING` (`src/gallery/lib/settings.js`), `roleLabel` (`photographer-dashboard/gallery/access.js`), Phosphor icons, `cn()` |

## Anatomy

1. **Bar**: a sticky full-width strip with a bottom border. Inner row 64px tall, max 1800px, centred.
2. **Names**: client name over the photographer link (to `/portfolio`).
3. **Divider** (tablet / desktop): a 24px hairline.
4. **Middle slot**: either the **collection tabs** (collections, a 16px hairline, then the client's **set tabs**), or a **view header** when Favourites, Hidden, People or a set is open.
5. **Actions** (right, in order): Layout, People, Hidden, Favourites (tablet / desktop only), Download, Account, Shop.
6. **Layout menu**: a popover (tablet / desktop) or a sheet (phone) with three segmented controls.
7. **Account menu**: a popover (tablet / desktop) or a `BottomSheet` (phone).
8. **Phone tab row**: a 44px row under the bar that holds the middle slot on phones.
9. **Phone dock**: a floating pill at the bottom of the screen, portalled into `document.body`: People, Favourites, Hidden, Layout, Select.

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `navRef` | ref | | Attached to the bar. The dock reads its parent's position to decide when to show. |
| `gallery` | `{ client, photographer }` | | Names in the bar. |
| `collections` | string[] | | Collection tab labels. |
| `collection` | string | | The active collection (underlined). |
| `onCollection` | `(name) => void` | | Tab click. |
| `counts` | object | | Accepted but not used. |
| `settings` | `{ orientation, size, spacing }` | | Current grid layout, shown in the Layout menu. |
| `onSetting` | `(key, value) => void` | | Layout menu change. |
| `favCount` / `hiddenCount` | number | | Counts on Favourites and Hidden. |
| `sets` | `{ id, name, count }[]` | `[]` | The client's sets, shown as tabs after the collections. |
| `onDeleteSet` | `(id) => void` | | "Delete set" in an open set's header. |
| `view` | `'all'` · `'favs'` · `'hidden'` · `'faces'` · `'set:<id>'` | | Which view is open. Anything but `all` swaps the tabs for a view header. |
| `onView` | `(view) => void` | | Favourites, Hidden, a set tab, or "All photos" (passes the current view, which the page toggles back to `all`). |
| `onClearFavs` / `onUnhideAll` | `() => void` | | "Clear all" / "Unhide all" in the view header. |
| `selecting` | boolean | | Hides the dock while the selection bar shows. |
| `onSelecting` | `() => void` | | The dock's Select button. |
| `onFaces` | `() => void` | | Opens Find people. Leave it out to hide People (bar and dock). |
| `facesOpen` | boolean | | People button pressed state while the pane is open. |
| `faceFilter` | `{ ids, mode }` | | Who the People view shows. `mode: 'all'` adds "together". |
| `faceCount` / `onClearFaces` | number / function | | Count and "Clear" in the People header. |
| `onDownload` | `() => void` | | Opens the Download pane. Leave it out to hide Download. |
| `downloadOpen` | boolean | | Download pressed state. |
| `canFavorite` / `canHide` | boolean | `true` | Leave out Favourites / Hidden (bar and dock). |
| `account` | `{ email, role, onSignOut }` or `null` | | Shows the Account button after a sign-in. |

## Variants

The bar has one look. Its parts:

### Bar and names

| Part | Background | Text / icon | Border | Shadow |
|---|---|---|---|---|
| Bar | `surface-0` (#fafafa), solid | | 1px bottom `border` (#ebebeb) | none |
| Client name | | `text-16-sb` (16/20, 600) `type-0` (#181818), truncated | | |
| Photographer link | | `text-12-r` (12/16, 400) `type-2` (#71717a), truncated | | |
| Divider | `border` | 24px tall (`h-6`), 1px wide | | |

### Collection tabs and set tabs

| Part | Spec |
|---|---|
| Row | `<nav aria-label="Collections">`, full bar height, 24px gap (`gap-6`), scrolls sideways with no scrollbar (`.no-scrollbar`). |
| Tab | `text-14-r` (14/20, 400) `type-2`, full height. Active: `type-0` with a 2px `type-0` underline (`h-0.5`) at the bottom edge. |
| Sets divider | 16px (`h-4`) 1px `border` hairline, only when there are sets. |
| Set tab | 6px gap: 15px `Stack` icon, name `text-14-r type-2` truncated at 160px, count `type-3` (#919191) `tabular-nums`. No underline: sets aren't part of scroll-spy. |

### View header (Favourites, Hidden, People, a set)

| Part | Spec |
|---|---|
| "‹ All photos" | `text-14-r type-2`, 14px `CaretLeft`, 4px gap, `px-2 py-1.5` (8 / 6px), 32px tall, `rounded-full`. |
| Divider | 16px 1px `border` hairline. |
| Face stack (People only) | Up to three 24px avatars overlapping by 8px (`-space-x-2`), each with a 2px `surface-0` ring. |
| Label + count | `text-14-m` (14/20, 500) `type-0`, then the count in `type-3`. Labels: "Favourites", "Hidden", the set name, or "1 person" / "N people" / "N people together". |
| "Change" (People only) | `text-13-r` (13/16, 400) `type-2`, 14px `PencilSimple`, 6px gap, `px-3 py-1.5` (12 / 6px), 28px tall. |
| Action | "Clear all" (Favourites), "Unhide all" (Hidden), "Delete set" (a set), "Clear" (People). `text-13-r type-2`, `px-3 py-1.5`, 28px tall. Only shown while the count is above 0. |

### Action buttons (tablet / desktop)

| Button | Background | Text / icon | Label | Count |
|---|---|---|---|---|
| Layout | transparent | `text-14-r type-1` (#474747), 18px `SlidersHorizontal` | "Layout" from `lg` | — |
| People | transparent | 18px `UserFocus`, bold in the People view | "People" from `lg` | — |
| Hidden | transparent | 18px `EyeSlash`, bold in the Hidden view | "Hidden" from `lg` | `tabular-nums`, always shown |
| Favourites | transparent | 18px `Heart`, filled `destructive` (#dc2626) once there's a favourite or the view is open | "Favourites" from `lg` | `tabular-nums`, always shown |
| Download | transparent | 18px `DownloadSimple` | "Download" from `lg` | — |
| Account | transparent | `type-1`, 20px `UserCircle` | none (icon only) | — |
| Shop | `primary` (#181818) | `text-14-m primary-foreground` (#fafafa), 18px `Handbag` | "Shop prints" from `lg`, icon only on tablet, "Shop" on phones | — |

All are 40px `rounded-full` pills with an 8px gap and `px-3` (12px); Account is a 40px circle; Shop is `pl-3.5 pr-4` (14 / 16px), with `ml-1` (4px) extra space before it.

### Layout menu

| Part | Spec |
|---|---|
| Popover (tablet / desktop) | `surface-1` (#ffffff), 1px `border`, `rounded-lg` (12px), 16px padding, 20px between blocks (`space-y-5`), shadow `0 20px 50px -20px rgba(0,0,0,.25)`. Width `min(320px, 100vw − 32px)`. Opens 48px below the trigger's top (`top-12`), right-aligned. |
| Popover header | "Grid layout" `text-14-sb` (14/20, 600) `type-0`, and a 32px close circle (`IconButton` `ghost` `sm`, 16px `X`, `type-2`; hover `surface-2` with a `type-0` icon). |
| Sheet (phone) | Own sheet, not `BottomSheet`: `black/40` backdrop, `surface-1` panel `rounded-t-2xl` (16px top corners), max 85vh, `px-4`, bottom padding `24px + safe area`, shadow `0 -20px 50px -20px rgba(0,0,0,.25)`. A 40×4px `border` handle, then "Grid layout" `text-16-sb` and a 32px close circle (16px `X`), 20px below the header. |
| Segmented control | Label `text-11-sb` (11/12, 600, +0.5% tracking) uppercase `type-2`, 8px above. Track: `surface-2` (#f6f6f6) `rounded-full`, 4px padding, 4px gap, equal columns. Pill: `surface-1` with `0 1px 2px rgba(0,0,0,.08)`. Options 32px tall, `text-13-m` (13/20, 500) `type-1`, chosen `type-0`. The chosen option's hint follows 6px below in `text-12-r type-3`. |

### Account menu

| Part | Spec |
|---|---|
| Popover (tablet / desktop) | 280px wide, otherwise the same as the Layout popover (`rounded-lg`, `border`, 16px padding, same shadow, `top-12`). |
| Sheet (phone) | `BottomSheet` titled "Your account", body padded 16px from the top. |
| Identity row | 12px gap: a 40px `surface-2` circle with the email's first letter (`text-14-m` uppercase `type-0`) or a 20px `UserCircle`; then the email `text-14-m type-0` (truncated) over `text-12-r type-2`. |
| Sign out | Full width, 16px below: an outline pill (1px `input` #e4e4e7 border, `type-0`), 16px `SignOut` icon, 8px gap. 40px and `text-14-m`; 48px and `text-16-m` on phones. |

### Phone dock

| Part | Spec |
|---|---|
| Dock | `rounded-full`, `surface-1/95` with `backdrop-blur-xl`, 1px `border`, 6px padding (`p-1.5`), 2px gap, shadow `0 20px 50px -15px rgba(0,0,0,.3)`. |
| Dock button | Equal share of the width, 56px tall (`h-14`), `rounded-full`, a 22px icon over the label with a 4px gap, `text-11-m` (11/12, 500) `type-2`. Labels truncate. |
| Count badge (Favourites, Hidden) | On the icon's top right (`-right-2.5 -top-1.5`, 10 / 6px out): `CountBadge size="md" max={99}`: an 18px `type-0` pill, min 18px wide, `px-1`, `surface-0` text in `10-SB`, `tabular-nums`. Shown above 0, `99+` past 99. |
| Icons | People `UserFocus` (bold in the People view), Favourites `Heart` (filled `destructive` with any favourite), Hidden `EyeSlash` (bold in the view), Layout `SlidersHorizontal`, Select `CheckCircle`. |

## Sizes

The bar is a fixed size (one row): 64px tall, plus a 44px tab row on phones. Its controls:

| Scale | Prop value | Height | Padding (x / y) | Gap | Type token | Icon | Radius |
|---|---|---|---|---|---|---|---|
| XS | — | 28px | 12 / 6px (`px-3 py-1.5`) | 6px | `text-13-r` | 14px | full |
| S | — | 32px | 8 / 6px ("All photos"); 0 (segmented options, sheet close) | 4px | `text-14-r`, `text-13-m` | 14–16px | full |
| M | — | 40px | 12px (`px-3`); 14 / 16px (Shop); 0 (Account, phone Download: 40px circle) | 8px | `text-14-r`, `text-14-m` | 18–20px | full |
| L | — | 56px (dock buttons); 48px (phone Sign out) | 0 (fills its share) | 4px | `text-11-m`; `text-16-m` | 22px; 16px | full |

None of these is a prop: each part has one fixed size.

## States

| State | Trigger | Background | Text / icon | Border / ring | Other |
|---|---|---|---|---|---|
| Default | | As in Variants | | | |
| Hover (action buttons, "All photos", view header pills) | Pointer over | `surface-2` | `type-0` | | |
| Hover (tabs, set tabs, photographer link) | Pointer over | none | `type-0` | | Photographer link also underlines (2px offset). |
| Hover (Shop) | Pointer over | `#2c2c2c` (hard-coded) | | | |
| Hover (dock button, not active) | Pointer over | none | `type-0` | | |
| Hover (segmented option) | Pointer over | none | `type-0` | | |
| Hover (popover / sheet close) | Pointer over | `surface-2` | | | |
| Hover (Sign out) | Pointer over | `surface-2` | | | |
| Focus-visible | Keyboard focus | | | | No custom style: the browser's default outline. |
| Pressed (dock button) | `:active` | | | | Scales to 0.96. |
| Selected / on: active tab | `collection` matches | | `type-0` | 2px `type-0` underline | `aria-current="true"`. |
| Selected / on: Layout, People, Download, Account | Its menu, pane or view is open | `surface-2` | `type-0` | | People: icon bold in the People view. |
| Selected / on: Hidden, Favourites | Their view is open | `surface-2` | `type-0` | | Hidden icon bold. Favourites heart fills `destructive` (also whenever `favCount > 0`). |
| Selected / on: dock button | Its view or sheet is open | `surface-2` | `type-0` | | |
| Selected / on: segmented option | `value` matches | White pill slides under it | `type-0` | | |
| Open view | `view` is not `all` | | | | The tabs are replaced by the view header. |
| Selecting | `selecting` | | | | The dock hides so the selection bar can take its place. |
| Disabled | | | | | Not used. Actions the photographer turned off are left out, not disabled. |
| Loading | | | | | None. |
| Error | | | | | None. |
| Empty | Count is 0 | | | | The view header drops its action ("Clear all", "Unhide all", "Delete set", "Clear"). Hidden and Favourites still show "0". The dock's count badge hides. |

## Spacing and layout

- Bar: `sticky top-0 z-40`. Inner row `h-16` (64px), `max-w-[1800px] mx-auto`, gutters 16px (`px-4`), 32px from `md` (`md:px-8`), gap 12px (`gap-3`), 24px from `md` (`md:gap-6`).
- Names: take the free width on phones (`flex-1`). Elsewhere `max-w-[40%]`, 240px from `md`, and they don't shrink.
- Middle slot: `flex-1 min-w-0`, full bar height, so the tab underline sits on the bar's bottom border.
- Action group: 4px gap (`gap-1`), doesn't shrink.
- Layout and Account popovers: `absolute right-0 top-12 z-50`, `origin-top-right`.
- Phone tab row: `h-11` (44px), `border-t`, `px-4`.
- Dock: `fixed`, 12px from each side (`inset-x-3`), 12px plus the safe area above the bottom, `z-40`.
- Layout sheet: `fixed inset-0 z-[60]`; the account `BottomSheet` sits at `z-[80]`.
- The tab row keeps the active tab centred: on change it scrolls to `scrollLeft + (tab.left − row.left) − (row.width − tab.width) / 2`, smoothly.

## Responsive behaviour

| Width | Behaviour |
|---|---|
| Phone (< 640) | The bar keeps the names (full width), Download (40px icon), Account and a labelled "Shop" pill. The tabs or view header move to a 44px row below. People, Favourites, Hidden, Layout and Select move to the dock. The dock shows only while the nav is stuck to the top (its parent's top ≤ 1px) and the grid area still reaches past 60% of the screen height, and never while selecting. The Layout menu and Account menu open as sheets. In the People header the label drops to avatars and count, and "Change" to its icon. |
| Tablet (640–1023) | One row: names, divider, tabs, then icon buttons with counts (no labels), Download icon only, and Shop as a 40px icon circle. Menus open as popovers. No dock and no Select button: selection starts from a tile's check. |
| Desktop (≥ 1024) | As tablet, with labels: "Layout", "People", "Hidden", "Favourites", "Download", and "Shop prints". |

CLAUDE.md phone rules:
- **Full-width buttons:** Sign out is full width in the account sheet. The bar's own buttons are compact header toolbar buttons and the dock's buttons are a shared row of icon buttons, which are both exceptions.
- **Bottom fixed CTA:** the gallery's actions sit in the bottom dock on phones. Shop stays in the top bar.
- **Dropdowns as bottom sheets:** the Layout and Account menus open as sheets on phones. The Layout menu uses its own copy of the sheet rather than `BottomSheet`.

## Motion

| What moves | Property | Duration | Easing / spring | Trigger |
|---|---|---|---|---|
| Tab underline | position (`layoutId="collection-underline"`) | 0.4s | `[0.22, 1, 0.36, 1]` | Active collection changes |
| Tab row | `scrollLeft` | browser smooth scroll | browser | Active tab changes |
| Tab, buttons, links | colour, background | 150ms | Tailwind default `transition` | Hover |
| Segmented pill | `transform: translateX(index × (100% + 4px))` | 350ms | `cubic-bezier(0.22, 1, 0.36, 1)` (CSS) | Option chosen |
| Layout and Account popovers | `opacity 0 → 1`, `y −6 → 0`, `scale 0.98 → 1` | 0.2s | `[0.22, 1, 0.36, 1]` | Open; exit reverses |
| Layout sheet backdrop | `opacity 0 → 1` | 0.25s | framer default tween | Open / close |
| Layout sheet | `y 100% → 0`; drag down to close past 80px or 500px/s (`dragElastic` bottom 0.6) | 0.35s | `[0.22, 1, 0.36, 1]` | Open / close / drag |
| Dock | `opacity 0 → 1`, `y 24 → 0` | 0.3s | `[0.22, 1, 0.36, 1]` | Shows / hides (exit reverses) |
| Dock button | `scale → 0.96` | 150ms | Tailwind default | Press |

## Accessibility

- Collections are a `<nav aria-label="Collections">`; the active tab has `aria-current="true"`.
- Layout: `aria-expanded`, `aria-label="Grid layout"`. The phone sheet is `role="dialog" aria-modal="true" aria-label="Grid layout"` and locks body scroll.
- People: `aria-haspopup="dialog"`, `aria-expanded`, `aria-label="Find people"`.
- Hidden / Favourites: `aria-pressed`; labelled "Show hidden photos" / "Show favourites", or "Show all photos" while open, with matching `title`s.
- Download: `aria-haspopup="dialog"`, `aria-expanded`, `aria-label="Download photos"`.
- Account: `aria-haspopup="dialog"`, `aria-expanded`, `aria-label="Your account"`, `title` is the email. The popover is `role="dialog" aria-label="Your account"`.
- Shop: a link with `aria-label="Shop prints"`.
- Segmented options use `aria-pressed`, with the hint as `title`.
- People header "Change" is labelled "Change people".
- Dock: `<nav aria-label="Gallery actions">`. Favourites and Hidden are labelled "Favourites, N" / "Hidden, N" with `aria-pressed`; People and Layout use `aria-haspopup="dialog"` and `aria-expanded`; Select uses `aria-pressed`.
- Keyboard: Esc closes the Layout menu and the Account popover; a pointer-down outside closes the popovers. The Layout sheet closes from its backdrop, its ✕, a drag or Esc.
- Focus: no custom focus style on any NavBar control; popovers don't move or trap focus.

## Content

- Names: `{gallery.client}`, `{gallery.photographer}` (link `title`: "View {photographer}’s portfolio").
- Set tab `title`: "Open the set “{name}”".
- View header: "All photos", "Favourites", "Hidden", "{set name}", "1 person", "N people", "N people together", "Change", "Clear all", "Unhide all", "Delete set", "Clear".
- Confirms (`window.confirm`): "Remove all N favourites?", "Show all N hidden photos in the gallery again?", "Delete the set “{name}”? The photos stay in the gallery."
- Layout menu: "Grid layout"; "Orientation": Vertical ("Masonry columns"), Horizontal ("Justified rows"); "Thumbnail size": Small ("4 per row"), Medium ("3 per row"), Large ("2 per row"); "Spacing": Airy, Thin, None.
- Account: the email (or "Signed in"), "Viewing as {role}" (lower case) or "Signed in to this gallery", "Sign out".
- Buttons: "Layout", "People", "Hidden", "Favourites", "Download", "Shop prints" / "Shop", "Select".

## Usage

- **Do:** leave out (don't disable) actions the photographer has turned off: pass no `onFaces` / `onDownload`, or `canFavorite` / `canHide` false.
- **Do:** pass `selecting` so the dock gives way to the selection bar.
- **Do:** keep new nav actions in the dock on phones, not in the top bar.
- **Don't:** add a fourth row of chrome on phones; the tab row and dock already take 44px and about 70px.
- **Don't:** use the hard-coded `#2c2c2c` for new hovers.

## Known gaps

- Shop's hover is a hard-coded `hover:bg-[#2c2c2c]` (candidate `primary-hover` token).
- `LayoutSheet` duplicates `BottomSheet` but sits at `z-[60]` (`BottomSheet` is `z-[80]`) and has no Esc handler of its own (the parent `LayoutMenu` adds one).
- No focus-visible style on most controls (the Grid layout close and the account button are `IconButton`s with the 2px `ring`; collection tabs underline their text); popovers don't trap focus or return it to the trigger.
- The `counts` prop is accepted but unused.
- Size hints ("4 per row", "3 per row", "2 per row") describe desktop. Phones and tablets show fewer per row (see `GalleryGrid`).
- The dock's Select has `aria-pressed={selecting}`, but the dock is hidden while selecting, so it never shows pressed.
- "Delete set", "Clear all" and "Unhide all" use `window.confirm`, unlike every other dialog.
- Tablet has no way into selection except the tile's hover check (or a long press on touch tablets).
