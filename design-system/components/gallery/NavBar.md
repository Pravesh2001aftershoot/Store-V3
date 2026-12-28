# NavBar

The sticky gallery nav: the client and photographer names, the collection tabs (or the header of an open view), the grid and view actions, the account menu, Shop, and the phone dock.

| | |
|---|---|
| Source | `src/gallery/components/NavBar.jsx` (`export default NavBar`; internal `BarButton`, `AccountMenu`, `DockButton`, `useDockVisible`) |
| Used in | `GalleryPage` (`src/gallery/GalleryPage.jsx`), between the cover and the grid, on `/g/:galleryId` |
| Built on | framer-motion (`motion`, `AnimatePresence`, `layoutId`), `createPortal`, react-router `Link`, the Foundations `Button` (with `active`), `IconButton`, `Tab`, `Menu`, `Avatar`, `CountBadge`, `Tooltip` (`src/components/ui`), `FaceStack` / `MATCH` (`FacePane.jsx`), [SearchBox](SearchBox.md), `useBreakpoint` (`src/gallery/lib/hooks.js`), `roleLabel` (`photographer-dashboard/gallery/access.js`), Phosphor icons, `cn()` |

## Anatomy

1. **Bar**: a sticky full-width strip with a bottom border. Inner row 64px tall, max 1800px, centred.
2. **Names**: client name over the photographer link (to `/portfolio`).
3. **Divider** (tablet / desktop): a 24px hairline.
4. **Middle slot**: either the **collection tabs** (collections, a 16px hairline, then the client's **set tabs**), or a **view header** when Favourites, Hidden, Search or a set is open.
5. **Actions** (right, in order): Search (the [SearchBox](SearchBox.md): the field on desktop, a magnifier on tablet; left out when the photos aren't labelled for words), Find people (face search on), Hidden, Favourites (tablet / desktop only), Download, Account, Shop.
6. **Account menu**: a `Menu` (popover on tablet / desktop, sheet on phones) with an identity header and Sign out.
7. **Phone tab row**: a 44px row under the bar that holds the middle slot on phones.
8. **Phone dock**: a floating pill at the bottom of the screen, portalled into `document.body`: Search (People when there's only face search), Favourites, Hidden, Select.
9. **Search sheet** (phones): the [SearchBox](SearchBox.md) with no trigger of its own, opened from Search in the dock or the Search view's edit button.

There is no grid layout menu: orientation, thumbnail size and spacing are set by the photographer in the dashboard's Design step.

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `navRef` | ref | | Attached to the bar. The dock reads its parent's position to decide when to show. |
| `gallery` | `{ client, photographer }` | | Names in the bar. |
| `collections` | string[] | | Collection tab labels. |
| `collection` | string | | The active collection (underlined). |
| `onCollection` | `(name) => void` | | Tab click. |
| `counts` | object | | Accepted but not used. |
| `favCount` / `hiddenCount` | number | | Counts on Favourites and Hidden. |
| `sets` | `{ id, name, count }[]` | `[]` | The client's sets, shown as tabs after the collections. |
| `onDeleteSet` | `(id) => void` | | "Delete set" in an open set's header. |
| `view` | `'all'` · `'favs'` · `'hidden'` · `'search'` · `'set:<id>'` | | Which view is open. Anything but `all` swaps the tabs for a view header. |
| `onView` | `(view) => void` | | Favourites, Hidden, a set tab, or "All photos" (passes the current view, which the page toggles back to `all`). |
| `selecting` | boolean | | Hides the dock while the selection bar shows. |
| `onSelecting` | `() => void` | | The dock's Select button. |
| `find` | `{ photos, q, onQ, matches }` | | Word search: the [SearchBox](SearchBox.md) props. `onQ` is called on every keystroke and tag tap and filters the grid at once. Leave it out when the photos aren't labelled. |
| `onPeople` | `() => void` | | Opens the Find people panel ([FacePane](FacePane.md)): from "Find people" in the search pop-over, or its own "Find people" icon button right of the search (tablet / desktop), or People in the dock when there's no `find`. Leave it out when face search is off. |
| `peopleOpen` | boolean | `false` | Pressed state of the "Find people" button / People dock button while the panel is open. |
| `searchFaces` | person id[] | `[]` | Key faces on the pop-over's Find people row. Empty when face search is off. |
| `search` | `{ q, ids, mode }` | | What the Search view shows: the words and the people. `mode: 'all'` adds "together". |
| `searchCount` | number | | The count in a words-only Search header (a search with people shows none). |
| `onPeopleChange` | `(ids) => void` | | The face chips' ✕ (the ids left) and "Clear all" (`[]`) in the Search header. |
| `onDownload` | `() => void` | | Opens the Download pane. Leave it out to hide Download. |
| `downloadOpen` | boolean | | Download pressed state. |
| `canFavorite` / `canHide` | boolean | `true` | Leave out Favourites / Hidden (bar and dock). |
| `account` | `{ email, role, onSignOut }` or `null` | | Shows the Account button after a sign-in. |
| `onDockChange` | `(visible) => void` | | Called when the phone dock shows or hides (the sample tour's bottom bar steps aside for it). |
| `dockOff` | `boolean` | `false` | Keeps the phone dock hidden (the sample tour, once the footer is on screen). |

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

### View header (Favourites, Hidden, Search, a set)

| Part | Spec |
|---|---|
| "‹ All photos" | `Button variant="ghost" size="lg" icon={CaretLeft}`: 36px, `text-14-m type-1`. |
| Divider | 16px 1px `border` hairline. Search and sets only: Favourites and Hidden show "‹ All photos" alone, since the heading above the grid names the view and counts its photos. |
| Search with people | After the divider: the words, if any (a 16px `MagnifyingGlass` in `type-2` and "“flowers”" in `text-14-m type-0`, truncating); then one **face chip** per chosen person: `Chip size="sm" icon={X} iconPosition="right"` (32px, `pl-1`) holding the 24px `Avatar`, the whole chip a button that removes that person (`aria-label` "Remove Person N from the search"); the chips scroll sideways when they don't fit. No photo count. Then "Add faces" (`Button variant="ghost" size="md" icon={Plus}`; a ghost `sm` `IconButton` on phones) which opens the Find people panel, and "Clear all" (ghost `md`), only with 2+ people, which drops every person and keeps the words. Removing the last person with no words goes back to all photos. The chip group's `title` is the match hint with 2+ people ("Photos with any of them" / all together), else "1 person". |
| Search, words alone | A 16px `MagnifyingGlass` in `type-2`, then the label and count. |
| Label + count | `text-14-m` (14/20, 500) `type-0`, then the count in `type-3`. Sets and a words-only Search. Labels: the set name, or the words in quotes ("“flowers”"). The label truncates; the count never does. |
| "Change" (words-only Search) | `Button variant="ghost" size="md" icon={PencilSimple}` (32px, `text-12-m`); on phones a ghost `sm` `IconButton` (32px). Opens the search pop-over (the sheet on phones) with the cursor in the field. A search with people has "Add faces" instead. |
| Action | "Delete set", in a set only. Favourites, Hidden and Search have none: "‹ All photos" is the way back. `Button variant="ghost" size="md"` (32px). Only shown while the count is above 0. |

### Action buttons (tablet / desktop)

Search comes first, with a 4px right margin. With `find` it's the [SearchBox](SearchBox.md): on desktop the search field itself (`Field size="lg" corner="pill" variant="muted"`, 240px wide, 280px from `xl`), holding the words of the search; on tablet a ghost `IconButton` `lg` with `MagnifyingGlass` ("Search photos"), `active` while its pop-over is open or the Search view shows, with the field inside the pop-over. Right after it, whenever `onPeople` is set (with or without `find`), a `BarButton` "Find people" (`UserFocus`, icon only) that opens the panel: `active` while the panel is open, or in the Search view when the search has people in it (any Search view when there's no `find`). The search pop-over keeps its own "Find people" row too. The other actions are each a `BarButton`, icon only at every width: a ghost `IconButton` `lg` (40px circle, 20px icon), unless it has a count, which is a ghost `Button` `xl` (40px, `text-14-m type-1`, 16px icon) showing the icon and the number. `active` gives it the ghost pressed fill (`surface-2`, `type-0`) while its view, pane or popover is open.

| Button | Icon | Label (desktop) | Count | `active` while |
|---|---|---|---|---|
| Hidden | `EyeSlash`, bold in the Hidden view | — (icon and count only) | `hiddenCount`, always shown | The Hidden view is open |
| Favourites | `Heart`, filled `destructive` (#dc2626) once there's a favourite or the view is open | — (icon and count only) | `favCount`, always shown | The Favourites view is open |
| Download | `DownloadSimple` | — (`IconButton` ghost `lg` at every width) | — | The download pane is open |
| Account | `UserCircle` (`IconButton` ghost `lg` at every width) | — | — | Its menu is open |
| Shop | `Handbag` | — (a 40px icon circle at every width) | — | — |

Shop is a primary `Button as={Link} size="xl"` (`primary`, hover `primary-hover`) with 4px extra space before it (`ml-1`).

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
| Icons | Search `MagnifyingGlass` (bold in the Search view; opens the search sheet), or People `UserFocus` when there's only face search (opens the panel), Favourites `Heart` (filled `destructive` with any favourite), Hidden `EyeSlash` (bold in the view), Select `CheckCircle`. |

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
| Hover (Sign out) | Pointer over | `surface-2` (menu item) | | | |
| Focus-visible | Keyboard focus | | | 2px `edge-focus` outline with a 2px offset (`Button`, `IconButton`), an inset ring (fill `Tabs`) | Dock buttons, the photographer link and collection tabs keep their own (browser default; tabs underline). |
| Pressed (dock button) | `:active` | | | | Scales to 0.96. |
| Selected / on: active tab | `collection` matches | | `type-0` | 2px `type-0` underline | `aria-current="true"`. |
| Selected / on: Search, Download, Account | Its menu, pane or view is open | `surface-2` (`active`) | `type-0` | | Search: dock icon bold in the Search view; the tablet magnifier is `active` while its pop-over is open or the Search view shows. |
| Selected / on: Hidden, Favourites | Their view is open | `surface-2` (`active`) | `type-0` | | `aria-pressed`. Hidden icon bold. Favourites heart fills `destructive` (also whenever `favCount > 0`). |
| Selected / on: dock button | Its view or sheet is open | `surface-2` | `type-0` | | |
| Open view | `view` is not `all` | | | | The tabs are replaced by the view header. |
| Selecting | `selecting` | | | | The dock hides so the selection bar can take its place. |
| Disabled | | | | | Not used. Actions the photographer turned off are left out, not disabled. |
| Loading | | | | | None. |
| Error | | | | | None. |
| Empty | Count is 0 | | | | A set's header drops "Delete set". The Hidden and Favourites buttons still show "0". The dock's count badge hides. |

## Spacing and layout

- Bar: `sticky top-0 z-40`. Inner row `h-16` (64px), `max-w-[1800px] mx-auto`, gutters 16px (`px-4`), 32px from `md` (`md:px-8`), gap 12px (`gap-3`), 24px from `md` (`md:gap-6`).
- Names: take the free width on phones (`flex-1`). Elsewhere `max-w-[40%]`, 240px from `md`, and they don't shrink.
- Middle slot: `flex-1 min-w-0`, full bar height, so the tab underline sits on the bar's bottom border.
- Action group: 4px gap (`gap-1`), doesn't shrink.
- The Account popover: portalled, `fixed z-[70]`, 8px below the trigger and lined up with its right edge (`align="end"`); it follows it on scroll.
- Phone tab row: `h-11` (44px), `border-t`, `px-4`.
- Dock: `fixed`, 12px from each side (`inset-x-3`), 12px plus the safe area above the bottom, `z-40`.
- The Account sheet: the shared `BottomSheet` (`z-[80]`).
- The tab row keeps the active tab centred: on change it scrolls to `scrollLeft + (tab.left − row.left) − (row.width − tab.width) / 2`, smoothly.

## Responsive behaviour

| Width | Behaviour |
|---|---|
| Phone (< 640) | The bar keeps the names (full width), Download (40px icon), Account and Shop (a 40px icon circle). The tabs or view header move to a 44px row below. Search, Favourites, Hidden and Select move to the dock. The dock shows only while the nav is stuck to the top (its parent's top ≤ 1px) and the grid area still reaches past 60% of the screen height, and never while selecting. The Account menu opens as a sheet. In the Search header "Add faces" and "Change" drop to their icons. |
| Tablet (640–1023) | One row: names, divider, tabs, then icon buttons with counts (no labels), Download icon only, and Shop as a 40px icon circle. Menus open as popovers. No dock and no Select button: selection starts from a tile's check. |
| Desktop (≥ 1024) | As tablet, with the search field in place of the magnifier and no labels: Hidden and Favourites stay icon and count; Find people, Download and Shop icon only. |

CLAUDE.md phone rules:
- **Full-width buttons:** Sign out is a full-width menu row in the account sheet. The bar's own buttons are compact header toolbar buttons and the dock's buttons are a shared row of icon buttons, which are both exceptions.
- **Bottom fixed CTA:** the gallery's actions sit in the bottom dock on phones. Shop stays in the top bar.
- **Dropdowns as bottom sheets:** the Account `Menu` and the search pop-over open as a `BottomSheet` on phones.

## Motion

| What moves | Property | Duration | Easing / spring | Trigger |
|---|---|---|---|---|
| Tab underline | position (`layoutId="collection-underline"`) | 0.4s | `[0.22, 1, 0.36, 1]` | Active collection changes |
| Tab row | `scrollLeft` | browser smooth scroll | browser | Active tab changes |
| Tab, buttons, links | colour, background | 150ms | Tailwind default `transition` | Hover |
| Account popover | `opacity 0 → 1`, `y −4 → 0`, `scale 0.98 → 1` (`Popover`) | 0.15s | `[0.22, 1, 0.36, 1]` | Open; exit reverses |
| Account sheet (`BottomSheet`) | Backdrop fades (0.25s); `y 100% → 0`; drag down to close past 80px or 500px/s (`dragElastic` bottom 0.6) | 0.35s | `[0.22, 1, 0.36, 1]` | Open / close / drag |
| Dock | `opacity 0 → 1`, `y 24 → 0` | 0.3s | `[0.22, 1, 0.36, 1]` | Shows / hides (exit reverses) |
| Dock button | `scale → 0.96` | 150ms | Tailwind default | Press |

## Accessibility

- Collections are a `<nav aria-label="Collections">`; the active tab has `aria-current="true"`.
- Search: on desktop a `searchbox` "Search photos" with `aria-expanded` and `aria-controls` for its pop-over (a `dialog` named "Search"); on tablet the magnifier has `aria-haspopup="dialog"` and `aria-expanded`. "Find people": `aria-haspopup="dialog"`, `aria-expanded`.
- Hidden / Favourites: `aria-pressed`; labelled "Show hidden photos" / "Show favourites", or "Show all photos" while open, with matching `title`s.
- Download: `aria-haspopup="dialog"`, `aria-expanded`, `aria-label="Download photos"`.
- Account: `aria-haspopup="menu"`, `aria-expanded`, `aria-label="Your account"`, tooltip is the email. The list is `role="menu" aria-label="Your account"`; Sign out is a `menuitem`.
- Shop: a link with `aria-label="Shop prints"`.
- Search header "Change" is labelled "Change search".
- Dock: `<nav aria-label="Gallery actions">`. Favourites and Hidden are labelled "Favourites, N" / "Hidden, N" with `aria-pressed`; Search uses `aria-haspopup="dialog"` and `aria-expanded`; Select uses `aria-pressed`.
- Keyboard: Esc closes the Account popover; a pointer-down outside closes it. The sheet closes from their backdrop, ✕, a drag or Esc.
- Focus: the Foundations controls show their focus ring; popovers don't move or trap focus.

## Content

- Names: `{gallery.client}`, `{gallery.photographer}` (link `title`: "View {photographer}’s portfolio").
- Set tab `title`: "Open the set “{name}”".
- View header: "All photos", "{set name}", "“{words}”", "Change", "Add faces", "Clear all", "Remove Person N from the search", "Delete set".
- Confirms (`window.confirm`): "Remove all N favourites?", "Show all N hidden photos in the gallery again?", "Delete the set “{name}”? The photos stay in the gallery."
- Account: the email (or "Signed in"), "Viewing as {role}" (lower case) or "Signed in to this gallery", "Sign out".
- Search field: "Search photos" (label), placeholder from the gallery ("Try “flowers”, “dance” or “cake”").
- Buttons: "Search photos" (tablet magnifier label), "Search" / "People" (dock), "Select". Find people (no word search), Hidden, Favourites, Download and Shop have no visible label: their `aria-label`s and `title`s are "Find people", "Show hidden photos", "Show favourites", "Download photos" and "Shop prints".

## Usage

- **Do:** leave out (don't disable) actions the photographer has turned off: pass no `find` / `onPeople` / `onDownload` (and empty `searchFaces` when face search is off), or `canFavorite` / `canHide` false.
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
- "Delete set" uses `window.confirm`, unlike every other dialog.
- Tablet has no way into selection except the tile's hover check (or a long press on touch tablets).
