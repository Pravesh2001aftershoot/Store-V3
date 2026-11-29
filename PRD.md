# Store V3: Product Requirements (Prototype)

**Status:** Interactive prototype (front end only, mocked data)
**Last updated:** 13 Nov 2026

## 1. Summary

Store V3 is a print store that a photographer configures and their clients use. A client opens the gallery the photographer delivered, browses and favourites photos, and turns them into physical products: wall art, prints, albums or discounted packages. Product previews use the client's own photos and crops. The flow ends at payment, and orders are approved by the photographer before the client is charged.

This prototype covers the full client journey, **Gallery → Store → Product → Builder → Cart → Checkout → Payment**, so the experience can be tested before back-end work starts. It also includes the photographer's public **Portfolio**, opened from the gallery, so a client (or someone they share the gallery with) can see the photographer's other work and get in touch.

## 2. Problem

- **Clients can't see what they'll get.** Most client galleries treat print sales as an add-on: a generic product list and a cropped thumbnail. Clients struggle to judge what a piece will look like, which photos suit which product, and whether the photos will print well.
- **Photographers can't sell bundles well.** They want to sell bundles, such as an album with wall art, without the client having to work through each item separately.
- **Galleries are a missed referral channel.** A delivered gallery is seen by the couple, their family and their guests, but it doesn't lead anywhere: there's no way to see what else the photographer shoots or to book them.

## 3. Goals

1. **Gallery first.** The gallery is the home page, and buying is one tap away from any photo.
2. **Previews use the client's photos.** Every product preview reflects the chosen photos, crop and options, such as frame colour, mat and cover.
3. **Photo-led building.** The client picks photos first and quantity follows: one photo makes one print, three make a triptych, and an album holds a range.
4. **Confidence before paying.** Crops can be adjusted per photo, each crop gets a print-quality warning, and a review step comes before the cart.
5. **Packages drive order value.** Curated bundles are offered at up to 22% off, with the savings shown clearly.
6. **Every gallery markets the photographer.** One tap from the gallery leads to a portfolio of all published work, filterable by genre, with a clear way to enquire.

**Non-goals for this prototype:** the photographer-side store configuration UI, real payments, order management, real accounts and server-side authentication (gallery sign-in is simulated in the browser, see G41), and the backend APIs.

## 4. Users

| User | Need |
|---|---|
| **Client** (couple, family, event guest) | Relive the photos, save favourites, share and download, and order prints and albums without friction |
| **Photographer** (indirect) | Branded store, configurable catalogue and packages, higher order value, approval before charge, and new bookings from people who see a gallery |
| **Prospective client** (guest, friend of the couple) | See the photographer's work in their style of shoot, and enquire |

The demo persona is *Lexie & Taylor*, an engagement gallery shot by *Esteban Gill*, Aftershoot.

## 5. Scope and requirements

### 5.1 Client gallery (`/g/:galleryId`)

| # | Requirement | Status |
|---|---|---|
| G1 | Full-screen cover with the hero image, gallery title and date, and two entry points: view the gallery and shop prints | ✅ |
| G2 | Sticky nav bar showing the client and photographer names, collection tabs with counts, a layout menu, a favourites toggle with a count, and a "Shop prints" button. On phones the top bar keeps only the names and a labelled "Shop" button, and the gallery actions move to a bottom dock (G38) | ✅ |
| G3 | All collections appear in one continuous infinite-scroll grid, in tab order, each with its own heading. There is no "All" tab. | ✅ |
| G4 | Collection tabs update automatically as the user scrolls (scroll-spy). On mobile the active tab scrolls into view. | ✅ |
| G5 | Tapping a tab loads that section if needed and scrolls to it | ✅ |
| G6 | Grid layout options: **orientation** (vertical masonry / horizontal justified rows), **size** (small 4 / medium 3 / large 2 per row on desktop, fewer on tablet and mobile) and **spacing** (airy / thin / none). Option names match the Live Canvas editor. The photographer also sets two looks clients can't change: **corners** (Edgy, square, by default; or Rounded, 12px) and the **hover effect** (on by default: the photo zooms slightly and darkens at the bottom under the pointer; off, the photo stays still, but its action buttons still appear). | ✅ |
| G7 | Layout settings are stored in the URL, so a layout can be shared by link | ✅ |
| G8 | Favourite a photo from its tile or the lightbox. Favourites persist on the device for each gallery. Favourites view shows a flat grid, with an empty state and an option to clear. | ✅ |
| G9 | Lightbox (loupe) with previous/next, keyboard support (arrows, Esc), favourite, download and share, plus a horizontal film strip of thumbnails below the photo on all screen sizes. The current photo is highlighted and kept in view, and tapping a thumbnail jumps to it. | ✅ |
| G10 | Download saves the full-size file. Share uses the native share sheet where available and otherwise copies a link. Both confirm with a toast. A one-photo download (tile or lightbox) first asks which size when the photographer allows both (G44); with one size it goes straight through. If it needs the download PIN or is past the download limit, the Download panel (G39) opens on that photo instead. Download buttons (tile, lightbox, selection bar, nav) are left out when the photographer has turned downloads off. | ✅ |
| G11 | Hover actions on each tile: favourite, download, share and buy. Hidden on touch screens, where tapping a tile opens the lightbox, which has the same actions. | ✅ (buy goes to the store without preselecting the photo) |
| G12 | Real photos can be dropped into a folder to replace the placeholders | ✅ |
| G13 | **Cover editor.** "Edit cover" on the cover opens an editor with a live preview: a left pane on tablet and desktop, and a bottom sheet on phones that collapses to a bar to see the whole cover. Tabs: Templates, Layout, Text, Photo. "Reset all" restores the defaults, and the choices are saved on the device. | ✅ (open to every visitor, see open question 12) |
| G14 | **Templates.** Eight presets: Full bleed (photo fills the screen, text on top) and seven composed covers where the photo sits on a solid background (Banner, Split, Framed, Side title, Triptych, Corner print, Stacked). They set the layout and which pieces show, and never change the text. Every template shows both buttons ("View gallery", "Shop prints") by default; composed covers use the Regular button size. | ✅ |
| G15 | **Layout.** Title size, logo on/off and margins (Left & right: None, S 16, M 32, L 64, XL 96px; Top & bottom: None, S 16, M 32, L 64, XL 120px) on every cover. Full bleed adds text position on a 3×3 grid (which sets the alignment), text width, logo placement (top bar left/centre/right, or in the text) and overlay strength (None, Light 25%, Medium 50%, Strong 75%). Composed covers add background (Paper, Linen, White, Ink) and photo size, plus photo shape on Framed, Triptych, Corner print and Stacked, and Flip sides on Banner, Split, Side title and Corner print. Each is chosen from presets rather than a slider. The editor only shows the settings the current cover uses; the rest are hidden, not disabled (see "Settings each cover hides" below). | ✅ |
| G16 | **Text.** Edit the label (the small line above the title), title, subtitle and both button labels, each with a character limit and counter, plus button arrangement (Side by side, Stacked) and size (Regular, Large). Available on every cover. Optional pieces and the print store link can be turned off. An empty title falls back to the client's names. | ✅ |
| G17 | **Cover photo.** Choose any gallery photo as the cover, filtered by collection, or upload an image from the device (click or drag and drop). The upload stays available to switch back to until it's removed. | ✅ (uploads are stored on the device only) |
| G18 | **Footer editor.** "Edit footer" on the footer opens an editor with a live preview, like the cover's: a left pane on tablet and desktop, and a bottom sheet on phones that collapses to a bar. The preview scrolls, since a footer can be taller than the space left for it, and its links don't navigate while editing. Tabs: Templates, Content, Socials, Style. "Reset all" restores the defaults, and the choices are saved on the device. | ✅ (open to every visitor, see open question 14) |
| G19 | **Footer templates.** Six minimal layouts built only from design system tokens and components: Simple, Statement, Let's talk (an invitation to get in touch, with a button), Photo card, Grid and Wordmark. Choosing one changes the layout and which pieces show, never the text or social links. All start on the same white background as the default footer, and every template adapts to phone widths. | ✅ |
| G20 | **Footer content.** Show or hide the logo, wordmark (the studio name drawn edge to edge, with editable text), tagline, button label, email, location, quick links (View gallery, Print store, Portfolio), photographer credit, back to top, and **Terms of use** and **Privacy policy** links. Every template has both legal links in its small print; the photographer pastes the address of their own page for each (up to 200 characters, `https://` added if missing), and a link shows once it has a valid address and its switch is on. It opens in a new tab. Only the pieces the chosen template uses are offered. Fields have character limits; an invalid email or web address shows an error and is left out of the footer. Defaults come from the gallery and the photographer's profile. | ✅ |
| G21 | **Social links.** Add profiles from 11 platforms (Instagram, Facebook, TikTok, Pinterest, YouTube, X, Threads, LinkedIn, Behance, WhatsApp, website) by handle or full link, see the resulting link, and remove them. Empty profiles stay hidden. Show socials as icons or names, or turn them off. | ✅ (handles aren't verified) |
| G22 | **Footer style.** Background: White (default), Page, Grey or Dark. The Photo card template can use any gallery photo, or the cover photo; it's shown whole at its own aspect ratio (never cropped), at most 560px tall. | ✅ |
| G23 | **Collection heading editor.** A pencil on each collection heading (on hover; always shown on touch screens) opens "Customize headings": a left pane on tablet and desktop, a bottom sheet on phones that collapses to a bar, and a live preview of that heading over a few of the collection's photos. Tabs: Templates and Text (words, position and type together). The pencil is hidden while photos are being multi-selected. "Reset all" restores the defaults, and the choices are saved on the device. | ✅ (open to every visitor, see open question 16) |
| G24 | **Heading templates.** Five layouts: Classic (photo count over a large title), Centered (title between two fine rules), Split (title on one side, a note on the other), Numbered (a chapter number beside the title) and Inline (a quiet title and count on one hairline). The top of the Templates tab has a **Different layout for each set** switch and the **Match the cover's title** switch. Off (default) applies one template, position and details to every collection heading, so the gallery reads as one piece; on lets each collection have its own template, alignment, title side, size, space around and label on/off, picked with a collection picker. The typeface and Match cover always apply to every heading. A collection never set up keeps the shared layout. Turning it off uses the shared layout again but remembers each set's own for next time. A template never changes the words or typeface. Template previews show the current words and type. | ✅ |
| G25 | **Heading text.** Each collection has its own label (defaults to "N photos"), title (defaults to the collection name; an empty title falls back to it) and optional note, with character limits (32 / 40 / 160). With "Different layout for each set" on, pick the collection in the editor; otherwise the editor edits the heading whose pencil was tapped; the label can be turned off for every heading (or, with "Different layout for each set" on, per collection). Each collection's words can be restored to the original. | ✅ |
| G26 | **Heading style.** Set in the Text tab, next to the words it styles. Position: text alignment, title side (Split) and space around (Compact, Regular, Airy). Then each piece (label, title, note) has its own font family (Sans, Serif, Classic, Mono), weight (Light, Regular, Bold) and text size (Small, Medium, Large); label and note type apply to every heading. "Match the cover's title" (Templates tab, on by default; hint "Use the cover title’s font, weight, size and alignment") takes the title's font, weight, letter case and size, and the alignment, from the cover and follows later cover changes; those controls are greyed out while it's on. Letter case isn't offered in the editor (it comes from the cover while matching; otherwise as typed). Fine rules aren't a setting: a heading has them when its template does (Centered). Only the controls the chosen template uses are offered. | ✅ |
| G27 | **Multi-select.** Select several photos at once. On a computer, tick the check that appears on a photo's hover; Shift-click selects a range; ⌘/Ctrl+A selects everything in view. On touch screens, long-press a photo; on phones the Select button in the bottom dock works too. While selecting, tapping a photo toggles it. A floating bar shows the count, Select all / Select none, Cancel (or Esc), and the bulk actions. Works in the gallery, Favourites and Hidden. | ✅ |
| G28 | **Bulk actions.** Share (as files through the share sheet for up to 10 photos, otherwise as links, or copied links where there's no share sheet), Favourite or Unfavourite all (Unfavourite when every selected photo is already a favourite), Download (opens the Download panel with **Selected photos** chosen, so the PIN, size and limit apply; selection ends once the download starts) and New set. Each action confirms with a toast. | ✅ |
| G29 | **Custom sets.** A client can save a selection as a named set (default "Set 1", "Set 2", up to 40 characters) and keep up to two sets per gallery; at the limit they're asked to delete one first. Sets appear after the collection tabs with their photo count and open as their own flat view. Hidden photos are left out of a set's view and count. A set can be deleted (after a confirmation), which leaves its photos in the gallery. Sets are saved on the device. | ✅ (sets can't be renamed or edited, see open question 17) |
| G30 | **No multi-select inside a set.** An open set is for viewing: photos open in the lightbox as usual, but there's no select check, long press or Select button there. | ✅ |
| G31 | **Hide photos.** A client can hide a photo they don't want to see (from the tile on hover, or the lightbox) and bring it back later. Hidden photos leave the gallery grid, collection counts, Favourites and sets; a collection with every photo hidden drops out of the tabs. Each hide or unhide confirms with a toast. Hiding the photo open in the lightbox moves on to the next one. Hidden photos are saved on the device. | ✅ (not shared with the photographer, see open question 18) |
| G32 | **Hidden view.** A "Hidden" button in the nav, with a count, opens a flat list of hidden photos with an empty state ("No hidden photos. Photos you hide will wait here."). Each photo can be unhidden, or all of them at once with "Unhide all" (after a confirmation), which returns to the gallery. Multi-select works here too. | ✅ |
| G33 | **Find people.** A "People" button in the nav (icon only on tablet, in the bottom dock on phones) opens a "Find people" side panel: from the right on tablet and desktop, full screen on phones, over a dimmed gallery. It offers "Find yourself" (scan your face) and the key faces found in the gallery, each with how many photos they're in. The button is left out when the gallery has no faces. | ✅ |
| G34 | **Key faces.** The people who appear most in the gallery (up to 12, each in at least 5 photos) are shown as round face crops, most photographed first. Tap one or more to choose them; "Clear" unchooses them all. Faces are found and grouped ahead of time (see open question 19). | ✅ (faces aren't named) |
| G35 | **Any or all together.** With two or more people chosen, "Show photos with" offers **Any of them** (photos with at least one of them) or **All together** (only photos where they're all in the same shot). The button shows the result before applying: "Show N photos", or "No photos together" (disabled) when they never share a shot. Nothing in the gallery changes until it's pressed. | ✅ |
| G36 | **Scan your face.** "Scan" opens the front camera inside a circular guide; "Take selfie" captures it, then a short scan runs ("Looking for you… Checking N photos"). If there's no camera or access is refused, the client can upload a selfie instead, or try the camera again. The result asks "Is this you?", showing the selfie beside the matched face and how many photos they're in: "Yes, show my photos", "Add other people" (back to the faces with them already chosen) or "That's not me" (back to the faces, with a prompt to tap their own). The selfie isn't saved or sent anywhere. | ✅ (the match is simulated, see open question 19) |
| G37 | **People view.** Showing photos opens a flat view like Favourites: "‹ All photos", the chosen faces, "N people together" (or "N people" / "1 person") and the count, "Change" to reopen the panel with the same choice, and "Clear" to go back to the whole gallery. Hidden photos are left out. Multi-select and the lightbox work as in the other views, and an empty result explains why. | ✅ |
| G38 | **Phone action dock.** On phones (below 640px), People, Favourites, Hidden, Layout and Select sit in a floating pill-shaped dock at the bottom of the screen, within thumb reach. Each action is an icon over a label with a tap area at least 56px tall; Favourites and Hidden show their counts as badges. The dock shows only while the photo grid fills the screen (not over the cover or the footer), gives way to the selection bar while selecting, and leaves out Select inside a set and People when the gallery has no faces. | ✅ |
| G39 | **Download panel.** A "Download" button in the nav (labelled on desktop, icon only on tablet, an icon beside Shop in the phone top bar) opens a side panel (from the right on tablet and desktop, full screen on phones). Choose **what**, one or more (checkboxes): Selected photos / This photo (when opened from a selection or a single photo), the people shown (in the People view), Whole gallery, Favourites, each of the client's sets ("Your sets") and each collection ("Collections", only with 2+ collections). Each option shows its first photo, its count and how many were downloaded before; empty ones are disabled. Any mix can be ticked, except Whole gallery, which already has everything: ticking it clears the others, and ticking anything else unticks it. Photos in more than one ticked option download once ("N photos are in more than one of these, so they download once."). With nothing ticked the button reads "Choose what to download" and is disabled. The view you're in is ticked on open (Favourites, a set, People), otherwise Whole gallery. Hidden photos are left out ("Photos you've hidden aren't included."). Choose **size** from the sizes the photographer allows (Web size / High res, or one fixed size); Size sits at the top of the panel, with the Single photos switch (G44) under it, above the allowance and the list. Then **Download N photos**. | ✅ (2+ photos show a simulated zip; see Architecture known gaps) |
| G40 | **Download rules** come from the photographer's Settings → Downloads for the visitor's audience (the whole gallery, or the role they signed in as, see G41). **Download PIN:** asked once per visit before the first download; a wrong PIN shakes the field, clears it and says "That PIN isn't right. Check the message from {photographer}." **Download limit:** the most distinct photos a visitor can download. The panel shows "N of M downloads left" with a bar; downloading a photo again is free. When a choice has more new photos than are left, a note explains and the button becomes **Download X of Y** (photos downloaded before, plus the first new ones in order). With none left: "You've used all M downloads", only photos downloaded before can be downloaded, and "Ask {photographer} if you need more." The limit is also shown for one-photo downloads from the grid and the lightbox (G44). A gallery whose settings were never saved keeps downloads open (both sizes, no PIN, no limit). | ✅ |
| G41 | **Sign-in screen.** When the photographer has saved the gallery's Settings, the gallery opens on a sign-in screen built from them, one step at a time, only the steps that apply: **Pick a role** (role-based access with one link for all roles: "Welcome · How do you know {client}?" and a card per role, "I'm the client / a guest / a vendor" with a hint; a per-role link `?role=` skips it), **Email** (Collect email on sign-up: any valid email, "Enter your email"; Approved only, on a role or Approved clients only on Anyone with the link: "Sign in with your email", and an email not on the role's list says "This email isn't on the list for {roles}. Use the address the link was sent to, or ask {photographer} to add you."), **Password** (Password protection, Password only roles, or required on one link for all roles: letters and numbers, 4–20, masked, "Enter the password", checked on Open gallery; wrong shakes, clears and says "That password isn't right. Check the message from {photographer}."), **Face scan** (Face scan sign-in, galleries with key faces only: the Find people scan, then "Is this you?" with "Yes, that's me" or "That's not me, scan again"). After a role is picked, "Not the client? Change" goes back. An expired link shows "This link has expired" with the date and asks the visitor to contact the photographer. The cover photo and gallery title sit beside the form (on top on phones). Signing in holds for the browser tab. Anyone-with-the-link galleries with none of these settings on, galleries whose settings were never saved, and the dashboard preview open straight away. | ✅ (checked in the browser; see open question 21) |
| G42 | **Actions follow the settings.** Once signed in, the gallery shows only what the visitor's audience allows: **Favorites** (off: no hearts, no Favourites button or download source; with a limit, adding past it says "You can favourite up to N photos. Remove one to add another."), **Hide photos** (Client role only; with "Allow hiding in bulk" the selection bar gets Hide), **Filter by face** (the People button; also on with Face scan → Whole gallery), **Face scan → Only photos they're in** (the gallery shows just the visitor's photos), **Sharing** (share buttons on tiles, the lightbox and the selection bar), **Set visibility** (hidden collections leave the tabs and the grid), **Screenshot protection** (the gallery blurs behind "Photos are protected · Screenshots are turned off in this gallery." on screenshot keys or while the window is in the background, and photos have no right-click menu) and **Downloads** (G40). | ✅ (comments aren't built yet) |
| G44 | **Size for one photo.** Downloading one photo from a tile or the lightbox opens "Download photo" (a dialog on tablet and desktop, a bottom sheet on phones): the photo's thumb and name, **Web size** ("Long edge 2048px. Good for phones, screens and sharing.") or **High res** ("Full resolution, as delivered. Best for printing."), and **Remember my choice** ("Don't ask again in this gallery. You can change it any time."), then Cancel / Download. With the box ticked, later single downloads in that gallery skip the question and go straight through in that size. **Switching never downloads by itself**, so it can't use up a download limit. Two ways: (1) the toast after a remembered download ("Downloading {name} · High res") has **Change**, which opens **"Download size"**: "For photos you download one at a time, from the gallery or a full-screen photo. Nothing downloads until you choose to.", then **Web size / High res / Ask every time** (on the saved size) and an unticked **"Also download this photo again in {size}"** for the photo just saved (with its thumb; with a limit, "Free · you've downloaded it before" or "Uses 1 download"). **Save** only changes the setting and toasts "Single photos will download in {size}" or "We'll ask which size each time"; with the box ticked the button reads **Save and download** and saves that photo again. (2) The Download panel has a **Single photos** switch under Size: Web size / High res / Ask every time, with "Downloading one photo from the gallery or full screen saves it in {size} without asking." (or "… asks which size first."). The panel's own size picker starts on the saved size. **Personal use, agreed once** (only when the photographer turns on **Personal use only** in Settings → Downloads; off by default). Until the visitor has agreed in this gallery, every single-photo download opens "Download photo" (even with a remembered size) with an unticked **"I’ll use these photos for personal, non-commercial use only"** ("We’ll remember this for your next downloads.") and "Need them for commercial use? **Contact {photographer}**" (a `mailto:` to the portfolio profile email; plain text without one). Download stays disabled until it's ticked; the agreement is saved for the gallery and the box isn't shown again. Not shown while the button reads "Buy for $X". Only asked when the photographer allows both sizes; a saved size the photographer no longer allows is ignored and the visitor is asked again. **With a download limit** (G40) the single-photo flow shows it too: the dialog has the allowance card ("N of M downloads left", the bar, and "This photo uses 1 download, leaving N." or "You've downloaded this photo before, so it's free."); the download buttons on tiles and in the lightbox carry a small count of downloads left ("999+" above 999, and "Download photo · N downloads left" for screen readers and the tooltip); and the toast adds "· N downloads left" (or "· No downloads left"). | ✅ (the prototype saves the same file for both sizes) |
| G45 | **Paid high-res downloads are store products.** High res is sold through the gallery's store catalog, not a download setting: **Digital Download** (category Digital Downloads), sold as **file versions** the photographer sets up per catalog: a resolution (the original, or a long edge from 1,200 to 6,000px), watermarked or not, and a price; by default **Original resolution** $15, **3,600px long edge** $12 and **2,800px long edge** $9, none watermarked (dashboard R26b) and **Whole Gallery Download** (every photo including ones added later, badge "Best value"), sold in each file version the photographer gives a **whole-gallery price**, with an optional **discount** (0–40%) that shows the full price struck through: by default Original resolution $199, 3,600px $149, 2,800px $99. A gallery sells High res whenever it offers High res, its store catalog shows Digital Download, and the photographer hasn't set High res to **Free** (Settings → Downloads → High res: **Paid** by default; G40, dashboard R14c). This holds for galleries whose settings were never saved too. Then **Web size** stays free (the photographer's 1,200px or 2,048px long edge, optionally watermarked, e.g. "1,200px long edge, watermarked. Good for phones, screens and sharing.") and each file version is its own paid size with its price: e.g. **Original resolution** "Full resolution, no watermark. Best for printing." and **3,600px long edge** "No watermark. Smaller than the original, still sharp in print." (a watermarked version reads "Watermarked. …"). Every buying path ends in the store cart and the normal checkout. **One photo** (tile or lightbox): "Download photo" offers just two choices, **Web size** (**Free**) and **High res** (**from $9**, or a green **Yours** once any file is bought; hint "Best for printing. Choose from 3 file sizes."). Picking High res opens a follow-up step in the same dialog, so it never gets taller: **High res** with ← Back, "Choose a file size. Pay once, download any time.", one card per file version with its price (**$15**, **$12**, … or **Yours**) and its note ("No watermark"), the whole-gallery offer, then **Back** / **Buy for $X** (or **Download** for a file they own). It starts on the file picked last, else one they own, else the original resolution. Back keeps the file: the High res card then reads "{file} · tap to change" with that file's price, and tapping it reopens the step. While the personal-use box still needs ticking (G44) the step's button reads **Done** and returns to the first step. With only one file version it shows as its own card, with no follow-up. A version not bought shows the order card ("1 photo · 3,600px long edge · $12") and the button **Buy for $12**, which closes the dialog and opens **Quick buy** on Digital Download in that version for that photo. **Whole gallery and multi-select** (the Download panel): the size picker reads "Web size Free / High res from $9" and High res opens a list of the versions (radio rows with the note and price; with one version the pill just reads "High res $15"); with a paid version the allowance card becomes the order card (count × price, "N photos are already yours, so they're free.") and the button reads **Add to cart · $X**, which adds the order and shows **In your cart** ("Digital Download · 3,600px long edge · N photos · $X" or "Whole Gallery Download · $199") with **Checkout**, **View cart (n)**, **Download something else** and **Keep browsing**. Each version has its own cart line; photos already on that line are merged into it, not added twice. **Whole-gallery price (per version):** a dashed card "Whole gallery in 3,600px long edge: $119 ~~$149~~ · all N photos" opens the panel on Whole gallery in that version, and whenever photos priced one by one would cost more than that version's whole-gallery price the order becomes the Whole Gallery Download in it ("Whole gallery · 3,600px long edge $119 ~~$149~~", "All N photos for $119, instead of $X for M at $12 each. You save $Y."). A version without a whole-gallery price is only sold per photo. **Quick buy** lists Digital Download under its **Digital Downloads** chip when the catalog's quick buy includes it (G46; the Whole Gallery Download isn't a single-photo product, so it's bought from the Download panel), and both products are in the **store** (Shop → Digital Downloads, product pages, Builder, cart, checkout; S5, P6, B9, C7, K5). After payment the photos show **Yours** on the version bought and download in it for free from any flow (the original resolution, or the Whole Gallery Download at the original resolution, unlocks every version; a smaller version, bought per photo or for the whole gallery, unlocks only itself), without using the free download limit; the limit (G40) counts free Web size downloads only, and a visitor out of free downloads can still buy High res. | ✅ (payment simulated: no real charge, receipt or order record; see open question 20) |
| G46 | **Quick buy from a photo.** The bag button on a tile, or Buy print in the lightbox, opens the **Buy** side panel for that photo. Its first step, "What would you like to make?", shows the catalog's quick-buy categories as chips (up to 5, in the photographer's order; no chips with only one) and the products set for the selected one, each with its mockup in the client's photo, tagline and "From $X". The photographer picks the categories and products per catalog (dashboard R25c); only products made from one photo can be listed, so photo sets, albums and books, and the Whole Gallery Download are never in it. Hidden products and categories left empty don't show; Digital Downloads shows only when the gallery sells High res. By default: Wall Art (Framed Print, Gallery Canvas, Metal Print), Fine Prints (Fine Art Print), Digital Downloads (Digital Download). A link to the full store follows ("Albums, sets and packages are in the full store"). | ✅ |
| G43 | **Account and sign out.** After a sign-in, an account button in the nav shows the email and "Viewing as {role}" (or "Signed in to this gallery") and **Sign out**, which returns to the sign-in screen. A popover on tablet and desktop, a bottom sheet on phones. | ✅ |

**Settings each cover hides.** The cover editor only renders the settings a cover uses (`COMPOSITIONS[*].settings` in `src/gallery/templates/cover/config.js`). Everything not listed below is available on every cover: title size, logo on/off, both margins, label, subtitle, both buttons with their arrangement and size, the print store link, and the Photo tab.

| Cover | Hidden in the Layout tab |
|---|---|
| Full bleed | Photo shape, Photo size, Flip sides, Background |
| Banner | Text position, Text width, Logo placement and alignment, Overlay, Photo shape |
| Split | Text position, Text width, Logo placement and alignment, Overlay, Photo shape |
| Framed | Text position, Text width, Logo placement and alignment, Overlay, Flip sides |
| Side title | Text position, Text width, Logo placement and alignment, Overlay, Photo shape |
| Triptych | Text position, Text width, Logo placement and alignment, Overlay, Flip sides |
| Corner print | Text position, Text width, Logo placement and alignment, Overlay |
| Stacked | Text position, Text width, Logo placement and alignment, Overlay, Flip sides |

Why: composed covers place the text and logo themselves and sit on a solid background, so the position grid, text width, logo placement and overlay have nothing to act on. Banner, Split and Side title fill a whole region with the photo, so there's no shape to pick. Framed, Triptych and Stacked are symmetric, so there's nothing to flip.

### 5.2 Store home and browsing (`/store`, `/shop`, `/packages`)

| # | Requirement | Status |
|---|---|---|
| S1 | Store home has a hero, a category grid, "How it works" (built, not shown), bestsellers, a packages teaser and an FAQ. Its words come from the gallery's catalog: the photographer can change the hero headline, intro, button labels, its three images (a gallery photo, an upload or a product mockup), badge and price card, each section's eyebrow, heading, visibility and order (the hero stays first), and the FAQ questions (dashboard Store page editor, dashboard PRD R27b); anything left empty uses the delivered words | ✅ |
| S2 | Store header has the photographer's branding, a promo banner showing the gallery being ordered from and a discount code, navigation, and a cart button with an item count | ✅ |
| S3 | Shop lists products, filters by category and sorts by price | ✅ |
| S4 | Packages list and package detail pages show what's included, the bundle price, the compare-at price and the savings | ✅ |
| S5 | **Digital Downloads** category: Digital Download (file versions, from $9 a photo by default) and Whole Gallery Download (per version, from $99 by default; the product page lists its versions as File cards, a discounted one with its full price struck through, and the headline price shows it too). Their mockup is a fanned stack of the client's photos with a label for the chosen file: "Original · JPG", "3,600px · JPG", "6,000px · JPG · Watermarked", or "Whole gallery · Original" / "Whole gallery · 3,600px". The product page and Quick buy show the versions as **File** cards (label, "No watermark" / "Watermarked", price). Categories with no products the catalog shows are left off the store home | ✅ |

**Catalogue in the prototype:**
- 5 categories: Wall Art, Albums & Books, Fine Prints, Desk & Gifts, Digital Downloads.
- 11 products: Framed Print, Gallery Canvas, Metal Print, Framed Triptych, Heirloom Album, Layflat Photo Book, Fine Art Print, Acrylic Block, Desk Frame, Digital Download, Whole Gallery Download.
- 4 packages: The Keepsake (15% off), The Heirloom (22% off), Gallery Wall (20% off), Family Share (18% off).

### 5.3 Product page (`/product/:id`)

| # | Requirement | Status |
|---|---|---|
| P1 | Live mockup that updates as options change | ✅ |
| P2 | Option controls by type: size, colour swatch, segmented control, descriptive card. The price updates live as options change. | ✅ |
| P3 | Explains how photo count maps to quantity for the product's mode | ✅ |
| P4 | Details list, related packages and "You may also like" | ✅ |
| P4a | A photographer's own product shows its images as a thumbnail row under the preview (the first thumbnail is the live mockup); its tagline, description and highlights come from the dashboard, and the photo-count note and price unit use its set size | ✅ |
| P5 | The call to action opens the Builder with the chosen variant | ✅ |
| P6 | **Digital products:** no view pills or single-value options; the price reads "per photo" or "whole gallery"; the note explains "Each photo is one high-res file"; the delivery line reads "Download instantly after payment, from your gallery", and the accordion has Delivery and Licence sections. Whole Gallery Download skips the Builder: its button adds it straight to the cart and opens the drawer, reads "In your cart" once that version is added and "You own the whole gallery in this file" (disabled) once bought | ✅ |

### 5.4 Builder (`/build/...`)

Full-screen, three steps: **Photos → Crop → Review**. A sticky top bar shows the steps and a live total.

| # | Requirement | Status |
|---|---|---|
| B1 | **Photos:** pick from the gallery with filters by collection, select many, clear, and preview in a lightbox | ✅ |
| B2 | Selection rules follow the product mode. **Unit** products take any number of photos. **Set** products need multiples of the set size. **Books** hold min to max photos, and photos above the minimum cost extra. The footer shows a clear message when the selection is invalid. | ✅ |
| B3 | **Packages:** one slot per package item, each with a fixed photo count and variant. The client switches between slots with pills. | ✅ |
| B4 | **Crop:** pan and zoom for each photo, a portrait/landscape toggle where the product allows it, reset, and remove | ✅ |
| B5 | Print-quality badge for each crop, based on effective DPI: Great (200+), Good (130+), Low resolution (below 130) | ✅ |
| B6 | Change the variant for one photo, which splits it into a new item or joins a matching one, or for the whole item, which merges with a matching item. A toast describes the result. | ✅ |
| B7 | **Review:** each item's mockup with the client's crops, the photos and their prices, and an edit link back to crop | ✅ |
| B8 | Adding to the cart returns to the product page and opens the cart drawer. Editing a cart line updates it in place. | ✅ |
| B9 | **Digital Download** builds skip Crop: the steps are **Photos → Review**, Review shows plain thumbnails with no "Edit crops" and a note that each photo is one original file, and the summary reads "N photos → N high-res files" | ✅ |

### 5.5 Cart (`/cart` and drawer)

| # | Requirement | Status |
|---|---|---|
| C1 | Cart drawer and cart page with a thumbnail, variant summary, photo count and price for each line | ✅ |
| C2 | Edit (reopens the Builder), duplicate and remove for each line on the Cart page; the cart drawer has Edit and Remove only | ✅ |
| C3 | Package lines show the compare-at price and the savings | ✅ |
| C4 | Order summary shows the subtotal, savings, promo code, shipping, tax and total | ✅ |
| C5 | The cart persists across reloads | ✅ (localStorage) |
| C6 | The empty cart has calls to action for the shop and packages | ✅ |
| C7 | **Digital lines** read "Original resolution · No watermark · Instant download" (whole gallery: "Every photo in your gallery, including any added later"), offer "Edit photos" but no Duplicate, and show "Instant download" instead of shipping when nothing in the cart ships | ✅ |

### 5.6 Checkout and payment (`/checkout`, `/payment`)

| # | Requirement | Status |
|---|---|---|
| K1 | Contact and shipping address form | ✅ |
| K2 | Shipping methods: Standard ($12, 7–10 days), Express ($28, 3–5 days), Studio pickup (free) | ✅ |
| K3 | Payment methods: card (with a live card preview and input formatting), PayPal, Apple Pay. Billing address can match shipping. | ✅ (UI only) |
| K4 | "Make payment" ends the prototype with a notice that no payment was processed. The copy states that the client isn't charged until the photographer approves the order. | ✅ |
| K5 | **Files-only orders:** checkout asks only for email, first and last name ("Nothing to ship: your downloads unlock…"), skips the address and delivery method, and Payment shows "Instant download in your gallery" with no billing-address checkbox. Paying records the purchase for the gallery, removes the file lines from the cart and shows **Your downloads are ready** (the paid total, thumbnails, a Download button for up to 10 photos, and **Back to your gallery**). Prints left in the cart are mentioned ("N prints are still in your cart") and still end at the K4 notice | ✅ (payment simulated) |

### 5.7 Photographer portfolio (`/portfolio`, `/portfolio/:slug`)

| # | Requirement | Status |
|---|---|---|
| F1 | The photographer's name in the gallery nav links to the portfolio | ✅ |
| F2 | Sticky header with a way back (to the gallery, or to the portfolio from a gallery page), the photographer's name, section links (Work, About, Contact) and an "Enquire" button | ✅ |
| F3 | Intro: greeting, disciplines, short bio, portrait, "View work" and "Get in touch", and a facts strip (availability, focus, location, experience) | ✅ |
| F4 | "Selected work" lists every published gallery with its total count, as cards (cover, title, genre, location, photo count) or a compact list | ✅ |
| F5 | Filter by genre with tabs and counts. Genres come from the photographer's work folders, so a new genre needs no code change. | ✅ |
| F6 | Search by client name, place, genre or year, with a no-results state and "Clear filters" | ✅ |
| F7 | Sort by newest, oldest or most photos. Date sorts group galleries under year headings with counts. | ✅ |
| F8 | Filters, sort, view and search are stored in the URL, so a filtered portfolio can be shared by link | ✅ |
| F9 | Galleries load progressively as the visitor scrolls (infinite scroll), with a "Showing all N galleries" end state | ✅ |
| F10 | Hovering a card with a mouse scrubs through a few of the gallery's photos, so a shoot can be previewed without opening it | ✅ (not available on touch) |
| F11 | Gallery page: title, category (links to that genre in the portfolio), location, date and photo count, then all photos in a masonry grid | ✅ |
| F12 | Gallery page ends with up to four more galleries of the same genre, nearest in date first, plus "View all" | ✅ |
| F13 | Contact footer on both pages: headline, email, "Browse galleries", availability, location and Instagram | ✅ (email opens `mailto:`; no form) |
| F14 | Photos are rebuilt from the photographer's export folder with one command (`npm run portfolio:photos`) | ✅ |

**Portfolio content in the prototype:** about 500 photos across 4 genres (Weddings, Couples, Families, Portraits), split into mock galleries with placeholder client names, places and dates. Profile copy and the contact email are placeholders.

### 5.8 Photographer website (`/site`)

A one-page website the photographer builds in the dashboard's Website tab (see [src/photographer-dashboard/PRD.md](src/photographer-dashboard/PRD.md), W1–W10).

| # | Requirement | Status |
|---|---|---|
| S1 | Sticky header: site title (scrolls to top), links to the visible sections (About, Work, Pricing, FAQ), and **Enquire** (to Contact, or `mailto:` when Contact is hidden) | ✅ (links hidden below 768px) |
| S2 | Hero: full-bleed photo with the headline over it, or split (text beside the photo); optional button to Contact | ✅ |
| S3 | About: portrait, heading, story and a quick-facts row (location, since, availability) | ✅ |
| S4 | Portfolio: heading, intro, 3 or 6 gallery cards (picked, or the newest), and a button to the full portfolio (`/portfolio`) | ✅ |
| S5 | Pricing: up to 4 packages with price, unit, description and inclusions; one can be highlighted as "Most popular"; each enquires via Contact; a small-print note | ✅ |
| S6 | FAQ: accordion of up to 12 questions, first one open | ✅ |
| S7 | Contact: enquiry form (name, email, optional event date, message) with inline validation and a thank-you state, or an email button; email, location and Instagram rows | ✅ (the form sends nothing in the prototype) |
| S8 | Sections can be reordered (About to FAQ) and hidden; every edit shows live in the dashboard preview | ✅ |

## 6. Business rules

**Pricing**
- **Item price.** The size price plus the deltas of the other options. Books also charge `perExtra` for each photo above `min`.
- **Package price.** The sum of the slot values, minus the package discount, rounded to $5. The un-discounted value is shown as the compare-at price.
- **Promo.** `LEXIE10` takes 10% off the subtotal. One code per order.
- **Tax.** A flat 8.25% on the subtotal after the promo (placeholder rate).
- **Shipping.** Charged per order. No charge when the cart is empty.

**Print quality**
- Thresholds are set in DPI. Low resolution produces a warning but does not block the order.

## 7. Design principles

- Monochrome, photo-first UI: neutral surfaces and near-black primary actions, so the photos carry the colour.
- Design tokens:
  - Colour tokens use shadcn-style CSS variables.
  - Typography uses the Figma DS scale `<size>-<weight>` (for example `text-48-sb`), with one class per token.
- Fully responsive (mobile, tablet, desktop), with touch gestures for cropping.
- Motion is subtle and meaningful: reveals on scroll, animated prices, step transitions.
- Accessible: icon buttons have labels, toggles use `aria-pressed`, the lightbox supports the keyboard, and dialogs use Radix.

## 8. Success metrics (for the real product)

- Gallery to store click-through rate
- Store visit to add-to-cart conversion
- Average order value, and package attach rate
- Builder completion rate (Photos → Review → Cart)
- Share of cart items with a low-resolution warning, and the reprint or complaint rate
- Photographer approval time
- Gallery to portfolio click-through rate, and portfolio to enquiry rate

## 9. Open questions and next steps

1. **Buy from a photo.** The buy button on a gallery tile should open the store or Builder with that photo preselected.
2. **One photo source.** The gallery and the Builder should share a photo set. Today the Builder uses a separate 28-photo list.
3. **Photographer approval flow.** Decide what the client sees after payment, and how the photographer reviews crops and approves or rejects an order.
4. **Store configuration.** Design the photographer-side UI for products, prices, packages, promos and branding.
5. **Tax and shipping.** Replace the flat rates with real tax and shipping-rate services.
6. **Favourites and the store.** Decide whether favourites should be offered first, or pre-filtered, in the Builder's photo step.
7. **Sync.** Decide whether favourites and the cart should sync across devices, which would require client identity.
8. **Portfolio source.** Decide where portfolio galleries come from in production: the photographer's real published galleries (with privacy controls per client) or a curated selection. Today they are slices of a folder with mock details.
9. **Portfolio privacy.** Client galleries are private by default. Define consent for showing a client's photos publicly, and whether client names appear.
10. **Enquiries.** Replace the `mailto:` buttons with an enquiry form that reaches the photographer's CRM, and decide what details it captures (date, location, genre).
11. **Portfolio photo viewer.** Decide whether portfolio photos should open in the gallery lightbox, and whether they can be shared.
12. **Who edits the cover.** In the prototype anyone can open the cover editor. In the product it should be photographer-only, and saved to the gallery rather than the device.
13. **Cover photo rules.** Decide whether an uploaded cover should be added to the gallery or kept separate, the minimum size for an upload, and whether photographers can set a focal point for crops on narrow screens.
14. **Who edits the footer, and where its details come from.** Like the cover, the footer editor should be photographer-only and saved to the gallery. Decide whether email, location and socials come from one photographer profile shared by every gallery and the portfolio, with per-gallery overrides, and whether social handles should be checked.
15. **Footer defaults per studio.** Decide whether photographers pick a default footer template and background for all their galleries, and whether the Dark background should wait for a full dark theme.
16. **Who edits collection headings, and how they're stored.** Like the cover and footer, the heading editor should be photographer-only and saved to the gallery. Headings are keyed by collection name today, so renaming a collection drops its custom words; in the product they should be keyed by collection id. Decide whether the note should also show in the collection tabs or the lightbox, and whether heading templates join the cover and footer in a studio-wide default.
17. **Sets.** Decide whether sets are shared with the photographer (for example as an album or print shortlist), sync across devices, can be renamed, and can have photos added or removed after they're made. Revisit the two-set limit, and whether bulk actions (download, buy) should be offered inside a set, since multi-select is off there today. Decide whether bulk download should be a single zip.
18. **Hidden photos.** Decide whether the photographer should see what a client hid (a signal of photos they don't like, or a privacy request), whether hiding should sync across devices and between people sharing a gallery, whether hidden photos should be excluded from downloads, the store and the cover picker, and whether to add Hide to the selection bar's bulk actions.
19. **Face recognition.** In the prototype, faces are found and grouped offline (`npm run photos:faces`) and a scan always "finds" the most photographed person. The product needs a face-recognition service that groups faces when photos are uploaded and matches a selfie against them, plus decisions on consent (opt-in per gallery, and for guests who appear in it), whether photographers can name, merge or hide face groups, whether clients can name faces, whether selfies are kept, and whether Find people should combine with collections, Favourites and Hidden.
20. **Downloads for real.** Decide how whole-set downloads are delivered (a server-built zip, emailed link for large sets, or per-file), what Web size means in pixels by default (2,048px today; the photographer picks 1,200 or 2,048px), how a watermark is applied to free copies, whether the download limit should count per visitor (needs sign-in or email to be fair across devices) or per gallery, and whether video downloads need their own panel option. For paid downloads: how purchases are tied to a visitor across devices (email at checkout today, but the ledger is per browser), whether a mixed cart (prints + files) should unlock files before the photographer approves the print order, refunds, and whether Digital Download should be on by default in new catalogs (it is in the prototype's main catalog).
21. **Real gallery sign-in.** Decide how approved people prove their email (magic link or one-time code rather than just typing it), how long a sign-in lasts (the prototype keeps it for the browser tab), whether a visitor can switch roles after signing in, and where sign-ins are reported to the photographer (Analytics → People).
