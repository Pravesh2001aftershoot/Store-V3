# CoverEditor

The gallery cover editor: four tabs (Templates, Layout, Text, Photo) in the shared `EditorPane`, with the cover itself as the live preview.

| | |
|---|---|
| Source | `src/gallery/templates/cover/CoverEditor.jsx` (`export default CoverEditor`, re-exports `PANE_W`, `SHEET_H`, `PEEK_H`). Options and rules in `cover/config.js`; photo state in `cover/photo.js` |
| Used in | `CoverSection` (gallery page, opened by "Edit cover"). Dashboard: `DesignStep` (`photographer-dashboard/gallery/DesignStep.jsx`), docked `inline` with no `onClose` on wide screens, as a sheet otherwise |
| Built on | `EditorPane`; controls `Section`, `Label`, `Segmented`, `PositionGrid`, `Switch`, `TextField`, `FocalPoint`, `Swatches`; the Foundations `Button`, `IconButton`, `Chip`, `Dialog`, `Menu`, [TemplateCard](../../primitives/TemplateCard.md) and [PhotoTile](../../primitives/PhotoTile.md); `Composed`; Phosphor `ArrowCounterClockwise`, `Check`, `CircleNotch`, `Crosshair`, `Images`, `PencilSimple`, `Trash`, `UploadSimple` |

## Anatomy

1. **Shell**: `EditorPane`, title "Customize cover", modal (transparent overlay).
2. **Tabs**: Templates · Layout · Text · Photo. Opens on Templates.
3. **Templates tab**: a 2-column grid of 8 template cards.
4. **Layout tab**: Photo, Background, Text, Logo, Margins and Overlay sections, showing only what the current cover uses.
5. **Text tab**: Heading, Buttons and Top bar sections of text fields and switches.
6. **Photo tab**: a card per cover photo (top-right buttons, always visible: Set focal point (a dialog), and edit: Choose from gallery / Upload new, both in a dialog). No steps.
7. **Footer**: "Reset all" (resets the cover settings and the cover photos; only when `resettable`, so not in the dashboard) and "Done".

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `open` | boolean | | Shows the editor. |
| `onClose` | function | | ✕ / Done / Esc. Left out by the dashboard's docked editor. |
| `phone` | boolean | | Bottom sheet layout. `CoverSection` passes `useBreakpoint() === 'mobile'`. |
| `peek`, `onPeek` | boolean, function | | Phone sheet collapse, owned by the caller. |
| `gallery` | object | | `logo`, `client` and the rest, for thumbnails. |
| `photo` | object | | The main cover photo (for thumbnails, the position grid and the Shape hint). |
| `cover` | `useCoverConfig()` result | | `config`, `template`, `setLayout`, `setShow`, `setContent`, `applyTemplate`, `reset`. |
| `media` | `useCoverPhoto()` result | | `slots`, `upload`, `choose`, `setUpload`, `removeUpload`, `setFocus`, `reset`. Required (`media.slots` is read unguarded). |
| `photos` | array | `[]` | The gallery's photos for the picker. |
| `collections` | string[] | `[]` | Collection names for the picker chips. |
| `inline` | boolean | `false` | Passed to `EditorPane`. |
| `resettable` | boolean | `true` | Shows "Reset all" in the footer. The dashboard (`DesignStep`, `TemplateEditor`) passes `false`. |

Settings are saved per gallery with `forGallery('cover', …)` (key `store-v3:gallery:{id}:cover`) and `forGallery('cover-photo', …)` (`…:cover-photo`).

## Variants

The editor has no visual variants. What it shows depends on the cover kind (`layout.composition`), through `supports(layout, setting)` and `COMPOSITIONS` in `config.js`. Settings a cover doesn't use are hidden, not disabled.

| Cover | Photos | Layout tab shows |
|---|---|---|
| Full bleed (`overlay`) | 1 | Text (position grid, title size, text width), Logo (show, placement, alignment), Margins, Overlay |
| Banner, Split, Side title | 1 | Photo (size or "Photo width" for Split, Flip sides), Background, Text (title size), Logo (Show / Hide), Margins |
| Framed, Stacked | 1 | Photo (shape, size), Background, Text, Logo, Margins |
| Corner print | 1 | Photo (shape, size, Flip sides), Background, Text, Logo, Margins |
| Triptych, Column | 3 | Photo (shape, size), Background, Text, Logo, Margins |
| Masthead | 3 | Photo (size), Background, Text, Logo, Margins |
| Feature | 3 | Photo (size, Flip sides: "Large photo on the left"), Background, Text, Logo, Margins |
| Collage | 4 | Photo (size), Background, Text, Logo, Margins |
| Contact sheet | 5 | Photo (size, Flip sides: "Title and buttons on the right"), Background, Text, Logo, Margins |
| Porthole | 2 | Photo (size, Flip sides: "Title bottom right, print on the left"), Background, Text, Logo, Margins |
| Spread | 3 | Photo (size, Flip sides: "Text column on the left"), Background, Text, Logo, Margins |
| Lookbook | 5 | Photo (size, Flip sides: "Photo on the right"), Background, Text, Logo, Margins |
| Index | 6 | Photo (size), Background, Text, Logo, Margins |
| Binder | 4 | Photo (shape, size), Background, Text, Logo, Margins |
| Title card | 2 | Photo (size: the first photo's share), Background, Text, Logo, Margins |
| Margin | 1 | Photo (shape, size, Flip sides: "Title left of the photo, rail on the right"), Background, Text, Logo, Margins |
| Journal | 3 | Photo (size, Flip sides: "Photos on the left, title on the right"), Background, Text, Logo, Margins |
| Atelier | 5 | Photo (size), Background, Text, Logo, Margins |

Every cover shows the whole Text tab (Label, Title, Subtitle, Buttons, Top bar).

## Sizes

Fixed size (the `EditorPane`: 400px pane, `58svh` sheet).

| Scale | Prop value | Height | Padding (x / y) | Gap | Type token | Icon | Radius |
|---|---|---|---|---|---|---|---|
| M | — | Pane height | 20px from the pane | Sections 20px top and bottom | See each part below | 14–22px | See below |

## Templates tab

- **Grid:** `grid grid-cols-2 gap-3` (12px). Order: Full bleed, then the composed templates Banner, Split, Framed, Side title, Triptych, Corner print, Stacked, Collage, Contact sheet, Masthead, Feature, Porthole, Column, Spread, Lookbook, Index, Binder, Title card, Margin, Journal, Atelier. No intro line.
- **Card:** a Foundations `TemplateCard` (`name`, `selected`): a button laid over the card (`aria-label="{name} template"`, `aria-pressed`), a `rounded-xl` frame with 2px padding and a ring, and the name `13-M type-0` 8px under it. No description.
- **Thumbnail (`ScaledThumb`):** a 4:3 box, `rounded-[10px]`, `inert`. The cover is drawn at 1200 × 900px and scaled to the card (starts at `0.14`, then `ResizeObserver`). Full bleed draws a still: `type-0` backdrop, the photo at its focal point, a `rgba(0,0,0,.35) → .1 (45%) → .65` gradient, the logo (36px, inverted to white), a "Print store" outline pill, then eyebrow, title (84px), subtitle (22px) and two CTA pills, using the current words. Composed thumbs render `Composed` with `still` on `surface-2`.

| State | Frame ring | Badge |
|---|---|---|
| Default | 1px `border` | none |
| Hover | 1px `edge-3` | none |
| Focus-visible | 2px `edge-focus` ring with a 2px offset round the card | |
| Selected (`cover.template === id`) | 2px `edge-0` | 20px `primary` circle with a 12px bold `Check` in `primary-foreground`, a 2px `surface-1` ring and a shadow, 8px from the top right |
| Customised | No card selected: `matchTemplate` returns `null` once the layout or `show` no longer matches a template exactly | none |

Clicking a card applies its `layout` and `show`; the words (`content`) stay.

## Layout tab

Sections in order, each a `Section` (only when the cover uses at least one of its settings):

| Section | Hint | Controls |
|---|---|---|
| Photo | "{Layout name} layout. Switch layouts under Templates." | **Shape** `Segmented`: Auto · Portrait · Square · Landscape. Auto's hint is "Follows the photo’s own orientation", or "Follows the photo — this one is landscape / portrait / square" when the photo's size is known (±5% counts as square). **Size** (or **Photo width** for Split): Small · Medium · Large. **Flip sides** row: `Label` + `12-R type-2` hint (pulled up 6px) + `Switch`. Hints: Banner "Title on the right, logo on the left", Split "Photo on the left, title on the right", Side title "Title panel on the right", Corner print "Photo top left, title bottom right", Contact sheet "Title and buttons on the right", Feature "Large photo on the left", Porthole "Title bottom right, print on the left", Spread "Text column on the left", Lookbook "Photo on the right". |
| Background | | `Swatches` "Background": Paper `#ebebea`, Linen `#eee7dc`, White `#fbfbfa`, Ink `#141414`. |
| Text | "Tap where the title block should sit." (Full bleed only) | `PositionGrid` (Full bleed only), **Title size** Small · Medium · Large, **Text width** Narrow · Medium · Wide (Full bleed only). |
| Logo (Full bleed) | | **Show logo** `Switch` row; while shown, **Placement** Top bar · In text, and, in the top bar, **Alignment** Left · Center · Right. The last top-bar alignment and the last visible value are remembered, so hiding or switching placement and back restores them. |
| Logo (composed) | | An unlabelled `Segmented`: Show · Hide. |
| Margins | "Distance from the edges on a desktop screen. Scales down on smaller screens." | **Left & right** None · S · M · L · XL (hints 16px / 32px / 64px / 96px). **Top & bottom** None · S · M · L · XL (16px / 32px / 64px / 120px). The chosen preset's px shows under the track; None has no hint. |
| Overlay | "Darkens the photo behind the text so it stays readable." | **Strength** None · Light · Medium · Strong (0 / 25 / 50 / 75%). Full bleed only. |

Choosing a position also sets the text alignment to that column (`setLayout` in `config.js`).

## Text tab

| Section | Field | Limit | Hint | Switch |
|---|---|---|---|---|
| Heading | Label (eyebrow) | 40 | "Small line above the title" | "Show label" |
| | Title | 40 | "Usually the client’s names". `required`: blank shows "Required — the client’s name is shown instead" in `destructive` | none |
| | Subtitle (multiline) | 80 | "Your name links to your portfolio" | "Show subtitle" |
| Buttons | Primary button | 20 | "Scrolls to the photos" | "Show primary button" |
| | Secondary button | 20 | "Opens the print store" | "Show secondary button" |
| | **Arrangement** `Segmented`: Side by side · Stacked; **Size**: Regular · Large | | | |
| Top bar | **Print store link** row: `Label` + hint + `Switch` ("Show print store link") | | Composed: "Shown in the top corner". Full bleed: "Shown opposite the logo" | |

**Disabled buttons controls.** While both button switches are off, Arrangement and Size sit in a wrapper at 50% opacity with `pointer-events-none` and `aria-disabled="true"`. This is the editor's only greyed-out control.

Unedited fields fall back to the gallery's words (`defaultContent`): "{date} · {n} photos", the client name, "Photographed by {photographer}", "View gallery", "Shop prints".

## Photo tab

One screen for every template, no steps. Cards for the photos the layout uses (`PhotoTab`), with two dialogs for the rest: choosing a photo and the focal point. Dialogs are the Foundations `Dialog` (`center`, `md`; a bottom sheet on phones).

- **One photo** (Full bleed, Banner, Split, …): a single card, full width, 3:2, `rounded-xl` on `surface-2`, the photo cropped at its focal point.
- **Several photos** (Porthole, Title card 2; Triptych, Masthead, Feature, Column, Spread, Journal 3; Collage, Binder 4; Contact sheet, Lookbook, Atelier 5; Index 6): a 2-column grid, 12px gap, one square card per photo the layout uses (the last cell is empty for an odd count), each with a 20px white number badge (`11-SB`, top-left 8px). No spare placeholders: the count follows `photoCount(layout)`.
- **Edit button:** top right (8px in), a `photo` `IconButton` (32px, 16px `PencilSimple`, `aria-label` "Edit {spot}"). Always visible, sitting right of the focal-point button. It opens a `Menu` (popover, bottom sheet on phones): **Choose from gallery** (`Images`) and **Upload new** (`UploadSimple`). Each opens the choose-photo dialog on that source.
- **Set focal point:** a `photo` `sm` `IconButton` (`Crosshair`) in the card's top-right corner, left of the edit button, always visible. Opens the focal-point dialog.
- Spot names: "Cover photo" (one photo), else "Main photo", "Photo 2", "Photo 3".

### Choose-photo dialog (`ChoosePhoto`)

- Title "Change photo", description the spot name. Body: an unlabelled `Segmented` From gallery · Upload (opens on the source picked in the menu), then the source below it. Choosing a photo, or finishing an upload, closes the dialog. Closing it any other way (✕, Esc, backdrop) changes nothing.
- **From gallery:** `12-R type-2` "{n} photos · tap one to use it", then the collection chips and the grid.
  - **Collection chips:** "All" plus each collection, a sideways-scrolling row that bleeds to the dialog edges (`-mx-5 px-5`, hidden scrollbar), 6px apart. `Chip size="sm"`, `aria-pressed`. Switching resets the page size.
  - **Grid:** 3 columns, 6px gap of Foundations `PhotoTile`s: square, `rounded-lg`, lazy-loaded. Chosen: `ring-2 ring-edge-0 ring-offset-2` and a check badge. A photo used in another spot (Triptych) shows its `badge` (that spot's number). `aria-label` "Use {name}", `aria-pressed`.
  - **Show more:** `Button` `secondary` `md` full width, "Show more ({remaining})", adds 36 more.
- **Upload:** `12-R type-2` "Use a photo that isn’t in this gallery. Landscape works best." (without the last sentence on composed covers).
  - **Drop zone:** a full-width `<button>`, `rounded-xl`, dashed 1px border, `py-8`. `UploadSimple` 24px `type-2`; `13-M type-0` "Upload from computer" (or "Upload a different image" once there's an upload); `12-R type-3` "or drop an image here". Opens a hidden `accept="image/*"` input.
  - **Error:** `12-R` `type-error`: "That file isn’t an image. Try a JPG, PNG or WebP." or "We couldn’t read that image. Try another file."
  - **Uploaded row:** an 80 × 56px `PhotoTile` ("Use uploaded photo"), the file name `13-M` over a status `12-R type-2` ("In this spot", "In spot {n} · tap to use here" or "Uploaded · tap to use"), and a ghost `sm` trash `IconButton` ("Remove uploaded photo").
  - Uploads are shrunk to a 2400px long edge and stored as JPEG (quality 0.85). If that's too big for `localStorage` it works until reload.

| Drop zone state | Border | Fill | Icon / text |
|---|---|---|---|
| Default | `border` dashed | none | `UploadSimple` |
| Hover | `edge-3` | `surface-2` | |
| Drag over | `edge-0` | `surface-2` | |
| Reading file (`busy`) | unchanged | | Spinning `CircleNotch`, "Preparing image…". The button is `disabled`. |
| Error | unchanged | | Message below in `type-error` |

### Focal-point dialog (`FocalDialog`)

- Title "Focal point", description "{spot} · {source}" ("Gallery · {name}", "Uploaded · {name}" or "From this gallery"). Body: `12-R type-2` "Tap or drag to the part that should stay in view when the photo is cropped.", the `FocalPoint` control and the readout `12-R type-2 tabular-nums` "{x}% across · {y}% down". Changes apply to the cover live behind the dialog.
- Footer: ghost `md` "Center" (`ArrowCounterClockwise`, left; disabled while the point is at 50 / 50) and primary `md` "Done" (`Check`, closes). On phones they stack full width, Done on top.

## States

| State | Trigger | What changes |
|---|---|---|
| Default | Open | Templates tab. |
| Template selected | Layout and `show` match a template | Card ring 2px `type-0` and check badge. |
| Customised | Any layout or show change | No template card selected. |
| Control hidden | The cover doesn't use a setting | The control isn't rendered. |
| Buttons off | Both CTA switches off | Arrangement and Size at 50%, no clicks, `aria-disabled`. |
| Field off | A text field's switch off | That field at 60%, input disabled (see `TextField`). |
| Required empty | Title blank | Title field border and message `destructive`. |
| Photo chosen | Thumbnail or upload picked | Ring, check badge; the cover replays its entrance zoom. |
| Drag over / uploading / upload error | Photo › Upload | See the drop zone table. |
| Spot removed | Template change drops the spot being edited | Its card goes; an open focal-point dialog for it closes. |
| Focal centred | Point at 50 / 50 | "Center" disabled. |
| Hover, focus | | See each control's spec. Chips (`Chip`) and the edit and remove-upload buttons (`IconButton` `ghost`) show a 2px `ring` with a 2px offset. |

## Spacing and layout

- Tab body padding, section spacing and dividers come from `EditorPane` and `Section` (20px sides, 20px between sections, 12px between controls).
- Template grid 12px gap; photo cards 12px apart (8px to their focal point button); picker grid 6px gap; chips 6px apart.
- Toggle rows: `flex items-center justify-between gap-3`, the hint pulled up 6px under the `Label`.

## Responsive behaviour

| Width | Behaviour |
|---|---|
| Phone (< 640) | `EditorPane` bottom sheet (`58svh`, collapses to 64px). The cover frame shrinks to the space above the sheet (`CoverSection` sets `bottom` to `SHEET_H` or `PEEK_H`). Template grid stays 2 columns (cards about 169px wide in a 390px screen). Done and Reset all stack full width, Done on top, in the sheet footer (rule 1 and 2). The edit button's `Menu` and both dialogs open as bottom sheets (rule 3); the dialog footer buttons stack full width. |
| Tablet (640–1023) | 400px left pane; the cover frame shrinks to the space to its right (`left: PANE_W + 16` = 416px). |
| Desktop (≥ 1024) | Same as tablet. |
| Dashboard docked | `inline` in the right column, always open (no ✕ or Done). |

## Motion

| What moves | Property | Duration | Easing | Trigger |
|---|---|---|---|---|
| Pane / sheet, tabs, tab body | see `EditorPane` | 0.55s / 0.4s / 0.2s | `[0.22, 1, 0.36, 1]` | Open, tab change |
| Dialogs | see `Dialog` | | | Open, close |
| Segmented pill, Switch knob | see those specs | 0.35s / 0.25s | app curve | Value change |
| Cards, chips, thumbnails, drop zone | ring, colour, opacity | 150ms | CSS default (`transition`) | Hover, selection |
| Upload icon | rotation | continuous | `animate-spin` | Reading a file |

## Accessibility

- Dialog, title and tabs from `EditorPane`.
- Template cards (`TemplateCard`) and photo thumbnails (`PhotoTile`) are buttons with `aria-pressed`. Template cards are named "{name} template" (the thumbnail is `inert`).
- Collection chips use `aria-pressed`. Thumbnails are "Use {name}"; the uploaded one is "Use uploaded photo".
- The drop zone is a real `<button>`, so the file picker opens from the keyboard as well as by drag and drop.
- The edit button is "Edit {spot}" (`aria-haspopup="menu"`); the card photo has the spot name as its alt text. The remove-upload button is "Remove uploaded photo". Dialogs trap focus and close on Esc (Radix).
- The disabled button controls wrapper uses `aria-disabled` and `pointer-events-none`, which doesn't stop keyboard focus or keyboard changes.

## Content

- Title "Customize cover". Preview label "Preview cover". Tabs "Templates", "Layout", "Text", "Photo".
- Template names: "Full bleed", "Banner", "Split", "Framed", "Side title", "Triptych", "Corner print", "Stacked", "Collage", "Contact sheet", "Masthead", "Feature", "Porthole", "Column", "Spread", "Lookbook", "Index", "Binder", "Title card", "Margin", "Journal", "Atelier".
- Photo copy: "Edit {spot}", "Choose from gallery", "Upload new", "Set focal point", "Change photo", "From gallery", "Upload", "{n} photos · tap one to use it", "Show more ({n})", "Upload from computer", "Upload a different image", "Preparing image…", "or drop an image here", "In this spot", "In spot {n} · tap to use here", "Uploaded · tap to use", "Focal point", "Center", "{x}% across · {y}% down", "Done".
- All section titles, hints and field hints are listed in the tab tables above.

## Usage

- **Do:** hide controls the current cover ignores rather than greying them out (the one exception is the button arrangement and size).
- **Do:** keep words in `content` when a template is applied; templates change only `layout` and `show`.
- **Don't:** add a control without adding its setting to `COMPOSITIONS` in `config.js`; `supports()` decides what renders.

## Known gaps

- Hard-coded values: cover backgrounds `#ebebea`, `#eee7dc`, `#fbfbfa`, `#141414`; thumbnail type sizes `text-[16px]`, `text-[84px]`, `text-[22px]`, `text-[20px]` (drawn at 1200px, then scaled); the gradient `rgba(0,0,0,.35/.1/.65)`; `rounded-[10px]` thumbnails.
- `ScaledThumb` duplicates `FitThumb` with a different render width (1200 vs 1280) and a fixed 4:3 frame.
- Template cards are selected only while the layout matches exactly; after any tweak no card shows as current (the footer editor keeps its card selected).
- The focal-point dialog's "Done" shares its label with the pane's "Done" but only closes the dialog.
- The `ChoosePhoto` drop zone and chips are hand-built (no Foundations dropzone yet).
- The `disabled` drop zone has no visual disabled state while busy.
- The collection chips switch instantly while other selections slide (Interaction.md gap 11).
- The `aria-disabled` wrapper on the button controls doesn't block keyboard use.
