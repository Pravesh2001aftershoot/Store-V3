# CoverEditor

The gallery cover editor: four tabs (Templates, Layout, Text, Photo) in the shared `EditorPane`, with the cover itself as the live preview.

| | |
|---|---|
| Source | `src/gallery/templates/cover/CoverEditor.jsx` (`export default CoverEditor`, re-exports `PANE_W`, `SHEET_H`, `PEEK_H`). Options and rules in `cover/config.js`; photo state in `cover/photo.js` |
| Used in | `CoverSection` (gallery page, opened by "Edit cover"). Dashboard: `DesignStep` (`photographer-dashboard/gallery/DesignStep.jsx`), docked `inline` with no `onClose` on wide screens, as a sheet otherwise |
| Built on | `EditorPane`; controls `Section`, `Label`, `Segmented`, `PositionGrid`, `Switch`, `TextField`, `FocalPoint`, `Swatches`; the Foundations `Button`, `IconButton`, `Chip`, [TemplateCard](../../primitives/TemplateCard.md), [PhotoTile](../../primitives/PhotoTile.md) and `ChoiceCard` (`control="action"`); `Composed`; framer-motion; Phosphor `ArrowCounterClockwise`, `CaretLeft`, `CaretRight`, `Check`, `CircleNotch`, `Crosshair`, `Trash`, `UploadSimple` |

## Anatomy

1. **Shell**: `EditorPane`, title "Customize cover", modal (transparent overlay).
2. **Tabs**: Templates · Layout · Text · Photo. Opens on Templates.
3. **Templates tab**: a 2-column grid of 8 template cards.
4. **Layout tab**: Photo, Background, Text, Logo, Margins and Overlay sections, showing only what the current cover uses.
5. **Text tab**: Heading, Buttons and Top bar sections of text fields and switches.
6. **Photo tab**: a 3-step flow: On the cover → Choose photo → Focal point.
7. **Footer**: "Reset all" (resets the cover settings and the cover photos) and "Done".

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

Settings are saved per gallery with `forGallery('cover', …)` (key `store-v3:gallery:{id}:cover`) and `forGallery('cover-photo', …)` (`…:cover-photo`).

## Variants

The editor has no visual variants. What it shows depends on the cover kind (`layout.composition`), through `supports(layout, setting)` and `COMPOSITIONS` in `config.js`. Settings a cover doesn't use are hidden, not disabled.

| Cover | Photos | Layout tab shows |
|---|---|---|
| Full bleed (`overlay`) | 1 | Text (position grid, title size, text width), Logo (show, placement, alignment), Margins, Overlay |
| Banner, Split, Side title | 1 | Photo (size or "Photo width" for Split, Flip sides), Background, Text (title size), Logo (Show / Hide), Margins |
| Framed, Stacked | 1 | Photo (shape, size), Background, Text, Logo, Margins |
| Corner print | 1 | Photo (shape, size, Flip sides), Background, Text, Logo, Margins |
| Triptych | 3 | Photo (shape, size), Background, Text, Logo, Margins |

Every cover shows the whole Text tab (Label, Title, Subtitle, Buttons, Top bar).

## Sizes

Fixed size (the `EditorPane`: 400px pane, `58svh` sheet).

| Scale | Prop value | Height | Padding (x / y) | Gap | Type token | Icon | Radius |
|---|---|---|---|---|---|---|---|
| M | — | Pane height | 20px from the pane | Sections 20px top and bottom | See each part below | 14–22px | See below |

## Templates tab

- **Grid:** `grid grid-cols-2 gap-3` (12px). Order: Full bleed, then the composed templates Banner, Split, Framed, Side title, Triptych, Corner print, Stacked. No intro line.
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
| Photo | "{Layout name} layout. Switch layouts under Templates." | **Shape** `Segmented`: Auto · Portrait · Square · Landscape. Auto's hint is "Follows the photo’s own orientation", or "Follows the photo — this one is landscape / portrait / square" when the photo's size is known (±5% counts as square). **Size** (or **Photo width** for Split): Small · Medium · Large. **Flip sides** row: `Label` + `12-R type-2` hint (pulled up 6px) + `Switch`. Hints: Banner "Title on the right, logo on the left", Split "Photo on the left, title on the right", Side title "Title panel on the right", Corner print "Photo top left, title bottom right". |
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

Three steps, the same for every template. Each step change scrolls the pane body to the top and slides the content (`x 10 → 0`, exit `→ -10`, opacity, 0.18s, app curve, `mode="wait"`).

### Step header (steps 2 and 3)

- A 32px round back button (`h-8 w-8`, `-ml-2`), `type-1` (#474747), hover `surface-2` / `type-0`, 16px `CaretLeft`. `aria-label` "Back to on the cover" / "Back to choose photo".
- Eyebrow `11-SB` uppercase `type-2`: "Step 2 of 3 · {spot}". Title `16-SB` `type-0`: "Choose photo" / "Focal point".
- Progress: three 4px bars (`h-1`, `gap-1`), `type-0` up to the current step, `border` after. `aria-hidden`.
- The block has a bottom hairline, 16px bottom padding (`pb-4`) and 4px margin (`mb-1`).

### Step 1: On the cover (`PhotoOverview`)

- `Section` "Cover photo" (one photo) or "Photos in this layout · 3". Hints: "Tap to replace it. Landscape works best." (Full bleed), "Tap to replace it." (composed, one photo), "Tap a photo to replace it. Each spot keeps its own focal point." (Triptych).
- One row per spot, 8px apart (`space-y-2`): a card and, beside it (4px gap), the focal point button.
  - Card: a Foundations `ChoiceCard` (`control="action" size="sm"`, `aria-label` "Change cover photo" / "Change main photo" / "Change photo 2"): 0.5px `edge-4` border, hover `edge-3` and `surface-2`; as `media` a 96 × 64px thumbnail (`h-16 w-24 rounded-lg surface-2`, cropped at the focal point) with a 20px white number badge (`11-SB`, top-left 4px) when there are several spots; the spot name `13-M type-0`; the source `12-R type-2` (truncated): "Gallery · {name}", "Uploaded · {name}" or "From this gallery"; a 16px › on the right.
  - Focal point button: a ghost `IconButton` (36px, 16px `Crosshair`), tooltip "Focal point", `aria-label` "Set focal point for {spot}". Jumps to step 3.
- Spot names: "Cover photo" (one photo), else "Main photo", "Photo 2", "Photo 3".

### Step 2: Choose photo (`PhotoSource`)

- An unlabelled `Segmented` (16px above, `pt-4`): From gallery · Upload. Opens on Upload when the spot holds the upload.
- **From gallery** (`Section` "From this gallery", hint "{n} photos · tap one to use it", no bottom border):
  - **Collection chips:** "All" plus each collection, a sideways-scrolling row that bleeds to the pane edges (`-mx-5 px-5`, hidden scrollbar, 4px bottom padding), 6px apart. `Chip size="sm"`: 32px (`h-8`), `rounded-full`, 12px x padding, `12-M`. Default `surface-2` / `type-1`, hover text `type-0`; chosen `primary` with `primary-foreground` text. `aria-pressed`. Switching resets the page size.
  - **Grid:** 3 columns, 6px gap (`gap-1.5`) of Foundations `PhotoTile`s: square, `rounded-lg`, `surface-2`, lazy-loaded. Hover 85% opacity. Chosen: `ring-2 ring-edge-0 ring-offset-2` and a 20px white check badge 6px from the top right. A photo used in another spot (Triptych) shows its `badge`: a 20px `scrim-60` circle with that spot's number (`11-SB` white). `aria-label` "Use {name}", `aria-pressed`.
  - **Show more:** `Button` `secondary` `sm` full width, "Show more ({remaining})", adds 36 more.
  - Picking a photo moves on to step 3.
- **Upload** (`Section` "Upload", hint "Use a photo that isn’t in this gallery. Landscape works best." on Full bleed, without the last sentence on composed covers):
  - **Drop zone:** a full-width `<button>`, `rounded-xl`, dashed 1px border, 32px top and bottom padding (`py-8`), 16px sides, 6px gap. Icon 22px `type-2` (`UploadSimple`). Text `13-M type-0`: "Upload from computer", or "Upload a different image" once there's an upload; under it `12-R type-3` "or drop an image here". Opens a hidden `accept="image/*"` input.
  - **Error:** `12-R` `destructive` under the box: "That file isn’t an image. Try a JPG, PNG or WebP." or "We couldn’t read that image. Try another file."
  - **Uploaded row:** an 80 × 56px `PhotoTile` (`className="h-14 w-20"`, `aria-label` "Use uploaded photo", `aria-pressed`): 85% opacity on hover, or `ring-2 edge-0` with a 2px offset and the ✓ badge when it's in this spot. Then the file name `13-M` (truncated) over a `12-R type-2` status: "In this spot", "In spot {n} · tap to use here" or "Uploaded · tap to use". Then a 32px round trash button (`type-2`, hover `surface-2` / `type-0`, 16px `Trash`, `aria-label` "Remove uploaded photo").
  - Uploads are shrunk to a 2400px long edge and stored as JPEG (quality 0.85). If that's too big for `localStorage` it works until reload.

| Drop zone state | Border | Fill | Icon / text |
|---|---|---|---|
| Default | `border` (#e4e4e7) dashed | none | `UploadSimple` |
| Hover | `type-3` | `surface-2` | |
| Drag over | `type-0` | `surface-2` | |
| Reading file (`busy`) | unchanged | | Spinning `CircleNotch` (`animate-spin`), "Preparing image…". The button is `disabled` (no opacity change). |
| Error | unchanged | | Message below in `destructive` |

### Step 3: Focal point (`PhotoFocus`)

- `Section` "Selected photo" (16px top): a 56 × 40px thumbnail (`h-10 w-14 rounded-md`), the source in `13-R type-1` (truncated), and a ghost `md` "Change" button (back to step 2).
- `Section` "Focal point", hint "Tap or drag to the part that should stay in view when the photo is cropped.": the `FocalPoint` control, then a row with the readout `12-R type-2 tabular-nums` "{x}% across · {y}% down" and a ghost `md` "Center" button (16px `ArrowCounterClockwise`), disabled (40%) while the point is at 50 / 50.
- Actions row (`flex gap-2`, 4px top): with another spot after this one, `secondary` `md` "Next: {Photo 2} ›" and `ghost` `md` "✓ Back to photos", each `flex-1`; on the last spot, one `secondary` `md` "✓ Done" (back to step 1).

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
| Spot removed | Template change drops the spot being edited | The Photo tab falls back to step 1. |
| Focal centred | Point at 50 / 50 | "Center" disabled. |
| Hover, focus | | See each control's spec. Chips (`Chip`) and the step back, focal point and remove-upload buttons (`IconButton` `ghost`) show a 2px `ring` with a 2px offset. |

## Spacing and layout

- Tab body padding, section spacing and dividers come from `EditorPane` and `Section` (20px sides, 20px between sections, 12px between controls).
- Template grid 12px gap; step-1 rows 8px apart; picker grid 6px gap; chips 6px apart.
- Toggle rows: `flex items-center justify-between gap-3`, the hint pulled up 6px under the `Label`.

## Responsive behaviour

| Width | Behaviour |
|---|---|
| Phone (< 640) | `EditorPane` bottom sheet (`58svh`, collapses to 64px). The cover frame shrinks to the space above the sheet (`CoverSection` sets `bottom` to `SHEET_H` or `PEEK_H`). Template grid stays 2 columns (cards about 169px wide in a 390px screen). Done and Reset all stack full width, Done on top, in the sheet footer (rule 1 and 2). The step-3 action pair stays side by side (`flex-1` each), not stacked, which doesn't follow rule 1. No dropdowns here (rule 3 not needed). |
| Tablet (640–1023) | 400px left pane; the cover frame shrinks to the space to its right (`left: PANE_W + 16` = 416px). |
| Desktop (≥ 1024) | Same as tablet. |
| Dashboard docked | `inline` in the right column, always open (no ✕ or Done). |

## Motion

| What moves | Property | Duration | Easing | Trigger |
|---|---|---|---|---|
| Pane / sheet, tabs, tab body | see `EditorPane` | 0.55s / 0.4s / 0.2s | `[0.22, 1, 0.36, 1]` | Open, tab change |
| Photo step content | `opacity`, `x 10 → 0` (exit `→ -10`) | 0.18s | `[0.22, 1, 0.36, 1]`, `mode="wait"` | Step or spot change |
| Step progress bars | background colour | 150ms | CSS default (`transition-colors`) | Step change |
| Segmented pill, Switch knob | see those specs | 0.35s / 0.25s | app curve | Value change |
| Cards, chips, thumbnails, drop zone | ring, colour, opacity | 150ms | CSS default (`transition`) | Hover, selection |
| Upload icon | rotation | continuous | `animate-spin` | Reading a file |

## Accessibility

- Dialog, title and tabs from `EditorPane`.
- Template cards (`TemplateCard`) and photo thumbnails (`PhotoTile`) are buttons with `aria-pressed`. Template cards are named "{name} template" (the thumbnail is `inert`).
- Collection chips use `aria-pressed`. Thumbnails are "Use {name}"; the uploaded one is "Use uploaded photo".
- The drop zone is a real `<button>`, so the file picker opens from the keyboard as well as by drag and drop.
- Icon buttons have `aria-label`s: "Back to …", "Set focal point for …", "Remove uploaded photo".
- The step progress bars are `aria-hidden`; the eyebrow says "Step N of 3".
- The disabled button controls wrapper uses `aria-disabled` and `pointer-events-none`, which doesn't stop keyboard focus or keyboard changes.

## Content

- Title "Customize cover". Preview label "Preview cover". Tabs "Templates", "Layout", "Text", "Photo".
- Template names: "Full bleed", "Banner", "Split", "Framed", "Side title", "Triptych", "Corner print", "Stacked".
- Steps: "On the cover", "Choose photo", "Focal point"; eyebrow "Step 2 of 3 · Cover photo".
- Photo copy: "Change photo", "From gallery", "Upload", "From this gallery", "{n} photos · tap one to use it", "Show more ({n})", "Upload from computer", "Upload a different image", "Preparing image…", "or drop an image here", "In this spot", "In spot {n} · tap to use here", "Uploaded · tap to use", "Selected photo", "Change", "Center", "{x}% across · {y}% down", "Next: {spot}", "Back to photos", "Done".
- All section titles, hints and field hints are listed in the tab tables above.

## Usage

- **Do:** hide controls the current cover ignores rather than greying them out (the one exception is the button arrangement and size).
- **Do:** keep words in `content` when a template is applied; templates change only `layout` and `show`.
- **Don't:** add a control without adding its setting to `COMPOSITIONS` in `config.js`; `supports()` decides what renders.

## Known gaps

- Hard-coded values: cover backgrounds `#ebebea`, `#eee7dc`, `#fbfbfa`, `#141414`; thumbnail type sizes `text-[16px]`, `text-[84px]`, `text-[22px]`, `text-[20px]` (drawn at 1200px, then scaled); the gradient `rgba(0,0,0,.35/.1/.65)`; `rounded-[10px]` thumbnails.
- `ScaledThumb` duplicates `FitThumb` with a different render width (1200 vs 1280) and a fixed 4:3 frame.
- Template cards are selected only while the layout matches exactly; after any tweak no card shows as current (the footer editor keeps its card selected).
- The step-3 "Done" duplicates the pane's "Done" label but only returns to step 1.
- Step-3 actions sit side by side on phones instead of stacking full width (CLAUDE.md rule 1).
- The `disabled` drop zone has no visual disabled state while busy.
- The collection chips switch instantly while other selections slide (Interaction.md gap 11).
- The `aria-disabled` wrapper on the button controls doesn't block keyboard use.
