# QuickBuy

The "Buy" side panel that turns one gallery photo into a print or a high-res file, step by step, without leaving the gallery.

| | |
|---|---|
| Source | `src/gallery/components/QuickBuy.jsx` (`export default QuickBuy`; inner `Flow`, `ProductStep`, `ProductRow`, `PrintRow`, `FileRow`, `FileStep`, `OptionsStep`, `CropStep`, `AddedStep`) |
| Used in | `GalleryPage` (one instance, driven by `panel.kind === 'buy'`). Opened by the tile's Buy button (`Photo`, `aria-label="Buy a print of this photo"`), the lightbox's "Buy print" pill (`Lightbox`). [SizePrompt](./SizePrompt.md) and the Download pane don't open it: downloads are free, and files are bought here or in the store |
| Built on | The Foundations [Dialog](../primitives/Dialog.md) (`variant="panel" size="lg"`, `initialFocus`, its own `DialogHeader` with the step bars, a `DialogBody` for the steps, `DialogClose` on Keep shopping), framer-motion (`AnimatePresence`, variants, `layoutId`), `useReducer` state machine, the Foundations `Button`, `IconButton`, `ChoiceCard` (`control="action"`: product rows and the store card), [PackageCollage](../store/PackageCollage.md) (package row thumbnails), `Badge`, `Chip`, `AnimatedNumber`, `StepProgress`, `Stepper`, `Tabs` (fill), `Slider` and `Alert`, `ProductMockup`, `OptionGroup`, `CropEditor`, `PhotographerLink`, Phosphor icons |

## Anatomy

1. **Overlay**: full-screen `scrim-35` scrim with a 2px blur.
2. **Panel**: right-side sheet, `surface-1` (#ffffff), `shadow-2xl`, a flex column.
3. **Header** (bottom border):
   1. Back button (Options and Crop steps only).
   2. Title: "Buy", the product name, or "Added to cart".
   3. **Full store** (Product step only): an outline `Button size="md"` with the `Storefront` icon; goes to `/store`.
   4. Close button (✕).
   5. Step progress (`StepProgress`): one bar per step, each with a label.
4. **Body**: scrolls; holds one step at a time (Product, Options or Details, Crop, Added).
5. **Action bar** (Options, Details and Crop steps only, top border): summary line and total on the left, one large button on the right.

### Steps

| Step (`QB`) | Print flow label | File flow label | Body component | Action bar |
|---|---|---|---|---|
| `PRODUCT` (0) | Product | Product | `ProductStep` | No |
| `OPTIONS` (1) | Options | Details | `OptionsStep` (prints), `FileStep` (files) | Yes |
| `CROP` (2) | Crop | (skipped) | `CropStep` | Yes |
| `ADDED` (3) | Added to cart | Added to cart | `AddedStep` | No |

The reducer (`flowReducer`) only accepts events that fit the current step: `pick` (Product → Options), `next` (Options → Crop), `back` (Options or Crop → previous), `added` (Crop, or Options for a file → Added), `restart` (Added → Product), plus `option`, `qty` and `entry` updates.

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `photo` | photo object or `null` | | The photo to buy. It must already be registered with the store (`registerPhoto`). `null` closes the panel; the last photo is kept in a ref so the panel can animate out. |
| `onClose` | `() => void` | | Called by ✕, Esc, the overlay, "Close", "Keep browsing the gallery", and before every navigation. |
| `startProduct` | product id | `undefined` | Opens straight on that product's Options/Details step, skipping the list. Its category tab becomes the active one, so Back returns to it. `GalleryPage` supports it (`panel.product`) but no gallery control passes one today. |
| `startVariant` | object | `undefined` | Choices to start the product on, for example `{ size: '3600' }`. Unknown keys and values are dropped (`validChoices`). |
| `digital` | `{ owns, ownsAll, ownsGallery }` or `null` | | Set while the gallery's store catalog shows Digital Download (`dl.rules.sellsFiles`); marks files already bought as "Yours". `null` hides every digital product from the list. |

The inner `Flow` is keyed on `photo.id`, `startProduct` and `startVariant.size`, so a new photo or start point resets the flow.

## Variants

The panel has one look. The flow changes by product type:

| Variant | Steps | Body | Action button | Use for |
|---|---|---|---|---|
| Print (`product.digital` false) | Product → {options label} → Crop → Added to cart (4 bars; see "Options step label" below) | `OptionsStep`, then `CropStep` | "Continue to crop →", then "Add to cart →" | Framed prints, canvas, metal, fine-art prints |
| File, one photo (`digital`, `mode` not `gallery`) | Product → Details → Added to cart (3 bars) | `FileStep` | "Add to cart →", "View cart →" (in cart) or outline "Close" (owned) | Digital Download |
| File, whole gallery (`mode === 'gallery'`) | Same as above | `FileStep` with "all photos" wording, no photo in the mockup | Same as above | Whole Gallery Download (reachable only through `startProduct`; see Known gaps) |

## Sizes

Fixed size; one row.

| Scale | Prop value | Width | Height | Padding (x / y) | Radius |
|---|---|---|---|---|---|
| M (only) | — | `w-full sm:w-[460px]` (`Dialog size="lg"`) | Full viewport height (`inset-y-0`), 16px shorter from `sm` (`sm:inset-y-2`) | Header 20px / 16px top, 12px bottom; body 20px; action bar 20px / 16px | 0 on phones, `rounded-2xl` (16px) from `sm` |

## States

### Panel

| State | Trigger | What changes |
|---|---|---|
| Closed | `photo` is `null` | Nothing rendered (after the exit animation). |
| Open | `photo` set | Overlay fades in, panel slides in from the right. |
| Step | Step changes | Header title, Back button and progress bars update; the body swaps with a slide; the action bar shows or hides. |

### Header controls

| Control | Default | Hover | Focus-visible | Other |
|---|---|---|---|---|
| Back (36px circle, `IconButton` `ghost`) | transparent, `ArrowLeft` 16px | `surface-2` (#f6f6f6) | 2px `ring`, 2px offset | Shown only on Options and Crop steps. Pulls 6px left (`-ml-1.5`). |
| Close (36px circle, `IconButton` `muted`) | `surface-2`, `X` 16px | `surface-3` (#e4e4e7) | 2px `ring`, 2px offset | Always shown. |
| Progress bar (`StepProgress`, `md`) | Track `surface-2`, 4px tall | — | — | Reached or current step: fill `primary` (#181818) at 100% width. Later steps: 0% width. |
| Step label | `11-M` (11/12, 500) `type-3` (#919191) | — | — | Current step `type-0`. Hidden when the viewport is 480px tall or less (`[@media(max-height:480px)]:hidden`). |

### Category tab (Product step)

The Foundations `Tabs` (`variant="underline"`, `size="sm"`), so its colours are the tab tokens (`--ui--text-tab*`, `--ui--surface-tab-indicator`).

| State | Text | Other |
|---|---|---|
| Default | `--ui--text-tab` | |
| Hover | `--ui--text-tab-hover` | |
| Selected (`aria-selected`) | `--ui--text-tab-selected` | 2px underline (`--ui--surface-tab-indicator`) on the hairline, sliding between tabs. |
| Focus-visible | | Label underlined. |
| Hidden | | The whole tab row is left out when there's one category or fewer. |

### Product rows (`PrintRow`, `FileRow`)

| State | Trigger | Border | Caret | Price line |
|---|---|---|---|---|
| Default | | 0.5px `edge-4`, `surface-1` | `CaretRight` 16px `type-2` | `13-M` `type-0` |
| Hover | Pointer over | `edge-3`, `surface-2` | Moves 2px right, turns `type-0` | No change |
| Focus-visible | Keyboard | 2px `edge-focus` ring | | |
| Owned ("Yours", `FileRow` only) | `digital.owns(photo)` | No change | No change | `success` (#15803d): "Yours: download it from the photo" |
| Badge | `p.badge` set | | | Hidden for now (`SHOW_PRODUCT_BADGE = false` in `QuickBuy.jsx`). When shown: a `Badge tone="muted"` after the name: `surface-2` / `type-1`, `11-M`, 10px / 2px padding, pill |

### Empty state (Product step)

No categories with products: the tabs and list are replaced by `13-R` (13/16, 400) `type-2` (#71717a) "Nothing to make from one photo here yet. Prints, albums and packages are in the full store." The packages row and the store card below still show.

### Packages and store card (Product step)

Under the product list, after a 1px `border` divider (28px above, 24px below): the heading "Save with a package" (`13-M type-0`, the same as "What would you like to make?") with a ghost `Button size="sm"` "See all →" at the right (goes to `/packages`). Below, up to 3 live packages ("Most loved" first, then biggest saving) as `PackageRow`s, 8px apart, built like the product rows: `ChoiceCard control="action"` (`md`, `titleSize="lg"`: the name in `16-SB`, the same as the price) with an 84px square `PackageCollage` (`counts={false}`, 2px gaps, `rounded-lg`), the name (its `Badge tone="success"` "Save N%" is hidden for now: `SHOW_PACKAGE_SAVE_BADGE` in `src/lib/pricing.js`), what's in it (each product, with "{qty} × " in front when more than one, joined by " · ", 2 lines) and the price `16-SB type-0` with the full value struck in `13-R type-3`, then the caret. Tapping a row closes the panel and opens that package's page (`/packages/{id}`), where the client builds it with their photos. With no live packages the section is left out.

Last, 24px below: the store card, a `ChoiceCard control="action" size="lg"` (bordered) with the `Storefront` icon, "Shop the full print store" and "Albums, photo sets, packages and every option"; tapping it goes to `/store`. The header's **Full store** button does the same from the top of the step.

### FileStep note (`Alert`, `md`)

| State | Trigger | Background | Text | Icon | Copy |
|---|---|---|---|---|---|
| Default | Not owned, not in cart | `neutral`: `surface-2` | `type-1` | `DownloadSimple` 16px | "Nothing to ship or crop. Pay at checkout and the download unlocks in this gallery." |
| In cart | Same product, version (and photo, for one-photo files) already in the cart | `neutral`: `surface-2` | `type-1` | `DownloadSimple` 16px | "Already in your cart. Pay at checkout and it unlocks here." Action button becomes "View cart →". |
| Owned | `digital.owns(photo, size)` or `digital.ownsGallery(size)` | `success`: `success-bg` (#f0fdf4) | `success` | `CheckCircle` 16px | "You already own this photo in {size}. Download it from the photo." or "You already own every photo in this gallery in {size}." Action bar total reads "Yours"; button becomes outline "Close". |

### Quantity stepper (OptionsStep)

The Foundations `Stepper` (`md`, `pill`, 1–20). See [Stepper](../primitives/Stepper.md) for its states.

| State | Trigger | What changes |
|---|---|---|
| Default | | 32px round ghost − and + buttons around the count. |
| Hover | Pointer over | Box edge `edge-3`; the hovered button fills `surface-2`. |
| Typing | Tap the count | The number pad opens; the new count commits on blur or Enter, clamped to 1–20. |
| Disabled | − at 1, + at 20 (`MAX_QTY`) | That button greys out (`type-disabled`). |

### Crop quality notice (CropStep)

An `Alert` with the quality label as its `title` and a ghost `md` Reset `Button` as its `action`.

| Tone | Trigger (`quality(dpi)`) | Background | Text | Icon | Label |
|---|---|---|---|---|---|
| `good` → `success` | ≥ 200 DPI | `success-bg` | `success` | `CheckCircle` 16px | "Great quality" |
| `ok` → `neutral` | 130–199 DPI | `surface-2` | `type-1` | `CheckCircle` 16px | "Good quality" |
| `low` → `warning` | < 130 DPI | `warning-bg` (#fffbeb) | `type-warning` (#b45309) | `Warning` 16px (the tone's default) | "Low resolution" |

Low resolution warns only; it never blocks Add to cart.

### Orientation segmented control (CropStep)

`Tabs variant="fill"` (`md`, `pill`) as a `radiogroup` named "Orientation".

| State | Text | Background |
|---|---|---|
| Default | `13-M` `type-2` | Track `surface-2` |
| Hover | `type-0` | |
| Selected | `type-0` | Sliding `surface-1` thumb with a soft shadow |
| Focus-visible | | 2px inset `edge-focus` ring |

Shown only when `product.allowOrientation`. Picking an orientation also resets the crop.

### Other states

| State | Exists? |
|---|---|
| Loading | No. Steps render at once. |
| Error | No. Unknown `startProduct` ids fall back to the Product step. |
| Disabled action button | No. The action button is always enabled. |

## Spacing and layout

### Panel and header

- Overlay: `fixed inset-0 z-50`.
- Panel: the `Dialog` panel `size="lg"`: `fixed inset-y-0 right-0 z-50 w-full sm:w-[460px]`; from `sm`, 8px from the top, bottom and right (`sm:inset-y-2 sm:right-2`).
- Header: `px-5 pt-4 pb-3` (20px / 16px / 12px), `border-b border-border`. Top row `gap-2` (8px).
- Progress: `mt-3` (12px), a grid of 3 or 4 columns with a 6px gap (`gap-1.5`). Bars `h-1` (4px), `rounded-full`. Labels 6px below (`mt-1.5`), truncated.
- Body: `flex-1 overflow-y-auto overflow-x-hidden`; each step is wrapped in `p-5` (20px). The body scrolls back to the top after each step change.
- Action bar: `flex items-center gap-3` (12px), `px-5 py-4` (20px / 16px), `border-t border-border`. Left column `min-w-0 flex-1`: summary `12-R` (12/16, 400) `type-2` truncated, total `16-SB` (16/20, 600). Right: `Button size="lg"` (48px).

### Product step (`ProductStep`)

- Photo row: `rounded-xl` (12px) `surface-2`, `p-2.5` (10px), `gap-3` (12px). Thumb 56×56 (`h-14 w-14`), `rounded-lg` (12px), `object-cover`. "Your photo" `13-M` (13/20, 500) `type-0` over the file name `12-R` `type-2`, truncated.
- Prompt: `13-M` `type-0`, 24px above (`mt-6`), 12px below (`mb-3`).
- Tab row: the Foundations `Tabs` (underline, `sm`): 40px tall, `13-M`, 24px gaps (`gap-6`), scrolls sideways with no scrollbar. It sits on a 1px `border` hairline (a wrapper with `border-b`, the tabs pulled down 1px with `-mb-px` so the underline covers it) that bleeds to the panel edges (`-mx-5 px-5`), 12px below (`mb-3`).
- Product list: `space-y-2` (8px).
- Store card: a `ChoiceCard control="action" size="lg"`, full width, 24px above (`mt-6`): `Storefront` 20px, "Shop the full print store" `14-M type-0` over its description `12-R type-2`, a 16px `CaretRight` on the right; bordered, hover fills `surface-2`.

### Product row (`ProductRow`, shared by `PrintRow` and `FileRow`)

- A Foundations `ChoiceCard` (`control="action"`, default `md` size): `rounded-xl`, 0.5px `edge-4`, `surface-1`, 14px / 12px padding, 12px gap; the mockup is its `media`, the price line its `children`, a 16px › at the end.
- Mockup: 84×84 (`w-[84px] aspect-square`), `rounded-lg`. `PrintRow` draws the product in its scene; `FileRow` passes `scene={false}` on `surface-2`.
- Name `14-M` `type-1` (the card's `md` title, `titleTone="soft"`: `--ui--text-choice-title-soft`), then the optional badge, 6px apart (hidden for now, `SHOW_PRODUCT_BADGE`).
- No tagline: the row shows only the name and price (the tagline is on the Options step).
- Price: 4px below the name (`mt-1`), `16-SB` `type-0` (an owned file's "Yours: download it from the photo" stays `13-M` `success`).
- Row height: 108px (84px mockup + 24px padding) for typical content.
- Package rows (`PackageRow`) use the same card and size, with the name in `16-SB` (`titleSize="lg"`, matching the price) and the success badge (hidden for now), price `16-SB` with the full value struck in `13-R type-3`.

### Details step (`FileStep`)

- Mockup `aspect-[5/4]`, `rounded-xl`.
- Tagline + price row: 16px below (`mt-4`), `items-baseline justify-between gap-3`. Tagline `13-R` `type-2`. Price `14-M` plus "all photos" / "this photo" in `12-R` `type-2`. The price does not animate here.
- Versions (only when the `size` option has more than one value): `OptionGroup compact`, 20px above, divided by `border-t` with 20px padding (`mt-5 pt-5`).
- What you get: `mt-5 pt-5 border-t`, `space-y-2`, `13-R` `type-1`, each line led by a bold 12px `Check` with an 8px gap.
- Note: `Alert` `md`, `mt-5`: `rounded-xl p-3` (12px), `gap-2.5` (10px), `13-R`, icon nudged 2px down to sit on the first line.

### Options step label (`optionsLabel`)

The second step bar is named after the product's own option groups (`product.options[].label`), so a product the photographer made with any options gets a fitting name. Until a product is picked (and on the Product step) it reads "Options". The first that fits in 14 characters (the step column is 83px at 390px, `text-11-m`) wins:

| Product's groups | Label | Example |
|---|---|---|
| none | "Options" | |
| one | "{First}" | Size |
| two | "{First} & {second}" (second lowercased) | Desk frame: "Size & frame" |
| three or more, or two that don't fit | "{First} & more" | Framed print: "Size & more"; acrylic block (Size, Thickness): "Size & more" |
| still too long | "{First}" | Triptych (Panel size, Frame): "Panel size" |

### Options step (`OptionsStep`)

- Mockup `aspect-[5/4]`, `rounded-xl`.
- Tagline + unit price row like `FileStep`, with the price in `AnimatedNumber` and " each" after it.
- Options: `mt-5 pt-5 border-t`, `space-y-6` (24px) between groups, every option as `OptionGroup compact`.
- Quantity row: "Quantity" `13-M` `type-0` over "Copies of this photo" `12-R` `type-2`; on the right the Foundations `Stepper` (`md`, 42px): `rounded-full` bordered box, `p-1` (4px), `gap-1` (4px), two 32px ghost buttons (`Minus` / `Plus` 16px), the count `w-8` (32px) centred, `14-M tabular-nums`, typeable.

### Crop step (`CropStep`)

- Sections `space-y-5` (20px).
- Crop frame: `rounded-xl`, `bg-surface-3`, `CropEditor` at `h-[clamp(160px,45svh,340px)]`.
- Hint pill: top-left, 12px in (`left-3 top-3`), `rounded-full bg-static-white-90 backdrop-blur`, `px-2.5 py-1` (10px / 4px), `gap-1.5`, `11-R` (11/16, 400) `type-1`, `Hand` 12px. Not clickable.
- Size pill: bottom-right, 12px in, same pill, `11-M tabular-nums`: `{w} × {h}"`.
- Orientation: label `13-M` 8px above (`mb-2`); `Tabs variant="fill"` `md`: a 44px `rounded-full` track (`p-1 gap-1`), two 36px options, each a 16px `Rectangle` icon (turned 90° for portrait, `PortraitIcon`) 6px from "Portrait" / "Landscape".
- Zoom: the Foundations `Slider` (`md`): label `13-M` with the value `12-R tabular-nums type-2` on the right ("100%"); below, ghost `sm` `IconButton`s with `MagnifyingGlassMinus` / `MagnifyingGlassPlus` 16px either side of the track, `gap-2`. Range 1–3, step 0.01; the buttons nudge by 0.1 and disable at 100% / 300%.
- Quality notice: `Alert` `md`: `rounded-xl p-3`, `gap-2.5`, `13-R`; title `13-M`, detail at 80% opacity; a ghost `md` "Reset" button (`ArrowCounterClockwise` 16px) as its `action`, pulled into the corner (`-my-1 -mr-1.5`).
- Footnote: `12-R-P` (12/18, 400) `type-3`: the photographer link (`type-0` on hover) + "reviews every crop before your order goes to print."

### Added step (`AddedStep`)

- Centred column, `pt-2` (8px), `text-center`.
- Mockup `aspect-[5/4] rounded-xl` with the "In your cart" pill top-left (12px in): `rounded-full success-bg success`, `px-3 py-1.5` (12px / 6px), `gap-1.5`, `12-M` (12/16, 500), `shadow-sm`, filled `CheckCircle` 16px.
- Title `16-SB` 20px below (`mt-5`). Line `13-R type-2` 2px below: "{size} · {total}". Files add a `13-R type-2` note, 8px below, max 320px wide.
- Buttons: `mt-6` (24px), a one-column grid, `gap-2` (8px), each full width: primary `2xl` Checkout (`icon={ArrowRight} iconPosition="right"`, `slide` interaction), outline `2xl` "View cart (n)", ghost `xl` (40px) "Make / Buy something else with this photo".
- "Keep browsing the gallery": a ghost `Button` `lg` (36px) 8px below, in a `DialogClose`. Closes the panel.

## Responsive behaviour

| Width | Behaviour |
|---|---|
| Phone (< 640) | The panel fills the screen: no inset, no radius. "Continue to crop" shortens to "Continue" (`max-sm:hidden` on " to crop"). The action bar is the panel's last flex row, so it sits fixed at the bottom of the screen while the body scrolls: that meets the bottom-CTA rule. Its button stays auto width beside the price, not full width (see Known gaps). The Added step's buttons stack full width with the primary on top, per the phone rules. Category tabs scroll sideways. The panel has no dropdowns; `OptionGroup` shows options as inline cards, sizes and swatches. |
| Tablet (640–1023) | Floating panel, max 460px wide, 8px from the top, bottom and right edges, `rounded-2xl`. |
| Desktop (≥ 1024) | Same as tablet. |
| Short screens (height ≤ 480) | Step labels under the progress bars are hidden to leave room for the step. |

## Motion

All eased transitions use the app curve `ease = [0.22, 1, 0.36, 1]`.

| What moves | Property | Duration | Easing | Trigger |
|---|---|---|---|---|
| Overlay | opacity 0 → 1 → 0 | framer default | framer default (no `transition`) | Open / close |
| Panel | `x` 100% → 0 → 100% | 0.5s | `ease` | Open / close (the `Dialog` panel) |
| Progress fill | width 0% ↔ 100% | 0.45s | `ease`, `initial={false}` | Step change |
| Step body | enter `opacity 0, x dir×24` → `opacity 1, x 0`; exit to `x dir×−24` | 0.3s | `ease`, `mode="wait"` | Step change (`dir` is 1 forward, −1 back) |
| Product list | `opacity 0, y 6` → `opacity 1, y 0` | 0.25s | `ease` | Tab change (keyed on the category) |
| Row caret | `translate-x` 0 → 2px, colour | Tailwind default (150ms) | CSS default | Row hover |
| Prices and total | Rolling number (`AnimatedNumber`) | 0.35s | `ease` | Option or quantity change |
| Orientation thumb | Layout slide (the `Tabs` thumb `layoutId`) | 0.35s | `ease` | Orientation change |
| "In your cart" pill | `scale 0.6, opacity 0` → `scale 1, opacity 1` | 0.4s, 0.15s delay | `ease` | Added step appears |
| Buttons, tabs, rows | colour (`transition`) | Tailwind default (150ms) | CSS default | Hover |

## Accessibility

- `Dialog` (Radix): modal, focus trapped inside, Esc and overlay click close it (`onClose`). `aria-describedby={undefined}` turns off Radix's missing-description warning.
- `Dialog.Title` is the header title, so the dialog is named "Buy", the product name or "Added to cart".
- Back and Close are icon-only with `aria-label="Back"` / `"Close"`.
- The progress (`StepProgress`) is a `role="group"` named "Step N of M: {label}"; its bars and labels are `aria-hidden`.
- Category tabs are `role="tab"` with `aria-selected` inside a `role="tablist"` (`aria-label="Categories"`, from `Tabs`); the list is a `role="tabpanel"`. There's no arrow-key navigation and no `aria-controls`; each tab is its own tab stop.
- Product rows are `ChoiceCard`s (native buttons, `type="button"`); the mockup thumbnails are decorative. The photo row thumb has `alt=""`.
- The quantity `Stepper`: the count is a `role="spinbutton"` named "Quantity" (↑ / ↓ step it); its buttons are labelled "Fewer" / "More" and use `disabled` at the limits.
- Orientation is a `radiogroup` ("Orientation") of `role="radio"` tabs with `aria-checked`.
- The quality notice is `role="status"`, or `role="alert"` at low resolution.
- Zoom buttons are labelled "Zoom out" / "Zoom in"; the slider is named by its label ("Zoom 100%").
- Crop overlay pills are `pointer-events-none` and purely visual; the size is also implied by the chosen option.
- Focus: none of the panel's own buttons set a focus-visible ring, so they show the browser's default outline. `Button`s use their own ring.

## Content

| Where | Copy |
|---|---|
| Title | "Buy" (Product step), `{product.name}` (Options, Details, Crop), "Added to cart" |
| Steps | "Product", {options label}, "Crop", "Added to cart"; files: "Product", "Details", "Added to cart" |
| Product step | "Your photo", `{photo.name}`, "What would you like to make?" |
| Print row price | "From {$min}" |
| File row price | "From {$min} this photo" (several versions), "{$price} this photo" (one version), "Yours: download it from the photo" (owned) |
| Empty | "Nothing to make from one photo here yet. Prints, albums and packages are in the full store." |
| Header | "Full store" (Product step) |
| Packages | "Save with a package", "See all"; rows: name, products ("{qty} × " when more than one) joined by " · ", price, struck full value |
| Store card | "Shop the full print store", "Albums, photo sets, packages and every option" |
| Details price | "{$price} all photos" / "{$price} this photo" |
| Details note | See FileStep note states |
| Options | "{$price} each", "Quantity", "Copies of this photo" |
| Crop | "Drag to reposition · scroll or pinch to zoom", `{w} × {h}"`, "Orientation", "Portrait", "Landscape", "Zoom", "{n}%", "Great quality" / "Good quality" / "Low resolution", "Prints at ~{dpi} DPI at this size.", "Zoom out or choose a smaller size for a sharper print.", "Reset", "{photographer} reviews every crop before your order goes to print." |
| Action bar | "{qty} × {name} · {size}" (prints), "{name} · {size}" (files), total or "Yours"; "Continue to crop" ("Continue" on phones), "Add to cart", "View cart", "Close" |
| Added step | "In your cart", "{qty} × {name}" (prints) or "{name}" (files), "{size} · {$total}", "Pay at checkout and it unlocks in this gallery straight away." (files), "Checkout", "View cart ({n})", "Make something else with this photo" / "Buy something else with this photo", "Keep browsing the gallery" |

## Usage

- **Do:** open it through `GalleryPage`'s `buy(photo, productId?, variant?)`, which registers the photo with the store first and closes the lightbox.
- **Do:** pass `startProduct` and `startVariant` when the visitor has already chosen a product and version elsewhere, so they land on Details with that version picked.
- **Do:** pass `digital` only when the gallery's store shows Digital Download (`rules.sellsFiles`); otherwise digital products stay out of the list.
- **Don't:** sell sets, albums or packages inside the panel. Packages are only advertised (the packages row) and open in the store; the menu only holds the catalog's quick-buy categories (`quickBuyMenu()`, `mode === 'unit'` products, up to 5 categories), or, with the catalog's `quickBuyOff`, every category's `mode === 'unit'` products; the rest lives in the full store.
- **Don't:** open it over the lightbox. Every panel except SizePrompt closes the lightbox first.

## Known gaps

- Hard-coded colours: Close hover `surface-3`, crop frame `bg-surface-3`, crop pills `bg-static-white-90`.
- The overlay fade sets no `transition`, so it uses framer's default rather than the app curve.
- On phones the action bar button is auto width beside the price, not full width as CLAUDE.md phone rule 1 asks.
- `FileRow` checks `digital.owns(photo)` with no version, while `FileStep` checks the picked version (`owns(photo, size)`). A photo owned in a smaller version can read "Yours" on the row and not on Details.
- The whole-gallery branches (`mode === 'gallery'`) are only reachable through `startProduct`; `quickBuyEligible` keeps the Whole Gallery Download out of the list and no caller starts on it today.
- `digital.ownsAll` is passed in by `GalleryPage` but never read.
- The Details step price doesn't use `AnimatedNumber`, unlike Options and the action bar total.
