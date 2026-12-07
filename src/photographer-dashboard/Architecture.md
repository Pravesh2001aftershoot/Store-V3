# Photographer Dashboard: Architecture

The dashboard is an admin UI over settings that the client modules already own. It adds no data of its own: the gallery, the portfolio and the store each keep their settings next to their code, and both the dashboard and the client pages read the same saved values. See the app-wide [Architecture.md](../../Architecture.md) for everything else.

## Directory map

```
src/photographer-dashboard/
├── PhotographerDashboard.jsx  Shell: sidebar (full / rail / phone drawer; hidden via `matchPath` inside a gallery, an album and a store product / package screen), phone top bar, nested routes, Toaster
├── components/
│   ├── PreviewFrame.jsx       Live preview: client page in an iframe, device widths, scaled to fit; optional toolbar `heading` + `actions`; `toolbar={false}` + controlled `device` / `reloadKey` when a screen puts the exported `PreviewTools` (device switch, reload, Open) in its own header
│   ├── Modal.jsx              Short-form dialog (centred card; bottom sheet on phones)
│   ├── InlineName.jsx         Click-to-rename title
│   ├── SaveBar.jsx            "Unsaved changes" bar with Dismiss / Save (dark pill; bottom CTA bar on phones), used by Settings and, on phones, the store item screens
│   └── ui.jsx                 PageHeader, BottomCTA, PHONE_STACK, Stat, Chip, Tag, Empty, IconButton, Menu, PriceInput, Select
├── lib/hooks.js               useMedia, useDocked (≥960px), usePhone (<640px), useWideNav (≥1024px), useTopOffset
├── galleries/
│   ├── GalleriesPage.jsx      Gallery cards, search, card menu
│   ├── GalleryForm.jsx        New gallery / gallery settings modal (+ delete); exports `useDeleteGallery(gallery, onDone)`
│   └── GalleryCover.jsx       WithGallery: reads one gallery's cover + count inside its provider
├── gallery/
│   ├── GalleryTab.jsx         Route /galleries/:id/:step → GalleryProvider → left-hand `StepRail` (Back → /dashboard/galleries, then the five steps), the step (Design gets the image panel `PanelToggle` at the left of its preview toolbar; no step has a breadcrumb or title header), and on Design when docked the right-hand `PartsRail` (Gallery info, a divider, then Cover, Grid, Headings, Footer)
│   ├── useGalleryWorkspace.js Wires the library, cover, cover photo, headings, footer and grid
│   ├── SendToGallery.jsx      "Copy or move N photos" `Modal`: other gallery (`Select`), its set (`collectionsOf`), Copy / Move radio cards; runs `sendToGallery` into the target, then `onMoved(ids)` → the source's `library.transferOut` for a move; toast with **Open** → `/dashboard/galleries/<id>/photos`
│   ├── ImagePanel.jsx         Image panel, Design only: toggled by `PanelToggle` in `GalleryTab`, passed to `DesignStep` as `title` (state `panel` in `Workspace`, not persisted): album rename, Images / Videos, sets with add / rename / delete, per-photo move / remove / cover / copy or move to another gallery, multi-select (local `selected` Set, not persisted) with bulk move / remove / copy or move to another gallery (local `sending`, the photos in `SendToGallery`), drag to reorder via HTML5 drag and drop (`application/x-store-v3-photos`, same as Photos) into `library.place`, New Set; Full view → `<base>/photos`
│   ├── PhotosStep.jsx         Upload, collections, search by file name, selection, drag / ⌥+arrow reorder or move, selection bar
│   ├── DesignStep.jsx         Preview + right column with the open editor (chips + sheets when narrow); `designParts(ws)` for the rail
│   ├── GalleryInfoEditor.jsx  Design part "Gallery info": title, client, date, catalog, Delete in the EditorPane shell; saves live via `useGalleries().update`
│   ├── GridEditor.jsx         Default grid layout (new; in the gallery's EditorPane shell)
│   ├── SettingsStep.jsx       Access type, roles and links, then Access / Engagement / Privacy settings; draft + Save bar
│   ├── access.js              Settings model: defaults, load/normalize, rules (pinRequired, filterIncluded, saveBlocker), useGalleryAccess; `galleryAccessStore(id)` for reading any gallery's settings outside its provider (Contacts)
│   ├── Publish.jsx            usePublishing(meta) → { status, published, everPublished, publish, unpublish } (with toasts); PublishControl (Design toolbar: Publish button, then a status pill + Menu); StatusDot
│   ├── ShareStep.jsx          PublishFirst empty state until the first publish, DraftNote while back in draft, then the one-column share page (no PageHeader): "Share your gallery" card with Links (LinksPanel: cover + AccessOverview: links, passwords, PINs) / Email (EmailComposer) / QR code (QrPanel with QrCard tiles) tabs; EmailHistory is hidden for now
│   ├── share.js               Share settings (email template, wording, includes, QR options), email templates (BUILT_IN_TEMPLATES + useEmailTemplates), VARIABLES + fillVariables, allCodes, galleryExpiry, composeEmail, qrCards, qrFor (uqr), qrCardPNG
│   ├── VariableText.jsx       Subject / Message field with variable suggestions, + Variable menu and tinted tokens
│   ├── AnalyticsStep.jsx      Totals, download split, people list, person dialog, CSV export
│   └── analytics.js           Sample analytics for a gallery (buildAnalytics), toCSV, ago, shortDate
├── portfolio/
│   ├── PortfolioTab.jsx       /dashboard/portfolio: /portfolio preview + docked editor column + right-hand `PartsRail` (Profile, Intro, Work, Contact); chips + sheet below 960px; `?part=` in the URL
│   └── PortfolioEditor.jsx    One `EditorPane` per part (`PART_META`: title, tooltip detail, preview target): Profile, Intro, Work, Contact
├── website/
│   ├── WebsiteTab.jsx         /dashboard/website: /site preview + docked editor column + right-hand `PartsRail` (Site settings, divider, sections in page order); chips + sheet below 960px; `?part=` in the URL
│   └── WebsiteEditor.jsx      One `EditorPane` per part (`PART_META`: title, tooltip detail, preview target): Site settings, Hero, About, Portfolio, Pricing, FAQ, Contact
├── albums/
│   ├── AlbumsPage.jsx         /dashboard/albums: album cards (first spread), status chips, card menu; exports `AlbumForm` (New album modal: gallery, title, size, cover, auto design, spread count)
│   ├── AlbumDesigner.jsx      /dashboard/albums/:albumId: header (rename, status, Auto design, status action, ⋯), photo tray, spread canvas, `SpreadStrip`, Design / Comments panels; stacked tabs below 960px
│   └── Spread.jsx             `Spread` (one spread: pages, fold, layout frames; static or interactive with drop / swap / clear), `LayoutThumb`, `WithAlbumPhotos` (a gallery's photos + `byId` inside its provider)
├── contacts/
│   ├── contacts.js            Contacts model: saved contacts (`store-v3:contacts`), live gallery contacts from every gallery's approved lists (`galleryAccessStore(id)`), merged by email in `useContacts()`; `TYPES`, `LIMITS`, validation, CSV template (`downloadTemplate`, `COLUMNS`) and import (`parseCsv`)
│   └── ContactsPage.jsx       /dashboard/contacts: empty-state `UploadZone`, search + type `Chip`s, table (phones: a list), row `Menu`; `ContactForm` (Add / Edit contact `Modal`; adding has an optional second step, Add to a gallery), `LinkModal` (Add to gallery from the row ⋯), `GalleryPicker` (the gallery checklist both use) and `ImportModal` (pick → review → import)
├── account/
│   ├── account.js             Account model: settings (`store-v3:account`, `useAccount`), auto-renew (`store-v3:account-renew`, `useAutoRenew`), option lists (`COUNTRIES`, `LANGUAGES`, `TIME_ZONES`), `LIMITS`, `accountEmail(name)`, and the dummy subscription (`PLAN`, `nextRenewal(today)`, `transactions(today)`)
│   └── AccountPage.jsx        /dashboard/account/:tab?: header (initials, name, plan `Tag`, email), `Tabs` (Settings / Billing); `SettingsTab` (`Section` cards of `Field`, `SelectField`, `ToggleRow` with `Switch`; draft via `useDraft` + `SaveBar`), `BillingTab` (plan card, `Stat`s, Auto-renew, card, transactions table / phone list, `DownloadInvoice`)
├── store/
│   ├── CatalogsPage.jsx       Catalog list as Grid (`CatalogCard`) or Table (`CatalogTable`), toolbar (view switch, fulfilment filter, name search), shared ⋮ `CatalogMenu`, New catalog (who fulfils orders: a print lab → lab + markup, or self-fulfilled → everything / nothing / blank sheet / copy, with a markup on suggested prices for everything / nothing), Duplicate (name only), rename, delete
│   ├── LabFields.jsx          `InfoTip` (ⓘ with a tooltip bubble), `RadioCard` (the choice card), `LabPicker` (the labs as radio cards), `MarkupField` (markup slider + worked example: on a lab's cost with `lab`, on the suggested prices without)
│   ├── StoreTab.jsx           One catalog (/store/:catalogId): `Fulfilment` panel and `MarkupDialog`, summary, Products / Packages (`?view=packages`; an old `?view=quick-buy` opens Products), the products' Quick buy toggle (`QuickBuyToggle`: a column in the table, a lightning `IconButton` on the card), Table (Framer `Reorder`) or Grid (own pointer drag: `Grid` / `GridItem` hit-test the cards' rects; the dragged card's `x`/`y` motion values keep it under the pointer) layouts, both drag to reorder; New product, New package
│   ├── ItemScreen.jsx         /store/:catalogId/products/:itemId and …/packages/:itemId: `useStoreDraft` (its draft adds the unload warning), the Back leave confirm, picks the editor, provides `ScreenContext` (incl. `previewSrc` `/preview/<product|package>/<id>?catalog=`, `previewHref` for Open, `previewLabel`)
│   ├── orders.js              Orders model: seeded orders (`seed()`, fixed `NOW`, counted ids) with saved edits on top (`store-v3:dash-orders`); `useOrders()` (approve, cancel, setCrop, resend, addShipment, removeShipment), `STATUSES`, `METHODS`, `LINE_STATUSES`, `CARRIERS`, `lineStatus`, `totals`, `metrics`, `describeLine`, `orderNumber`
│   ├── OrdersPage.jsx         /store/orders: metric cards, status `Tabs` (`?status=`), orders table (phones: list)
│   ├── OrderScreen.jsx        /store/orders/:orderId: Items (package groups, Download / Adjust crop), `CropDialog`, Digital delivery, Order summary, Customer, Tracking, `AddTracking`; Approve / Mark as paid / Cancel
│   ├── OrderParts.jsx         `MethodLabel`, `OrderStatusTag`, `LineStatusTag`
│   ├── StorePageScreen.jsx    /store/:catalogId/page: the store home page's words and hero images (`copy`; `HeroImages` / `HeroSlot`, uploads through `readImage` from CustomProductEditor.jsx) as a live preview editor; `useStoreDraft`, its own `ScreenContext` (`previewSrc` `/preview/store?catalog=`), First fold / Sections / FAQ tabs, passes `target` to `EditorScreen` (the Sections tab follows the last-touched section)
│   ├── EditorScreen.jsx       Live preview editor shell: one header bar, split in two columns from 960px (back, title, `PreviewTools` + panel toggle | Reset, Dismiss / Save over the panel), ⌘S; owns the preview's `device` / `reloadKey`), toolbar-less `PreviewFrame` of the store page fed the draft (`data={{ item }}`, tab → `target`, or the `target` prop), docked settings panel (optional `panelTitle`, equal-width uppercase tabs, form); below 960px Edit / Preview; `SaveBar` on phones
│   ├── ProductEditor.jsx      Catalog products: Details, Description (tab id `content`; `ContentFields` → `edit.description` / `details` / `care` / `shipping`; read-only when `s.labFulfilled`), Options (offered on/off only, no prices: Sizes first, or Files / Price on digital products, then each delivered option and `ExtraOptions`; there's no separate Sizes tab), Pricing (printed products only; `VariantPrices`), panel titled "Customize Product"; added sizes / choices (`AddedSizes`, `AddedChoices` → `edit.added`) and new options (`ExtraOptions` → `edit.extra`) on non-digital products
│   ├── CustomProductEditor.jsx The photographer's own products, panel titled "Customize Product": Details, Description (`ContentFields`), Images, Options (`Sizes`, then `Options`; no prices; there's no separate Sizes tab), Pricing (book: `book.perExtra`; then `VariantPrices`)
│   ├── ContentFields.jsx      A product page's Product details (description + highlights), Care and Shipping fields; with `lab`, a read-only view under a lock note
│   ├── OptionFields.jsx       Shared by both editors: `OptionCard` (Style → `option.type`, Picture → `option.look`), `ChoiceRow` (look select → `choice.look`), `Field` (pill; `onRemove` puts ✕ inside), `FilledField` (labelled filled text box with its count inside), `AddButton`, `AddChoiceButton`, `QuickBuyField` (the Details tab's Quick buy switch, over the hook's `setProductQuickBuy`), `NumberInput`, `RemoveButton` (`trash`), `OPTION_TYPES`, `nextId`, `randomSwatch`, `blankChoice(type, id, look)` (swatches start at a random colour), `blankOption`
│   └── PackageEditor.jsx      One panel, no tabs: In the store, How it’s listed, Price (Discount / Set price: `packages[id].discount` or `packages[id].price`), contents (editable for custom packages)
└── *.md                       PRD, Architecture, DesignSystem, Interactions
```

Settings modules (outside this folder, owned by their module):

| Module | File | localStorage key |
|---|---|---|
| Gallery registry | `src/data/galleries.js` (`useGalleries`) | `store-v3:galleries` |
| Photo library | `src/gallery/lib/library.js` | `galleryKey(id, 'library')` (+ IndexedDB `store-v3-media` / `gallery-uploads`) |
| Grid defaults | `src/gallery/lib/settings.js` (`useGridDefaults`): `{ spacing, orientation, size, hover, corners }` | `galleryKey(id, 'grid')` |
| Cover / cover photo | `src/gallery/templates/cover/config.js`, `photo.js` | `galleryKey(id, 'cover')`, `galleryKey(id, 'cover-photo')` |
| Collection headings | `src/gallery/templates/set-header/config.js` | `galleryKey(id, 'sections')` |
| Footer | `src/gallery/templates/footer/config.js` | `galleryKey(id, 'footer')` |
| Portfolio | `src/portfolio/data/config.js` (`usePortfolio`) | `store-v3:portfolio` |
| Website | `src/website/data/config.js` (`useWebsite`) | `store-v3:website` |
| Albums | `src/data/albums.js` (`useAlbums`) | `store-v3:albums` |
| Contacts | `photographer-dashboard/contacts/contacts.js` (`useContacts`) | `store-v3:contacts` |
| Account settings | `photographer-dashboard/account/account.js` (`useAccount`) | `store-v3:account` |
| Auto-renew | `photographer-dashboard/account/account.js` (`useAutoRenew`) | `store-v3:account-renew` |
| Store catalogs | `src/data/storeConfig.js` (`useCatalogs`, `useStoreConfig`) | `store-v3:store` |
| Order edits (status, crops, last sent, parcels) | `photographer-dashboard/store/orders.js` (`useOrders`) | `store-v3:dash-orders` |
| Saved email templates | `photographer-dashboard/gallery/share.js` (`useEmailTemplates`) | `store-v3:email-templates` |

`galleryKey(id, name)` is `store-v3:gallery:<id>:<name>`, except for the sample gallery (`lexie-taylor`), which keeps the keys it had before galleries existed (`store-v3:gallery-<name>`), so earlier edits survive.

## Routing

`App.jsx` mounts `dashboard/*` → `PhotographerDashboard`, which has nested routes:

| Path | View |
|---|---|
| `/dashboard` | Redirects to `/dashboard/galleries` |
| `/dashboard/galleries` | `GalleriesPage` |
| `/dashboard/galleries/:galleryId/:step?` | `GalleryTab`; `step` is `photos` (default), `design`, `settings`, `share` or `analytics`. An unknown gallery redirects to the list, an unknown step to Photos. |
| `/dashboard/portfolio` | `PortfolioTab`; `?part=profile|intro|work|contact` picks the open editor (docked default: Profile) |
| `/dashboard/website` | `WebsiteTab`; `?part=site|hero|about|portfolio|pricing|faq|contact` picks the open editor (docked default: Hero) |
| `/dashboard/store` | `CatalogsPage` |
| `/dashboard/store/orders` | `OrdersPage`; `?status=pending|confirmed|cancelled|failed` picks the tab (none = All). Static segments rank above `:catalogId`, and catalog ids are generated (`cat…`), so they never clash. |
| `/dashboard/store/orders/:orderId` | `OrderScreen`; an unknown order shows "Order not found". The sidebar stays. The list's query is passed in `location.state.from` so ← Orders returns to the same tab. |
| `/dashboard/store/:catalogId` | `StoreTab`; `?view=packages` shows packages (anything else, including the old `?view=quick-buy`, shows products); an unknown catalog redirects to the list |
| `/dashboard/store/:catalogId/products/:itemId`, `…/packages/:itemId` | `ItemScreen` (`kind` prop); an unknown item redirects to the catalog. The sidebar is hidden from 640px. |
| `/dashboard/store/:catalogId/page` | `StorePageScreen`; an unknown catalog redirects to the list. The sidebar is hidden from 640px. |
| `/dashboard/albums` | `AlbumsPage` |
| `/dashboard/albums/:albumId` | `AlbumDesigner`; an unknown album redirects to the list. The sidebar is hidden from 640px, like inside a gallery. |
| `/dashboard/contacts` | `ContactsPage` |
| `/dashboard/account/:tab?` | `AccountPage`: Settings (no tab) or `billing`; any other tab redirects to `/dashboard/account`. Opened from the sidebar's profile row. |
| `/dashboard/gallery/:step?` | Old URL: redirects to the sample gallery |

Client routes in `App.jsx`: `/` redirects to `/dashboard` (the app's entry point), `/g/:galleryId` renders `GalleryPage` for that gallery, and `/site` renders `WebsitePage` (the photographer's website). The store's "Back to gallery" and the portfolio's "Gallery" link go to the active gallery's `/g/<id>`.

## Galleries: `data/galleries.js`

- **Registry.** A persisted list of `{ id, title, client, date, collections, catalogId, sample, created, status, publishedAt }`, newest first. `status` is `'draft' | 'published'` (every gallery, the sample included, starts and loads as `'draft'`); `publishedAt` is the first publish time in ms or `null`, set once and never cleared. `canShare(g)` (`!!publishedAt`) gates the Share step, so moving back to draft keeps sharing and the links. `id` is a slug of the title, made unique. `sample: true` means the gallery starts from the bundled sample photos; otherwise its base photos are empty and everything is an upload. `useGalleries()` returns the list plus `create`, `update`, `publish(id)` (status `published`, stamps `publishedAt` if unset), `unpublish(id)` (status `draft` only), `remove` (not the last one; also clears its settings keys) and `reassignCatalog`.
- **Which gallery a component is editing.** `GalleryProvider id` puts a gallery id in context, and `useGalleryId()` reads it (default: the sample). Every per-gallery settings hook is a `persistedFamily` keyed by `galleryKey(useGalleryId(), name)` (`forGallery(name, load, save)`), so the hooks kept their signatures. `GalleryPage`, `GalleryTab` and `WithGallery` (list thumbnails) each render inside a provider.
- **`useGalleryData(id)`** (`gallery/lib/useGalleryData.js`) is what a gallery page renders from: the gallery object with the studio's branding, its base photos and collections, its default cover, and the key for the client's own favourites, hidden photos and sets (the sample keeps its original key). `fallbackCover()` falls back to the first photo, then a placeholder.
- **The active gallery.** `GalleryPage` calls `setActiveGallery(id)` (kept in `sessionStorage`). The store `Layout` reads `useActiveGallery()` for its banner and "Back to gallery" link, and `storeConfig` uses it to choose the catalog.
- **Deleting** removes the registry entry, every `galleryKey(id, …)` value and the gallery's uploaded blobs (`purgeUploads`).

## Shared state: `lib/persisted.js`

Each settings module now builds its hook on `persisted(key, load, save?)` instead of `useState` plus its own `localStorage` effect:

- **One value per document.** `persisted()` keeps the value at module level and exposes `use()` (built on `useSyncExternalStore`), `get()`, `set()` and `subscribe()`. Every component reading it sees the same value, so the dashboard's Cover editor and the cover's preview card can't drift apart.
- **Synced across documents.** A `storage` event listener reloads the value when another tab or the preview iframe changes it. Values that arrive that way are not written back, so two documents never echo each other.
- **`persistedFamily(keyOf, load, save?)`** caches one `persisted` value per id (one per gallery). `load(key)` gets the key, so one loader serves every gallery.
- **`load()` sanitises.** It merges saved values over defaults and drops unknown or invalid ones, so an old or hand-edited value can't break a page.
- **`save()` can degrade.** The cover photo and portfolio portrait drop an upload that's too big for storage and keep everything else.

**Drafts: `lib/useDraft.js`.** Screens that edit a persisted value and save it with a button (`SettingsStep`, store item screens via `useStoreDraft`) hold the edits in `useDraft(saved, { warnOnLeave = true })`, which returns `{ draft, setDraft, dirty, reset }`. Two states: **clean** (the draft equals `saved`) follows `saved` when it changes in another tab or document; **dirty** keeps its whole draft whatever happens to `saved` and adds a `beforeunload` warning. `dirty` is a JSON compare (`same` from the same file), so an edit undone by hand is clean again when the data ends up identical, and a `null` draft is never dirty. Saving is the caller's: it writes the draft to its store, `saved` catches up and the draft is clean. The follow check compares against the previous `saved` captured before the ref is updated, because the `setDraft` updater only runs on the next render.

This was the only change needed to make the existing gallery editors usable from the dashboard. Their hooks (`useCoverConfig`, `useSectionConfig`, `useFooterConfig`, `useCoverPhoto`) keep the same API.

## Live preview: `PreviewFrame` + `lib/embed.js`

```
Dashboard document                          Preview iframe (/g/<id>?embed=1)
──────────────────                          ─────────────────────────
editor → persisted.set()                    persisted store (same key)
           │ localStorage.setItem             ▲  'storage' event → load() → re-render
           └──────────────────────────────────┘
PreviewFrame ── postMessage({type:'store-v3:preview', target}) ──▶ usePreviewTarget() → scroll

Store item editor (draft, not in localStorage until Save)
PreviewFrame data ── postMessage({type:'store-v3:preview-data', data}) ──▶ usePreviewData()
                  ◀── postMessage({type:'store-v3:preview-ready'}) ── page mounted / re-mounted
```

- The iframe loads the real client page (`/g/<id>` for a gallery) with `?embed=1`. `isEmbedded()` hides the page's own edit buttons (the cover's "Edit cover", the footer's and headings' pencils).
- **Targets.** The gallery accepts `cover`, `grid`, `footer` and `section:<collection>`. `footer` first loads the whole grid (the infinite list would otherwise keep pushing the footer away). The portfolio accepts `top` or an element id (`work`, `contact`). The website accepts `top` (Site settings, Hero) or a section id (`about`, `portfolio`, `pricing`, `faq`, `contact`). Messages from other origins are ignored.
- **Device widths.** The iframe is rendered at 1280, 820 or 390px and scaled with a CSS transform to fit the stage, so the page's own breakpoints (`useBreakpoint`, media queries) are true. On phones (`fit`) it renders at the stage's own width.
- **Drafts.** `PreviewFrame`'s `data` prop is for editors that don't save as they type. It's posted whenever it changes and again when the page posts `PREVIEW_READY` (on mount; the store `Layout` re-mounts pages when the catalog changes). `usePreviewData()` keeps the latest value at module level. `href` sets what Open loads (default `src`).
- **Store item screens.** `EditorScreen` loads `/preview/product/<id>` or `/preview/package/<id>` (`StorePreview`, inside the store `Layout`) with `?catalog=<id>`, and posts `{ item }`, the draft product or package (memoised on the `useStoreDraft` object, so it's sent only when the draft changes). The page renders `ProductView` / `PackageView` with `preview`; until the draft arrives it shows the saved item. Targets: `top`, `options` (Sizes / Files / Options tabs), `details`. `useStayOnPage()` cancels link clicks in the capture phase. Package prices come from the saved catalog (`slotValue` reads `productById`), the same as the list; lines whose product isn't saved yet are left out of the preview. **Store page screen.** `StorePageScreen` loads `/preview/store` (`StoreHomePreview` in `pages/StorePreview.jsx`) with `?catalog=<id>` and posts `{ item: resolveCopy(draft.copy) }`; the page renders `Home` with that `copy` (the saved words until it arrives). Targets: `top` / `hero`, `categories`, `bestsellers`, `packages`, `faq` (the sections' `preview-<id>` ids); a target whose section is hidden doesn't scroll. The catalog list (`StoreTab`) has no preview frame; its changes save straight away and "Preview store" opens the live store.

## Gallery tab

### Library (`gallery/lib/library.js`)

A layer of edits over the gallery's base photos (`gallery/data/photos.js`), which are never changed:

```js
{ collections: string[] | null,      // null = gallery.collections
  assign: { [photoId]: collection },  // moved photos
  order: photoId[] | null,            // display order; unknown ids sort after known
  removed: photoId[],
  uploads: [{ id, name, w, h, collection, added, src?, thumb?, ow?, oh? }] }
```

- `useGalleryLibrary(base, baseCollections)` returns `photos` (in the gallery: grouped by collection, then by order), `removed`, `all` and `collections`, plus the actions listed in the file. A photo whose collection no longer exists is shown in the first one.
- **`place(ids, collection, beforeId)`** is what the Photos step uses for every drag and ⌥/Alt+arrow move: it assigns the photos to `collection` and puts them just before `beforeId` (or at the end of that collection when `beforeId` is null) in one `setState`, so a move into another collection and its position can't get out of step. `reorder(collection, ids)` and `moveTo(ids, collection)` remain for whole-collection orders and "move to the end". Search (`PhotosStep`) only filters what's shown and is not persisted.
- **Uploads.** Each file is decoded with an `<img>`, drawn to a canvas at 2400px and 720px, and saved as two JPEG blobs in IndexedDB. Only the manifest goes in localStorage, because image data would quickly fill its ~5MB. Object URLs are cached per document (`urls`), and the hook re-renders when they resolve.
- **Copy or move to another gallery.** `sendToGallery(galleryId, photos, collection, { copy })` (module function, not the hook) appends entries to the *target* gallery's `uploads`, at the end of `collection`; `collectionsOf(galleryId, fallback)` reads that gallery's sets. A file uploaded in the browser (`blob:` src) keeps its id and IndexedDB blobs on a move, and gets a new id with duplicated blobs on a copy, so each gallery can delete its own. Any other photo (the bundled sample photos, or one already brought in) becomes a *linked* upload with a new id and its `src` / `thumb` / `ow` / `oh` stored in the manifest; linked entries skip IndexedDB and are always ready. After a move the source calls `transferOut(ids)`: its own uploads leave the manifest (blobs kept, they now belong to the target), base photos are added to `removed` because base photos can't be deleted.
- **Collections are keyed by name.** Renaming re-assigns every photo in the collection to the new name. Heading words are also keyed by name, so a renamed collection loses its custom heading words (known gap).
- **`GalleryPage` uses it.** The client gallery now builds its photos and collection order from `useGalleryLibrary`, so dashboard changes reach it. Client-side hiding, favourites and sets work on top as before.

### Workspace (`useGalleryWorkspace`)

`useGalleryWorkspace(data)` (inside the gallery's provider) calls the same hooks in the same order as `GalleryPage`: library → measured photos → cover config (`coverDefaults(gallery, count)`) → cover photo (`useCoverPhoto(coverPhoto, photos)`) → headings (`useSectionConfig(cover.config)`) → footer (defaults from `usePortfolio().profile`) → grid defaults. `sections` are computed from the library alone; client hiding is per device and doesn't apply here.

### Editors in the dashboard

`EditorPane` gained:
- **`inline`.** It renders in place, filling its parent, instead of as a fixed sliding panel. It still mounts a non-modal Radix `Dialog.Root` so the shared header (`Dialog.Title`, `Dialog.Close`) and Esc-to-close keep working.
- **`resetLabel`.** For example, "Reset product".
- **Optional `onClose` (inline).** Without it the pane can't be closed: no ✕, no Done, Esc is ignored, and the footer only shows if there's a Reset. `DesignStep` leaves it out when docked, since the parts rail switches editors; `editing` falls back to `'cover'` there. The open part is the `part` search param (`info` | `cover` | `grid` | `headings` | `footer`, anything else is ignored), read by both `DesignStep` and `PartsRail`; `DesignStep` sets it with `replace` and leaves other params alone. Closing a sheet removes it. Docked, `DesignStep` also keeps `panel` (plain state, default shown): the toolbar toggle collapses the editor column (`inert` while hidden), and a change of `part` sets it back to shown.
- **No tab bar for a single tab.**

`CoverEditor`, `FooterEditor` and `SectionEditor` accept `inline` and pass it through. With `inline`, `SectionEditor` drops its own preview stage and its scroll lock, because the dashboard's iframe is the preview. When not docked (under 960px), the dashboard passes `phone` to the panes so they open as bottom sheets. `SectionEditor` decides that itself, keeping its own stage.

### Analytics (`analytics.js`, `AnalyticsStep.jsx`)

There's no tracking backend, so `buildAnalytics(galleryId, client, photos)` generates sample activity with a seeded PRNG (mulberry32 over the gallery id). The same gallery always shows the same people; every event points at a photo in `ws.photos`, so thumbnails are real. It's recomputed when the photo ids change and nothing is saved (no storage key). A gallery with no photos returns `null` (empty state).

Shape: `{ anonymous, people: [person], totals }`. A person is `{ id, email, name, isClient, visits, firstVisit, lastActive, downloads: [{ photoId, at }], fullDownloads: [{ at, size }], shares: [{ photoId, at, via }], favourites: [{ photoId, at }], comments: [{ photoId, at, text }], orders: [{ id, at, items: [{ name, size, qty, price, photoId }], total }], spent }` (dates are ms timestamps). The first person is the gallery's client (`isClient`), always the most active. `totals` has `visitors` (people + anonymous), `identified`, `downloads`, `singleDownloads`, `fullDownloads`, `singleDownloaders`, `fullDownloaders`, `revenue`, `orders`, `favourites`, `shares`, `comments`. Order items use the bundled catalog's base size prices (`src/data/catalog.js`), not the gallery's catalog overrides.

`toCSV(people)` builds the export (one row per person, in the list's current filter and sort); `AnalyticsStep` downloads it as `<gallery id>-analytics.csv`.

### Settings (`access.js`, `SettingsStep.jsx`)

`useGalleryAccess()` is `forGallery('access', load)`, saved under `galleryKey(id, 'access')` (`store-v3:gallery-access` for the sample). Shape:

```
{ mode: 'anyone' | 'roles', roles: ['client' | 'guest' | 'vendor'], singleLink, expiry: { all },  // the gallery's one expiry date for every link, yyyy-mm-dd or ''
  slug: { custom, value },   // gallery name in the link; custom false = slugify(gallery title)
  data: { anyone, client, guest, vendor } }  // one audience each:
{ signIn: 'none' | 'collect' | 'approved' | 'password',   // anyone: none/collect/approved; a role: password/collect/approved
  collectEmail: { on }, approved: { on, people: [{ id, name, email, phone }] },  // on flags mirror signIn (older readers)
  pin: { on, value },   // value: letters and numbers, 4–20 (PASSWORD_RE)
  faceSearch: { on, scope: 'all' | 'own' }, comments, filterByFace, favoriting, hideImages: { on, bulk },
  screenshot, downloads: { on, pin: { on, code }, personalUse, image: { on, sizes: { web, high }, highFree, limit,   // highFree: false = High res is paid when the store sells it
    web: { edge: 1200 | 2048, watermark } }, video: { on } },   // Web size's long edge (default 2048) and watermark (default off)
  sharing: { on, image, video }, sets: { on, hidden: [collection title] } }
```

- `load` runs `upgrade()` (settings saved before `signIn` existed get it from the old switches: anyone `collect` or `none`, a role `approved` or `collect`), merges over `defaults()` keeping only values of the right type, then `normalize()`s. `defaults()` are the Revamp PRD's section 5 (see the PRD, R14i); Vendor copies Guest.
- `normalize()` keeps roles in Client, Guest, Vendor order, keeps `signIn` to the audience's allowed methods (`SIGN_IN`), mirrors it into `collectEmail.on` / `approved.on`, clears `downloads.image.limit` when `!emailSignIn(d)`, and sets `pin.on` when `pinRequired(s, role)`.
- Rules: `pinReason(s, role)` is `'password'` (Password only), `'shared'` (one link for all roles, not approved, and two or more roles without an approved list) or null; `pinRequired` is its boolean. `filterForced(d)` is `true` (face scan + `all`), `false` (face scan + `own`) or `null`; `filterOn(d)` is that or the saved switch. `emailSignIn(d)` is `collect` or `approved`.
- Links: `LINK_HOST` (`gallery.aftershoot.com/`), `slugOf(s, title)`, `slugify(v)` and `linkEnding(s, aud)` (`/view`, or `/<role>` with a link per role).
- `saveBlocker(s)` returns the first problem as `{ message, aud, field }` (`field`: `roles`, `slug`, `pin`, `sizes`), or null; it also rejects two single-link roles with the same password (case-insensitive). `changeSummary(before, after, title)` lists `[{ label, effect, breaking }]` for the Save summary, comparing each audience with the same audience before (or with `anyone` when roles were just turned on). Limits are whole numbers up to `LIMIT_MAX` (99999), `''` meaning no limit.
- `SettingsStep` keeps its draft in `useDraft(saved)` (edits go through `structuredClone` + `normalize`) and only calls the setter when the Save summary is confirmed; Dismiss is `reset()`. A blocked Save sets `tried`, switches to `blocker.aud` and marks the field red. Following another tab while clean and the `beforeunload` warning while dirty come from `useDraft`.
- Set visibility stores hidden collection titles, so new collections show by default.
- The client gallery reads this through `useGalleryAccess()` in `src/gallery/lib/visitor.js` (`resolveVisitor`, `permissionsFor`; see the root `Architecture.md`, Client gallery → Sign-in and permissions). The preview frame loads the gallery with `?embed=1`, which skips sign-in and shows every action.

### Share (`share.js`, `ShareStep.jsx`)

Everything is derived from `useGalleryAccess()`; the step only saves the photographer's wording and choices, `useShareSettings()` = `forGallery('share', load)` under `galleryKey(id, 'share')` (`store-v3:gallery-share` for the sample):

```
{ template,                               // id of the email template the wording started from ('ready' by default)
  subject, message,                      // '' = use defaultText(gallery); the message includes the sign-off
  credentials: { all, client, guest, vendor }, // email: which credential groups go in, all true by default
  qr: { pin } }                            // download PIN printed under the QR code (false); passwords always are
```

Email templates: `BUILT_IN_TEMPLATES` (`ready`, `favourites`, `expiring`, `thanks`; `[{ id, name, subject, message }]`, `ready` has both empty so it is the default wording) plus the photographer's own, account-wide (not per gallery) via `persisted(TEMPLATES_KEY)` under `store-v3:email-templates`: `[{ id: 'own-<base36 time>', name, subject, message }]`, names capped at `TEMPLATE_NAME_LIMIT` (40), at most `TEMPLATE_LIMIT` (20). `useEmailTemplates()` gives `{ builtIn, own, full, find(id), create({ name, subject, message }) → id, update(id, patch), remove(id) }`; `find` falls back to `ready` for an unknown id (a template deleted while a gallery still pointed at it). `EmailComposer` treats the wording as edited when `share.subject`/`share.message` differ from the picked template's, which drives the Save changes / Reset links; `SaveTemplate` (in `ShareStep.jsx`) is the name dialog.

and the emails sent, `useShareHistory()` = `forGallery('share-history', loadHistory)` under `galleryKey(id, 'share-history')` (`store-v3:gallery-share-history` for the sample): `[{ id, at, to: [email], subject }]`, newest first, capped at `HISTORY_LIMIT` (50). `record({ to, subject })` prepends an entry; `EmailComposer`'s Send calls it with the filled-in subject after the recipient checks pass. `formatSent(at)` gives `{ date: '19 / 11 / 2026', time: '5:20 PM' }`. In `ShareStep.jsx`, `EmailHistory` keeps its open/closed state in local `useState` (closed on every load, not persisted), and `Recipients` renders the "+ n more" tooltip through `createPortal` to `document.body` with fixed coordinates from `getBoundingClientRect()`.

- `linkFor(access, aud, base)` is the shared link for `anyone` or a single link, else `?role=<aud>`. `expiryFor(access)` is `expiry.all`: one date for every link. `codesFor(access, aud)` gives `{ password, pin }` ('' when off); `allCodes(access)` lists `{ aud, password, pin }` for every audience that has one. `galleryExpiry(access)` is `expiry.all` too (it fills `{expiry_date}`). `linkFor` and `expiryFor` feed the access overview and the client gallery (`visitor.js`); the email uses the gallery link `base` (a role-mode visitor picks their role) except with a link per role, where each role's credentials carry `linkFor(access, role, base)`; QR cards follow `qrCards`.
- `credentialGroups(access)` → `[{ key, roles, label }]`, the email's credential checkboxes: `all` / ['anyone'] "Add gallery credentials" without roles; with one link for all roles `all` / every role "Add user credentials" while every role's `codesFor` (password + download PIN) is the same, else one per role; with a link per role one per role ("Add client credentials"). `key` indexes `share.credentials`. `credentialParts(access, aud, base)` → `{ link, approved, password, pin, expiry }` for the checkbox detail line and the email.
- `composeEmail({ gallery, access, base, share, to })` builds the one email for everyone, `{ subject, body }`: the message, then the ticked credentials. With one link: "View the gallery: <base>", with roles "When it opens, choose Client or Guest." and a line per ticked role (approved sign-in, password, download PIN), then "The link works until …". With a link per role: a block per ticked role (role name, "Link: <base>?role=<role>", sign-in, password, download PIN), then "The links work until …". There's no separate sign-off: the default message ends with one, and a saved `closing` or `include` from older versions is ignored. Variables in the saved wording stay as typed (`{client_name}`) and are filled at build time: `VARIABLES` lists the keys (`gallery_name`, `client_name`, `client_email`, `expiry_date`), `VARIABLE_RE` matches `{name}` or `${name}` (any case, spaces = underscores), `variableValues({ gallery, expiry, to })` gives `gallery.title`, `gallery.client`, `to[0]` and the formatted `galleryExpiry` ('' when missing), and `fillVariables` swaps them in, leaving unknown names alone.
- `VariableText` is a growing `<textarea>` over a backdrop of the same box and type with transparent text, where variable runs get tints; the suggestion list is placed with a hidden mirror div measuring the caret. Recipients aren't saved: `EmailComposer` keeps the ticked approved groups (`picked`, all to start) and the typed addresses (`typed`) and builds `to` from both, de-duplicated.
- QR codes come from `uqr` (`encode`, ECC M, no border): the card draws them as one SVG path with `crispEdges`; `qrCardPNG` draws a 1080 × 1350 canvas (title, code at whole-pixel offsets, caption, lines) (and an optional `tag`, the role, above the title) and returns a data URL that's downloaded as `<gallery>-qr.png`, or `<gallery>-<role>-qr.png` for a role's card. `qrCards(access, base, share.qr)` gives the cards to show, `[{ key, role, url, lines }]`: one for the gallery link (lines per role plus the role hint when one link serves every role), or with a link per role (`singleLink` off) one per role for `linkFor(access, role, base)` with only that role's codes.

### Grid defaults

`useGridSettings()` (client) now starts from `useGridDefaults()`, the photographer's choice, and the URL only carries values that differ from it. The Layout menu and shared links behave as before.

## Portfolio tab

`usePortfolio()` (`portfolio/data/config.js`) returns the resolved profile (stored fields over the mock `profile`; empty text falls back), the visible `galleries` and `genres` (title and label overrides, hidden ones removed, genres in the photographer's order), `allGalleries` and `allGenres` for the editor, section settings and setters. `Hero`, `Contact`, `PortfolioHeader`, `WorkGrid`, `ProjectPage` and the gallery's `FooterSection` read from it instead of importing `profile` or `galleries` directly. The portrait is `{ id }` (a portfolio photo) or `{ src }` (an upload at 1200px, as a data URL in localStorage).

## Website tab

`useWebsite()` (`src/website/data/config.js`) stores `{ site, order, hidden, hero, about, portfolio, pricing, faq, contact }` under `store-v3:website`:

- `order` — the movable sections (`about`, `portfolio`, `pricing`, `faq`); `load()` drops unknown ids and appends missing ones. `hidden` — switched-off section ids. `sections` (returned) is `['hero', ...order, 'contact']` minus hidden ones: the page order.
- Text is stored as typed; empty falls back to `fallbacks(profile)` (some read the portfolio profile). Photos are `{ id }` of a portfolio photo (`landscapePhotos` for the hero, `portraitPhotos` for About) or `null` for the default.
- `pricing.packages: [{ id, name, price, unit, description, features: [string], featured }]` (ids `pkg-<base36>` from `newId`), `faq.items: [{ id, q, a }]`. The resolved values drop unnamed packages and incomplete questions. `portfolio.featured` is a list of portfolio gallery slugs; resolved `portfolio.galleries` is those still visible (or the newest), cut to `count` (3 or 6).
- It reads `usePortfolio()` for the profile and visible galleries (returned as `pf`), so profile edits flow into the website.
- Setters: `setSite`, `setHero`, `setAbout`, `setPortfolio`, `setPricing`, `setFaq`, `setContact` (a patch or `(section) => patch`), `toggleSection`, `moveSection(id, ±1)`, `resetSection(id)`, `reset`. `LIMITS` holds every character and count limit.

`src/website/WebsitePage.jsx` renders the sections in `sections` order, each with its id, and handles the preview target. It reuses `ProjectCard` from the portfolio, and `Accordion`, `Field`, `Reveal`, `SplitText` and `Button` from `components/ui`. The contact form is local state only.

## Store: catalogs

`data/storeConfig.js` is imported for its side effect in `main.jsx`, before anything reads the catalog. It stores `{ catalogs: [{ id, name, created, fulfilment, blank, products, order, categoryOrder, packages, packageOrder, custom, customProducts, quickBuy, copy }] }` under `store-v3:store`; the single set of edits saved before catalogs existed is migrated into the Main catalog (`id: 'default'`).

1. It snapshots the catalog as delivered (`original`).
2. It picks the **active catalog** for this document, first match wins: the dashboard's override (set by `useStoreConfig(id)` while a catalog is open), `?catalog=<id>` (Preview store; kept in `sessionStorage` for that tab until the client opens a gallery), the active gallery's `catalogId`, then the Main catalog.
3. `apply(catalog)` rebuilds each product and package from the snapshot plus that catalog's edits, (a catalog product's edit is `{ hidden, name, tagline, badge, prices, off, files?, added?, extra?, pricing?, variantPrices?, showCare?, showShipping? }`: `added` = `{ [optionId]: [value] }` sizes `{ id, w, h, price }` or choices `{ id, label, delta, hex?, note? }` appended after the delivered values, ids `x1`…; `extra` = new options `[{ id: 'xo1'…, label, type, values }]` appended after the delivered options. `resolveProduct` sanitises both (`readAddedSize`, `readChoice`), drops unnamed choices and empty options, and ignores them on digital products; a package's edit is `{ hidden, name, tagline, discount, price?, popular }`, where `price` is a fixed price that replaces the discount, kept when it's a number ≥ 0, and `editPackage` drops keys patched to `undefined`, so `{ price: undefined }` goes back to the discount) and writes the result into the **same objects** that `productById` and `packageById` hold. It then refills the `products` and `packages` arrays with the visible ones, in the catalog's order. A catalog's `customProducts` and `custom` packages are added to `productById` / `packageById`; other catalogs' are registered too (hidden), so a cart line holding one still prices.
4. It re-applies whenever the stored catalogs, the gallery registry, the active gallery or the override change, in this document or another, and bumps the version `useCatalogVersion()` reports.

**Fulfilment:** `fulfilment` is `{ by: 'self' | 'lab', lab: labId | null, markup, priceMarkup }` (`readFulfilment`: a known lab from `data/labs.js`, `by: 'lab'` only with a lab, `markup` clamped to `MARKUP`, `priceMarkup` clamped to `RETAIL_MARKUP`; missing = `{ by: 'self', lab: null, markup: 1, priceMarkup: 0 }`, so older catalogs are self-fulfilled at the suggested prices). `markup` is the markup on a lab's cost; `priceMarkup` is a separate key, used only with no lab, so older self-fulfilled catalogs (stored with `markup: 1`) don't double their prices. `sheetOf(cat)` gives the delivered products a catalog starts from: none when `blank`; without a lab `retailSheet(priceMarkup)`: every delivered product, with each printed product's size price and add-on delta replaced by `retailMarked(v, priceMarkup)` and the original kept as `suggested` on each value (digital products untouched; cached per markup; 0 = the delivered sheet itself); or with a lab `labSheet(lab, markup)`: the lab's products (and the digital ones, untouched) with each size price and add-on delta replaced by `marked(labCost(lab, v), markup)` and the lab's `cost` kept on each value (cached per lab and markup). `productDefs`, `catalogProduct`, `summary` and `productDef(id)` read it, so the editor's "was" prices and the list's struck-through price are the marked-up ones; edits in `products[id].prices` still win. `packageDefs` keeps only delivered packages whose lines all use products on the sheet. `apply()` marks every delivered product or package not offered as hidden in `productById` / `packageById`. On a lab-fulfilled catalog (`by: 'lab'`) `resolveDef` ignores `added` / `extra`. The API adds `fulfilment`, `lab`, `labFulfilled`, `markup` (the one in force: `fulfilment.markup` with a lab, otherwise `fulfilment.priceMarkup`) and `setMarkup(fraction)`, which writes `markup` with a lab and `priceMarkup` without. Fulfilment is set when the catalog is created and copied with it; it can't be changed afterwards. `{ by: 'self', lab }` (a lab's sheet as a starting point for a self-fulfilled catalog) works in the data layer but New catalog doesn't offer it.

`useCatalogs()` lists catalogs with `create(name, 'all' | 'none' | 'blank' | <id to copy>, fulfilment?)` (New catalog's print-lab choice is `create(name, 'all', { by: 'lab', lab, markup })`, and self-fulfilled Everything / Nothing is `create(name, 'all' | 'none', { by: 'self', lab: null, priceMarkup })`; `fulfilment` is ignored for a copy, which keeps its source's, and for a blank sheet). `'blank'` sets `blank: true` (copied with the catalog, `false` when missing): `productDefs` / `packageDefs` then leave out the delivered products and packages, so the catalog's lists, `summary` and the store hold only its own products and packages, and `apply()` marks the delivered ones hidden in `productById` / `packageById` (still resolvable for old carts). With no product to use, `createPackage` starts with no slots and `addSlot` does nothing. `useCatalogs()` also has `rename`, `remove` (not Main) and `summary(c)` (counts, lowest price, thumbnails, edit count). `useStoreConfig(id)` returns one catalog with the old setters plus `createPackage`, `editCustom`, `deletePackage`, `addSlot`, `editSlot`, `removeSlot`, and for the photographer's own products `createProduct(category)`, `editOwnProduct(id, patch | fn)`, `deleteProduct(id)` (also drops it from custom packages), `isOwnProduct(id)` and `productDef(id)`. `editProduct(id, { hidden })` works for both kinds, so the list's switch needs no special case. `useStoreDraft(id)` returns the same API over an in-memory copy of the catalog (both build it with the internal `useCatalogApi(cfg, setCfg, live)`; a draft resolves every product from the draft with `resolveDef` instead of reading `productById`), plus `dirty`, `save()` (replaces the catalog in `store-v3:store` with the draft) and `dismiss()`. The draft is `useDraft(catalog)`, so while not dirty it follows the saved catalog, and while dirty it warns before the tab closes. Editing a delivered product writes an override even when it equals the default (e.g. `products.canvas = { name: 'Gallery Canvas' }`), so typing the original value back leaves the item dirty. `deleteProduct` / `deletePackage` stay live. `ItemScreen` uses it; the list (`StoreTab`) stays live, so its switches and reordering save straight away. `setCategoryOrder(ids)` saves `categoryOrder` (category ids; `null` = the delivered order, sanitised to known ids on load, copied with the catalog, cleared by `reset`, counted in `edited`); the hook's `categories` is the catalog's order (`categoriesOf(cat)`), and `apply()` splices the shared `categories` array from `catalog.js` into that order in place, so the store's `Layout`, `Shop` and `Home` follow without changes. `CategoryOrder` in `StoreTab.jsx` keeps a local draft and saves on Save order. The list's Table / Grid choice is a per-browser preference under `store-v3:dash-catalog-layout` (`'table'` | `'grid'`); the catalogs page's own Grid / Table choice is `store-v3:dash-catalogs-view` (`'grid'` | `'table'`, Grid by default), a `persisted()` value in `CatalogsPage.jsx`. Its fulfilment filter and search are local state, not saved. `allProducts` includes custom products (hidden ones too) in the catalog's order. A copied catalog gets new ids for its custom products and packages (with package lines, the product order and quick buy remapped), so catalogs never share one. **Quick buy:** `quickBuy` is `[{ category, products: [productId] }]` (up to `LIMITS.quickBuy` = 5, categories in Buy-panel order) or `null` for `QUICK_BUY_DEFAULT`; `readQuickBuy` keeps known categories, each once. The hook returns `quickBuy` (the list, or the default), `quickBuyCustom`, `setQuickBuy(list | null)` and the per-product API the list and editors use: `quickBuyOn` (entries whose category is known and has a single-photo product, sorted into the catalog's category order), `inQuickBuy(p)`, `quickBuyBlock(p)` (`'ineligible'`, `'full'` when the product's category isn't on and `LIMITS.quickBuy` are, or `null`) and `setProductQuickBuy(p, on)` (adds the product to its category's entry, appending the category if needed; removing a category's last listed product drops the entry; the first change writes the default out as a custom list; returns false when blocked). There's no stored quick-buy order of its own: the dashboard and `quickBuyMenu()` both follow `categoryOrder`. `deleteProduct` drops the product from it; `reset` leaves it. `quickBuyEligible(p)` (`p.mode === 'unit'`) decides which products can be listed; the gallery reads it through `quickBuyMenu()` (root Architecture.md). **Store page words:** `copy` is `null` (the delivered `STORE_COPY`) or `{ hero, sections, faq }` where every key is optional (shape in the `storeConfig.js` header); `readCopy` keeps known keys, cuts text to `LIMITS.headline` 60 / `intro` 200 / `cta` 24 / `eyebrow` 24 / `heading` 60 / `question` 100 / `answer` 400 and the FAQ to `LIMITS.faq` 8. `copy.order` is the sections below the hero (null = `COPY_SECTIONS` order); `readOrder` keeps known ids once and adds missing ones at the end, and `resolveCopy` always returns a full `order`, which Home maps over. `resolveCopy(copy)` fills every key: empty headline, intro, buttons and headings use the delivered words, an eyebrow stored as `''` stays empty, FAQ entries without a question are dropped. The hook returns the raw `copy`, `setCopy(fn)` (`fn(copy)` → next copy, starting from `{ hero: {}, sections: {}, faq: null }`) and `resetCopy()` (back to `null`). Copied by Duplicate; the catalog's `reset` leaves it. The store's Home reads the live catalog's through `useStoreCopy()`. **Hero images:** `copy.hero.images` is three slots (null = delivered) of `{ kind: 'photo' | 'product', photo, upload, product }`; `readSlot` keeps only `data:image/` uploads. `heroImage(i, slot, productsOnSale)` resolves one against `HERO_IMAGES` (Left: photo `p1027`; Top right / Bottom right: the 1st / 5th product on sale): a missing or hidden product falls back to the default one, and with no product at all the slot shows a photo. Home renders it as a photo (`upload.src` or `getPhoto(photo)`) or `ProductMockup` with `items=[{ photoId }]`; the editor uses the same function over the draft's products on sale. Uploads are 1000px JPEG data URLs (quality 0.8) and count toward `STORE_BUDGET`.

**Product page text.** Printed catalog products carry `shipping` and `care` strings (defaults filled in `catalog.js`, albums get their own). A catalog's product edit can set `description`, `details: [string]`, `care` and `shipping` (`LIMITS.care` / `LIMITS.shipping` 300); empty text keeps the delivered words. On a lab-fulfilled catalog `resolveDef` drops those edits (`LAB_LOCKED`) and sets `shipping` to `labShipping(lab)`. `ProductView` shows Shipping & production and Care only when the product has that text.

**Custom products** have the same shape as a catalog product (`src/data/catalog.js`), plus `custom: true`, `hidden`, `care`, `shipping`, `showCare` / `showShipping` (false leaves the section off the page; `resolveCustom` and `resolveProduct` set `care` / `shipping` to undefined, and a lab-fulfilled catalog ignores them via `LAB_LOCKED`) and `images: [{ src, w, h }]` (JPEG data URLs, 1000px, quality 0.8). `blankProduct(id, category)` is the starting point; `readCustomProduct` sanitises stored ones on load (known category, `size` option first with labels rebuilt from `w × h`, numbers clamped to `LIMITS`); `resolveCustom` makes the store-facing copy (empty name → "Untitled product", unnamed choices and empty options dropped, book max ≥ min). Own products store `pricing` and `variantPrices` on the definition, like a catalog product's edit (below). `style` is one of `LOOKS` and picks the `ProductMockup` branch; `mode` is one of `MODES`. Their edits live in the definition itself, so **Reset** leaves them alone. `storeSize()` and `STORE_BUDGET` (3.5M characters) stop image uploads before localStorage fills up. `src/state/store.jsx` drops saved cart lines whose product or package no longer exists.

**Variant pricing.** Printed products are always priced by variant. `variantPrices: { [variantKey]: number }` sit on a catalog product's edit or an own product's definition. `variantKey(product, variant)` (`lib/pricing.js`) is `optionId:valueId` for every option, sorted by option id, joined by `|` (e.g. `frame:walnut|glazing:acrylic|mat:none|size:8x10`). `applyPricing(next, src)` in `storeConfig.js`, run at the end of `resolveProduct` and `resolveCustom`, sets `pricing: 'variants'` and copies them onto the resolved product whenever `canPriceVariants(next)` (not digital, `variantCount` ≤ `LIMITS.variants` = 200; a size-only product's combinations are its sizes), keeping only finite prices ≥ 0 for combinations the product still offers; a stored `pricing` is ignored. Over the limit the product resolves without `pricing` and every combination costs its starting price. The stored map is left alone, so switching a choice off and on keeps the prices. `setVariantPrice(id, key, price | null)` writes one entry for either kind of product (functional update, so **Same price for all <size>** → Apply calls it once per combination); **Reset prices** goes through `editProduct(id, { variantPrices: {} })` / `edit({ variantPrices: {} })`. The starting price (`optionsPrice`) comes from the catalog's size prices and deltas (and `edit.prices` saved before), an added size's `price` (1.4× the last) and an added choice's `delta` (0); neither editor edits them any more. `unitPrice` uses `variantPrice(product, variant)`: the combination's own price, else `optionsPrice` (size + deltas); `fromPrice` is the lowest over `allVariants`; `choicePrices(product, variant, optId)` gives the client's option pickers each choice's price. A lab markup or `setMarkup` doesn't change variant prices; `MarkupDialog` counts them among the prices the photographer set. UI: `store/VariantPrices.jsx` (`VariantPrices`, `showsPricing`, and `PriceList` for a digital product's Price section), on both product editors' Pricing tab (`tab === 'pricing'`; `EditorScreen`'s `TARGETS` scrolls the preview to `options` for it).

So `lib/pricing.js`, the store pages, the builder and the cart work unchanged:
- Hidden products and packages stay in the `…ById` maps, so existing cart lines still price correctly.
- An option value that's switched off falls back to the option's first value through `getValue()`.

**Digital products** (`digital-download`, `digital-gallery`, category `digital`; `digital: true`) are ordinary catalog products, so hiding or repricing them works like any other. Digital Download's file versions are stored per catalog as `products['digital-download'].files: [{ id, edge: px | null, watermark, price, gallery: { on, price, discount } }]` (written whole by `ProductEditor`'s `FileList` through `editProduct`; new ids `f-<base36 time>`), and `resolveProduct` swaps them in for the delivered `size` values via `readFiles` / `fileValue`. Files saved before whole-gallery offers get `{ on: true, price: 199 }` on the original and none on the rest. The Whole Gallery Download (`galleryOf`) is rebuilt from the versions with `gallery.on` in `resolveDef`, so its prices always follow Digital Download's Files tab. `catalogProduct(catalogId, productId)` (`src/data/storeConfig.js`) returns one product as a given catalog resolves it (prices, `hidden`); Settings → Downloads uses it to say whether the gallery sells High res, and the client gallery's `useDownloadRules()` reads the active catalog for the same decision. `StoreTab` shows their mode (`MODE.gallery`), `PackageEditor` leaves them out of package contents and `CustomProductEditor` leaves the `digital` category out of its Category select. Purchases are stored per gallery under `galleryKey(id, 'purchases')` (`src/data/purchases.js`, listed in `GALLERY_SETTINGS`, so they're cleared with the gallery).

`Layout` keys its outlet on `useCatalogVersion()`, so store pages re-mount and re-read the catalog after a change.

## Store: orders (`store/orders.js`)

Orders are seeded, not stored: `seed()` builds 34 orders from a seeded random (`rng(20261204)`), real products and variants from `catalog.js` (prices from `variantPrice`, packages from `packageById` at `packagePrice`), the gallery's `photos`, 12 customers and 6 gallery titles, dated back from a fixed `NOW` (Dec 4, 2026) so ages and statuses don't drift. Line, bundle and parcel ids are counted (`sid()`), so saved edits keep matching after a reload. Order shape: `{ id (24 hex), name, email, phone, shipping, billing (null = same), galleryId, galleryTitle, placedAt, method ('stripe' | 'square' | 'paypal' | 'cash'), status ('pending' | 'confirmed' | 'cancelled' | 'failed'), lines: [{ id, productId, variant, photoId, orientation, crop, qty, price, bundleId? }], bundles: [{ id, packageId, name, price }], shippingCost, discount (fraction), taxRate, sentAt, shipments: [{ id, carrier, number, url, lineIds, delivered, addedAt }] }`. Lines in a bundle have `price: 0`.

The photographer's changes are saved in `store-v3:dash-orders` as `{ [orderId]: { status?, crops?: { [lineId]: crop }, sentAt?, shipments? } }` (`load` keeps known statuses, finite crops, and well-formed parcels with the tracking number cut to `LIMITS.tracking` 40 and the link to `LIMITS.url` 300). `useOrders()` merges them over the seed (a saved crop also sets `cropEdited`) and returns `approve(id)` (→ confirmed, `sentAt` now), `cancel(id)`, `setCrop(id, lineId, crop)`, `resend(id)`, `addShipment(id, { carrier, number, url, lineIds })` and `removeShipment(id, shipmentId)`; the first parcel change copies the seeded parcels into the saved list. Derived: `lineStatus(order, line)` (pending → `awaiting` online / `unpaid` cash; cancelled; failed; a file → delivered; a print → its parcel's shipped / delivered, else production), `totals(order)` (items + bundles, discount, shipping, tax at `taxRate`, total, to the cent), `metrics(orders)` (count, this month, pending, revenue and average over confirmed orders). `describeLine(line)` gives the product, photo, options label (`variantLabel`), crop aspect (`cellAspect`) and print inches (`frameInches`); `clampLineCrop` clamps a crop to that frame. The crop editor reuses the client side's `components/CropEditor.jsx` and `lib/crop.js` (`printDpi`, `quality`).

## Album designer: `data/albums.js`

- **Album.** `{ id, title, galleryId, size, cover, status, spreads, comments, created, updated, sentAt }`. `size` is one of `SIZES` (`8x8`, `10x10`, `12x12`, `14x11`; page inches, a spread is two pages, `spreadRatio(size)` = 2w ÷ h). `cover` is `linen | leather | photo`. `status` is `draft | review | approved | ordered`.
- **Spread.** `{ id, layout, photos, bg }`. `layout` is a `LAYOUTS` id; each layout lists its frames as `[x, y, w, h]` in % of the spread (the fold is at x = 50) and an `orient` hint per frame. `photos` holds one photo id or `null` per frame. `bg` is `white | stone | black` (`bgClass` maps to `bg-white`, `bg-surface-2`, `bg-type-0`). `relayout(spread, id)` keeps the photos that fit; `newSpread()` is an empty Pair.
- **Comments.** `{ id, spreadId, author: 'client' | 'you', text, at, resolved }`. `openComments(a)` counts unresolved client comments; `emptyFrames(a)` counts empty frames.
- **`autoDesign(photos, count)`** walks a fixed layout rhythm and fills each frame with the next photo of the frame's orientation (looking up to six photos ahead), each photo once.
- **Lifecycle (status state machine).** `STATUS` lists each status with its `label`, tag `tone`, `next` (its primary move, the designer's header button) and `locked`. `MOVES` lists the only transitions, each with the statuses it starts `from`, the status it goes `to`, an optional `check(a)` returning why it can't happen yet, and an optional `apply(a)` for extra fields:

  | Move | From | To | Blocked when | Also sets |
  |---|---|---|---|---|
  | `sendForReview` | draft | review | n/a | two sample client comments, the first time |
  | `approve` | review | approved | open client comments ("Resolve N client comments first") | n/a |
  | `sendToLab` | approved | ordered | empty frames ("Fill N empty frames first") | `sentAt` |
  | `reopen` | review, approved | draft | n/a | n/a |

  `canMove(a, move)` says whether a move starts from the current status; `moveBlocker(a, move)` returns the reason it can't happen now (a wrong status gives "Not available while the album’s status is <label>"), or null. `isLocked(a)` reads `STATUS[status].locked` (approved and ordered). Nothing leaves `ordered`: a sent album can only be duplicated.
- **`useAlbums()`** returns `albums` plus `create`, `update`, `patch(id, fn)`, `duplicate`, `remove` and `move(id, name)`. `move` is the only way to change `status`: it re-checks `moveBlocker` and returns null once done or the reason it refused. `patch` (and `update`, built on it) stamps `updated`, always keeps the current `status`, and on a locked album keeps `spreads`, `size` and `cover` as they are (title and comments stay editable). `AlbumDesigner` maps each move to its button label, icon and toast (`MOVE_UI`), takes the header button from `STATUS[status].next`, shows Reopen for edits when `canMove(album, 'reopen')`, and keeps only the Send to lab confirm and the lock toast (`guard()`) itself.
- **Photos** come from the album's gallery: `WithAlbumPhotos` renders inside `GalleryProvider` and reads `useGalleryLibrary`, so uploads and removals in the gallery show in the tray. A frame whose photo is no longer in the library shows "Photo removed". The sample album is built from the bundled sample photos (`src/gallery/data/photos.js`).

## Contacts: `contacts/contacts.js`

- **Saved contacts.** `store-v3:contacts` holds `{ contacts, hidden }`. Each contact is `{ id, type, name, email, phone, company, source, created, linked }`: `type` is `client | guest | vendor` (`TYPES`), `source` is `manual` (New contact), `import` (CSV) or `gallery` (a gallery contact the photographer edited, which saves it). `linked` is the gallery ids the photographer attached the contact to (Add to a gallery); it doesn't touch any gallery's access settings. `hidden` lists lowercased emails of gallery contacts the photographer removed.
- **Gallery contacts.** Never stored. For every gallery, `galleryAccessStore(id).get()` gives its access settings; the people in `data[aud].approved.people` for the audiences it uses (`anyone` when `mode` is `anyone`, else each of `roles`) become contacts with `type` = the role (`anyone` → `client`), `source: 'gallery'`, and the gallery ids they're on. A module-level snapshot (`getSynced`) is read through `useSyncExternalStore` and rebuilt when the gallery list or any gallery's access store changes, so a person added in Settings shows straight away.
- **Merge (`useContacts`).** By lowercased email. Saved contacts win on every field and come first, newest first. Each merged contact has `linked` (attached galleries that still exist), `approved` (galleries whose approved list it's on) and `galleries` (both, attached first), which the row's gallery note shows. Remaining gallery contacts follow by name, minus `hidden` emails and galleries that no longer exist. Each merged contact has `saved` (true for stored ones). Actions: `add`, `update(contact, fields)` (a gallery contact becomes a saved one with `source: 'gallery'`), `remove(contact)` (also adds the email to `hidden` when the contact is on a gallery's approved list), `link(contact, ids)` (sets `linked`; a gallery contact becomes a saved one; returns the newly attached ids), `importRows(rows)` and `emailTaken(email, exceptId)`. `add` and `importRows` take emails back out of `hidden`.
- **CSV.** `downloadTemplate()` builds the template from `COLUMNS` (with a UTF-8 BOM so Excel reads accents). `parseCsv(text, taken)` handles quotes, `""`, CRLF / LF and a BOM, picks `,`, `;` or tab from the header row, matches headers through `ALIASES`, and returns `{ error }` or `{ ready, skipped: [{ line, name, reason }] }`. Limits: `MAX_IMPORT_BYTES` (2 MB), `MAX_IMPORT_ROWS` (2,000).

## Account: `account/account.js`

- **Settings** `{ phone, publicProfile, address, city, zip, country, timeZone, language, search: { portfolio, collections, galleries }, optimizeOriginals }`. `load` trims text to `LIMITS` (phone 20, address 120, city 60, zip 12), keeps `country` only if it's in `COUNTRIES` (else `''`), and falls back to `DEFAULTS` for an unknown time zone or language. `SettingsTab` edits a `useDraft` copy and writes it on Save.
- **Auto-renew** is its own `persisted` boolean (`store-v3:account-renew`, `true` unless stored `false`), so toggling it on Billing never touches a settings draft.
- **Subscription (dummy).** `PLAN` = `{ name: 'Starter', cycle: 'Monthly', price: 15, storage: { used: 38.4, total: 100 }, card: { brand: 'Visa', last4: '4242', expires: '08/28' }, billingDay: 14, since: 14 }`. `nextRenewal(today)` is the next 14th; `transactions(today)` builds one `{ id, date, description, invoice, amount, status: 'paid' | 'refunded' }` per month back from it for `since` months, plus an add-on and a refund, newest first. The account email is derived from the portfolio profile name (`accountEmail`).

## Production shape

| Prototype | Production |
|---|---|
| `persisted()` + localStorage per browser | Settings API per photographer (store, portfolio, branding) and per gallery (photos, cover, headings, footer, grid) |
| Seeded orders + `store-v3:dash-orders` edits | Orders API written by checkout and payment webhooks (Stripe, Square, PayPal; cash marked paid by hand); approve charges the held payment; crops and parcels stored per line; Resend / tracking send real emails |
| `storage` events to the preview iframe | The preview subscribes to the same draft through the API, or the dashboard posts the draft to the iframe |
| IndexedDB uploads, object URLs | Direct-to-storage uploads, image service for sizes, photo records with original dimensions |
| Custom product images as data URLs in the catalog | Image uploads to storage, referenced by id |
| `apply()` mutating the catalog in place | Catalog served already resolved for the client; the dashboard edits a photographer catalog resource |
| Gallery registry in localStorage, slug ids | Gallery records with server ids, a share token per client link, and a `catalog_id` |
| Active gallery / catalog in sessionStorage | The store URL carries the gallery (or the catalog comes with the client's session) |
| `buildAnalytics` sample data | Events recorded by the client gallery (visit, download, full download, share, favourite, comment) and orders from the store, keyed by the visitor's email, aggregated per gallery by the API |
| **Send** only toasts (`EmailComposer` `send`) | Send from the platform (templates, tracking, per-recipient links or tokens) |
| Gallery settings saved to `localStorage` and enforced in the browser by the client gallery (`src/gallery/lib/visitor.js`) | The gallery API applies access (sign-in, password, approved list, role links, expiry) and permissions server-side; the client gallery reads them to show or hide favorites, comments, downloads and sharing |
| Website settings in localStorage, enquiry form sends nothing | A site resource per photographer, published to their domain; enquiries posted to the API and delivered to the photographer |
| Lab price sheets in `data/labs.js` (a rate of the delivered price) | Each lab's price sheet synced from the lab, orders on lab-fulfilled catalogs submitted to the lab with the client's shipping address, lab shipping and tax passed through |
| Albums in localStorage; sample client comments; Send to lab only sets a status | Album records per photographer referencing gallery photo ids; a client proof link with real comments and approval; lab integration that renders print-ready spreads and places the order |
| Contacts in localStorage; gallery contacts derived in the browser from each gallery's settings | A contacts resource per photographer; approved lists reference contact ids; server-side import (CSV and .xlsx, platform presets) with a job and an error report |
| Everyone can open `/dashboard` | Photographer auth; client pages hide every edit affordance |
| Account settings and auto-renew in localStorage; dummy plan and transactions built in the browser | An account resource (contact, business, formats, SEO, upload prefs) and a billing provider (subscription, renewals, card, invoices as PDFs) |

## Known gaps

- **Orders are seeded.** The client checkout (`pages/Payment.jsx`) doesn't write orders, so the Orders list is a fixed dummy set; Approve, Mark as paid, Cancel, Resend and parcels only change the saved edits (no charge or email). Order crops aren't read by anything downstream.
- **Account settings aren't wired up.** Public profile page, the search-engine switches, time zone, language and Optimize originals are saved but nothing reads them yet; billing is dummy data (no plan change, card update or real invoices).

- **Lab price sheets are generated.** Each lab's costs are its `rate` of the delivered retail price; there's no real WHCC or N-Photos price list, no order routing to the lab, no shipping cost and no lab account connection. A catalog's fulfilment can't be changed after it's created.
- **Image panel Videos and Draft are placeholders.** There's no video library or gallery status yet.
- **Email history is local.** Sends are simulated, so the history only records what was sent from this browser; there's no delivery, open or bounce status. Production would read it from the send log.
- **Client email is the first recipient.** There's no client record with an email yet, so `{client_email}` fills from the To field and is blank until someone is added.
- **Analytics are sample data.** The client gallery doesn't record events yet, so the numbers don't react to what a client actually does. There's no date range filter.
- **Gallery links in Settings aren't the working links yet.** Settings shows and copies `gallery.aftershoot.com/<gallery name>/view` (or `/<role>`), while Share, the email, QR codes and the client gallery still use the prototype's `/g/<id>` (`?role=<role>`) links. The gallery name is saved (`slug`) but nothing routes on it.
- **Role picker isn't skipped yet.** The Revamp PRD skips "pick a role" on a single link when every role is approved (the email decides) or every role is Password only (the password decides). The client gallery still asks for the role first.
- **Gallery settings are enforced only in the browser.** The client gallery reads the saved settings (`src/gallery/lib/visitor.js`, `downloads.js`): a sign-in screen (role, email or approved list, password, face scan, expiry) and every action (favorites, hide + bulk hide on the Client role, filter by face, face scan → only their photos, sharing, set visibility, screenshot protection, downloads). Passwords and approved emails are in `localStorage`, so this is a prototype of the rules, not security. A gallery that was never saved, and the dashboard preview (`?embed=1`), stay open with no sign-in. Comments and video sharing / downloads have nothing to act on in the client gallery yet.
- **Leaving Settings with unsaved changes** through the rail or sidebar drops the draft without asking (only closing or reloading the tab warns).
- **Website enquiries aren't delivered.** The `/site` contact form validates and shows a thank-you, nothing more.
- **Website photos come only from the portfolio.** There's no upload for the hero or About photo, and no focal point.
- **Website pricing packages don't link to store packages or catalogs.**
- **Album proofing is simulated.** There's no client proof page: **Send for review** adds two sample client comments, and the photographer marks the album approved. **Send to lab** only changes the status.
- **Album frames always crop to fill.** There's no crop, zoom or focal point inside a frame, no text, and the cover choice is a label (no cover design). Albums aren't priced or linked to store products.
- **Album drag and drop is mouse only.** HTML5 drag doesn't fire on touch, so phones and tablets place photos by tapping a frame and then a photo, and can't swap two frames by dragging (empty one and place again).
- **Deleting a gallery leaves its albums.** Their frames show "Photo removed" and the card says "Deleted gallery".
- **Contacts are one-way from galleries.** Approved lists flow into Contacts, but editing or removing a contact doesn't change any gallery's list, and a gallery's approved list can't be picked from Contacts yet. Attaching a contact to a gallery (Add to a gallery) is a link stored on the contact only: it doesn't give them access or add them to the approved list, and the gallery doesn't show its attached contacts. A gallery contact the photographer edits is saved as a copy, so later edits to the person in the gallery's Settings don't show over it.
- **Import is CSV only.** No .xlsx reader is bundled; an Excel workbook gets a "Save As → CSV" message. Rows already in Contacts are skipped, not updated.
- **Per device.** All settings are local to the browser. Opening the gallery on another device shows the defaults.
- **Few drafts.** Most edits are live immediately (see the PRD's open questions). Gallery Settings and the store's product / package / store page screens are the exceptions: drafts until Save.
- **Store page: partial.** The store page editor changes the words, the hero's three images, which sections show and in what order, and the FAQ; adding new sections, the badge's avatars, the price card's "Save up to 22%" line and the header / footer aren't editable yet. Hero photos come from the active gallery's photos, so a catalog used by several galleries shows the same photo id resolved in each (placeholder ids map to each gallery's photos).
- **Leaving a store item screen** with unsaved changes asks only through its Back link and on tab close or reload; the sidebar is hidden there, but the browser Back button and the phone menu drop the draft without asking.
- **An undone store edit can stay unsaved.** Editing a delivered product keeps an override even when it's set back to the default, so the draft still differs and Save stays on. Dropping overrides that equal the default would fix it.
- **Saving a store item writes the whole catalog** from the draft, so a change made to the same catalog in another tab while the draft was dirty is overwritten.
- **No touch reorder for photos.** HTML5 drag-and-drop doesn't fire on touch screens, so phones can move photos between collections but can't reorder them (keyboard reorder needs a hardware keyboard). Products and packages (Table and Grid) and portfolio categories do reorder on touch.
- **Moving sample photos leaves them under Removed.** The bundled photos can't be deleted, so a move takes them out of the gallery like Remove does (restorable), and a restore makes them show in both galleries. Copied or moved photos also don't carry their client favourites, hidden state or heading words.
- **Uploads aren't in the print store's photo list.** The store builder still uses the 28 store photos (an existing gap). Quick buy from the gallery does register uploads.
- **Collection rename loses heading words** (they're keyed by collection name).
- **The heading editor below 960px** shows its own full-screen stage rather than the dashboard's preview.
- **Custom packages use a fixed hero photo** (the store's `p1011`); there's no picker yet.
- **Custom product images live in localStorage** as data URLs, so a few products with six images each can reach the 3.5M-character budget; uploads past it are refused with a toast. Production stores them as uploads.
- **Custom products can't create categories**, and their sizes are always inches (the label is built from width × height).
- **Deleting a custom product** removes it from the photographer's packages and drops cart lines holding it on the client's next load.
- **Clients' favourites, hidden photos and sets** for a deleted gallery stay in localStorage (keyed by `gallery:<id>`).
- **The store builder isn't re-keyed** on catalog changes. It's outside `Layout`, and it's never open at the same time as the dashboard in one document.
