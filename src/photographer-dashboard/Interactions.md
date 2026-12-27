# Photographer Dashboard: Interactions

How each part of the dashboard behaves, step by step. On phones, every ⋯ menu and **Move to** opens as a bottom sheet below 640px, and every select below 768px (drag down, tap outside, ✕ or Esc to close; picking an option closes it), and action buttons span the full width. On tablet and desktop a ⋯ button keeps its pressed fill while its menu is open, and the menu is drawn over the page, so it is never cut off by the card it belongs to. Danger items (Delete, Remove) are red and sit under a divider.

Radio cards and radio rows (Copy or move, New album's page sizes, the settings radios) are the shared `ChoiceCard`: click or tap picks one, and ←/→/↑/↓ move to the next option and pick it.

Breakpoints: **phone** under 640px, **rail** 640–1023px and **full sidebar** from 1024px (until the collapse toggle is used), **docked** editors from 960px.


**Dialogs.** Every dialog is the shared `Dialog` (`src/components/ui/Dialog.jsx`): a centred card that focuses its first field, closed by ✕, Esc or a click on the backdrop; on phones a sheet from the bottom that also closes when its handle is dragged down, with its actions stacked full width. The phone menu (☰) is the same `Dialog` as a 300px panel from the left.

**Tooltips.** Every tooltip is the shared `Tooltip` (`src/components/ui/Tooltip.jsx`): icon buttons show their name above them, the rails show name and hint beside each icon. Mouse hover opens one after 400ms (at once when moving from another), keyboard focus at once; a click, `Esc`, moving away, scroll or resize closes it. None on phones or touch. A disabled quick buy toggle still explains itself: its tooltip sits on a wrapper.
## Sign-in (prototype)

| Action | Result |
|---|---|
| Open any `/dashboard` URL signed out | Goes to Sign in (`/sign-in?next=<that page>`; plain `/sign-in` for `/dashboard`). |
| Open `/sign-in`, `/sign-up` or `/forgot-password` signed in | Goes straight to the dashboard (or `?next=`). |
| **Fill in** (demo note) | Puts the demo email and password in the form and clears any error. Nothing is submitted. |
| **Sign in** / Enter in a field | The button shows a spinner for 0.5s, then either opens `?next=` (default `/dashboard`, i.e. Galleries) or shows the first error under its field in red: "Enter a valid email address", "Enter your password", "No account uses this email", "Incorrect password". Typing in either field clears the error. |
| **Continue with Google** / **Sign up with Google** | A spinner for 0.5s, then signs in to the demo account. No Google window. Sign up with Google then opens the welcome screen. |
| Eye / crossed eye in Password | Shows or hides the password ("Show password" / "Hide password"). |
| **Forgot password?** | Opens Reset password with the typed email filled in. |
| **Create an account** / **Sign in** / **Back to sign in** links | Switch screens; the form fades and rises 12px (0.3s). `?next=` is kept. |
| **Create account** | Spinner 0.5s, then signs in and opens the welcome screen, or shows "Enter a valid email address", "An account already uses this email" (any letter case) or "Use at least 8 characters". |
| Welcome screen opens | First a reveal: the logo alone (32px tall, 40px from 768px) in the middle of the plain `surface-0` screen fades in (0.6s), holds until 1.3s, then fades out while lifting 48px (0.7s, app curve). A click on it or any key skips the wait. Then the whole page rises 64px into place (1.2s, app curve) while its parts arrive: the logo above the heading drops 16px and fades in (0.8s); the line fades up (0.7s, from 0.45s); the heading's words rise out of a mask one after another (`SplitText`, 0.06s apart, from 0.15s); **Create your first gallery** fades up at 0.6s; the "or" divider and the line "Explore sample galleries" fade up 8px together at 0.45s (0.7s); the three sample cards rise from 140px below and settle into their fan (1s each, from 0.5s, middle card first, 0.08s apart), then drift up and down 8px forever, each on its own 5–7.4s beat. With reduced motion there's no reveal and no rise: the page shows at once, the photos only fade in and don't drift. |
| Sample card (welcome) | Hover or keyboard focus brings the card to the front and lifts it 12px (0.4s, app curve; no lift with reduced motion), deepens its shadow and grows the photo 4%. Click or Enter opens that sample gallery as the client sees it in a new tab (`/g/<id>?tour=sample`, with the sample banner naming the genre and no client sign-in screen; see the root Interaction.md › Sample gallery banner). The welcome screen stays, so other samples can be opened too. Phones: the cards sit flat in a sideways-scrolling row (102px cards, snapping to each card); a tap opens the sample the same way. |
| **Create your first gallery** (welcome) | Leaves the welcome screen for good and does what **New gallery** does: makes "Untitled gallery" and opens its Design step on the upload screen (**Browse folder** / **Browse files**). The first photos in start the guided tour: Design's looks, then Settings, then Share (publish, then Links, Email, QR code). A sample's **Use this as a template** leads into the same flow, and also leaves the welcome screen for good. |
| Dashboard opened with `?tour=features` (no button links here at the moment; see PRD Open questions) | The parameter is removed from the URL and the feature tour's intro modal opens over the page (a bottom sheet on phones). The carousel turns every 5s, pauses while hovered or focused, and turns with its dots, ← / →, the arrow keys or a swipe. |
| **Start the tour** (intro) | Closes the modal and opens Website with step 1 of 8 (6 on phones). Each **Next** opens the next page first: Store › Catalogs, Album designer, then the way into Account, then Account › Profile, Store and Billing. From 640px the step points at the section's item in the sidebar (Store at Catalogs); on phones at the section's name in the top bar; the Account steps point at the open tab. From 640px two steps come between Album designer and Account, on the same page: **Your account** points at the account button at the top of the sidebar (name and caret, or just the avatar on the icon rail), and its Next opens the account menu as if it had been clicked; **Account settings** points at the open menu (Profile settings, Store, Billing, Sign out), and its Next closes the menu and opens Account › Profile. Phones skip those two (the account button is inside the menu drawer). |
| **Back** / **Skip tour** / ✕ / **Esc** (feature tour) | Back opens the previous step's page (from Account › Profile, Back reopens the account menu on the Account page). Skip tour (✕ on phones, Esc) closes the tour, and the account menu if the tour opened it, and stays on the page. |
| **Done** (last step) | Closes the tour, opens the Galleries list and toasts "That’s the tour. Create a gallery when you’re ready". |
| **Explore on my own** / ✕ / Esc / backdrop (intro) | Closes the modal; you stay on Galleries. |
| Any dashboard URL or reload before leaving the welcome screen | Back to `/welcome`. After leaving, `/welcome` goes to the dashboard. |
| **Send reset link** | An invalid email shows "Enter a valid email address" at once; otherwise a 0.5s spinner, then "Check your email" with **Back to sign in**. No email is sent. |
| **Sign out** (account menu) | Ends the session and opens a plain `/sign-in`. Other open dashboard tabs go to Sign in too (keeping their page in `?next=`). |

## Shell

| Action | Result |
|---|---|
| Open `/dashboard` | Redirects to Galleries (signed in). |
| Sidebar groups | The sections sit under five headings, in this order: **Galleries** (Galleries, Templates), **Brand & website** (Website, Brand kit), **Monetization** (Store, Album designer), **Marketing** (Campaigns, Email editor, Contacts) and **CRM** (Leads, Lead forms). Each heading is a button: clicking it (or Enter / Space) folds that group's rows away or shows them again, and its caret turns. Groups fold independently, so any number can be open or folded at once; folding one leaves the others as they are. All start open, and the folded ones are remembered in the browser. If the group holding the page you're on is folded, it opens by itself when you get there, so the active row is never hidden. On the rail a hairline separates the groups instead. If the list is taller than the window it scrolls; the storage card and toggle stay pinned. |
| Click a section in the sidebar | Goes to it. The highlight slides to it and its icon fills. Galleries, Brand kit, Templates, Album designer, Campaigns, Contacts (everyone but leads), Leads and Lead forms show their counts. |
| Click **Galleries** or **Store** (full sidebar) | Opens or closes its nested pages, **All galleries** and **Aftershoot albums**, or **Catalogs** and **Orders** (each with its count); the caret turns. It opens by itself whenever you're on one of its pages. While closed and you're in the section, its row carries the highlight. |
| Storage card (sidebar foot) | Shows "<used> / <total> GB used", the plan name and a ring round its icon that fills with the share used. **Manage storage** opens Account › Billing (`/dashboard/account/billing`). On the rail it's an icon with "N% used"; clicking it opens Billing too, and its tooltip shows the plan and the full figures. |
| Click any item on the collapsed rail | The sidebar expands to full (and stays expanded, like using the toggle) while the click does its own job: a section or Store page opens, the avatar opens the account menu, the storage item opens Billing. |
| Collapse / expand toggle (sidebar icon at the foot of the sidebar, 640px and up) | Collapses the full sidebar to the icon rail, or expands the rail to the full sidebar; the width slides (0.3s). The choice is remembered in this browser at every width; until it's first used, the sidebar is full from 1024px and a rail from 640px. Tooltip: "Collapse sidebar" / "Expand sidebar". Not shown in the phone drawer. |
| Store on the rail | The Store icon opens Catalogs. While you're in Store, an Orders icon (`Receipt`) shows under it. |
| Open a gallery (640px and up) | The sidebar is hidden while you're inside the gallery; the editor fills the width. The rail's Back goes back to the list and brings the sidebar back. On phones the top bar and ☰ stay. |
| Hover or focus an item on the rail | A dark tooltip (the shared `Tooltip`) slides in to its right (0.2s; after 400ms on hover, at once on keyboard focus or when moving from one item to the next): sections show their name and count ("Galleries · 1"), Store's pages too ("Orders · 34"), the avatar shows your name over "Account", the storage item shows "Starter plan" over "38.4 / 100 GB used", and the toggle shows "Expand sidebar". Moving away or blurring hides it. The avatar's tooltip hides while its menu is open. |
| Phone: tap ☰ in the top bar | The sidebar slides in from the left as a drawer over a dimmed page. Tapping the page, ✕ (end of the profile row) or any link closes it. |
| Profile at the top | Opens the account menu below the row (avatar, name and signed-in email on top; **Profile settings**, **Store**, **Billing**, then **Sign out** under a divider). The row stays highlighted while the menu is open or you're on Account. Outside click or Esc closes it; on phones it's a bottom sheet titled "Account". The ↗ icon beside it (full sidebar only) opens the portfolio in a new tab. The caret beside the name turns while the menu is open. On the rail, the initials disc opens the same menu. |
| **Profile settings** / **Store** / **Billing** (account menu) | Closes the menu and opens that tab: Profile (`/dashboard/account`), Store (`/dashboard/account/store`), Billing (`/dashboard/account/billing`). |
| Any edit, anywhere | Saved immediately. It shows in the preview and in any open client tab without a reload. Only dialogs (new gallery, settings, new catalog, rename) have a Save or Create button. |

## Galleries

| Action | Result |
|---|---|
| View toggle (Grid / Table) beside the search | Switches between cover cards and the table. The choice is remembered. A selection carries over. |
| Hover a card (or focus into it) | Darkens the cover and shows its checkbox (top left) and ⓘ (top right) on it; the Published / Draft tag is always on the cover, bottom left; on touch screens they're always shown. The ⋯ menu is always there, at the right of the name. |
| Click or tap a card's ⓘ | Opens the gallery's details in a popover with no title or ✕ (a bottom sheet titled "<name> details" on phones): Price catalog, Brand kit, Files, Genre, Created on. Click outside or Esc closes it (on phones also ✕ or a drag down). |
| Click a gallery name in the table | Opens the gallery (`/dashboard/galleries/<id>`), like **Open gallery**. The name is always underlined, so it reads as a link. |
| Click a table row (anywhere but the name, checkbox or ⋯) | Opens it in height to show Price catalog, Brand kit, Genre and Status, with **Open gallery**; clicking it again, or another row, closes it. Row ⋯ is the card's menu. |
| Tick a card or row checkbox | Selects it. The header checkbox in the table selects every gallery shown (a dash when only some are). Once something is selected, clicking a cover selects instead of opening. A bar appears at the bottom: ✕ (clears), "N selected", **Select all N**, **Apply brand kit** and **Delete**; on phones the New gallery bar is hidden meanwhile. Searching drops selected galleries that no longer match. |
| **Apply brand kit** (selection bar) | Opens a menu (a bottom sheet on phones) of the brand kits, the default marked. Picking one sets it on every selected gallery, toasts "<kit> applied to N galleries" and clears the selection. |
| **Delete** (selection bar) | Asks "Delete N galleries? Their photos, designs and links are removed for good.", then removes them and toasts "N galleries deleted". Selecting every gallery toasts "You need at least one gallery" instead. |
| Type in the search | Filters cards or rows by title, client or date as you type. The New gallery card hides while searching; ✕ clears. No match shows an empty state with Clear search. |
| Click a card's photo or title | Opens the gallery editor at Photos. |
| Card ⋯ | Edit gallery, Settings, View as client (new tab, `/g/<id>`), **Publish** (a draft; toasts "Gallery published. You can share it now" the first time, "Gallery published" after) or **Move to draft** (published; toasts "Moved to draft. Your links and QR codes stay the same"), Delete. The gallery's status in its details follows: Draft or green Published. Delete asks first, then removes it and toasts. It's disabled for the last gallery. |
| **New gallery** | No dialog: makes an empty draft gallery at once ("Untitled gallery", or "Untitled gallery 2", 3, … when the title is taken; this month's date; the first catalog) and opens its Design step, which asks for photos first (see Gallery: Design › First photos). On phones the button is the full-width bar fixed to the bottom of the screen (`BottomCTA`); the header button and the dashed New gallery card are hidden. The card menu's **Settings** dialog (title, client, date, catalog, Delete) stacks its footer full width on phones, Save on top and Cancel below. |

### Aftershoot albums
Galleries › Aftershoot albums in the sidebar (on the rail: the `Aperture` icon under Galleries while you're in the section).

| Action | Result |
|---|---|
| Status tab (All, Edited, Editing, Culling) | Filters the cards; each tab shows its count. A tab with nothing shows "No <status> albums". |
| Click an album card | Opens the album's page (`/dashboard/galleries/aftershoot/<id>`). |
| **Open Aftershoot** | Opens aftershoot.com in a new tab (header, and the empty state's button). |
| No albums | "No Aftershoot albums yet", "Albums you cull and edit in Aftershoot show up here. Open one to create a gallery from it.", **Open Aftershoot**. |
| ← Aftershoot albums (album page) | Back to the list. |
| **Create gallery** (album page) | Makes a gallery from the album (its name, client, date and photos, on the first catalog), toasts "Gallery created from <album name>" and opens it in the editor at Design. The album shows a "Gallery" tag on the list from then on. On phones the button is the bottom bar. |
| **Open gallery** (album page, once it has a gallery) | Opens that gallery in the editor at Design. If the gallery was deleted, the page shows Create gallery again. |
| An unknown album id in the URL | Goes back to the list. |

### Inside a gallery
- Photos, Settings, Share and Analytics have no gallery header bar; each step starts with its own content. Back and the steps are in the rail on the left edge.
- On **Design** the preview's toolbar shows **Galleries › <client>** (the first part links back) over the title and photo count on the left, then the device switch, Reload, Open, the **publish control** and, from 960px, the panel toggle. Never published: a small dark **Publish** button that publishes straight away (toast "Gallery published. You can share it now") and turns into the status pill. After that, the pill (green dot **Published** or grey dot **Draft**, ▾) opens a menu (a bottom sheet on phones) with **Move to draft** or **Publish**, with the same toasts as the card menu. **Open** opens the client gallery in a new tab.
- A gallery's title, client, date, catalog, genre and Delete are edited in Design's **Gallery info** part. The **Gallery settings** modal (same fields plus **Genre**, Save toasts "Gallery updated") opens from the gallery card's menu on the Galleries grid.
- An unknown gallery id in the URL goes back to the list.

## Gallery: step rail

- A vertical, icon-only rail on the left edge: **Back**, a divider, then the tabs **Photos**, **Design**, **Settings**, **Share**, **Analytics**. **Back** (tooltip "Back · All galleries") goes to the Galleries grid (`/dashboard/galleries`). Every tab is a link, so steps can be visited in any order; there is no progress or ticks.
- The rail stays in view while the page scrolls. Hovering or focusing a tab shows its name and hint ("Add and arrange", "Cover, grid, headings, footer", "Access, engagement, privacy", "Send to your client", "Visitors, downloads, revenue") to the right; on phones the icons carry `aria-label`s only.
- Browser Back and Forward move between steps, since the step is in the URL.
- At the bottom of the rail, **Take the tour** (Signpost, tooltip "Take the tour · Design, Settings and Share") replays the guided tour from step 1, opening Design first if needed. Until the gallery has a photo it's dimmed and does nothing; its tooltip says "Add photos first".

## Gallery: guided tour

- **Starts by itself** when a gallery goes from no photos to some (Browse files, Browse folder or a drop), on Design, 0.7s after the preview appears: always in the account's first gallery (the oldest gallery made since the account was created; for the demo account, its oldest own gallery) and in a gallery made by a sample's **Use this as a template**, and in other galleries only until the signed-in account has finished or skipped it (`store-v3:dash-gallery-tour`). **Take the tour** in the step rail replays it any time.
- **Each step:** the page dims (`scrim-40`) except the control being explained, which is cut out with a 2px ring; the spotlight glides to the next control over 0.35s. A card beside it shows "N of 5", a title and a line of help. Every card's buttons are **Next** and **Skip tour** (plus **Back** from step 2); none is named after the step it leads to, and the last reads **Done**. The page underneath can't be clicked while the tour is open, except the ringed control on the steps that ask for a click (Settings tab, Share tab, Publish gallery). Focus sits on Next, so Enter moves on.
- **Steps:** 1 **Make it yours** (Design: the four looks, Cover, Grid, Collection headings and Footer, ringed together; **Next** stays on Design and moves to step 2) · 2 **Open Settings** (rings the Settings tab in the step rail: "Click Settings to choose who can open the gallery, its link and expiry, and what visitors can do."; clicking the tab, or **Next**, opens Settings and moves on) · 3 **Now explore Share** (on Settings, rings the Share tab: "Access, Engagement and Privacy are all here whenever you need them. Click Share to publish the gallery and send it."; clicking the tab, or **Next**, opens Share and moves on. The tour doesn't walk through the settings themselves) · 4 **Publish this gallery** (rings Share's Publish gallery button; clicking it, or **Next**, publishes the gallery, toasts "Gallery published. You can share it now" and moves on) · 5 **Take the tour again anytime** (the rail's Take the tour button: "That’s the tour. Start it again from this button at the bottom of the step rail."; **Done** ends it). Back from a step returns to that step's screen (Back from step 3 opens Design again). Once the gallery has been published, the tour leaves out step 4 and counts 4 steps; the Share tab then leads straight to the replay step. While a step rings a tab, the other rail tabs can't be clicked.
- **Back** (from step 2) goes one step back. **Skip tour** (all but the last step), **Esc** or **Done** ends the tour and marks it seen. Leaving the gallery closes it without marking it seen.
- **Phones:** the card is docked at the bottom of the screen (at the top when the control is low on the screen, like the replay button), Next and Back stack full width with Next on top, and Skip tour is the ✕ in the card's top row.

## Gallery: image panel

- On Design, the toggle at the left of the preview toolbar (SidebarSimple, "Show images panel" / "Hide images panel") opens or closes the panel beside the step rail. Leaving Design closes it.
- **Album name** at the top: click it (pencil on hover, always shown on phones) to rename the gallery; Enter or clicking away saves, Esc cancels, empty keeps the old name. A **Draft** tag sits beside it (static for now).
- **Images / Videos** tabs. Videos shows "No videos in this gallery yet." **Full view** (CornersOut) closes the panel and opens the Photos step.
- Each set is a row: caret collapses or expands it (collapsing is not saved), name and count, **+** picks files to add to that set (toast "Added N photos to <set>"), **⋯** opens Rename (inline field, Enter / blur saves, Esc cancels; a taken name toasts "There’s already a set called “…”") and Delete set (confirms if it has photos, which move to another set; disabled for the last set). A renamed set keeps its Settings → Sets visibility and set settings (password, downloads, sharing, set link); a deleted set's are removed. Both are saved at once, like the rename.
- Hovering or focusing a photo darkens it and shows its file name, a **⋮** menu (Move to <each other set>, **Copy or move to gallery…**, Remove from gallery) and **Set as cover** (toast "Cover photo updated"). The cover photo shows a Cover tag instead.
- **Selecting.** Each photo has a round check at its top left (on hover / focus; always shown on touch screens). Clicking the check, ⌘/Ctrl-clicking the photo, or Space / Enter on a focused photo toggles it; Shift-click selects the range from the last toggled photo within the same set. Once anything is selected, every photo shows its check, the hover actions hide, and a click anywhere on a photo toggles it. Esc (when not typing) clears. Selection isn't saved and drops photos that leave the gallery.
- While photos are selected the footer becomes the selection bar: "N selected", **Select all** (hidden when all are selected), ✕ (clear), then **Move to** (menu of sets, opening upward; a sheet on phones; a set is disabled when every selected photo is already in it; toast "Moved N photos to <set>"; below a divider, **Another gallery…** opens the copy / move dialog) and **Remove** (toast "N photos removed from the gallery — find them under Removed in Photos"; clears the cover if it was selected). Both clear the selection.
- **Copy or move to another gallery.** The dialog "Copy or move N photos" (a bottom sheet on phones) has **Gallery** (every other gallery, the first one picked), **Set** (that gallery's sets, the first one picked; changes with the gallery) and two radio cards: **Copy** ("They stay in this gallery too", the default) and **Move** ("They leave this gallery"). Picking Move adds the note "Photos uploaded here leave this gallery. The gallery’s original photos go to Removed in Photos, where you can restore them." The footer is Cancel and **Copy N photos** / **Move N photos** (shows "Working…" while it copies image data; the dialog can't be closed meanwhile). The photos are added at the end of the chosen set, then the dialog closes and toasts "Copied N photos to <gallery>" / "Moved N photos to <gallery>" with **Open** (goes to that gallery's Photos). A move takes them out of this gallery, drops them from the selection, and clears the cover if it was one of them; a copy keeps the selection. With no other gallery the dialog says "There’s no other gallery yet. Create one from Galleries first." and only the button is disabled.
- **Rearranging** (not on phones). Drag a photo onto another: a bar on the left or right edge shows where it lands, before or after it. Dragging a selected photo moves the whole selection, keeping its order. Dropping into another set's photos, or onto a set's header row (outlined while hovered), moves them there (the header puts them at the end) and toasts "Moved N photos to <set>". ⌥/Alt + ← / → on a focused photo moves it (or the selected photos in its set) one place within its set. Dragged photos fade to 40% while dragging.
- **+ New Set** (full width, pinned at the bottom) creates "New set" and opens its name field. It's replaced by the selection bar while photos are selected.
- On Design, from 960px wide, a second rail appears on the right edge (the **parts rail**) with **Gallery info** (ⓘ) first, a divider, then the four looks: **Cover**, **Grid**, **Collection headings** and **Footer**. Clicking a part opens its editor in the docked column beside it; the open one is highlighted. Hovering a part shows its name and current setting (for example "Template: Full bleed", "Vertical · Medium · Thin", or "Different layout for each set" for headings set per set) to the left. The parts rail slides in when you enter Design and out when you leave (0.3s). Below 960px there's no parts rail; the parts are chips above the preview.

## Gallery: Photos

### Adding photos
1. **Add Images** (secondary button in the page header; on phones the lower button in the bottom CTA bar) opens the file picker (multiple files). Alternatively, drag files anywhere over the page: a full-screen overlay reads "Drop to add to <collection>".
2. Photos go to the open collection. From All or Removed, they go to the first collection.
3. While it works, the button shows a spinner and "Adding 3/12".
4. A toast reports the result: "Added 12 photos to Golden Hour", plus "· 2 skipped" for files that aren't readable images.
5. New photos appear at the end of the collection with a "New" tag.

### Collections
- The collection tab row sticks to the top of the page as you scroll (under the 56px bar on phones): **All photos**, each collection with its count, **New Set**, and **Removed** (only when something is removed). It scrolls sideways on phones.
- **Create Set** (primary button in the page header; on phones the upper button in the bottom CTA bar, which hides while photos are selected so the selection bar can take its place) and **New Set** in the tab row both turn into an inline name field at the end of the tabs. Enter or clicking away saves, Esc cancels, and an empty name does nothing. A duplicate name gets a number ("Details 2"). The new collection opens.
- Open a collection, then use **⋯** for **Rename** (inline field, same rules), **Add photos here**, **Move earlier** / **Move later**, or **Delete collection**.
- **Delete** asks first if the collection has photos ("Its 89 photos move to Golden Hour"), then shows All. It's disabled when only one collection is left.
- Renaming a collection carries its Settings → Sets visibility and set settings to the new name; deleting it removes them (saved at once; nothing happens for a gallery whose settings were never saved).

### Searching
- The search field ("Search by file name") sits right of the collection title (full width under it on phones). It filters the open view (All photos, a collection or Removed) by file name as you type: case-insensitive and anywhere in the name, so "2047" finds `LT_2047.jpg`. The subtitle reads "3 photos matching “2047”".
- The search stays when you switch collections. **/** jumps to it (not while typing). Esc clears it, and a second Esc leaves the field. ✕ also clears it.
- Selecting, ⌘/Ctrl+A and the selection bar work on the matches only. Dragging matches onto a collection tab still moves them, but reordering is paused while searching (the order would be ambiguous). ⌥/Alt+arrows toast "Clear the search to reorder".
- No matches: "No photos match “2047”" with **Clear search**.

### Selecting
| Input | Result |
|---|---|
| Click or tap a photo | Toggles it. The selection bar rises. |
| Shift-click | Selects the range from the last photo toggled. |
| Space / Enter on a focused photo | Toggles it. |
| Arrow keys on a focused photo | Move focus: ←/→ one photo, ↑/↓ to the photo in the row above or below whose centre is nearest (rows are justified, so they hold different numbers of photos). Home/End go to the first or last photo. |
| ⌘/Ctrl+A | Selects everything in view (not while typing). |
| Esc, or ✕ on the bar | Clears the selection. |
| Switching collection | Clears the selection. |

Hovering a photo shows its check outline and, in All or Removed, its collection name.

### Selection bar actions
- **Move to ▾:** a menu of collections, opening upward (a bottom sheet on phones); the current collection is disabled. Moves the photos to the end of that collection, toasts and clears the selection.
- **Make cover** (exactly one photo): sets it as the gallery cover. The Cover tag moves to it, and a toast confirms.
- **Remove:** takes the photos out of the client gallery and toasts "find them under Removed". Removing the current cover returns the cover to the default.
- In **Removed**: **Restore** puts them back, and **Delete** (only when every selected photo is an upload) asks for confirmation, then deletes them for good.

### Reordering
- **Drag (desktop):** drag a photo (or the whole selection, if the dragged photo is selected) onto another photo. The dragged photos fade to 40%. A 4px bar on the left or right edge of the photo under the pointer shows whether they'll land before or after it; dropping puts them there, and the grid slides into the new order (0.3s, app curve).
- Works in a collection and in **All photos**. In All, dropping on a photo in another collection moves the dragged photos into that collection at that spot and toasts "Moved 2 photos to Details".
- From any view, drop dragged photos onto a collection tab to move them to the end of it.
- **Keyboard:** on a focused photo, ⌥/Alt + ←/→ moves it one place, ⌥/Alt + ↑/↓ to the matching spot in the row above or below, and ⌥/Alt + Home/End to the start or end of its collection. If the photo is selected, the selected photos in that collection move together. Focus stays on the photo, and screen readers hear "Photo moved to position 4 of 20 in Golden Hour" (or "already first"). Moves stay inside the photo's own collection.
- Not available in Removed or while searching. Phones can't drag; use Move to.

## Gallery: Design

### First photos (no photos yet)
1. While the gallery has no photos, Design is an upload screen: a dashed box with "Drag and drop photos here" (phones: "Add your photos") and "Or browse your files or a folder to start designing the cover, grid, headings and footer. JPEG, PNG, WebP or AVIF · resized to 2400px." It takes the preview's place. The editor column and all five parts stay. Docked (960px and wider) **Gallery info** opens first and is written to the URL (`?part=info`), so it stays open once photos arrive; any other part can be picked and edited before there's a photo. Narrower screens show all five chips, none open. The image panel and its toggle, Publish and the editor-column toggle are hidden.
2. **Browse files** (primary) opens the file picker (multiple files); dragging files anywhere over the screen shows the full-screen "Drop to add to Highlights" overlay. Photos go to the first collection. While it works the button shows a spinner and "Adding 3/12"; then a toast "Added 12 photos" ("· 2 skipped" for unreadable files), or "Those files aren’t images we can read".
3. **Browse folder** (secondary, on every gallery, the account's first included) opens a folder picker; every image in it (subfolders included) goes to the first collection, with the same progress and toast as Browse files.
4. As soon as the first photo is in, the preview replaces the upload screen; the open part stays as it was.
5. On phones the two buttons are the `BottomCTA`, Browse files on top.

### Docked (960px and wider)
1. The five parts (Gallery info, then Cover, Grid, Collection headings, Footer) are in the parts rail on the right edge (see Step rail). The column on the right of the preview holds only the open editor.
2. One editor is always open, Cover to start. Clicking a part in the parts rail swaps the editor and the preview scrolls to that part:
   - Gallery info and Cover: the top of the page.
   - Grid: the grid.
   - Headings: the collection being edited.
   - Footer: the bottom, after loading the whole grid.
3. Docked editors have no ✕ or **Done**, and Esc does nothing. No design editor has a Reset, so a docked editor has no footer at all, and a bottom sheet's footer has only **Done**. Steps are switched in the left rail, parts in the right rail.
4. The open part is in the URL (`?part=grid`), so it can be linked to and survives a reload. Switching parts replaces the history entry, so Back leaves the step instead of walking through parts.
5. The last button in the preview toolbar ("Hide editor panel" / "Show editor panel", a right-hand sidebar icon, filled while the panel shows) collapses the editor column so the preview takes its width, and expands it again (0.3s, app curve). The parts rail stays. Clicking a different part in the rail shows the panel again with that editor. Hidden isn't remembered: it's shown again when you come back to Design.

### Not docked
1. Chips for the five parts (Gallery info first) sit above a full-width preview. On phones the preview renders at the screen's own width with no device switch.
2. Tapping a chip opens its editor as a bottom sheet. **Preview** collapses the sheet to a bar so the whole preview shows, and **Edit** opens it again.
3. Headings open the gallery's own heading editor, which has its own heading-only preview stage.

### Gallery info
1. The pane (title "Gallery info") has three underline tabs in its header, like the other editors, opening on **Details**: **Details** (Gallery title, Client name, Date — same limits, placeholders and hints as the Gallery settings modal — then a labelled, full-width **Print store catalog** select and **Brand kit** select, then **Delete gallery**), **Template**, **Background** (a "Gallery background" section with three-column swatches: Default, White, Page, Grey, Dark; a click saves it, sets the Cover's and Footer's own Background back to **Gallery**, and the preview recolours the cover, nav bar, grid, headings and footer at once).
1a. The Cover (composed covers) and Footer editors' **Background** swatches start with **Gallery**, the default, which follows the gallery background; any other swatch overrides it for that part only.
   - **Template** is a two-column grid of `TemplateCard`s, one per template the photographer can use (prebuilt, owned premium and custom; favourites first, marked with a white ♥ on the preview). The one the gallery was last set to has the ✓. Clicking one copies its cover, grid, heading and footer style (with its colours and fonts) into the gallery and toasts "Now using <name>"; the gallery's photos, words and social links stay. Premium templates not bought yet aren't listed. **Browse and buy templates** opens the Templates page.
   - **Brand kit** is a select of every kit (the default is labelled "· Default"). Picking one links this gallery to it and toasts "Now using <kit>". The gallery's look doesn't change; logo, watermark and terms follow the kit, which is edited in the Brand kit section.
2. Changes save as you type, with no Save button or toast, like the other editors. An empty title shows "Required — the last title is kept" and isn't saved; an empty client name uses the title; an empty date keeps the last date.
3. **Delete gallery** asks first, then deletes, toasts "<title> deleted" and goes to the Galleries grid. Disabled when it's the last gallery ("You need at least one gallery.").
4. There's no Reset all. The same fields are also in the Gallery settings modal, opened from the gallery card's menu.

### Editors
- **Cover, Collection headings, Footer** behave as in the client gallery (same tabs, templates and limits) but without **Reset all**: `DesignStep` and `TemplateEditor` pass `resettable={false}` to `CoverEditor` and `FooterEditor`, and `SectionEditor` has no reset anywhere. See the app-wide [Interaction.md](../../Interaction.md).
- **Grid:** arrangement cards (Vertical masonry or Horizontal rows), Photo size (Small, Medium, Large), Spacing (Airy, Thin, None), **Corners** ("The shape of each photo.": Edgy, Rounded), **Reveal** ("How photos appear as the gallery loads and as they scroll into view.": a dropdown, a bottom sheet on phones, with None, Basic - Blur, Basic - Color, Pop, Align, Zoom, Parallax, Unveil; picking one replays it on the photos in the preview) and a **Hover effect** switch ("Photos zoom in slightly and darken under the pointer."). Each change shows in the preview straight away. There's no Reset all.
- In Headings, picking a collection in the Text tab scrolls the preview to that collection.

### Preview frame
- **Device switch:** Desktop (1280), Tablet (820) or Phone (390), scaled to fit. The page's own responsive layout applies. Tablet and phone are at most 1180px and 844px tall, so a full-screen cover keeps a real device's height instead of stretching with the frame.
- **Reload** reloads the iframe. **Open** opens the page in a new tab.
- The preview is a real page: it scrolls, and its links and buttons work. Its own edit buttons are hidden.

## Gallery: Settings

### Who can open it
- **Anyone with the link** / **By role** switch the access type; the hint under it explains the choice ("One link for everyone. Choose how visitors sign in below.").
- By role: **Client**, **Guest** and **Vendor** chips. ✕ removes a role (disabled at 2, with the tooltip "Role-based access needs at least 2 roles"); a grey **+ Vendor** chip adds it, switches to it and toasts "Vendor role added".
- **One link for all roles** (checked by default) shows one link ("Everyone opens the same link and picks their role. When more than one role signs in without an approved list, each needs its own password."); unchecked shows a link per role ("Each role gets its own link to share.").
- The gallery has one expiry date whatever the links: beside the link when there's one, or one **Gallery expires · all links** field under the role links. Changing it changes every link's expiry.
- Each link reads `gallery.aftershoot.com/<gallery name>/view` (or `/client`, `/guest`, `/vendor`). Typing in the highlighted gallery name edits it for every link: it lowercases, turns spaces into hyphens and drops other characters. Emptying it turns the field red with "Enter a gallery name: lowercase letters, numbers and hyphens." The copy button copies the full `https://` link and toasts "Link copied" (or "Couldn’t copy — select the link and copy it"). **Expires** is a date (today or later); empty reads "never".

### Settings list
- By role, a switch above the list picks whose settings you're editing (**Clients**, **Guests**, …), with "Showing what clients can do. Each role keeps its own settings." under it.
- **Search settings** filters by name and opens every group (the Sets card also matches "set visibility", "set password" and "set link"); ✕ clears it; nothing matching shows "No settings match “…”."
- Group headers (**Access**, **Engagement**, **Privacy**) collapse and expand (0.3s) and show "N of M on".
- A switch turns a setting on and reveals its options. Turning **Downloads** on also ticks Photo and Video downloads (and Web size if no size is picked); turning **Sharing** on ticks Photo and Video sharing.
- **Sets** has no switch: its set list is always open and it isn't counted in "N of M on". **Hide photos** while off shows "Photos clients already hid stay hidden from guests and vendors. Clients can’t unhide them; only you can." under its description; it has no options.
- Locked settings show a disabled switch and the reason under the description: Password protection ("Required with Password only sign-in." or "Required: more than one role on the shared link signs in without an approved list, so each needs its own password.") and Filter by face ("On because of Face scan sign-in → Whole gallery." / "Off because of Face scan sign-in → Only photos they’re in."; the **Face scan sign-in** link scrolls to that card). Turning face scan off gives Filter by face its switch back.
- The first card in Access is the sign-in method, one at a time. Anyone: **How visitors sign in**: **No sign-in needed**, **Collect email on sign-up** or **Approved clients only**. By role: **How guests sign in**: **Password only** ("No email. Guests enter the password you set below."), **Collect email on sign-up** or **Approved guests only**. Picking Password only turns Password protection on and locks it. Approved shows the list (initials, name, email · phone, ✕ to remove) and **Add client**, which opens a dialog (Name, Email, Phone optional; Add needs a name and a valid email; Enter submits) and toasts "<name> added". An empty list says nobody can open the link in that role yet.
- Password: letters and numbers only, 1–20 (placeholder "1–20 letters or numbers"). On a role, a grey note under it reads "Must be different from the other roles’ passwords." A password another role already uses (with one link or a link per role, ignoring case) turns the field red at once with "Clients already use this password. Choose a different one." (naming that role), on both roles' fields. If Save was stopped on an empty password, the field turns red with "Enter 1–20 letters or numbers to save."
- Face scan sign-in: **Whole gallery** (tag "Filter Face On") or **Only photos they’re in** (tag "Filter Face Off"); hovering the ⓘ shows what each does. The picked option's tag turns dark.
- Download PIN: ticking **Require a download PIN** makes a random 4-digit PIN; copy toasts "Download PIN copied", ↻ makes a new one and toasts "New download PIN made".
- **Personal use only** (under the PIN, unticked by default): ticking it marks the settings unsaved like any other change. Once saved, a visitor's first single-photo download in the client gallery asks them to agree to personal, non-commercial use (with a link to email you for commercial use); unticking it stops asking.
- Photo download sizes are toggle chips; with none picked, "Pick at least one size." Limits take whole numbers up to 99999; empty is "No limit". The Download limit is disabled unless sign-in is Collect email or Approved, with "Limits count per visitor email. To set one, choose Collect email on sign-up or Approved clients only under sign-in." (or the role's wording); switching to a sign-in without email clears it.
- Downloads are always free; each picked size has a resolution. With **Web size** picked: **Web size resolution** (`Select`: 1,200px / 1,600px / 2,048px long edge, default 2,048px; a bottom sheet on phones) and **Watermark web-size downloads**. With **High res** picked: **High res resolution** (`Select`: 3,200px long edge / 4,000px long edge / Original resolution, default Original resolution). The client gallery's Download panel and Download photo show each size with that resolution ("2,048px long edge. Good for phones, screens and sharing.", "Full resolution, as delivered. Best for printing."). The Download limit hint reads "Most photos each visitor can download (per email)."
- **Sets** lists the gallery's sets, each with a checkbox (ticked = shown to the audience being edited). Every set can be unticked, including the last one (Save warns first, see Saving). With no sets: "No sets yet. Add them in Photos." Under the list: "Ticked sets show in the gallery" (or "to guests", …) ". Use ⋯ for a set’s password, downloads, sharing and link; those apply to everyone."
- Beside each set, grey tags show what its set settings change ("Password", "No downloads", "No sharing", "Set link"; not shown on phones), and **⋯** ("Set settings for <set>") opens **Set settings · <set>** ("These apply to everyone who can see this set."; a bottom sheet on phones). Changes there are part of the draft, so the page shows "Unsaved changes" and Save / Dismiss / Leave without saving cover them. **Done**, ✕, Esc or a click outside closes it, keeping the changes in the draft.
  - **Password protection** switch ("Visitors enter this password to open the set. Until then it shows locked."): on shows a password field ("1–20 letters or numbers"; other characters are dropped as you type, 20 max).
  - **Photos in this set can be downloaded** / **Photos in this set can be shared** (both ticked by default): "Only where Downloads and Sharing are on for the visitor." Unticked, the client gallery hides Download / Share on that set's photos and leaves them out of the Download panel and bulk share.
  - **Set link** switch ("Opens only this set. Visitors still sign in as the gallery asks. The link works once you save.", adding ", with the set password in place of the gallery password" before the first full stop while the set has a password): on shows the link `<this site>/g/<id>?set=<set-name>` in a pill; its copy button toasts "Set link copied" (a failed copy: "Couldn’t copy — select the link and copy it"). The link works once saved.

### Presets
- The **Preset** dropdown at the top shows the preset this gallery uses (the default one reads "{name} · Default"). Picking another puts its settings on the page as unsaved changes and toasts "“{name}” applied. Save to keep it."; Dismiss undoes it. The gallery's link, expiry, approved people, passwords and sets stay as they were.
- There's no "Edited" marker: changing a preset's settings shows only as unsaved changes, and Save asks what to do with the preset (below).
- **New preset** is the first row of the Preset dropdown (popover on tablet/desktop, bottom sheet on phones), above a divider. Picking it closes the list without changing the preset and opens a dialog: a **Preset name** field and **Use for new galleries** (off). **Create preset** (or Enter) adds a preset from what's on the page, switches this gallery to it as an unsaved change and toasts "“{name}” preset created. Save to use it for this gallery."; Dismiss puts the gallery back on its old preset (the preset itself stays). A name already used turns the field red ("You already have a preset with this name") and Create preset stays disabled. **Cancel**, ✕ or Esc closes it.
- The gear icon beside the dropdown (tooltip and label **Manage presets**) opens a dialog: **Make default** toasts "New galleries will use “{name}”"; the trash icon deletes a preset straight away and toasts "“{name}” deleted. Galleries that used it keep their settings." (Standard has no trash icon). **Done**, ✕ or Esc closes it.
- New galleries open with the default preset's settings already in place.

### Saving
- **Dismiss** (back to the saved settings) and **Save** sit at the top right of the page and stay pinned there while it scrolls. Both are disabled until something changes; with the first change "Unsaved changes" (with a dot) appears to their left.
- **Save** with a problem doesn't save: the status beside the buttons turns red and says why ("Add at least 2 roles to save", "Enter a gallery name for the link", "Enter a password of 1–20 letters or numbers for Guests", "Guests and Vendors need different passwords", "Pick at least one image size", "Enter a password of 1–20 letters or numbers for “Golden Hour”"), the role with the problem opens, search clears, and the field and its caption turn red. For an empty set password, Save opens that set's Set settings with its password field red and "Enter 1–20 letters or numbers to save." under it.
- **Changed a preset's settings** (anything but the link, expiry, approved people, passwords and sets) so they no longer match the gallery's preset: **Save changes to the preset?** opens first. **Update “{name}”** (picked to start) or **Save as a new preset**, which reveals **Preset name** (focused) and **Use for new galleries**. **Save** goes on to the dialogs below if they apply, then saves, toasting "Settings saved · “{name}” updated" or "Settings saved as “{name}”"; with a new preset the dropdown switches to it. Galleries already made don't change. **Cancel**, ✕ or Esc goes back to the draft. Picking a preset and saving without other changes doesn't ask.
- Otherwise **Save** saves straight away and toasts "Settings saved", unless the save changes access or turns every set off:
  - **Access changed** (access type, one link ↔ a link per role, any gallery URL, roles added or removed, or any audience's sign-in, approved list, password protection or face scan, or a set's password or set link): **Review access changes** opens with "{N} settings changed. Those below change who can open this gallery once you save." and a Setting · Before · After table (the header stays put while the rows scroll). Set rows read **Set password** ("Off" → "On · <password>") and **Set link** (Off → On) with the set's name in grey under the setting. A set's downloads or sharing change counts in "{N} settings changed" but has no row, and on its own saves straight away. **Save** saves and toasts "Settings saved"; **Cancel**, ✕ or Esc goes back to the draft.
  - **Every set just turned off** for the gallery or a role: with access changes too, a blue info banner sits above the table ("All sets in this gallery are turned off, so clients won’t see any images.", or "All sets for Guests are turned off, so guests won’t see any images." when only some roles are affected). Without access changes, **Hide all images?** opens instead: "You’ve turned off every set in this gallery, so your clients won’t see any images when they open it." (or "…every set for Guests, so guests won’t…"), **Cancel** · **Save**. Saving a gallery that was already saved with no sets doesn't warn again.
- **Leaving with unsaved changes** (another step in the rail, Back, a sidebar link) opens **Leave without saving?**: "You have unsaved changes to this gallery’s settings. If you leave now, they’ll be lost." **Keep editing** (or ✕, Esc, a click outside) closes it and stays on the step with the draft; **Leave without saving** drops the changes and goes where you clicked. No toast. Cmd/Ctrl/Shift-click (new tab or window) isn't stopped.
- Closing or reloading the tab with unsaved changes uses the browser's own "Leave site?" prompt. The browser's Back / Forward buttons aren't caught (see Architecture's known gaps).
- On phones Dismiss and Save aren't in the header: the bar fixed to the bottom of the screen shows while there are unsaved changes, with the status line (or the red reason), then **Save** over **Dismiss**, both full width.

## Gallery: Share

- **Never published:** the step is an empty state, "Publish your gallery to share it", with **Publish gallery** (in the empty state on tablet and desktop, in the bottom CTA bar on phones). Clicking it publishes, toasts "Gallery published. You can share it now" and swaps in the Share your gallery card on the Links tab.
- **Published, then moved back to draft:** everything below still works with the same links and codes. A note above the card says "This gallery is in draft. …"; **Publish again** publishes and the note goes away (toast "Gallery published").
- The page is one column at every width: the **Share your gallery** card (no page title). (The email history is hidden for now.) The card opens on its **Links** tab: the gallery's cover on the left (on top on phones), every link with its codes beside it.
- The access line at the bottom of the Links tab sums up Settings ("By role · Clients, Guests · one link") and **Settings →** opens that step.
- Each link shows "Expires on 1 Mar 2027" or "Never expires" beside its name. The copy icon inside the link pill copies it (toasts "Link copied"); the round ↗ button next to it opens it in a new tab. Each password and download PIN has a copy button ("Password copied", "Download PIN copied"). A failed copy toasts "Couldn’t copy — select it and copy it yourself".
- The link is `/g/<id>`, or `/g/<id>?role=<role>` when each role has its own.
- After those, each set whose **Set link** is on (Settings → Sets → ⋯) has its own block: "<set> · set link" with the gallery's expiry, the link `/g/<id>?set=<set-name>` with copy ("Link copied") and ↗ open, and its **Set password** with copy ("Set password copied") when the set has one. The Email and QR code tabs don't include set links.

### Share your gallery card
- The **Links / Email / QR code** switch in the card's header changes what the card shows; it starts on Links. The open tab is kept in the URL (`?share=email` or `?share=qr`), so a reload or a link keeps it. There's one email and one QR card for everyone; no audience switch.
- **To:** with roles, each role on an approved list with people on it gets an **Add approved clients (2)** checkbox under the field, ticked to start. Ticked, the group shows in the field as one chip ("Approved clients · 2", hover lists the addresses); unticking it, or ✕ on the chip, takes those addresses out. Typing an address then Enter, comma or space (or leaving the field) adds it ("Press Enter or comma after each address."); Backspace in an empty field removes the last typed chip; ✕ removes one. An address in both a group and the typed list is sent once. Invalid addresses stay in the field and toast "“…” isn’t an email address".
- **Template:** a picker above Subject (a bottom sheet on phones) lists the built-in templates, Gallery ready, Pick your favourites, Gallery expiring soon and Thank you, then **Your templates** (the photographer's saved ones, shared by every gallery). Picking one replaces Subject and Message with its wording; if the wording had been edited it toasts "“Thank you” applied" with **Undo**.
  - Once Subject or Message differs from the picked template, "Changed from “Gallery ready”" shows under the picker with **Reset** (back to the template's wording) and, for a saved template, **Save changes** (toasts "“Wedding delivery” updated"; other galleries that use it now show it as changed if their wording differs).
  - **Save as new template** (always shown) opens a "Save as template" dialog (a bottom sheet on phones) with a Name field (0/40, placeholder "Wedding delivery"). A name already used shows "You already have a template with this name" and disables **Save template**. Saving adds it to Your templates, selects it and toasts "Saved “Wedding delivery” to your templates". With 20 saved it toasts "You can save up to 20 templates. Delete one first" instead.
  - With an unedited saved template picked, **Delete template** removes it from every gallery's picker, keeps the current wording, switches the picker to Gallery ready and toasts "“Wedding delivery” deleted" with **Undo**. Built-in templates can't be edited or deleted.
- **Subject** (0/120) and **Message** (0/1000) show the default wording as placeholder; empty uses it ("Empty uses the text shown. Type { to add a variable."). The default message ends with the sign-off ("Enjoy!" and the photographer's name); there's no separate Sign-off field. The included details follow the message in the email. Edits save as you type. Subject stays on one line (Enter does nothing); Message grows with its text.
- **Variables:** Gallery name `{gallery_name}`, Client name `{client_name}`, Client email `{client_email}` (the first address in To) and Expiry date `{expiry_date}` (the gallery's one expiry date). `${Gallery_name}`, `{Gallery name}` and any case read the same.
  - Typing `{` (or `${`) opens suggestions under the caret, each with its label and what it fills in ("Nothing to fill yet" when empty). Typing narrows them; ↑ ↓ move, Enter or Tab inserts, Esc or clicking away closes. On phones they show as a chip row under the field instead; tap one to insert.
  - **+ Variable** beside the count opens a menu of all four (a bottom sheet titled "Insert a variable" on phones) and inserts at the caret.
  - Known variables get a green tint in the field; anything else in braces gets a wavy red underline and "{foo} isn’t a variable. Try {gallery_name}, …". A variable with nothing to fill it (no recipient, no expiry) shows in amber: "Client email is empty for this email, so it’ll be left blank."
  - The preview and the sent email use the filled-in text; unknown variables are left as typed.
- **Include** has credential checkboxes, ticked to start, each with a grey line of what it adds ("Gallery link · Password ab12 · Download PIN 2468 · Expires 1 March 2027"):
  - Anyone with the link: **Add gallery credentials**.
  - By role, one link for all roles: **Add user credentials** (its line lists each role, e.g. "Clients: email sign-in · Guests: password gg11"). When roles have different passwords or download PINs, it splits into **Add client credentials**, **Add guest credentials**, … so you pick whose details go in.
  - By role, a link per role: **Add client credentials**, **Add guest credentials**, … each adding that role's own link and codes; the gallery's expiry date follows them.
  - Ticking or unticking updates the preview and is saved for the gallery. Unticking a group that holds a password shows "They’ll need the password to open the gallery. Send it another way." (with roles: "Guests will need their password…") in amber. With one link and nothing ticked: "The email won’t include the gallery link." No codes at all: "No password or download PIN. Add them in Settings."
- The preview updates as you type. **Send** (at the end of the form, under Include; on phones the bar fixed to the bottom of the screen while the Email tab is open) toasts "Email sent to 3 people". With nobody in To it toasts "Add someone to send it to"; with an address still being typed, "Add or clear the address you’re typing first". Nothing is actually sent in the prototype.
- **QR code:** the tip comes first; ✕ closes it until the page reloads. Then one tile per QR card, side by side: one for the gallery link, or with a link per role one per role. Each row shows the code, its label, "Scan to open the gallery" and what's printed under it, plus a download button that saves the PNG and toasts "QR card downloaded" (with a link per role, "Clients QR card downloaded"). Copy links from the links card on the left. Passwords are always printed under the code. **Print the download PIN (2468) under the code** (with roles, **Print download PINs under the code**) only shows when there's a download PIN. It's off by default and applies to every card. A role's own card prints only its codes ("Password 1357"); the one card for a shared role link prints a line per role ("Guests · Password 1357"), then "Choose Client or Guest when it opens".

### Email history (hidden for now)
- It's an accordion, **closed** when the page opens (and after a reload). Clicking the "Email History" header (or Enter / Space on it) opens or closes it; the caret turns from right to down and the body grows or shrinks in height (0.3s, app curve).
- Every **Send** adds a row at the top: the first recipient ("lexie@example.com + 2 more") over the date and time ("19 / 11 / 2026 • 5:20 PM"). It's saved per gallery, so it's there after a reload. Rows don't open or do anything when clicked.
- Four rows show; with more, the list scrolls inside the card. Only the latest 50 are kept.
- **+ n more**: hovering or focusing it shows a dark tooltip with "Sent to 3 people" and every address, one per line; it hides on mouse leave or blur. On touch, tapping toggles it. Scrolling, resizing, Escape or a tap elsewhere closes it. It opens above the link, or below when there's under 200px of room above.
- Empty state (open, nothing sent): an envelope icon, "No emails sent yet" and "When you send the gallery by email, who it went to and when shows here." QR downloads aren't recorded.

## Gallery: Analytics

- **Export CSV** downloads `<gallery id>-analytics.csv` with the people currently listed (search and sort apply) and toasts "Exported N people".
- The search field ("Search people") filters by email or name as you type; ✕ clears it. No match shows "No one matches “<text>”" with **Clear search**.
- **Sort** (Most recent, Most downloads, Most favourites, Most shares, Highest spend) is a dropdown (popover list) on tablet and desktop and a bottom sheet on phones.
- From 1024px people are a table; below that each person is a card with the counts under the name. A dash means none. Clicking a row or card opens the person.
- **Person dialog** (centred card; bottom sheet on phones): the email as title, then name, visits, first visit, last active and amount spent. Underlined tabs switch between Downloads, Favourites, Shares, Comments and Orders, each with its count; it opens on the first kind that has activity, and the underline slides to the tab tapped. The tab row scrolls sideways when it doesn't fit (phones). An empty kind shows "No downloads" / "No favourites" / "No shares" / "No comments" / "No orders". **Copy email** toasts "Email copied" (or "Couldn’t copy the email"); **Email** opens a mail draft. ✕, Esc or the overlay closes it.
- A gallery with no photos shows "No activity yet" with **Add photos**, which opens the Photos step.

## Website › Page switch

The Website tab edits every public page. Its first control is a **Website | Portfolio** switch (Foundations `Tabs` `fill` `sm`, a radio group labelled "Page"): docked it is the whole heading of the preview toolbar (200px), below 960px a full-width row above the part chips. Picking a page swaps the preview (`/site` or `/portfolio`), the parts rail or chips, and the editor, and writes `?page=home|portfolio` to the URL (replacing the history entry) with `?part=` cleared, since both pages have a Contact part. Docked, the page opens on its first part (Website: Hero, Portfolio: Profile); below 960px no editor is open until a chip is tapped. A missing or unknown `?page=` means Website (`home`). The old `/dashboard/portfolio` redirects to `?page=portfolio`, and the "change them in Portfolio › Profile / Portfolio › Work" links in the Website page's editors open that page and part.

## Website › Portfolio page

The editor has four parts (Profile, Intro, Work, Contact), picked like the gallery's Design parts rather than with tabs. The open part is `?part=` in the URL (Profile when docked and none is given). Picking a part moves the preview: Profile and Intro → the top of the page, Work → Selected work, Contact → the closing section. The editor is titled "Customize profile" / "Customize intro" / "Customize work" / "Customize contact".

### Docked
- A parts rail on the far right: one 40px round icon per part (Profile, Intro, Work, Contact). Hovering or focusing an icon shows its name and hint in a tooltip to the left; the active one gets a sliding `surface-2` highlight and a filled icon.
- The editor for the picked part is always open between the preview and the rail; it has no ✕ or Done.
- The preview toolbar's last button hides or shows the editor column; picking a part shows it again.

### Not docked
- Part chips above a full-width preview. Picking one opens its editor as a bottom sheet (with Preview / Edit and ✕); ✕ or Done closes it and clears the active chip.

### Parts
- **Profile:**
  - Portrait: **Upload** (resized to 1200px, then toasts), **From your work** (a grid of portrait-orientation photos, 24 at a time, with Show more; picking one closes the grid), and **Use default** (only shown once changed).
  - Text fields show their default as a placeholder. Clearing a field returns it to the default.
  - Email shows an inline error when it isn't a valid address. "Since" accepts digits only and errors unless it's a year between 1901 and this year.
  - Specialities: remove with ✕ (disabled when only one is left), and add with the field plus Enter or **Add**. Duplicates are ignored.
- **Intro:** Headline (empty means "Hello! I’m <first name>."), Bio, the Buttons switch, the Facts strip switch, and one switch per fact. The fact switches dim while the strip is off.
- **Work:**
  - Section title.
  - Categories: rename inline, ↑/↓ to reorder, and a switch to hide one along with all its galleries.
  - Galleries: search (✕ clears it and goes back to the first 20), genre tabs (All + each genre), 20 at a time with Show more. Tap a title to rename it (Enter or clicking away saves, Esc cancels). The switch hides the gallery, greying its thumbnail and adding a "Hidden" tag.
- **Contact:** Heading (empty means the default); the note "The main button emails <email> — change it under Profile." only while no form shows; ENQUIRY FORM: **Show a form** (hint "Everyone who sends it lands in CRM → Leads"; off: "Off: a button that emails <email>"), and while on, the same `LeadFormPicker` as the portfolio's Contact editor: a **Form** `Select` (a bottom sheet on phones) of every form in CRM → Lead forms, the line "Its fields, button and thank-you message are set in Lead forms." and an outline **Edit form** that opens that form's builder. A deleted form shows "That form was deleted. Visitors see an email button until you choose another." (the Select reads "Choose a form…"); with no forms at all, "You have no forms. Visitors see an email button until you make one." and **Go to lead forms**. Then switches for Availability, Location and Instagram, and the header's Enquire button. The subtitle reads "Shows a lead form" or "Email button and header".
- **Reset all** asks first, then restores every portfolio default.

## Website › Home page

The photographer's one-page website (`/site`), edited like a gallery's Design step.

### Docked (960px and wider)
1. The sidebar stays. The preview fills the middle, the open editor sits on its right, and the parts rail is on the far right: Site settings, a divider, then Hero, About and the movable sections in their current page order, then Contact.
2. One editor is always open, Hero to start. Clicking a part swaps the editor and the preview scrolls to it (Site settings and Hero: the top; the others: their section). A hidden section's icon is dimmed with an amber dot; its tooltip says "Hidden from your website".
3. The part is in the URL (`?part=pricing`), replacing the history entry. Docked editors have no ✕ or **Done**; the footer has **Reset section** (Site settings: **Reset website**).
4. The toolbar's last button hides or shows the editor column; picking a part shows it again.

### Not docked
- Chips for the seven parts above a full-width preview (a hidden section's chip shows "Hidden from your website" as its tooltip). Tapping one opens its editor as a bottom sheet with Preview / Edit, ✕ and **Done**; on phones Done stacks over Reset, both full width.

### Editors
- Every section starts with **Show on website**. Off: the section leaves the page and the header links, the box turns amber ("Hidden — your edits are kept"), and the edits stay.
- Text fields show their default as the placeholder with "Leave empty to use the default"; clearing one returns to the default. Limits are enforced as you type.
- **Site settings:** Site title, Footer, Enquire button switch. In **Sections**, tapping a name opens that part; ↑ / ↓ move About, Portfolio, Pricing and FAQ (disabled at the ends); Hero shows "First" and Contact "Last". The switch shows or hides the section. A note links to Portfolio for name, email, location and Instagram.
- **Hero:** Full-bleed or Split card; Headline, Subline; Button with its own switch (off dims the field). **Change photo** opens a grid of landscape portfolio photos (Show more adds 24); picking one closes it. **Use newest gallery** appears once a photo is picked.
- **About:** Heading, Your story (empty uses the portfolio bio), portrait photo picker (**Use my portrait** to go back), Quick facts switch.
- **Portfolio:** Heading, Intro, Button; **3 galleries / 6 galleries** (going down trims the picks). Featured: tick galleries in the order you want them (the order number shows as a dark tag); when the limit is reached the rest dim, and ticking one toasts "Up to N galleries — untick one first". **Clear picks** goes back to the newest. 12 at a time with Show more.
- **Pricing:** Heading, Intro, Currency. Packages are collapsed cards (name, ★ if most popular, "$3,800 per wedding · 5 inclusions"); tap to open. Inside: Name, Price (a `$` field; empty on blur means 0), Per, Description, What’s included (edit in place, ✕ to remove, an emptied line is removed on blur, Add field + Enter or **Add**, 8 max), Most popular switch (turning it on turns it off on the others). **Add package** (up to 4) adds "Package N" and opens it. Trash removes at once and toasts "“Name” removed" with **Undo**.
- **FAQ:** Heading; questions as collapsed cards. An incomplete one says "Not shown — add an answer" in amber. **Add question** (up to 12) adds a blank one and opens it; trash toasts "Question removed" with **Undo**.
- **Contact:** Heading and Intro; **Button** only while no form shows (hint "Opens an email to you"). ENQUIRY FORM: **Show a form** (hint "Everyone who sends it lands in CRM → Leads"; off: "Off: a button that emails <email>"); on, a **Form** `Select` (a bottom sheet on phones) of every form in CRM → Lead forms, the line "Its fields, button and thank-you message are set in Lead forms." and an outline **Edit form** that opens that form's builder. A deleted form shows "That form was deleted. Visitors see an email button until you choose another." (the Select reads "Choose a form…"); with no forms at all, "You have no forms. Visitors see an email button until you make one." and **Go to lead forms**. Then Email, Location and Instagram switches with the profile values as hints.
- **Reset section** / **Reset website** ask first, then toast "<Section> reset" / "Website reset".

### The website (`/site`)
- Header links scroll to their section; the site title scrolls to the top; **Enquire** goes to Contact (or emails the photographer when Contact is hidden). Links hide below 768px.
- The Hero button and every package's **Enquire about <name>** go to Contact.
- Portfolio cards open the gallery's portfolio page (hover scrubs through photos, as on the portfolio). The button opens `/portfolio`; below 768px it's full width under the cards.
- FAQ is the shared `Accordion`, first answer open.
- The Contact section's form is the picked lead form (`LeadForm`), and behaves like the public form: errors under each field on send, then the form's thank-you with **Send another**; the visitor becomes a lead in Contacts (or is matched to an existing contact) and the response is listed on them.
- With every section off, the page says "This site has no sections switched on yet."

## Brand kit

### Home (`/dashboard/brand-kit`)
1. A **Brand kit** page like Galleries: **New brand kit** in the header (phones: the bottom bar), a search ("Search brand kits", by name) with a count, then cards: a dashed **New brand kit** tile first (not on phones, not while searching), then one card per kit showing its logo, a **Default** tag, the name, "N galleries" (or "No galleries yet") and what's on ("Logo", plus "Watermark" and "Terms" when they're on). No match: "No brand kits match “<q>”" with **Clear search**.
2. Clicking a card opens its editor.

### Card menu (⋯) and New brand kit
| Action | Result |
|---|---|
| **New brand kit** | Makes a kit named "New brand kit" (a number is added if the name is taken), toasts "<name> created" and opens its editor. |
| ⋯ › **Edit brand kit** | Opens the editor. |
| ⋯ › **Rename** | A dialog with the name (40 characters, required); **Save** renames. |
| ⋯ › **Duplicate** | Makes "<name> copy" with the same logo, watermark and terms, and toasts "<name> created". Stays on the home. |
| ⋯ › **Make default** | The kit becomes the default and toasts "<name> is now the default kit". Disabled on the default kit ("Default kit"). |
| ⋯ › **Delete** | Asks "Delete “<name>”?" (and, when galleries use it, that they'll switch to the default kit). Then removes it and toasts "<name> deleted". Disabled when it's the only kit ("You need at least one kit"). |

### Editor (`/dashboard/brand-kit/<id>`)
A kit's settings only, edited like a gallery's Design step, with the sidebar hidden. The preview toolbar starts with **←** and the kit's name, which lead back to the home. An unknown id goes back to the home.

### Docked (960px and wider)
1. The preview (a sample gallery wearing the kit) fills the middle; its toolbar starts with **←** and the kit's name, then the device switch, Reload, Open and the editor-column toggle. The open editor docks on the right; the parts rail is on the far right: **Logo** (`Signature`), **Watermark** (`Stamp`), **Terms & conditions** (`FileText`), **Social links** (`ShareNetwork`). Tooltips (to the left) show each part's name and current setting ("Text logo", "Text · 50%", "Off", "From your profile", "2 filled in", "None yet").
2. One editor is always open, Logo to start. Picking a part swaps the editor and scrolls the preview: Logo to the cover, Watermark to the grid, Terms and Social links to the footer. The part (`?part=`) is in the URL; a part replaces the history entry. Docked editors have no ✕ or **Done**, and there's no Reset, so they have no footer; as a bottom sheet (below 960px) the footer has only **Done**.
3. Changes save as you type; there's no Save button. Opening another kit from the home loads its preview.

### Kit menu (⋯) and New brand kit
| Action | Result |
|---|---|
| **New brand kit** | Makes a kit named "New brand kit" (a number is added if the name is taken), opens it and toasts "<name> created". |
| ⋯ › **Rename** | A dialog with the name (40 characters, required); **Save** renames. |
| ⋯ › **Duplicate** | Makes "<name> copy" with the same logo, watermark, terms and social links, opens it and toasts "<name> created". |
| ⋯ › **Make default** | The kit becomes the default and toasts "<name> is now the default kit". Disabled on the default kit ("Default kit"). |
| ⋯ › **Delete** | Asks "Delete “<name>”?" (and, when galleries use it, that they'll switch to the default kit). Then removes it, opens the default kit and toasts "<name> deleted". Disabled when it's the only kit ("You need at least one kit"). |

### Editors
- **Logo.** **Use** switches Images / Text logo (both are kept). Images: two upload rows, **Dark logo** on a white swatch and **Light logo** on a black one, each with **Upload** (**Replace** once set) and a trash button to remove it. A bad file shows "Choose a PNG, SVG, JPEG or WebP image." or "That file is over 5 MB." under the row. Text logo: Name, Font, and Bold, Capitals and Wide spacing switches; an empty name shows "Add a name, or your studio logo is used instead". **Size** has **On the cover** and **In the footer**, each Small / Medium / Large.
- **Watermark.** **Show watermark** off fades everything below it and stops input. Mark: Text (Text field, Colour) or Image (an upload row on a checkerboard). Appearance: three sliders (Size, Opacity, Rotation) with their values, and two switches (Flip horizontally, Flip vertically). Placement: the 3 × 3 grid on the cover photo, and Distance from the edge. **Show on**: Photo grid, Full-size view. The preview updates as a slider moves.
- **Terms & conditions.** **Show terms**, Title, Terms (multi-line, counter). With it on and the text empty: "Add your terms, or turn this off". In the gallery the footer's small print gets a link with the title; clicking it opens a window with the text, closed by ✕, Esc or the backdrop.
- **Social links.** A note at the top: "Galleries using this kit show these in their footer. A gallery can still change its own." Then one row per profile (the platform's logo, a handle or link, the link it makes under it or "<Platform> · hidden until filled in", and a trash button that removes the row), then **Add a profile** buttons for the platforms not listed (a click adds an empty row and removes the button). Until the kit is edited it shows the profile's Instagram and an empty Facebook; with every row removed: "No profiles yet. Add one below." Each keystroke saves and the preview's footer updates; every gallery on the kit that hasn't edited its own socials updates too.
- If the browser's storage is full while saving an image: toast "Couldn’t save: this browser’s storage is full. Try a smaller image."

### Not docked
- A row with ← and the kit's name, then chips for the four parts above a full-width preview (on phones, rendered at the screen's own width). Tapping a chip opens its editor as a bottom sheet with Preview / Edit, ✕ and **Done**.

## Templates

### Home (`/dashboard/templates`)
1. A **Templates** page like Galleries: **New template** in the header (phones: the bottom bar), a search ("Search templates", by name or tag) with a count, filter chips **All**, **Favourites**, **Prebuilt**, **Premium**, **My templates** (each with its count), then a grid of cards (two across on phones). Each card is a preview of the template, its name, "<Kind> · <first tag>" and "N galleries" / "Not used yet" / "Buy to use it".
2. Empty states: Favourites with none, "No favourites yet" with **Browse all templates**; My templates with none, "No templates of your own yet" with **New template**; otherwise "No templates match" with **Clear filters**.

### Cards
| Action | Result |
|---|---|
| Click a prebuilt or premium card | Opens its details dialog. |
| Click a custom card | Opens its editor. |
| ♥ (top right of the card) | Adds or removes a favourite ("Add <name> to favourites" / "Remove <name> from favourites"); the heart fills when on. Favourites come first in Gallery info. |
| Premium, not bought | A dark price tag (e.g. "$24") on the card and a **Buy · $24** button under it; the button opens the details dialog. After buying, the tag says **Owned**. |
| ⋯ › **Edit template** (custom only) | Opens the editor. |
| ⋯ › **Rename** | A dialog "Rename template" with the name (40 characters, required); **Save** renames. |
| ⋯ › **Duplicate** | Makes "<name> copy" with the same look and toasts "<name> created". Stays on the home. |
| ⋯ › **Delete** | Asks "Delete “<name>”? <N galleries> set to it keep their current look." (the second sentence only when galleries use it), then removes it and toasts "<name> deleted". |

### Details dialog (prebuilt and premium)
1. Title, "<Kind> template", a larger preview, the description, tags, and rows for Cover, Grid, Collection headings, Footer, Colour (swatches) and Font. A ♥ at the bottom left toggles the favourite.
2. **Customise a copy** makes a custom template "<name> copy", toasts "<name> created" and opens its editor. On an unbought premium template there's also **Buy · $N**: it marks it owned (no payment in the prototype), toasts "<name> is yours. Pick it in Design › Gallery info." and the dialog now shows only Customise a copy.

### New template
**New template** opens a dialog: **Name** (40 characters, required, Enter creates) and **Start from** (Blank design, or any template you can use). **Create template** makes it, toasts "<name> created" and opens its editor. Cancel closes without making one.

### Editor (`/dashboard/templates/<id>`)
1. Built like the Brand kit editor: the preview (a sample gallery wearing the template) in the middle, its toolbar starting with **←** (back to Templates), the name and a pencil that opens the Rename dialog, then the device switch, Reload, Open and the editor-column toggle. The open editor docks on the right (960px and wider); the parts rail is on the far right: **Cover** (`Panorama`), **Grid**, **Collection headings**, **Footer**. Colour is the cover's and the footer's background; fonts are in Collection headings.
2. One editor is always open, Cover to start; the preview scrolls to the part (`?part=cover|grid|headings|footer`). The editors are the gallery's (see Gallery: Design › Editors), with no Reset all. Changes save as you type. Galleries already on the template don't change until the template is picked for them again.
3. Not docked: ← and the name, then chips for the four parts above a full-width preview; a chip opens its editor as a bottom sheet. An unknown id, or a prebuilt or premium one, goes back to the home.

## Album designer

### Albums list

| Action | Result |
|---|---|
| Status tabs | Filter by All, Draft, In review, Approved or Sent to lab. A filter with no albums shows "No <status> albums" with **Show all albums**. |
| Click an album card | Opens the designer. |
| Card ⋯ (bottom sheet on phones) | Open designer; Duplicate (a draft copy titled "<title> (copy)", no comments; toast "<title> created"); Delete (asks first: "Its spreads and client comments are removed for good."; toast "<title> deleted"). |
| **New album** | Header button (desktop and tablet), the dashed card, or the `BottomCTA` on phones. Opens the New album dialog. |
| New album dialog | Gallery `Select` (with "N photos to design with", or a note when the gallery is empty), title (placeholder "<gallery> — Album"), Page size cards, Cover, Auto design switch and Spreads to start with. **Design album** (auto design on and photos) or **Create album** creates it, toasts "<title> designed — N spreads" / "<title> created" and opens the designer. |

### Designer

| Action | Result |
|---|---|
| ← in the header | Back to the albums list (the sidebar comes back). |
| Click the title | Renames it inline (Enter or click away saves, Esc cancels). |
| Drag a photo from the tray onto a frame | Places it (replacing what was there). The frame shows a ring and dims while dragged over. Mouse only. |
| Tap / click a frame | Picks it (ring). Tap it again to unpick. The hint reads "Frame picked — choose a photo, or press Delete to clear it". |
| Tap / click a tray photo | Fills the picked frame, or the spread's first empty frame. If neither exists: toast "Pick a frame to replace, or add a spread". |
| Drag a frame onto another frame | Swaps their photos. |
| Frame ✕ | Empties the frame. |
| ‹ › / a spread in the strip | Shows that spread (the picked frame is cleared). |
| **Add spread** (strip) | Adds an empty Pair spread at the end and shows it. Over 40 spreads: toast "Albums can have up to 40 spreads". |
| Layout | Switches the current spread's layout; photos that fit are kept in order, the rest are taken out. |
| Background | White, Stone or Black for the current spread. |
| Add after / Duplicate / Move left / Move right | Act on the current spread and show the result. |
| Delete spread | Removes it with toast "Spread N deleted" and **Undo**. Disabled with one spread. |
| Page size / Cover | Change the whole album; the spread reshapes to the new ratio. |
| **Auto design** (header from 960px; ⋯ below) | Asks "Auto design all N spreads? Your layouts and photo choices are replaced." then re-lays every spread from the gallery (toast "Album redesigned"). Comments stay on their spreads. |
| Photo tray: All photos / Unused | Shows every gallery photo, or only the ones not in the album. |
| **Send for review** (Draft) | Status In review; toast "Sent to <client> for review". The first time, two client comments arrive on spreads 2 and 4. |
| Comments tab | The current spread's comments. Resolve / Reopen a client comment; add your own note (Enter or **Add**, 280 characters). "Other spreads to check" jumps to spreads with open comments. |
| **Mark approved** (In review) | With open client comments: toast "Resolve N client comments first". Otherwise status Approved and the album locks (toast "Album approved"). |
| **Send to lab** (Approved) | With empty frames: toast "Fill N empty frames first". Otherwise asks "Send “<title>” to the lab? The album is locked once it’s sent." then status Sent to lab (toast "Sent to the lab"). |
| Any edit on a locked album | Nothing changes; toast "Approved — reopen the album to make changes" or "Sent to the lab — duplicate the album to make changes". A banner above the spread says the same. |
| ⋯ | Auto design (below 960px), Reopen for edits (In review or Approved → Draft, toast "Album is a draft again"), Duplicate album (opens the copy), Delete album (asks first, back to the list). |
| Status action hover (desktop) | While the move is blocked, the button's tooltip gives the reason: "Resolve N client comments first" (In review) or "Fill N empty frames first" (Approved). |
| Phones | The status action (Send for review / Mark approved / Send to lab) is the `BottomCTA`. Frames' ✕ are always visible, and the hint reads "Tap a frame, then a photo". |

## Email editor

### Library

| Action | Result |
|---|---|
| Type in "Describe the email…" | Ranks the templates as you type; the best get **Best match**, the rest that match follow, and the rest are hidden. The category tab resets to All and its counts follow the search. ✕ clears. No match: "No template matches that" with **Show all templates**. |
| Category tab | Filters to that category (Transactional, Automations, Communication, Promotional, Campaigns, Gallery migration). Hover shows what the category is for. |
| Click a template | Opens it in the editor. Nothing is saved until you change something. |
| **New blank email** / **Blank email** tile | Opens a blank email (header and footer). On phones **New blank email** is the `BottomCTA`. |
| Click the **Your emails** header | Closes or opens the saved emails (open to start; the count stays on the header). |
| Click one of Your emails | Opens it. ⋯ (bottom sheet on phones): **Open**, **Duplicate** (a copy named "… copy", toast "… copy created"), **Delete** (confirm: "Delete “…”? This can’t be undone.", toast "… deleted"). |

### Editor

| Action | Result |
|---|---|
| ← | Back to the library. The sidebar is hidden while editing, like inside a gallery. |
| Click the name | Renames the email in place: Enter or clicking away saves, Esc cancels, an empty name keeps the old one. |
| Desktop / Phone | Previews the email at 664px or 390px wide (docked only; narrower screens show the email at their own width). |
| Moon / sun | Switches this email between light and dark. |
| Edit anything | Saves as you type (the email appears under Your emails after its first edit; the address changes to its own id). Subject and Preheader count their limits (120 / 140). |
| Click a block in the preview | Selects it (outlined in the accent): the panel goes to Content, opens that block and scrolls to it; on narrower screens the sheet opens. Links in the preview don't navigate. |
| Block row grip (⠿, left of the row) | Press and drag up or down to reorder the blocks; the row lifts with a shadow and the preview follows. Only the grip drags, so the rest of the row still opens it and the list still scrolls on phones. |
| Block row | Opens or closes its form (one open at a time). ⋯: **Hide from email** / **Show in email**, **Move up**, **Move down**, **Duplicate**, **Delete**. |
| **Add block** | Menu of the 11 kinds. The new block goes after the open one (before the footer when none is open) and opens. |
| Rows (Details, Order lines) | **Add row** / **Add line**; ↑ ↓ reorder, ✕ removes. |
| Brand tab | Studio name, address, logo mark switch, accent `Swatches` (buttons, links, quote bar), Fonts and Button shape. Applies to every email at once, and to the library's thumbnails. |
| Illustration block | `Select` of the 19 drawings by name, Size (Small 240px, Medium 340px, Large 400px) and Backdrop (None, or Panel: a rounded `surface` behind it). The drawing follows the email's light / dark. |
| **Reset email** | Confirm "Reset this email to the template? Your changes to its content are lost.", then restores the subject, preheader and blocks (the brand is kept). Toast "Email reset". |
| **Export** | **Download HTML** (`<name>.html`, toast "HTML downloaded"), **Copy HTML** (toast "HTML copied", or "Couldn’t copy. Download it instead"), **Print or save as PDF** (opens the print dialog). |
| Panel toggle (docked) | Hides or shows the editor column; the preview takes the width. |
| Not docked | **Edit email** (`BottomCTA`) opens the sheet; **Preview** collapses it to a bar; ✕ or **Done** closes it. |

## Campaigns

### Home (`/dashboard/campaigns`)

| Action | Result |
|---|---|
| Campaigns / Automations tab | Switches the list (`?tab=automation`); each tab shows its count. Cards are ordered Live, Scheduled, Paused, Draft, Ended. |
| **New campaign** / **New automation** (header; a bottom bar on phones, the tab's own on top) | Opens the picker. A campaign starts from Valentine's Day, Mother's Day, Father's Day, Black Friday, Cyber Monday, Holiday gifts, Flash sale, News or scratch (each shows its next dates); an automation from one of five triggers. Picking one makes a **Draft** with its email, toasts "<name> created" and opens the editor. |
| Click a card | Opens the editor. |
| Card ⋯ | **Edit**, **Duplicate** (a draft "<name> copy", with its own copy of each email), **Pause** / **Resume** (not on drafts; pausing stops its banners and codes at once) and **Delete** (confirmed; the campaign's emails go too). |
| No campaigns / automations | A dashed empty state with the New button. |

### Editor (`/dashboard/campaigns/<id>`)

| Action | Result |
|---|---|
| Open | Docked (960px and wider): the preview, the Details editor and the parts rail. Narrower: the name, a row of part chips and a full-width preview; a part opens as a bottom sheet (peek to see the preview). The sidebar is hidden. |
| ← / the name | ← goes back to the list. The name renames on click (Enter or click away saves, Esc cancels). |
| Part (rail icon or chip) | Opens that editor (`?part=`). Opening Email, Gallery banner or Store banner also switches the preview to that channel. A green dot on a channel's icon means it's on. |
| Picking a channel part (Email / Gallery banner / Store banner) in the parts rail | Changes what the preview shows. Gallery and Store are the real pages with this campaign's banner on whatever its dates; a channel that's off shows "… is off" with **Turn on**. |
| Details › dates | Starts and Ends (pickers). Moving Start past End moves End; End before Start shows "Before the start". **One day only** sets End to Start (off: 6 days after). A line under shows "Starts in N days", "Ends today", "Ended N days ago". |
| Details › Runs when (automations) | Read-only: the trigger chosen in the picker (no switcher) and a summary of its reminders ("2 reminders: 1 hour, 3 hours after the cart was left"). Timing is set per reminder in Reminders. |
| Reminders (automations) | The Email part is titled **Reminders**. **Add a reminder** (up to 5) lands a step after the last (1 hour first; then +2 hours, or +1 day when in days). Each reminder is a collapsible card ("Reminder 2", aside "3 hours · COMEBACK10") with its own **Send it** stepper (0–90) and hours / days select (0 = right away; "3 hours after the cart was left" under it), template picker, **Edit in Email editor**, and **Add a discount** switch + coupon pick (off = a plain reminder). **Remove reminder** deletes its email too (asks first if it has one). |
| Audience | **A contact group** (Everyone, Clients, Guests, each with its count) or **Galleries** (tick one or more). Shows how many contacts the email goes to and where banners show. |
| Coupons › **Add a coupon** | Adds a coupon (up to 5), open; each coupon is a collapsible card (its code and "10% off" on the header, click to open or close; a lone coupon starts open, several start closed). Code: A–Z and 0–9, upper-cased as you type; "That code is already used" for a repeat. **Gives**, a dropdown (bottom sheet on phones): Percent off, Amount off or Free shipping, a value and an optional minimum order. Campaigns also have **Works on**, a dropdown (bottom sheet on phones): **Whole campaign** or **Specific dates** (From and To, within the campaign's dates; the To can't be before the From). Moving the campaign's dates pulls the coupon's days back inside. **Remove coupon** (in the card's footer) removes it and clears it from the channels that showed it. |
| Email › **Send emails** | On / off. **Add an email** adds a collapsible card (up to 5, then "Up to 5 emails"; **Remove email** in its footer, confirmed when it has a saved email, which is deleted too). Each card (title: the email's name, aside: its coupon code or "No coupon"): with no email yet, pick a template; with one, its name and subject, **Edit in Email editor** (opens `/dashboard/emails/<id>`) and **Use another template** (confirmed: replaces it). Campaigns: **Send on** (empty = the first day). With several emails **Show in preview** shows that one; picking a template or adding an email shows it too. **Attach a coupon** switch (needs a coupon in Coupons, else toasts "Add a coupon in Coupons first"): on picks the first coupon and puts its code in the email (a coupon block is added above the footer if there's none, and its note names the coupon's days); a **Coupon** select then switches which one. Off removes that email's coupon blocks, so a promotional or reminder email goes out with no code. Changing a coupon's code or days updates the email that carries it. |
| Gallery banner / Store banner | A **Show in …** switch, then Type (gallery: Top strip, Card in the grid, Welcome pop-up; store: Top strip, Home banner), Colour, the card's "after N photos" (4–60, steps of 4), Headline, Details, Button text, where the button goes and the Coupon. The preview updates as you type. A banner with no headline isn't shown. **Reset words** restores the preset's or trigger's words. |
| **Start campaign** / **Turn on** | Checks it can run. If something's missing: toasts the first problem ("Pick an email", "The end date has passed"…) and opens the part that fixes it. Otherwise it goes live or is scheduled (toast: "<name> is scheduled for May 3 – 10" / "is live" / "is on"). |
| **Pause** / **Resume** | Stops or restarts the banners and codes. The tag reads Paused. |

## Contacts

| Action | Result |
|---|---|
| Open Contacts with no contacts | A full-height upload zone: drag a CSV onto it, **Download template** or **Browse files**. Under it, "Clients you add to a gallery’s approved list show up here too. Leads from your forms are in CRM → Leads." ("CRM → Leads" opens Leads) and **Add a contact** (desktop and tablet; on phones **New contact** is the `BottomCTA`). |
| **Download template** | Saves `contacts-template.csv`: headers `Contact Type*, Name*, Email*, Phone Number*, Company` and one example row. |
| Drop a file on the zone, or **Browse files** | Opens Import contacts on the review step for that file. Only `.csv` is offered in the file picker. |
| **Import contacts** | Header button (desktop and tablet) or the `BottomCTA` on phones (under **New contact**). Opens the dialog with the upload zone. |
| "What goes in the file?" | Shows the columns and what goes in each, and that rows already in Contacts are skipped. "Hide format" closes it. |
| Import: review | "N contacts ready to import" with "1 client · 2 guests · …", and "N rows skipped" listing each row number, name and reason. **Change file** goes back to the zone. **Import N contacts** adds them, toasts "N contacts imported" and closes; it's disabled when nothing is ready. |
| Import: file can't be used | A red message instead of the review: Excel workbook ("This is an Excel workbook. In Excel, choose File → Save As → CSV, then upload the CSV."), not a CSV, over 2 MB, empty, missing a required column ("Missing Email column. Use the template’s headers in the first row."), no rows, or over 2,000 rows. |
| **New contact** | Header button, or the `BottomCTA` on phones. Opens Add contact: Contact type (`Select`; a bottom sheet on phones), Name, Email, Phone number, Company (optional). **Add contact** checks every field; errors show under each ("Enter a name", "Enter a valid email", "Already in your contacts", "Enter a valid phone number"). A typed email or phone shows its error straight away. With at least one gallery, the dialog then moves to **Add to a gallery** (see below); with none it closes with toast "<name> added". |
| Add to a gallery (after Add contact) | "<name> is saved. Pick the galleries they belong to, or skip and do it later from their ⋯ menu." and a list of galleries (newest first), each a checkbox row. **Add to gallery** / **Add to N galleries** (disabled until one is ticked) attaches them: toast "<name> added to <gallery>" or "<name> added to N galleries". **Skip**, ✕, Esc or the backdrop close it: toast "<name> added". On phones it's a bottom sheet with the buttons stacked full width, Add on top. |
| Search | Filters by name, email or company as you type; ✕ clears. No match: "No contacts match “…”" with **Clear filters**. |
| **Added** / **Gallery** / **Source** | Each narrows the list (a popover; a bottom sheet on phones) and is written into the URL, so reloading or sharing the address keeps the view. Tab counts follow. **Clear filters** (shown while any filter or search is set) resets them and the search, keeping the tab. Nothing matching: "No contacts match these filters", "Try a wider date range, another gallery or any source." with **Clear filters**. |
| Source → one form | Shows everyone who answered that form, including people who were already contacts before they sent it. |
| **Export CSV** | Saves what's shown (type, search and filters applied) as a CSV: `contacts.csv`, or the tab's name (`leads.csv`), plus the form's name when filtered to one form, which also adds a column per form field with each person's latest answer. Toast "N contacts exported". Disabled when the list is empty. |
| Type tabs | All / Clients / Guests / Vendors with counts. Leads aren't here: they're on CRM → Leads. An empty type shows "No guests yet" with **Show all contacts**. An old link to the Leads tab (`?type=lead`) opens CRM → Leads with its other filters. |
| Click a name (table), or a row (phones) | Opens Edit contact. Someone who has sent forms also shows "N form responses" with each form, date and answer. |
| Change the email in Edit to one another contact has | "Already in your contacts" under the field; **Save** does nothing until it's changed. |
| Row ⋯ (bottom sheet on phones) | **Edit** (Edit contact, **Save**, toast "Contact saved"; a gallery contact also shows "On the approved list of … Changes here don’t change who can open that gallery."); **Add to gallery** (only when there's a gallery: the same gallery list, starting with the ones they're attached to; approved-list galleries are ticked, disabled, with "On this gallery’s approved list"; **Save** is disabled until something changes; toast "<name> added to <gallery>" when one gallery was added, else "Galleries saved"); **Mark as client** (Leads only: the type becomes Client, toast "<name> is now a client, in Contacts"; they leave Leads for Contacts and keep their responses); **Email** (opens the mail app); **Delete** (asks "Delete <name>? This can’t be undone.", or "Delete <name> and their N form responses? …" when they've sent forms; the responses go too) or, for someone on a gallery's list, **Remove from contacts** (asks "Remove <name> from Contacts? They stay on the approved list of <galleries>."). Toast "<name> removed". |
| Gallery note in a row | Opens the first gallery (attached galleries come first). Hover shows every gallery's name. |
| Add someone to a gallery's approved list (Settings) | They appear in Contacts as that role, with the gallery shown in their row. |
| A form comes in from a new email | A new contact of type **Lead**, on CRM → Leads (not Contacts), with the form's name and date under their name. |
| A form comes in from an email already in Contacts or Leads (any case or spacing) | No new contact. The response is added to theirs; their type stays; only an empty name, phone or company is filled in from the form. A gallery contact is saved with their gallery role. A removed (hidden) gallery contact comes back. |

## Leads (CRM)

The same list as Contacts (search, Added / Gallery / Source filters, Export CSV, row ⋯), showing only contacts of type Lead.

| Action | Result |
|---|---|
| Open **Leads** with none | "No leads yet", "Share a lead form’s link or embed it on your website. Everyone new who sends it shows up here." with **Go to lead forms** (**Make a lead form** when there are none). **New lead** stays in the header (the `BottomCTA` on phones). |
| **New lead** | Opens Add contact with Contact type set to Lead. There's no import here; a CSV row typed Lead, imported on Contacts, lands here. |
| Search / filters | As on Contacts, with "lead" in the copy ("No leads match “…”", "N leads"). **Export CSV** saves `leads.csv` (or `leads-<form-name>.csv`), toast "N leads exported". |
| Row ⋯ → **Mark as client** | Toast "<name> is now a client, in Contacts"; the row leaves Leads and shows on Contacts under Clients. Changing the type in Edit does the same. |

## Lead forms (CRM)

| Action | Result |
|---|---|
| Open **Lead forms** with none | "No forms yet" with **New form** (on phones **New form** is the `BottomCTA`). |
| **New form** | Makes "Enquiry form" ("Enquiry form 2", … if taken) with Name, Email, Phone number, Event date, Location, Budget and Message, and opens the builder. |
| Click a form, or ⋯ → **Edit** | Opens the builder. |
| Responses link, or ⋯ → **View leads** | Opens CRM → Leads filtered to that form (`?source=form:<id>`). |
| ⋯ → **Share** / **Open form** / **Duplicate** | Share dialog; the public form in a new tab; a copy named "<name> copy" (toast "<name> copy made"). |
| Open **Lead forms** the first time | Website enquiry is already there, tagged **On website** and **On portfolio** (each tag follows whichever form that page shows, and goes when its form is off or, for the website, Contact is hidden). |
| ⋯ → **Delete** | Asks "Delete <name>? Its link and embeds stop working. The leads it brought in stay in Leads." and, for a form in use, adds "Your website’s Contact section shows it: …", "Your portfolio’s Contact footer shows it: …" or "Your website’s Contact section and your portfolio’s Contact footer show it: visitors will see an email button instead until you choose another form." Toast "<name> deleted". Its responses stay on the contacts. |
| Builder: "website’s Contact section" / "portfolio’s Contact footer" links | Only on a form that page shows. Open the Website tab on that page with its Contact editor open (`?part=contact`, `?page=portfolio&part=contact`). |
| Builder: title | Click to rename in place (Enter or click away saves, Esc cancels). |
| Builder: Heading, Intro, Button, Thank-you message | Save as you type (with character counters); the preview follows. |
| Builder: click a field | Opens its settings under it (another click closes): Label (empty goes back to the default on blur), Placeholder, Options (dropdowns, one per line; "Add at least one option" when empty), Required. |
| Builder: field switch | Hides or shows the field on the form; a hidden field stays in the list, dimmed, tagged Hidden, and keeps its settings. Name and Email show a lock (tooltip "Always on") instead. |
| Builder: field ⋯ | **Move up** / **Move down** (disabled at the ends), **Remove field** (toast "<label> removed" with **Undo**, which puts it back where it was). Name and Email can't be removed. |
| Builder: **Add field** | A menu (bottom sheet on phones) of the detail fields not on the form yet, then Short answer, Paragraph, Dropdown and Date; the new field goes to the end with its settings open. Disabled at 20 fields. |
| Builder: Edit / Preview tabs (below 1024px) | Switch between the editor and the form preview. From 1024px both show side by side. |
| Preview: **Send enquiry** | Checks the fields and shows the thank-you; nothing is saved. **Send another** resets it. |
| **Share** (builder header, or the `BottomCTA` on phones) | Opens Share with both on one screen: the form link (⧉ or **Copy link** copies it, toast "Link copied"; **Open form** opens it) and, under it, the embed code (**Copy code** beside its label, toast "Embed code copied"). Focusing either box selects its text. |
| Public form `/f/<id>`: **Send** with problems | Each field shows its error ("Enter your name", "Enter your email", "Enter a valid email", "Enter a valid phone number", "Enter an answer", "Choose one"); errors update as they're fixed. |
| Public form: a good send | The thank-you message with **Send another**; the person is matched to or made into a contact (above). |
| Public form for a deleted or unknown form | "This form isn’t available" and "It may have been removed. Get in touch with the photographer another way." |
| Embedded form | Shows just the form; the iframe grows and shrinks with it (errors, thank-you). |

## Store: catalogs

| Action | Result |
|---|---|
| Grid / Table switch | Swaps the list between cards and a table. Remembered per browser (`store-v3:dash-catalogs-view`); Grid by default. |
| Filter (funnel) | Menu (a bottom sheet on phones) titled "Filter by fulfilment": **All catalogs**, **Self-fulfilled**, **Lab-fulfilled**; the current one has a ✓. While filtered the funnel stays highlighted with a dot. Not remembered. |
| Search (magnifier) | Opens a "Search catalogs" pill (focused) that filters by name as you type. ✕ or Esc clears and closes it; leaving it empty closes it. The count on the right ("3 catalogs", tablet and up) follows the filter and search. |
| No matches | "No catalogs match “<text>”" / "Search looks at catalog names." (or "No catalogs here" / "None of your catalogs is <filter>." for a filter alone) with **Show all catalogs**, which clears both. The dashed New catalog card is hidden while filtering. |
| Click a catalog card, or a row's mark or name | Opens it. |
| Card or row ⋮ | Edit catalog, Rename (dialog), Duplicate (a **Duplicate catalog** dialog with only the name, "<name> copy", and the note "A copy of <name>: its products, packages, prices and fulfilment (…)"; **Duplicate** creates and opens it), Preview store (new tab, `/store?catalog=<id>`), Delete. |
| Delete | Asks first, saying how many galleries move to the Main catalog. Disabled for the Main catalog. |
| **New catalog** | On phones it's the bar fixed to the bottom of the screen and the dashed New catalog card (Grid only) is hidden. Dialog: **Name*** (placeholder "Ex. Wedding catalog", focused on open), **Who fulfils the order*** (`Select`: Lab, the default, or Self), then for Lab **Choose lab*** (WHCC or N-Photos) and **Set markup on lab cost*** (placeholder "Ex. 25", % inside the field; digits only, up to 500, above that the field shows "Up to 500%"); for Self **Start with*** (**Pre-configured products**, the default, with every product and package switched on, or **Start from scratch**; copying a catalog is Duplicate in its ⋮ menu) and, for Pre-configured products, **Set markup on suggested prices*** (up to 200%). Start from scratch asks for no markup. On phones each select opens a bottom sheet. Footer: **Cancel** (secondary) and **Create**, disabled until the name and any markup shown are filled; Enter submits. Create toasts and opens it. A catalog started from scratch opens on one empty state in place of the Products / Packages switch, category chips and lists: Storefront icon, "Add your first product" / "This catalog starts from scratch. Make a product, set its sizes and prices, then switch it on to sell it. Packages come once you have products to bundle." with **New product** (on phones New product is the `BottomCTA` instead). Once it has a product the normal views show; its packages start as "No packages yet", and a new package with no products to put in it starts empty (hidden). |

## Store: one catalog

### Header
- **‹ Catalogs** goes back.
- Click the name to rename it inline: Enter or clicking away saves (and toasts), Esc cancels, empty keeps the old name.
- The header is the catalog name only, with no eyebrow or description. When several galleries sell from the catalog, chips under it link to each.
- **Fulfilment panel** (under the header, the top of the summary card, above a hairline and the stats): an icon, "Fulfilled by N-Photos" / "Self-fulfilled" and a line on who prints and ships. On a lab catalog **Markup 100% · Edit** (full width on phones) opens the **Markup** dialog: the same slider and example, a note when some prices were set by hand ("3 prices you set yourself stay as they are…"), Cancel / **Save markup** (disabled until it changes), which toasts "Markup set to 120%". A self-fulfilled catalog (not a blank one) has **Markup 0% · Edit** too; its line reads "You print and deliver orders. Prices start at the store’s suggested prices; add a markup or set your own on any product." (with a markup: "…suggested prices + 20%; set your own on any product."). Its dialog's slider is **Markup on suggested prices**, 0–200% in 5% steps, with the example "8 × 10" Fine Art Print: suggested at $18, your client pays $22." and the note "Applies to every printed product’s sizes and add-ons. Digital downloads and products you made yourself keep their prices." Saving reprices the list straight away. A blank catalog (only the photographer's own products) has no markup button and reads "You print and deliver orders, and set every price." On a lab-fulfilled catalog there's no New product (button, bottom bar or empty-state action); an empty category says "No products in this category" / "<Lab> doesn’t make anything for this category."
- **Store home page switch** (the row under the fulfilment panel; off by default): turning it on saves at once and toasts "Store home page on — Buy prints opens it"; the line becomes "Buy prints opens your store’s home page first. Change its words with Edit store page." Turning it off toasts "Store home page off — Buy prints opens Shop all" and reads "Buy prints takes clients straight to Shop all. Turn on to open with your store’s home page." While off, **Preview store** opens Shop all too.
- **Edit store page** (outline, ✎) opens the catalog's store page editor (`/dashboard/store/:catalogId/page`, see *Store page screen*). **Preview store** opens the print store using this catalog in a new tab. On phones both are full width, stacked. **Reset** (once edited) asks first and resets catalog products and delivered packages; products and packages you built are kept.

### Lists
- The **Products / Packages** switch changes the list (`?view=packages` in the URL, replacing the history entry, so Back from a package returns to Packages; an old `?view=quick-buy` link opens Products). A **New product** or **New package** button sits on the right. On phones it's the bar fixed to the bottom of the screen instead. The new view's content fades and rises in (0.3s); the old one goes at once. Live switches appear in their state, without sliding, when a list first shows.
- The **Table / Grid** toggle (two icons beside the switch) changes the layout; the choice is remembered in this browser.
- **New product** adds a hidden product to the category being shown (Wall Art under All), opens its full-screen editor and toasts "Product added — it stays hidden until you switch it on". An empty category shows the same action.
- Products you made are tagged **Yours**; their thumbnail is their cover image when they have one.
- **Reorder** (outline button at the end of the category tab row) opens **Reorder categories**: drag a row by its ⋮⋮ handle (mouse or touch); the numbers update as you drag. **Save order** (disabled until the order changes) saves, closes and toasts "Category order saved"; the chips, the store's menu, footer and Shop tabs, and the gallery's Buy panel tabs for galleries on this catalog, follow straight away. **Cancel**, ✕, Esc or tapping outside drops the change. On phones it's a bottom sheet with Save order over Cancel, full width.
- **Category tabs** filter products; the underline slides to the tab tapped. A tab with a ⚡ is in quick buy (hover says "In quick buy"). Reordering only works under **All**, and the hint under the tabs says so ("Showing one category. Choose All to reorder."; in Grid: "Hold the handle at the top left of a card and drag to reorder — clients see them in this order.").
- **Reorder (Table):** drag a row by its ⋮⋮ handle (mouse or touch). The rest of the row stays clickable and scrollable. The new order is the client's shop order and saves straight away.
- **Reorder (Grid):** hovering a card shows a round ⋮⋮ handle at its top left (always shown on touch screens). Press and hold it, then drag: the card lifts (scale 1.03, shadow) and follows the pointer, and the other cards slide out of the way as it passes over them (0.35s). Releasing drops it into the slot and saves the order; **Esc** while dragging puts everything back. Clicking the handle without dragging doesn't open the card.
- **Visibility switch** on a row: hides or shows the product or package immediately and toasts ("Framed Print hidden from the store").
- **Quick buy** (Products only). The hint under the tabs ends "Tap ⚡ to list a product in the gallery’s Buy panel." Beside it, the **Quick buy** switch (on by default), then "3 of 5 quick buy categories · Default" (hovering explains the Buy panel follows the store's category order) and, once changed, a ghost **Use default** that restores the default list and toasts "Quick buy back to the default". A category chip that's in quick buy shows a small filled lightning after its name.
  - **Lightning toggle** (the Quick buy column in the table from 768px; in the grid, beside the Live switch on every card): click to add the product to the gallery's Buy panel, toasting "Canvas added to quick buy"; it fills dark. Click again to take it out ("Canvas removed from quick buy"). Its category joins the panel when it isn't on, and leaves when its last listed product goes. Changes save straight away.
  - **At the limit** (5 categories on), the toggle on a product whose category isn't on is disabled; hovering shows "Quick buy holds up to 5 categories. Turn off a product in another category to add Desk & Gifts."
  - Products made from more than one photo show "—" in the column (tooltip "Needs more than one photo, so it can’t be in quick buy") and no toggle on their card.
  - A product that's on but hidden keeps its filled toggle, with the tooltip "In quick buy, but hidden from the store, so clients don’t see it".
  - **Quick buy switch off:** toasts "Quick buy off — the Buy panel lists every one-photo product". The line reads "Quick buy off · Buy panel lists every one-photo product" (hovering explains that clients see every one-photo product in store order), the hint drops its "Tap ⚡" sentence, **Use default** hides, chips lose their lightning, and every product shows "—" in the Quick buy column (tooltip "Quick buy is off: the Buy panel lists every product made from one photo"), with no toggle on cards and no ⚡ tag on phones. Switching it back on toasts "Quick buy on — the Buy panel lists the products you pick" and brings the earlier pick back. Saves straight away.
  - On phones the column is hidden: a product that's on shows a dark **⚡ Quick buy** tag by its name, and the card keeps its toggle. The product editor's **Quick buy** switch is the other way in.
  - The Buy panel shows the categories in the store's category order, so **Reorder** changes both.
- **Click a row or card** to open its editor as its own full-screen page (`/dashboard/store/:catalogId/products/:id` or `…/packages/:id`); the sidebar hides, like inside a gallery.

### Product and package screens
- **Back** ("‹ <catalog name>", top left) returns to the list. With unsaved changes it asks first: "Leave without saving? Your changes to <name> will be lost." Cancel stays.
- **Live preview.** From 960px the store's real product page (packages: the package page) fills the screen, with the settings panel on the right. Every keystroke, switch and price change shows in it straight away, before saving. The device switch shows it at Desktop (1280px), Tablet (820px) or Phone (390px) width, scaled to fit. Choosing a tab scrolls the page to that part: **Sizes** / **Files** / **Options** go to the size and option pickers, the others to the top. Inside the preview the size and option pickers and the In room / Detail / Photo views work like in the store. Links and the main button ("Choose photos from gallery") do nothing, so the preview stays on the page. The preview has no toolbar of its own: the device switch, reload (⟳), Open (↗) and the panel toggle sit in the left half of the editor's header bar; Reset, Dismiss and Save sit in the right half, over the settings panel. Hiding the panel keeps Reset and Save in the bar, at the right end. The panel toggle hides or shows the settings panel. Open shows the saved page in a new tab, and reload reloads the preview.
- **Below 960px**, **Edit / Preview** in the header switches between the form and the same live preview. In Preview the header also shows reload and Open (and the device switch from 768px); on phones the preview is at the screen's own width with no preview controls.
- Tabs sit at the top of the settings panel (below 960px, on a bar that sticks while the form scrolls); switching crossfades the form.
- Every edit is a draft. From 640px, **Save** sits in the header and is disabled until something changes. With the first change, "Unsaved changes" (from 1024px) and **Dismiss** (back to the saved values) slide in beside it. **Save** writes the draft to the catalog, so it goes live, and toasts "<name> saved". **⌘S / Ctrl+S** saves too. On phones Save is the bar fixed to the bottom: "Unsaved changes", Save over Dismiss, full width.
- A product switched off with **Show in the store** still shows in the preview; the header status reads "Hidden from the store". A package with nothing in it shows "Add a product to this package to see its page. Empty packages stay hidden from clients."
- **Reset product / Reset package** (header; an ↺ icon below 960px) resets the draft; Save to keep it.
- Closing or reloading the tab with unsaved changes asks first.
- **Delete product / Delete package** asks, deletes straight away (not a draft) and goes back to the list.
- **Reset store** (shown once anything has changed) asks first, then resets every product and package.

### Store page screen
- Same shell and behaviour as the product screens: Back ("‹ <catalog name>") asks "Leave without saving? Your changes to the store page will be lost." when there are unsaved changes; the live preview is the store's home page; Edit / Preview below 960px; Save / Dismiss / ⌘S, and the bottom Save bar on phones. Save toasts "Store page saved".
- Tabs: **First fold**, **Sections**, **FAQ**. First fold scrolls the preview to the top and FAQ to the FAQ; on Sections, focusing or pressing any field in a section scrolls the preview to that section (a hidden section leaves the preview where it is).
- Text fields count characters against their limit. Clearing a field shows the delivered words as its placeholder and the preview uses them ("Empty uses the original headline"). The Eyebrow can be left empty: the preview then shows no eyebrow.
- **Order** (top of Sections): one row per section below the hero: position, name, and its heading (or "Hidden", with the row at 60% opacity). ↑ / ↓ move it one place (disabled at the ends) and scroll the preview to it; the preview reorders straight away. The section cards below follow the same order. The FAQ is in the list; its fields stay on the FAQ tab.
- **Second button** has its switch beside the label: off dims the field and removes the button from the preview. **Show on the page** off dims that section's fields and removes the section from the preview.
- **Images** (First fold): one card per picture (Left, Top right, Bottom right). **Photo / Product** switches what it shows; the first change starts from what the slot shows now. Photo: **Change photo** opens a 4-column grid of the gallery's photos (24 at a time, **Show more**); picking one closes the grid. **Upload** opens the file picker; the image is resized and toasts "Photo uploaded" ("Couldn’t read <file>" if it isn't an image; "No room for this photo — remove some product images first" when the store's storage budget is full). Product: a **Product** select (a bottom sheet on phones) of products on sale, then **Photo in it** opens the same grid for the photo in the mockup, and **Product’s own photo** (once one is picked) clears it. **Use default** (top right of a changed card) puts the delivered picture back. The 64px thumbnail and the preview follow straight away.
- **FAQ questions:** each is a card with ↑ / ↓ (disabled at the ends) and 🗑 (removes it straight away in the draft). **Add question** (outline, full width on phones) adds an empty one at the end; disabled at 8. With none, "No questions, so the FAQ section is hidden." The first question shows open in the store.
- **Reset page** (header, shown once the catalog has custom settings; ↺ icon below 960px) puts the delivered words, images, switches, questions and section order back in the draft and toasts "Store page reset"; Save to keep it.

### Product editor
- The panel is titled **Customize Product**, with four tabs: Details, Description, Options, Pricing (digital products have no Pricing tab). Options decides what's sold; Pricing decides what it costs. Opening Pricing scrolls the preview to the options, like Options.
- **Description:** Description, Highlight (**+ Add a highlight** adds a line, up to 6, then disables; the ✕ inside a line removes it), Care and Shipping, all part of the draft until Save; clearing a text field returns to the catalog's own words. Care and Shipping each have a switch beside their name: switching it off hides the field and the live preview drops that section (Care / Shipping & production) straight away; switching it on brings the field back with its text. Opening the tab scrolls the preview to the Details section and opens all of it (Details, Shipping & production, Care) so each keystroke shows; leaving the tab closes them again. On a lab-fulfilled catalog the tab shows the lab's text, read-only, under the lock note.
- **Details:** the Show on store switch (no status line under it), then the **Quick buy** switch (lists the product in the gallery's Buy panel, same rules as the list's toggle; part of the draft until Save). Its note reads "Lists it when a client taps Buy on a photo in the gallery.", or "Only products made from one photo can be in quick buy." (switch off and disabled), the 5-category limit message, "Hidden from the store, so clients don’t see it in the Buy panel.", or, while the catalog's Quick buy is off, "Quick buy is off for this catalog, so the Buy panel lists every product made from one photo. Turn it on above the catalog’s product list." (switch disabled). Then Name, Tagline and Badge (empty name or tagline means the original; an empty badge means no badge). Each field counts characters inside its box ("12/32"). Packages under About this product shows the first package and "+2"; hover shows them all. If the product is hidden but sits in a package, an amber note names the packages.
- **Options** (sizes first, then each option, then Your options):
  - Each size and choice has an offered switch, and no price (prices are on Pricing). A switched-off row dims and reads "Not offered"; it drops off the Pricing tab. A lab-fulfilled catalog has no Add a size, Add a choice or Add an option.
  - Switching off the last offered choice of an option is blocked, with a toast.
  - **+ Add a size** (outline button, full width) adds a row under "Custom sizes (in)", inside the sizes card: width × height fields, starting 4" bigger than the last size at 1.4× its price (its combinations are priced on Pricing); 🗑 removes it. Disabled at 10 sizes in all, with "Up to 10 sizes per product."
  - **+ Add a choice** (full-width outline button at the bottom of each option's card) adds an empty row under "Custom <option name>" in the same card: a colour disc (swatch options, starting at a random colour; opens the system colour picker), name (it adds nothing to the starting price; price its combinations on Pricing), a note under it (card options) and 🗑. Disabled at 8 choices in the option. While a row has no name it isn't in the store, and "Choices without a name aren’t shown" shows in amber.
  - **Your options** (Options tab, last): **+ Add Option** adds a card with two empty choices, up to 4 (then disables, with "Up to 4 options of your own."), behaving exactly like a custom product's option card (see Your own product editor → Options).
  - A choice added to Mat or Border gets a **"<name>: in the picture"** select under it (No mat / White mat / Cream mat / Black mat; Finish: Matte / Satin / Gloss). A choice added to Frame, Edge or Cover paints with its colour disc. Picking it in the live preview updates the mockup straight away.
  - Everything added shows in the live preview as you type and goes live on Save. **Reset product** removes it.
- **Pricing** tab (printed products): only **Variant prices**, no mode switch. Size chips (one per offered size, when there are options besides size; the count is how many of its combinations have their own price) pick which size's combinations are listed; a size-only product lists its sizes. Above the list, **Same price for all 8 × 10"** (follows the chip; "all combinations" with one size): type a price and **Apply** (disabled while empty) sets every listed combination to it, toasts "8 × 10": 16 combinations at $90" and empties the field; switching size chips empties it too. Each row is the other choices ("Matte · Walnut") and a price field showing its starting price. Typing a price sets that combination's own price (the field's border darkens and "was $77 ↺" appears, a link that underlines on hover and names itself "Back to the starting price" in a tooltip; clicking it, or clearing the field and leaving it, goes back). The footer reads "3 of 64 combinations have their own price." (or "64 combinations, all at their starting price.") and, once any are set, **Reset prices** (outline, full width on phones) clears them with the toast "Prices reset". Over 200 combinations only the amber note shows. All part of the draft until Save; the live preview's prices follow as you type.
- **Digital Download → Options → Files:** one bordered row per file version: a resolution `Select` (Original resolution or a px long edge; a bottom sheet on phones), a price field, ✕ (disabled on the last file) and a **Watermark** checkbox. Changes go to the store and galleries on Save. **Add a file** (outline, full width on phones; disabled at 8) adds the next resolution not yet used without a watermark, at the lowest current price (if every one is used, a watermarked 1,200px). Two rows with the same resolution and watermark show "Same as another file" in amber. **Reset product** restores the three default files.
  - **Sell the whole gallery in this file** (checkbox under Watermark): ticking it shows **Whole-gallery price** (suggests 10× the per-photo price if empty) and the **Discount** slider (0–40%, arrow keys step 1%, "None" at 0). The line below updates as you drag: "Clients pay $119 ~~$149~~ · save $30 for every photo, including ones added later". Unticking keeps the price for next time. As the price, discount or per-photo price changes, an amber warning appears under that line when the sale price would take over an order of 3 photos or fewer (`RISKY_PHOTOS`): "Cheaper than one photo ($9): buying any single photo will get the whole gallery for $5 instead." / "Clients buying just 3 photos would get the whole gallery for $25 instead of paying $27." It disappears once the price is above 3 photos' worth; it never blocks.
- **Whole Gallery Download → Options → Files:** read-only rows of the versions it sells (label, note, "20% off", sale price with the full price struck through). Edit them in Digital Download → Files. Switching Digital Download off in the store stops every gallery on this catalog selling files (Quick buy stops listing them).
- **Reset product** restores the catalog values and toasts.

### Your own product editor
- **Details:** the Show on store switch toasts ("Wooden Photo Block is in the store"). The **Quick buy** switch under it works like the product editor's. Name, Tagline, Badge and a Category select (a bottom sheet on phones) are part of the draft until Save. **Description** works like the product editor's; an empty Care or Shipping, or one switched off, leaves that section off the page. An empty name shows a red note and the store calls it "Untitled product".
- **Delete product** asks first (mentioning packages when it's in any; an amber note above names them), closes the editor and toasts.
- **Images:** **Add images** opens the file picker (several at once). Each is resized and added, with a toast ("2 images added"). Picking more than fit adds what fits and says so; going past the storage budget stops with "No room for more images — remove some from your products first". On a tile: ★ makes it the cover (toast), ← → move it, ✕ removes it. **Look** changes the mockup beside it straight away.
- **Options → How photos work / Sizes** (top of the Options tab): changing How photos work shows its own fields (photos per set; or photos included and most photos). Count and inch fields take whole numbers and snap into range when you leave them (Enter leaves too). **Add a size** adds one 4" bigger each way at 1.4× the last price, up to 10 (then disables, with "Up to 10 sizes per product."). A size's 🗑 removes it; the last size's 🗑 is disabled, with "A product needs at least one size."
- **Options** has no prices. **Pricing** tab (fifth): for a book, **Each extra photo**; then Variant prices, as in the product editor; saves as it's typed, like the rest of this editor. A new size starts at 1.4× the last one's price.
- **Options → Options** (under Sizes): **+ Add Option** adds one with two empty choices, up to 4. The ✕ inside the option-name field removes the option. Changing **Style** keeps the choices and adds a colour or note field (new swatches get a random colour); leaving Colour swatches turns a colour **Picture** back to No change. **Picture** (beside Style, in two columns at every width; a bottom sheet on phones) picks what the option changes in the mockup. Picking the frame / edge / cover colour switches the option to Colour swatches. Picking mat, tone or sheen adds a **"<name>: in the picture"** select under every choice, set to the first look (No mat / Colour / Matte) unless the choice already had one that fits. While it's on No change, the card says "The product picture stays the same whichever choice the client picks". Clicking a colour disc opens the system colour picker. **+ Add a choice** adds one, up to 8 (full width on phones); a choice's 🗑 removes it, except the option's last one. Until a choice has a name, the card says "Name a choice to show it".
- There's no Reset: the footer only has **Done**.

### Package editor
- One panel, no tabs, in this order: the Show in the store and Most popular switches, Name and Tagline, **Price**, then **In this package** (the contents, with ⚠ on any product hidden from the store).
- **Packages you built** (tagged "Yours" in the list):
  - **New package** adds one with a single item (the first product on, at its smallest size), opens it and toasts.
  - Name and Tagline are its own (no original to fall back to).
  - **In this package** is editable. Each line has a Product select (catalog products and your own, in shop order; hidden ones are marked), a ✕, a Size select, a −/+ quantity (1–50; books show "1 book") and the line's price. Changing the product resets the size to its first. **Add a product** adds a line, up to 6.
  - With no lines, the package is tagged "Empty" and hidden from the store.
  - **Delete package** (at the bottom of the panel) asks first, closes the editor and toasts.
- **Price:** a **Discount / Set price** toggle, then live figures for Separately, Package and Client saves.
  - **Discount** (the default): the Package discount slider (0–40%). The package price is rounded to $5 and follows the product prices.
  - **Set price**: switching to it starts the Package price field at the current price; the hint reads "$X if bought separately". The price stays fixed when product prices change. Emptying the field and leaving it sets $0. A price above the separate total shows ⚠ "More than buying separately, so clients pay $X" and the store charges the separate total.
  - Switching back to Discount drops the set price and uses the slider's discount again.
  - In the package list, a set-price package's Discount column (and its Grid card) reads "Set price".
- **Reset package** restores the catalog values.

## Store: orders

| Action | Result |
|---|---|
| Sidebar: Store › Orders | Opens `/dashboard/store/orders` on the All tab. The phone top bar reads "Orders". |
| Scroll the list | The status tabs stay pinned to the top (under the top bar on phones) on a blurred band; the cards and table scroll under them. The Account page's Profile / Store / Billing tabs do the same. |
| Click a status tab | Shows only those orders (the URL becomes `?status=pending` etc.; All clears it) and collapses "Show all". Counts are on every tab. An empty tab says "No pending orders" with "Orders waiting for your approval or for a cash payment show here." (or "Orders show here as clients place them."). |
| Click a row or its order ID | Opens the order. ← Orders goes back to the same tab. |
| Show all N / Show fewer | Shows every order in the tab, or the first 15 again. |
| Order: Download (confirmed) | Downloads that item's photo; the toast names the file and the product. **Download all** in the Items header downloads every photo in the order, one after another. |
| Order: Adjust crop (pending prints) | Opens the crop editor on that print. Drag to reposition; scroll, pinch or the Zoom slider zooms (100–300%); the quality tag and DPI update as you go. **Reset** goes back to the centred crop. Size, finish and orientation can't change. **Save crop** saves it (toast "Crop saved for Fine Art Print") and the item shows "Crop adjusted"; Cancel, ✕, Esc or the scrim close without saving. Files have no crop action. |
| Approve order (pending, online) / Mark as paid (pending, cash) | Confirms the order straight away (toast "#XXXXXXXX approved. $205.27 charged" / "#XXXXXXXX marked paid"). Items move to In production (files to Delivered), downloads and Resend unlock, and the order counts toward revenue. On phones these sit in the bottom bar. |
| Cancel order (pending) | Asks "Cancel order #XXXXXXXX? <email> won’t be charged, and we’ll email them that it was cancelled." Then the order and its items show Cancelled (toast). |
| Resend download link | Confirmed orders with files: records the time as Last sent; toast "Download link sent to <email>". Disabled otherwise, with why ("The link is sent when the order is confirmed." / "This order wasn’t charged, so there’s nothing to download."). |
| Click a side card's header (Digital delivery, Order summary, Customer, Tracking) | Collapses the card to its header, or opens it again; the caret turns (0.3s). All start open, and the state isn't remembered between orders. |
| Customer email / phone | Open the mail app / dialler. |
| Tracking: ↗ | Opens the parcel's tracking page in a new tab. |
| Tracking: ⋯ | Copy tracking link (toast "Tracking link copied"); Remove asks "Remove the tracking link for parcel N?" (toast "Tracking link removed"). Items in it go back to In production. A sheet on phones. |
| Add tracking link (confirmed orders with prints) | Opens the form with UPS picked and the unshipped prints ticked (all prints if every one has shipped). **Add tracking** checks: a tracking number ("Enter the tracking number"), a full link if one is typed ("Enter a full link, starting with https://"), a link for Other ("Add the carrier’s tracking link") and at least one item ("Pick what’s in this parcel"). Leaving the link blank for UPS, USPS, FedEx or DHL links to their tracking page. Saved: the parcel is added (In transit), its items show Shipped, toast "Tracking added. <email> can follow the parcel". |
| Unknown order ID | "Order not found" with an **All orders** button. |

Everything here saves straight away (no Save button) and survives a reload.

## Account

| Action | Result |
|---|---|
| Click **Profile** / **Store** / **Billing** | Switches tab; the underline slides. The URL follows (`/dashboard/account`, `/dashboard/account/store`, `/dashboard/account/billing`), so Back returns to the previous tab. |
| Edit any Profile setting (type, pick, toggle) | Kept as a draft. The save bar appears ("Unsaved changes", Dismiss, Save; on phones the bottom bar with Save over Dismiss). Closing the tab while unsaved asks first. |
| **Save** (Profile) | Saves to `store-v3:account`; toast "Profile saved"; the bar hides. |
| **Dismiss** | Drops the draft back to the saved values. |
| **Show “Powered by Aftershoot”** switch (Profile › Branding) | Part of the draft like the others. Once saved, off removes the "Powered by Aftershoot" line from every gallery footer; on puts it back. |
| Account email | Read-only (greyed); the hint says to contact support. |
| Mobile number | Characters other than digits, spaces and `+ - ( )` are ignored; stops at 20. |
| Country, Time zone, Language | Dropdown popover on tablet and desktop; a bottom sheet of options on phones. |
| Turn **Auto-renew** off | Confirm: "Turn off auto-renew? Your Starter plan ends on <date> and your galleries go offline after that." OK: saved straight away, toast "Auto-renew off. Your plan ends on <date>"; the status tag reads "Ends <date>", Next charge shows "—", and the first figure reads Plan ends. Cancel: stays on. |
| Turn **Auto-renew** on | Saved straight away; toast "Auto-renew on. Next charge <date>". |
| **Transactions** header | Collapses or expands the Transactions card (height and fade, 0.3s on the app curve); the caret turns. Starts open; not remembered. |
| **Category** dropdown (**All categories**, **Subscription**, **Campaigns & automation**, **Gift cards**, **Cash transactions**) | Shows only that category's charges and goes back to the first 6. Dropdown popover on tablet and desktop; a bottom sheet titled "Category" on phones. A category with no charges shows "No charges in this category yet." |
| Download (↓) on a transaction | Saves `<invoice>.txt` (invoice, date, item, category, amount, status, card); toast "Invoice <invoice> downloaded". |
| **Show all N** / **Show fewer** | Expands the filtered list from 6 to every charge in it (N is the filtered count; 23 under All), or back. |
| **Connect** (Stripe, PayPal, Square) | The button shows a spinner and "Connecting…" (other Connect buttons disabled) for ~0.9s, then the row shows a **Connected** tag and "<sign-in email> · since <date>"; toast "<Provider> connected". Saved straight away, no save bar. |
| **Disconnect** | Dialog "Disconnect <Provider>?": "Clients can’t pay with <Provider> until you connect it again. Orders that are already paid aren’t affected." **Disconnect** removes it (toast "<Provider> disconnected"); Cancel, ✕ or Esc keeps it. On phones the buttons stack, Disconnect on top. |
| Toggle **Cash collection** | Draft. On: **Instructions for clients** appears below (160 characters, counter in the hint). |
| Toggle **Hold orders for approval** | Draft. On: **Hold orders for** (1 day – 7 days) appears below and the hint says how long orders wait. Off: the hint reads "New orders go to the lab as soon as they’re paid." |
| **Store currency** | Draft; dropdown popover on tablet and desktop, bottom sheet on phones. |
| **Save** (Store) | Saves cash, hold and currency to `store-v3:store-settings`; toast "Store settings saved". **Dismiss** drops them. |
| No payment method | While no provider is connected and cash is off, a **Not set up** note sits at the top of Payments. |

## Keyboard summary

| Key | Where | Does |
|---|---|---|
| Esc | Photos | Clears the selection; cancels a name field. |
| Esc | Any editor | Closes it (docked: back to the Design list). |
| ⌘/Ctrl+A | Photos | Selects everything in view. |
| Shift-click | Photos | Selects a range. |
| Space / Enter | Photo tile | Toggles selection. |
| ← / → | Album designer | Previous / next spread (not while typing). |
| Delete / Backspace | Album designer | Empties the picked frame. |
| Enter / Space | Album frame | Picks it. |
| Arrow keys | Cover focal point (Photo tab, Focal point dialog) | Moves the point; Shift moves it further (as in the gallery). |
