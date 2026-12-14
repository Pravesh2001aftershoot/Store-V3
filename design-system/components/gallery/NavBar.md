# NavBar

The sticky gallery nav: the client and photographer names, the collection tabs (or the header of an open view), the grid and view actions, the account menu, Shop, and the phone dock.

| | |
|---|---|
| Source | `src/gallery/components/NavBar.jsx` (`export default NavBar`; internal `LayoutSetting`, `LayoutControls`, `BarButton`, `LayoutMenu`, `AccountMenu`, `DockButton`, `useDockVisible`) |
| Used in | `GalleryPage` (`src/gallery/GalleryPage.jsx`), between the cover and the grid, on `/g/:galleryId` |
| Built on | framer-motion (`motion`, `AnimatePresence`, `layoutId`), `createPortal`, react-router `Link`, the Foundations `Button` (with `active`), `IconButton`, `Tab`, `Tabs` (`fill`), `Popover`, `Menu`, `Avatar`, `CountBadge`, `Tooltip` (`src/components/ui`), `FaceStack` / `MATCH` (`FacePane.jsx`), `useBreakpoint` (`src/gallery/lib/hooks.js`), `ORIENTATION` / `SIZE` / `SPACING` (`src/gallery/lib/settings.js`), `roleLabel` (`photographer-dashboard/gallery/access.js`), Phosphor icons, `cn()` |

## Anatomy

1. **Bar**: a sticky full-width strip with a bottom border. Inner row 64px tall, max 1800px, centred.
2. **Names**: client name over the photographer link (to `/portfolio`).
3. **Divider** (tablet / desktop): a 24px hairline.
4. **Middle slot**: either the **collection tabs** (collections, a 16px hairline, then the client's **set tabs**), or a **view header** when Favourites, Hidden, People or a set is open.
5. **Actions** (right, in order): Layout, People, Hidden, Favourites (tablet / desktop only), Download, Account, Shop.
6. **Layout menu**: a `Popover` (tablet / desktop) or a sheet (phone) with three fill `Tabs`.
7. **Account menu**: a `Menu` (popover on tablet / desktop, sheet on phones) with an identity header and Sign out.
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
| Bar | `surface-0` (#fafafa), solid | | 1px bottom `border` (#e4e4e7) | none |
| Client name | | `text-16-sb` (16/20, 600) `type-0` (#181818), truncated | | |
| Photographer link | | `text-12-r` (12/16, 400) `type-2` (#71717a), truncated | | |
| Divider | `border` | 24px tall (`h-6`), 1px wide | | |

### Collection tabs and set tabs

| Part | Spec |
|---|---|
| Row | `<nav aria-label="Collections">`, full bar height, 24px gap (`gap-6`), scrolls sideways with no scrollbar (`.no-scrollbar`). |
| Tab | `text-14-r` (14/20, 400) `type-2`, full height. Active: `type-0` with a 2px `type-0` underline (`h-0.5`) at the bottom edge. |
| Sets divider | 16px (`h-4`) 1px `border` hairline, only when there are sets. |
| Set tab | A `Tab` with `icon={Stack}` and `count`: 6px gap, 16px `Stack` icon, name `text-14-r type-2` truncated at 160px, count `--ui--text-tab-count` `tabular-nums`. Never `selected`, so no underline: sets aren't part of scroll-spy. |

### View header (Favourites, Hidden, People, a set)

| Part | Spec |
|---|---|
| "‹ All photos" | `Button variant="ghost" size="lg" icon={CaretLeft}`: 36px, `text-14-m type-1`. |
| Divider | 16px 1px `border` hairline. |
| Face stack (People only) | Up to three 24px avatars overlapping by 8px (`-space-x-2`), each with a 2px `surface-0` ring. |
| Label + count | `text-14-m` (14/20, 500) `type-0`, then the count in `type-3`. Labels: "Favourites", "Hidden", the set name, or "1 person" / "N people" / "N people together". |
| "Change" (People only) | `Button variant="ghost" size="md" icon={PencilSimple}` (32px, `text-12-m`); on phones a ghost `sm` `IconButton` (32px). |
| Action | "Clear all" (Favourites), "Unhide all" (Hidden), "Delete set" (a set), "Clear" (People). `Button variant="ghost" size="md"` (32px). Only shown while the count is above 0. |

### Action buttons (tablet / desktop)

Each action is a `BarButton`: a ghost `Button` `xl` (40px, `text-14-m type-1`, 16px icon) with its label on desktop; on tablet and phone a ghost `IconButton` `lg` (40px circle, 20px icon), unless it has a count, which keeps a ghost `Button` showing the icon and the number. `active` gives it the ghost pressed fill (`surface-2`, `type-0`) while its view, pane or popover is open.

| Button | Icon | Label (desktop) | Count | `active` while |
|---|---|---|---|---|
| Layout | `SlidersHorizontal` | "Layout" | — | Its popover is open |
| People | `UserFocus`, bold in the People view | "People" | — | The face pane or People view is open |
| Hidden | `EyeSlash`, bold in the Hidden view | "Hidden" | `hiddenCount`, always shown | The Hidden view is open |
| Favourites | `Heart`, filled `destructive` (#dc2626) once there's a favourite or the view is open | "Favourites" | `favCount`, always shown | The Favourites view is open |
| Download | `DownloadSimple` | "Download" | — | The download pane is open |
| Account | `UserCircle` (`IconButton` ghost `lg` at every width) | — | — | Its menu is open |
| Shop | `Handbag` | "Shop prints"; "Shop" on phones; none on tablet (a 40px circle) | — | — |

Shop is a primary `Button as={Link} size="xl"` (`primary`, hover `primary-hover`) with 4px extra space before it (`ml-1`).

### Layout menu

| Part | Spec |
|---|---|
| Popover (tablet / desktop) | The Foundations `Popover` with `heading`, `padded`, `width={320}`, `align="end"`: `surface-1`, 0.5px `edge-4` border, `rounded-xl` (12px), 16px padding, 20px between blocks (`space-y-5`). Opens 8px below the trigger, right-aligned. |
| Popover header | "Grid layout" `text-14-sb` `type-0` and a ghost `sm` ✕ `IconButton`, 16px above the settings. |
| Sheet (phone) | The `Popover`'s `BottomSheet`, titled "Grid layout"; the settings sit 8px below the title. The dock's Layout opens it. |
| Setting (`LayoutSetting`) | Label `text-11-sb` uppercase `type-2`, 8px above. The options are `Tabs variant="fill" size="sm" role="radiogroup"`: a `surface-2` track, 32px options in `text-12-m`, a white thumb that slides to the chosen one. Each option's hint is its tooltip; the chosen option's hint also follows 6px below in `text-12-r type-3`. |

### Account menu

| Part | Spec |
|---|---|
| Menu | The Foundations `Menu` with `align="end"`: a 264px popover on tablet / desktop, a `BottomSheet` titled "Your account" on phones. Trigger: a ghost `lg` `IconButton` (`UserCircle`) with `active` while open. |
| Header (identity) | 12px gap: an `Avatar` (36px, `muted`) with the email's first letter, or a 20px `UserCircle` when there's no email; then the email `text-14-m type-0` (truncated) over "Viewing as {role}" / "Signed in to this gallery" in `text-12-r type-2`. A divider under it. |
| Sign out | The menu's one item: `SignOut` icon, "Sign out" (40px row in the popover, 48px in the sheet). Picking it closes the menu and signs out. |

### Phone dock

| Part | Spec |
|---|---|
| Dock | `rounded-full`, `surface-1-95` with `backdrop-blur-xl`, 1px `border`, 6px padding (`p-1.5`), 2px gap, shadow `0 20px 50px -15px rgba(0,0,0,.3)`. |
| Dock button | Equal share of the width, 56px tall (`h-14`), `rounded-full`, a 24px icon over the label with a 4px gap, `text-11-m` (11/12, 500) `type-2`. Labels truncate. |
| Count badge (Favourites, Hidden) | On the icon's top right (`-right-2.5 -top-1.5`, 10 / 6px out): `CountBadge size="md" max={99}`: an 18px `type-0` pill, min 18px wide, `px-1`, `surface-0` text in `10-SB`, `tabular-nums`. Shown above 0, `99+` past 99. |
| Icons | People `UserFocus` (bold in the People view), Favourites `Heart` (filled `destructive` with any favourite), Hidden `EyeSlash` (bold in the view), Layout `SlidersHorizontal`, Select `CheckCircle`. |

## Sizes

The bar is a fixed size (one row): 64px tall, plus a 44px tab row on phones. Its controls:

| Scale | Prop value | Height | Padding (x / y) | Gap | Type token | Icon | Radius |
|---|---|---|---|---|---|---|---|
| XS | — | 36px | `Button` `lg` ("All photos") | 4px | `text-14-m` | 16px | full |
| S | — | 32px | `Button` `md` (Change, view action); `Tabs` `sm` fill options | 4px | `text-12-m` | 16px | full |
| M | — | 40px | `Button` `xl` (desktop actions, Shop); `IconButton` `lg` (icon-only actions, Account) | 4px | `text-14-m` | 16px (`Button`), 20px (`IconButton`) | full |
| L | — | 56px (dock buttons) | 0 (fills its share) | 4px | `text-11-m` | 24px | full |

None of these is a prop: each part has one fixed size, from the Foundations component it uses.

## States

| State | Trigger | Background | Text / icon | Border / ring | Other |
|---|---|---|---|---|---|
| Default | | As in Variants | | | |
| Hover (action buttons, "All photos", view header buttons) | Pointer over | `surface-2` (ghost `Button` / `IconButton` hover) | `type-0` | | |
| Hover (tabs, set tabs, photographer link) | Pointer over | none | `type-0` | | Photographer link also underlines (2px offset). |
| Hover (Shop) | Pointer over | `primary-hover` (#303030) | | | |
| Hover (dock button, not active) | Pointer over | none | `type-0` | | |
| Hover (layout option) | Pointer over | none | `type-0` | | |
| Hover (Sign out) | Pointer over | `surface-2` (menu item) | | | |
| Focus-visible | Keyboard focus | | | 2px `edge-focus` outline with a 2px offset (`Button`, `IconButton`), an inset ring (fill `Tabs`) | Dock buttons, the photographer link and collection tabs keep their own (browser default; tabs underline). |
| Pressed (dock button) | `:active` | | | | Scales to 0.96. |
| Selected / on: active tab | `collection` matches | | `type-0` | 2px `type-0` underline | `aria-current="true"`. |
| Selected / on: Layout, People, Download, Account | Its menu, pane or view is open | `surface-2` (`active`) | `type-0` | | People: icon bold in the People view. |
| Selected / on: Hidden, Favourites | Their view is open | `surface-2` (`active`) | `type-0` | | `aria-pressed`. Hidden icon bold. Favourites heart fills `destructive` (also whenever `favCount > 0`). |
| Selected / on: dock button | Its view or sheet is open | `surface-2` | `type-0` | | |
| Selected / on: layout option | `value` matches | White thumb slides under it | `type-0` | | `aria-checked`. |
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
- Layout and Account popovers: portalled, `fixed z-[70]`, 8px below the trigger and lined up with its right edge (`align="end"`); they follow it on scroll.
- Phone tab row: `h-11` (44px), `border-t`, `px-4`.
- Dock: `fixed`, 12px from each side (`inset-x-3`), 12px plus the safe area above the bottom, `z-40`.
- Layout and Account sheets: the shared `BottomSheet` (`z-[80]`).
- The tab row keeps the active tab centred: on change it scrolls to `scrollLeft + (tab.left − row.left) − (row.width − tab.width) / 2`, smoothly.

## Responsive behaviour

| Width | Behaviour |
|---|---|
| Phone (< 640) | The bar keeps the names (full width), Download (40px icon), Account and a labelled "Shop" pill. The tabs or view header move to a 44px row below. People, Favourites, Hidden, Layout and Select move to the dock. The dock shows only while the nav is stuck to the top (its parent's top ≤ 1px) and the grid area still reaches past 60% of the screen height, and never while selecting. The Layout menu and Account menu open as sheets. In the People header the label drops to avatars and count, and "Change" to its icon. |
| Tablet (640–1023) | One row: names, divider, tabs, then icon buttons with counts (no labels), Download icon only, and Shop as a 40px icon circle. Menus open as popovers. No dock and no Select button: selection starts from a tile's check. |
| Desktop (≥ 1024) | As tablet, with labels: "Layout", "People", "Hidden", "Favourites", "Download", and "Shop prints". |

CLAUDE.md phone rules:
- **Full-width buttons:** Sign out is a full-width menu row in the account sheet. The bar's own buttons are compact header toolbar buttons and the dock's buttons are a shared row of icon buttons, which are both exceptions.
- **Bottom fixed CTA:** the gallery's actions sit in the bottom dock on phones. Shop stays in the top bar.
- **Dropdowns as bottom sheets:** the Layout `Popover` and the Account `Menu` open as `BottomSheet`s on phones.

## Motion

| What moves | Property | Duration | Easing / spring | Trigger |
|---|---|---|---|---|
| Tab underline | position (`layoutId="collection-underline"`) | 0.4s | `[0.22, 1, 0.36, 1]` | Active collection changes |
| Tab row | `scrollLeft` | browser smooth scroll | browser | Active tab changes |
| Tab, buttons, links | colour, background | 150ms | Tailwind default `transition` | Hover |
| Layout option thumb | position (fill `Tabs` `layoutId`) | 0.35s | `[0.22, 1, 0.36, 1]` | Option chosen |
| Layout and Account popovers | `opacity 0 → 1`, `y −4 → 0`, `scale 0.98 → 1` (`Popover`) | 0.15s | `[0.22, 1, 0.36, 1]` | Open; exit reverses |
| Layout and Account sheets (`BottomSheet`) | Backdrop fades (0.25s); `y 100% → 0`; drag down to close past 80px or 500px/s (`dragElastic` bottom 0.6) | 0.35s | `[0.22, 1, 0.36, 1]` | Open / close / drag |
| Dock | `opacity 0 → 1`, `y 24 → 0` | 0.3s | `[0.22, 1, 0.36, 1]` | Shows / hides (exit reverses) |
| Dock button | `scale → 0.96` | 150ms | Tailwind default | Press |

## Accessibility

- Collections are a `<nav aria-label="Collections">`; the active tab has `aria-current="true"`.
- Layout: `aria-haspopup="dialog"`, `aria-expanded`, `aria-label="Grid layout"`. The popover is `role="dialog" aria-label="Grid layout"`; the phone sheet is `role="dialog" aria-modal="true"` and locks body scroll. Each setting is a `role="radiogroup"` named by its label ("Orientation", "Thumbnail size", "Spacing"); options are `role="radio"` with `aria-checked`.
- People: `aria-haspopup="dialog"`, `aria-expanded`, `aria-label="Find people"`.
- Hidden / Favourites: `aria-pressed`; labelled "Show hidden photos" / "Show favourites", or "Show all photos" while open, with matching `title`s.
- Download: `aria-haspopup="dialog"`, `aria-expanded`, `aria-label="Download photos"`.
- Account: `aria-haspopup="menu"`, `aria-expanded`, `aria-label="Your account"`, tooltip is the email. The list is `role="menu" aria-label="Your account"`; Sign out is a `menuitem`.
- Shop: a link with `aria-label="Shop prints"`.
- People header "Change" is labelled "Change people".
- Dock: `<nav aria-label="Gallery actions">`. Favourites and Hidden are labelled "Favourites, N" / "Hidden, N" with `aria-pressed`; People and Layout use `aria-haspopup="dialog"` and `aria-expanded`; Select uses `aria-pressed`.
- Keyboard: Esc closes the Layout and Account popovers; a pointer-down outside closes them; the Layout popover also has a ✕. The sheets close from their backdrop, ✕, a drag or Esc.
- Focus: the Foundations controls show their focus ring; popovers don't move or trap focus.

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
- **Do:** use `primary-hover` for dark hover fills.

## Known gaps

- The dock buttons (`DockButton`, a 56px icon-over-label button with a `CountBadge`) are still hand-built: no Foundations component draws an icon over a label. They have no custom focus style.
- Popovers don't trap focus or return it to the trigger.
- The `counts` prop is accepted but unused.
- Size hints ("4 per row", "3 per row", "2 per row") describe desktop. Phones and tablets show fewer per row (see `GalleryGrid`).
- The dock's Select has `aria-pressed={selecting}`, but the dock is hidden while selecting, so it never shows pressed.
- "Delete set", "Clear all" and "Unhide all" use `window.confirm`, unlike every other dialog.
- Tablet has no way into selection except the tile's hover check (or a long press on touch tablets).
