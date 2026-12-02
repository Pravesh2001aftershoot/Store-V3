# QuickBuy

The "Buy" side panel that turns one gallery photo into a print or a high-res file, step by step, without leaving the gallery.

| | |
|---|---|
| Source | `src/gallery/components/QuickBuy.jsx` (`export default QuickBuy`; inner `Flow`, `ProductStep`, `PrintRow`, `FileRow`, `FileStep`, `OptionsStep`, `CropStep`, `AddedStep`) |
| Used in | `GalleryPage` (one instance, driven by `panel.kind === 'buy'`). Opened by the tile's Buy button (`Photo`, `aria-label="Buy a print of this photo"`), the lightbox's "Buy print" pill (`Lightbox`), and "Buy for $X" in [SizePrompt](./SizePrompt.md) (opens on `digital-download` with that version picked) |
| Built on | Radix Dialog (`@radix-ui/react-dialog`, `forceMount` + `asChild`), framer-motion (`AnimatePresence`, variants, `layoutId`), `useReducer` state machine, `Button`, `Badge`, `AnimatedNumber`, `ProductMockup`, `OptionGroup`, `CropEditor`, `PhotographerLink`, Phosphor icons |

## Anatomy

1. **Overlay**: full-screen `black/30` scrim with a 2px blur.
2. **Panel**: right-side sheet, `surface-1` (#ffffff), `shadow-2xl`, a flex column.
3. **Header** (bottom border):
   1. Back button (Options and Crop steps only).
   2. Title: "Buy", the product name, or "Added to cart".
   3. Close button (✕).
   4. Step progress: one bar per step, each with a label.
4. **Body**: scrolls; holds one step at a time (Product, Options or Details, Crop, Added).
5. **Action bar** (Options, Details and Crop steps only, top border): summary line and total on the left, one large button on the right.

### Steps

| Step (`QB`) | Print flow label | File flow label | Body component | Action bar |
|---|---|---|---|---|
| `PRODUCT` (0) | Product | Product | `ProductStep` | No |
| `OPTIONS` (1) | Size & finish | Details | `OptionsStep` (prints), `FileStep` (files) | Yes |
| `CROP` (2) | Crop | (skipped) | `CropStep` | Yes |
| `ADDED` (3) | Added to cart | Added to cart | `AddedStep` | No |

The reducer (`flowReducer`) only accepts events that fit the current step: `pick` (Product → Options), `next` (Options → Crop), `back` (Options or Crop → previous), `added` (Crop, or Options for a file → Added), `restart` (Added → Product), plus `option`, `qty` and `entry` updates.

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `photo` | photo object or `null` | | The photo to buy. It must already be registered with the store (`registerPhoto`). `null` closes the panel; the last photo is kept in a ref so the panel can animate out. |
| `onClose` | `() => void` | | Called by ✕, Esc, the overlay, "Close", "Keep browsing the gallery", and before every navigation. |
| `startProduct` | product id | `undefined` | Opens straight on that product's Options/Details step, skipping the list. Its category chip becomes the active one, so Back returns to it. |
| `startVariant` | object | `undefined` | Choices to start the product on, for example `{ size: '3600' }`. Unknown keys and values are dropped (`validChoices`). |
| `digital` | `{ owns, ownsAll, ownsGallery }` or `null` | | Set when the gallery sells High res through the store (`dl.rules.paid`). `null` hides every digital product from the list. |

The inner `Flow` is keyed on `photo.id`, `startProduct` and `startVariant.size`, so a new photo or start point resets the flow.

## Variants

The panel has one look. The flow changes by product type:

| Variant | Steps | Body | Action button | Use for |
|---|---|---|---|---|
| Print (`product.digital` false) | Product → Size & finish → Crop → Added to cart (4 bars) | `OptionsStep`, then `CropStep` | "Continue to crop →", then "Add to cart →" | Framed prints, canvas, metal, fine-art prints |
| File, one photo (`digital`, `mode` not `gallery`) | Product → Details → Added to cart (3 bars) | `FileStep` | "Add to cart →", "View cart →" (in cart) or outline "Close" (owned) | Digital Download |
| File, whole gallery (`mode === 'gallery'`) | Same as above | `FileStep` with "all photos" wording, no photo in the mockup | Same as above | Whole Gallery Download (reachable only through `startProduct`; see Known gaps) |

## Sizes

Fixed size; one row.

| Scale | Prop value | Width | Height | Padding (x / y) | Radius |
|---|---|---|---|---|---|
| M (only) | — | `w-full max-w-[460px]` | Full viewport height (`inset-y-0`), 16px shorter from `sm` (`sm:inset-y-2`) | Header 20px / 16px top, 12px bottom; body 20px; action bar 20px / 16px | 0 on phones, `rounded-2xl` (16px) from `sm` |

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
| Close (36px circle, `IconButton` `muted`) | `surface-2`, `X` 16px | `#ececec` (hard-coded) | 2px `ring`, 2px offset | Always shown. |
| Progress bar | Track `surface-2`, 4px tall | — | — | Reached or current step: fill `type-0` (#181818) at 100% width. Later steps: 0% width. |
| Step label | `11-M` (11/12, 500) `type-3` (#919191) | — | — | Current step `type-0`. Hidden when the viewport is 480px tall or less (`[@media(max-height:480px)]:hidden`). |

### Category chip (Product step)

| State | Background | Text | Other |
|---|---|---|---|
| Default | `surface-2` | `type-1` (#474747) | |
| Hover | `surface-2` | `type-0` | |
| Selected (`aria-selected`) | `primary` (#181818) | `primary-foreground` (#fafafa) | |
| Focus-visible | Browser default outline | | No custom ring. |
| Hidden | | | The whole chip row is left out when there's one category or fewer. |

### Product rows (`PrintRow`, `FileRow`)

| State | Trigger | Border | Caret | Price line |
|---|---|---|---|---|
| Default | | 1px `border` (#ebebeb) | `CaretRight` 16px `type-3` | `13-M` `type-0` |
| Hover | Pointer over (`group-hover`) | `type-3` | Moves 2px right (`translate-x-0.5`), turns `type-0` | No change |
| Focus-visible | Keyboard | Browser default outline | | |
| Owned ("Yours", `FileRow` only) | `digital.owns(photo)` | No change | No change | `success` (#15803d): "Yours: download it from the photo" |
| Badge | `p.badge` set | | | A `Badge tone="muted"` after the name: `surface-2` / `type-1`, `11-M`, 10px / 2px padding, pill |

### Empty state (Product step)

No categories with products: the chips and list are replaced by `13-R` (13/16, 400) `type-2` (#71717a) "Nothing to make from one photo here yet. Prints, albums and packages are in the full store." The store link below still shows.

### FileStep note

| State | Trigger | Background | Text | Icon | Copy |
|---|---|---|---|---|---|
| Default | Not owned, not in cart | `surface-2` | `type-1` | `DownloadSimple` 17px | "Nothing to ship or crop. Pay at checkout and the download unlocks in this gallery." |
| In cart | Same product, version (and photo, for one-photo files) already in the cart | `surface-2` | `type-1` | `DownloadSimple` 17px | "Already in your cart. Pay at checkout and it unlocks here." Action button becomes "View cart →". |
| Owned | `digital.owns(photo, size)` or `digital.ownsGallery(size)` | `success-bg` (#ecfdf3) | `success` | `CheckCircle` 17px | "You already own this photo in {size}. Download it from the photo." or "You already own every photo in this gallery in {size}." Action bar total reads "Yours"; button becomes outline "Close". |

### Quantity stepper (OptionsStep)

| State | Trigger | What changes |
|---|---|---|
| Default | | 32px round − and + buttons, transparent. |
| Hover | Pointer over | Button background `surface-2`. |
| Disabled | − at 1, + at 20 (`MAX_QTY`) | 40% opacity (`disabled:opacity-40`). |

### Crop quality notice (CropStep)

| Tone | Trigger (`quality(dpi)`) | Background | Text | Icon | Label |
|---|---|---|---|---|---|
| `good` | ≥ 200 DPI | `success-bg` | `success` | `CheckCircle` 17px | "Great quality" |
| `ok` | 130–199 DPI | `surface-2` | `type-1` | `CheckCircle` 17px | "Good quality" |
| `low` | < 130 DPI | `amber-50` (Tailwind palette) | `amber-800` (Tailwind palette) | `Warning` 17px | "Low resolution" |

Low resolution warns only; it never blocks Add to cart.

### Orientation segmented control (CropStep)

| State | Text | Background |
|---|---|---|
| Default | `13-R` `type-2` | Track `surface-2` |
| Selected | `type-0` | Sliding `surface-1` pill with `shadow-sm` (`layoutId="qb-orient"`) |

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
- Panel: `fixed inset-y-0 right-0 z-50 w-full max-w-[460px]`; from `sm`, 8px from the top, bottom and right (`sm:inset-y-2 sm:right-2`).
- Header: `px-5 pt-4 pb-3` (20px / 16px / 12px), `border-b border-border`. Top row `gap-2` (8px).
- Progress: `mt-3` (12px), a grid of 3 or 4 columns with a 6px gap (`gap-1.5`). Bars `h-1` (4px), `rounded-full`. Labels 6px below (`mt-1.5`), truncated.
- Body: `flex-1 overflow-y-auto overflow-x-hidden`; each step is wrapped in `p-5` (20px). The body scrolls back to the top after each step change.
- Action bar: `flex items-center gap-3` (12px), `px-5 py-4` (20px / 16px), `border-t border-border`. Left column `min-w-0 flex-1`: summary `12-R` (12/16, 400) `type-2` truncated, total `16-SB` (16/20, 600). Right: `Button size="lg"` (48px).

### Product step (`ProductStep`)

- Photo row: `rounded-xl` (12px) `surface-2`, `p-2.5` (10px), `gap-3` (12px). Thumb 56×56 (`h-14 w-14`), `rounded-lg` (12px), `object-cover`. "Your photo" `13-M` (13/20, 500) `type-0` over the file name `12-R` `type-2`, truncated.
- Prompt: `13-M` `type-0`, 24px above (`mt-6`), 12px below (`mb-3`).
- Chip row: `role="tablist"`, `flex gap-1.5` (6px), scrolls sideways with no scrollbar (`no-scrollbar overflow-x-auto`), bleeds to the panel edges (`-mx-5 px-5`), 12px below (`mb-3`). Each chip: 36px tall (`h-9`), `px-3.5` (14px), `rounded-full`, `13-M`, `shrink-0`.
- Product list: `space-y-2` (8px).
- Store link: full width, 20px above (`mt-5`), `rounded-xl`, `px-3 py-3` (12px), `13-R` `type-1`; `Storefront` 16px + label with an 8px gap, `ArrowRight` 14px on the right. Hover: `surface-2`, `type-0`.

### Product row (`ROW`, shared by `PrintRow` and `FileRow`)

- `flex items-center gap-3.5` (14px), `rounded-xl`, 1px `border`, `surface-1`, padding 8px with 12px on the right (`p-2 pr-3`), left-aligned text.
- Mockup: 84×84 (`w-[84px] aspect-square`), `rounded-lg`. `PrintRow` draws the product in its scene; `FileRow` passes `scene={false}` on `surface-2`.
- Name `14-SB` (14/20, 600) `type-0`, then the optional badge, 8px apart (`gap-2`).
- Tagline: 2px below (`mt-0.5`), `12-R` `type-2`, clamped to 2 lines.
- Price: 4px below (`mt-1`), `13-M`.
- Row height: 100px (84px mockup + 16px padding) for typical content.

### Details step (`FileStep`)

- Mockup `aspect-[5/4]`, `rounded-xl`.
- Tagline + price row: 16px below (`mt-4`), `items-baseline justify-between gap-3`. Tagline `13-R` `type-2`. Price `14-M` plus "all photos" / "this photo" in `12-R` `type-2`. The price does not animate here.
- Versions (only when the `size` option has more than one value): `OptionGroup compact`, 20px above, divided by `border-t` with 20px padding (`mt-5 pt-5`).
- What you get: `mt-5 pt-5 border-t`, `space-y-2`, `13-R` `type-1`, each line led by a bold 13px `Check` with an 8px gap.
- Note: `mt-5`, `rounded-xl p-3` (12px), `gap-2.5` (10px), `13-R`, icon nudged 1px down (`mt-px`).

### Size & finish step (`OptionsStep`)

- Mockup `aspect-[5/4]`, `rounded-xl`.
- Tagline + unit price row like `FileStep`, with the price in `AnimatedNumber` and " each" after it.
- Options: `mt-5 pt-5 border-t`, `space-y-6` (24px) between groups, every option as `OptionGroup compact`.
- Quantity row: "Quantity" `13-M` `type-0` over "Copies of this photo" `12-R` `type-2`; stepper on the right: `rounded-full border p-1` (4px), `gap-1` (4px), two 32px buttons (`Minus` / `Plus` 14px), the count `w-7` (28px) centred, `14-M tabular-nums`.

### Crop step (`CropStep`)

- Sections `space-y-5` (20px).
- Crop frame: `rounded-xl`, `bg-[#ececec]` (hard-coded), `CropEditor` at `h-[clamp(160px,45svh,340px)]`.
- Hint pill: top-left, 12px in (`left-3 top-3`), `rounded-full bg-white/85 backdrop-blur`, `px-2.5 py-1` (10px / 4px), `gap-1.5`, `11-R` (11/16, 400) `type-1`, `Hand` 13px. Not clickable.
- Size pill: bottom-right, 12px in, same pill, `11-M tabular-nums`: `{w} × {h}"`.
- Orientation: label `13-M` 8px above (`mb-2`); track `grid-cols-2 gap-1 rounded-xl surface-2 p-1`; each option `rounded-lg py-2` (8px), `gap-2`, a 16px `Rectangle` icon (turned 90° for portrait) and the capitalised word.
- Zoom: label `13-M` with the value `12-R tabular-nums type-2` on the right ("100%"); below, `MagnifyingGlassMinus` 18px, the `.range` slider (`flex-1`), `MagnifyingGlassPlus` 18px, `gap-3`. Icons `type-2`, `type-0` on hover. Range 1–3, step 0.01; the icon buttons step 0.1.
- Quality notice: `rounded-xl p-3`, `gap-2.5`, `13-R`; label `13-M`, detail at 80% opacity; a ghost `sm` "Reset" button (`ArrowCounterClockwise` 14px) pulled into the corner (`-my-1 -mr-1.5`).
- Footnote: `12-R-P` (12/18, 400) `type-3`: the photographer link (`type-0` on hover) + "reviews every crop before your order goes to print."

### Added step (`AddedStep`)

- Centred column, `pt-2` (8px), `text-center`.
- Mockup `aspect-[5/4] rounded-xl` with the "In your cart" pill top-left (12px in): `rounded-full success-bg success`, `px-3 py-1.5` (12px / 6px), `gap-1.5`, `12-M` (12/16, 500), `shadow-sm`, filled `CheckCircle` 15px.
- Title `16-SB` 20px below (`mt-5`). Line `13-R type-2` 2px below: "{size} · {total}". Files add a `13-R type-2` note, 8px below, max 320px wide.
- Buttons: `mt-6` (24px), a one-column grid, `gap-2` (8px), each full width: primary `lg` Checkout (with `arrow`), outline `lg` "View cart (n)", ghost `md` (40px) "Make / Buy something else with this photo".
- "Keep browsing the gallery": a text button 8px below, `13-R type-2`, `type-0` and underlined (4px offset) on hover. Closes the panel.

## Responsive behaviour

| Width | Behaviour |
|---|---|
| Phone (< 640) | The panel fills the screen: no inset, no radius. "Continue to crop" shortens to "Continue" (`max-sm:hidden` on " to crop"). The action bar is the panel's last flex row, so it sits fixed at the bottom of the screen while the body scrolls: that meets the bottom-CTA rule. Its button stays auto width beside the price, not full width (see Known gaps). The Added step's buttons stack full width with the primary on top, per the phone rules. Category chips scroll sideways. The panel has no dropdowns; `OptionGroup` shows options as inline cards, sizes and swatches. |
| Tablet (640–1023) | Floating panel, max 460px wide, 8px from the top, bottom and right edges, `rounded-2xl`. |
| Desktop (≥ 1024) | Same as tablet. |
| Short screens (height ≤ 480) | Step labels under the progress bars are hidden to leave room for the step. |

## Motion

All eased transitions use the app curve `ease = [0.22, 1, 0.36, 1]`.

| What moves | Property | Duration | Easing | Trigger |
|---|---|---|---|---|
| Overlay | opacity 0 → 1 → 0 | framer default | framer default (no `transition`) | Open / close |
| Panel | `x` 100% → 0 → 100% | 0.55s | `ease` | Open / close |
| Progress fill | width 0% ↔ 100% | 0.45s | `ease`, `initial={false}` | Step change |
| Step body | enter `opacity 0, x dir×24` → `opacity 1, x 0`; exit to `x dir×−24` | 0.3s | `ease`, `mode="wait"` | Step change (`dir` is 1 forward, −1 back) |
| Product list | `opacity 0, y 6` → `opacity 1, y 0` | 0.25s | `ease` | Chip change (keyed on the category) |
| Row caret | `translate-x` 0 → 2px, colour | Tailwind default (150ms) | CSS default | Row hover |
| Prices and total | Rolling number (`AnimatedNumber`) | 0.35s | `ease` | Option or quantity change |
| Orientation pill | Layout slide (`layoutId="qb-orient"`) | 0.35s | `ease` | Orientation change |
| "In your cart" pill | `scale 0.6, opacity 0` → `scale 1, opacity 1` | 0.4s, 0.15s delay | `ease` | Added step appears |
| Buttons, chips, rows | colour (`transition`) | Tailwind default (150ms) | CSS default | Hover |

## Accessibility

- Radix `Dialog.Root` / `Content`: modal, focus trapped inside, Esc and overlay click close it (`onOpenChange` → `onClose`). `aria-describedby={undefined}` turns off Radix's missing-description warning.
- `Dialog.Title` is the header title, so the dialog is named "Buy", the product name or "Added to cart".
- Back and Close are icon-only with `aria-label="Back"` / `"Close"`.
- The progress grid carries `aria-label="Step N of M: {label}"`, but it's a plain `<div>` with no role, so screen readers may not announce it.
- Category chips are `role="tab"` with `aria-selected` inside a `role="tablist"` (`aria-label="Categories"`); the list is a `role="tabpanel"`. There's no arrow-key navigation and no `aria-controls`; each chip is its own tab stop.
- Product rows are native `<button>`s; the mockup thumbnails are decorative. The photo row thumb has `alt=""`.
- Stepper buttons are labelled "Fewer" / "More" and use `disabled` at the limits; the count is `aria-live="polite"`.
- Zoom buttons are labelled "Zoom out" / "Zoom in"; the slider has `aria-label="Zoom"`.
- Crop overlay pills are `pointer-events-none` and purely visual; the size is also implied by the chosen option.
- Focus: none of the panel's own buttons set a focus-visible ring, so they show the browser's default outline. `Button`s use their own ring.

## Content

| Where | Copy |
|---|---|
| Title | "Buy" (Product step), `{product.name}` (Options, Details, Crop), "Added to cart" |
| Steps | "Product", "Size & finish", "Crop", "Added to cart"; files: "Product", "Details", "Added to cart" |
| Product step | "Your photo", `{photo.name}`, "What would you like to make?" |
| Print row price | "From {$min}" |
| File row price | "From {$min} this photo" (several versions), "{$price} this photo" (one version), "Yours: download it from the photo" (owned) |
| Empty | "Nothing to make from one photo here yet. Prints, albums and packages are in the full store." |
| Store link | "Albums, sets and packages are in the full store" |
| Details price | "{$price} all photos" / "{$price} this photo" |
| Details note | See FileStep note states |
| Size & finish | "{$price} each", "Quantity", "Copies of this photo" |
| Crop | "Drag to reposition · scroll or pinch to zoom", `{w} × {h}"`, "Orientation", "Portrait", "Landscape", "Zoom", "{n}%", "Great quality" / "Good quality" / "Low resolution", "Prints at ~{dpi} DPI at this size.", "Zoom out or choose a smaller size for a sharper print.", "Reset", "{photographer} reviews every crop before your order goes to print." |
| Action bar | "{qty} × {name} · {size}" (prints), "{name} · {size}" (files), total or "Yours"; "Continue to crop" ("Continue" on phones), "Add to cart", "View cart", "Close" |
| Added step | "In your cart", "{qty} × {name}" (prints) or "{name}" (files), "{size} · {$total}", "Pay at checkout and it unlocks in this gallery straight away." (files), "Checkout", "View cart ({n})", "Make something else with this photo" / "Buy something else with this photo", "Keep browsing the gallery" |

## Usage

- **Do:** open it through `GalleryPage`'s `buy(photo, productId?, variant?)`, which registers the photo with the store first and closes the lightbox.
- **Do:** pass `startProduct` and `startVariant` when the visitor has already chosen (for example "Buy for $15" in SizePrompt), so they land on Details with that version picked.
- **Do:** pass `digital` only when the gallery sells High res; otherwise digital products stay out of the list.
- **Don't:** list sets, albums or packages here. The menu only holds the catalog's quick-buy categories (`quickBuyMenu()`, `mode === 'unit'` products, up to 5 categories); the rest lives in the full store.
- **Don't:** open it over the lightbox. Every panel except SizePrompt closes the lightbox first.

## Known gaps

- Hard-coded colours: Close hover `#ececec`, crop frame `bg-[#ececec]`, crop pills `bg-white/85`, low-quality notice `amber-50` / `amber-800` (not tokens).
- The overlay fade sets no `transition`, so it uses framer's default rather than the app curve.
- On phones the action bar button is auto width beside the price, not full width as CLAUDE.md phone rule 1 asks.
- The action bar buttons put `ArrowRight` in `children` instead of using `Button`'s `arrow` prop, so the arrow doesn't slide on hover; Checkout in the Added step does use `arrow`.
- Product rows and the store link have no focus-visible ring of their own. Header Back / Close (`IconButton`), category chips (`Chip size="md"`) and the quantity steppers (`IconButton` `ghost` `sm`) use the 2px `ring`.
- `FileRow` checks `digital.owns(photo)` with no version, while `FileStep` checks the picked version (`owns(photo, size)`). A photo owned in a smaller version can read "Yours" on the row and not on Details.
- The whole-gallery branches (`mode === 'gallery'`) are only reachable through `startProduct`; `quickBuyEligible` keeps the Whole Gallery Download out of the list and no caller starts on it today.
- `digital.ownsAll` is passed in by `GalleryPage` but never read.
- `Interaction.md` lists "Step progress bars (3)"; prints show 4 bars (files show 3).
- The Details step price doesn't use `AnimatedNumber`, unlike Size & finish and the action bar total.
