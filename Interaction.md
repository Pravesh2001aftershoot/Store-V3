# Store V3: Interactions and Motion

This doc lists every animated or interactive UI element, screen by screen. For each one it gives the trigger, what moves, the exact values, the library that runs it, and the source file. [DesignSystem.md](DesignSystem.md) has the motion principles. This doc records what the code actually does.

## Libraries

| Library | Version | What it does here |
|---|---|---|
| **framer-motion** | 14.12.0 | Most motion: `motion.*` enter/exit, `AnimatePresence`, shared-element pills (`layoutId`), list reflow (`layout`), scroll-linked values (`useScroll` + `useTransform`), drag (sheets, carousel, lightbox swipe), and in-view reveals (`whileInView`) |
| **Tailwind CSS** | 4.3.5 | CSS transitions through utility classes (`transition`, `duration-*`, `ease-*`, `hover:scale-*`, `group-hover:*`, `active:scale-*`), plus the `animate-spin` keyframe |
| **CSS `@keyframes`** | n/a | `marquee` in `src/index.css`. It is used only by the Home marquee, which is not currently rendered. |
| **@radix-ui/react-dialog** | 1.3.1 | Handles focus trap, Esc and aria for the cart drawer, Quick buy and the Builder lightbox. It does no animation itself: framer-motion animates its parts through `forceMount` + `asChild`. |
| **Browser native** | n/a | Smooth scrolling: `scrollTo` / `scrollIntoView` with `behavior: 'smooth'`, `html { scroll-behavior: smooth }`, and CSS scroll-snap |

### Shared values

| Name | Value | Where it's defined |
|---|---|---|
| `ease` | `cubic-bezier(0.22, 1, 0.36, 1)` (ease-out-quint style) | Redeclared as `const ease = [0.22, 1, 0.36, 1]` at the top of almost every file. Tailwind classes use it as `ease-[cubic-bezier(.22,1,.36,1)]`. |
| Tailwind `transition` | 150ms, `cubic-bezier(0.4, 0, 0.2, 1)`, on colour, background, border, opacity, shadow, transform and filter | Tailwind default. It applies wherever a row below says "Tailwind default". |
| Tailwind `ease-out` | `cubic-bezier(0, 0, 0.2, 1)` | Tailwind default |
| framer-motion default | A spring for transform values (`x`, `y`, `scale`, `rotate`). A tween for `opacity`. | It applies wherever a row says "framer default". In those places the code sets no `transition`. |

### How to read the tables

- **`a → b`** is the start value and the end value. **Exit** is the leave animation under `AnimatePresence`.
- **`layoutId="x"`** means a single element slides and resizes between the positions of the selected item (the "moving pill" pattern).
- **`layout`** means framer-motion animates the element's position or size when the layout around it changes.
- Durations are in seconds (s) for framer-motion and in milliseconds (ms) for Tailwind, matching how each is written in the code.

---

## Shared components

These appear on several screens. The screen sections below refer back here instead of repeating the values.

### `Button`: [src/components/ui/Button.jsx](src/components/ui/Button.jsx)

| Element | Trigger | Animation | Values | Library |
|---|---|---|---|---|
| Button body | Hover | Fill (and text) colour change per variant: primary `#181818 → #303030` (`primary-hover`), secondary `surface-2 → surface-3`, outline and ghost `→ surface-2` (ghost text `type-1 → type-0`), negative `#dc2626 → #ef4444`, negative-secondary `destructive-bg → destructive-bg-hover` (`#fef2f2 → #fee2e2`), negative-outline `surface-1 → destructive-bg` (red text and edge stay), light `→ static-white-90` | `duration-300`, `[0.22, 1, 0.36, 1]` | Tailwind |
| Button body | Press | Shrinks slightly and keeps the hover colour (`--ui--*-active` tokens) | `active:scale-[0.98]` (off with reduced motion) | Tailwind |
| Button body | Keyboard focus | 2px `ring` (#181818) outline with a 2px offset; the icon interaction plays too | `focus-visible:outline-2 outline-offset-2` | Tailwind |
| Icon (`interaction`) | Hover or keyboard focus on the button | From the interaction library (`src/components/ui/interactions.jsx`): `slide` (the icon slides out towards its side while a copy slides in behind it), `nudge` (2px towards its side), `lift` (2px up), `pop` (115%), `rotate` (90°), `wiggle` (one 0.5s shake), `none` (off). Works on every variant, `link` included | `duration-300`, `[0.22, 1, 0.36, 1]`; none with `prefers-reduced-motion` | Tailwind (`group-hover`, `group-focus-visible`) |
| Loading (`status="loading"`) | Set by the caller | The icon becomes a spinning ring in the text colour; clicks and Enter do nothing; colours stay | `animate-spin`, `aria-busy` | Tailwind |
| Done (`status="done"`) | Set by the caller | The icon becomes a check | | |
| Count badge (`count`) | The count changes | The `CountBadge` in the right slot pops in with the new number. No pop on first render. During loading the spinner takes the left icon's place and the count stays | `scale 0.6 → 1`, `0.3s`, `[0.22, 1, 0.36, 1]`; none with `prefers-reduced-motion` | framer-motion |
| Disabled state | `disabled` | The shared disabled greys (`--ui--*-disabled` tokens: `grey-500-40` text, `grey-600-40` dark fills, `grey-200-20` light fills), no pointer events, no icon interaction | | Tailwind |
| Long label | Narrow container | One line, cut with an ellipsis | `truncate` | CSS |

### `IconButton`: [src/components/ui/IconButton.jsx](src/components/ui/IconButton.jsx)

| Element | Trigger | Animation | Values | Library |
|---|---|---|---|---|
| Circle | Hover / press | Fill (and icon colour) per variant from the `--ui--*-icon-*` tokens; `muted` #f6f6f6 → #e4e4e7, `negative` `destructive → destructive-hover` (#dc2626 → #ef4444), `negative-secondary` `destructive-bg → destructive-bg-hover`, `negative-outline` `surface-1 → destructive-bg` (red icon and edge stay). Pressed keeps the hover colour | `duration-300`, `[0.22, 1, 0.36, 1]` | Tailwind |
| Circle | Keyboard focus | 2px outline in `--ui--border-icon-{variant}-focus` with a 2px offset, like `Button` | | Tailwind |
| Circle | Disabled | The shared disabled greys (`-disabled` tokens: `grey-500-40` text, `grey-600-40` / `grey-200-20` fills), no pointer events | | Tailwind |
| Circle | `active` (its popover is open) | Holds the variant's pressed fill (`ghost`: `surface-2`) until the popover closes. `Button` takes the same `active` prop (the gallery nav's Hidden, Favourites and Download) | `duration-300` | Tailwind |

### `Chip`: [src/components/ui/atoms.jsx](src/components/ui/atoms.jsx)

| Element | Trigger | Animation | Values | Library |
|---|---|---|---|---|
| Pill | Hover / press (unselected) | Text `--ui--text-chip` (#474747) → `-hover` (#181818); the fill stays | `transition`, Tailwind default | Tailwind |
| Pill | Click | Selects it: fill and text switch to the `chip-selected` tokens (#181818 / #fafafa) | | Tailwind |
| Pill | Keyboard focus | 2px ring in `--ui--border-*-focus` (#181818) with a 2px offset | | Tailwind |
| Pill | Disabled | The shared disabled greys (`-disabled` tokens: `grey-500-40` text, `grey-600-40` / `grey-200-20` fills), no pointer events | | Tailwind |
| Icon (`interaction`) | Hover or keyboard focus | The same library as `Button` | | Tailwind |

### `Reveal`: [src/components/ui/index.jsx](src/components/ui/index.jsx)

| Element | Trigger | Animation | Values | Library |
|---|---|---|---|---|
| Wrapped block | Scrolls into view (once) | Fades and slides up | `opacity 0 → 1`, `y 28px → 0` (the `y` prop overrides it), `0.9s`, `ease`. `delay` comes from props. `viewport: { once: true, margin: '0px 0px -10% 0px' }` | framer-motion `whileInView` |

### `SplitText`: [src/components/ui/index.jsx](src/components/ui/index.jsx)

| Element | Trigger | Animation | Values | Library |
|---|---|---|---|---|
| Each word of a heading | Scrolls into view (once) | Word rises out of a mask (`overflow-hidden` wrapper) | `y 110% → 0`, `0.9s`, `ease`. Stagger `0.06s` per word. `delayChildren` = `delay` prop | framer-motion variants (`hidden` / `show`) |
| Words added after it's in view (the text changes, e.g. typing in the dashboard's store page editor) | Text change | None: new words appear in place at once | `initial={false}`, `animate="show"` | framer-motion |

### `AnimatedNumber` (prices): [src/components/ui/index.jsx](src/components/ui/index.jsx)

| Element | Trigger | Animation | Values | Library |
|---|---|---|---|---|
| Number | `value` changes | The old value rolls up and out while the new value rolls up in | Enter: `y 100% → 0`, `opacity 0 → 1`. Exit: `y → -100%`, `opacity → 0`. `0.35s`, `ease`. `mode="popLayout"`, `initial={false}` (no animation on first render) | framer-motion `AnimatePresence` |

### `Accordion`: [src/components/ui/index.jsx](src/components/ui/index.jsx)

| Element | Trigger | Animation | Values | Library |
|---|---|---|---|---|
| Plus icon | Open / close | Rotates and fades out | `rotate 0 → 90°`, `opacity 1 → 0`. framer default transition | framer-motion |
| Minus icon | Open / close | Fades in | `opacity 0 ↔ 1`, Tailwind default | Tailwind |
| Answer panel | Open / close | Expands and fades in | `height 0 → auto`, `opacity 0 → 1`, `0.4s`, `ease`. Exit reverses it. `initial={false}` | framer-motion `AnimatePresence` |

### `Field` (text input): [src/components/ui/index.jsx](src/components/ui/index.jsx)

| Element | Trigger | Animation | Values | Library |
|---|---|---|---|---|
| Input | Focus | Border darkens and a soft ring appears | `border → type-0`, `ring-4 ring-focus-halo`, Tailwind default | Tailwind |

### `BottomSheet` and `Select`: [src/components/ui/Select.jsx](src/components/ui/Select.jsx)

`Select` opens a popover list of options on screens 768px and wider (fades and drops in `0.15s`; ↑ ↓ move, Enter picks, Esc closes; the chosen row has a ✓), never the browser's native `<select>` menu. On phones it opens a `BottomSheet`.

| Element | Trigger | Animation | Values | Library |
|---|---|---|---|---|
| Backdrop | Open / close | Fade | `opacity 0 → 1`, `0.25s`, framer default easing | framer-motion |
| Sheet | Open / close | Slides up from the bottom | `y 100% → 0`, `0.35s`, `ease`. Exit `y → 100%` | framer-motion |
| Sheet | Drag down | Follows the finger, closes past a threshold | `drag="y"`, `dragConstraints {top:0,bottom:0}`, `dragElastic {top:0,bottom:0.6}`. Closes if offset > `80px` or velocity > `500px/s`, otherwise springs back | framer-motion drag |
| Trigger | Hover / keyboard focus | Edge turns `edge-3` on hover, `edge-focus` on keyboard focus | Tailwind default `transition` | Tailwind |
| Option row | Hover, press, keyboard focus | Background `surface-2` | Tailwind default | Tailwind |

Esc and backdrop tap also close the sheet. Body scroll is locked while it's open.

`Popover` ([src/components/ui/Popover.jsx](src/components/ui/Popover.jsx)) and `Menu` (built on it) use the same sheet below 640px. On tablet and desktop the popover is drawn in a portal fixed to the trigger, so it isn't clipped by a card and stays attached while the page scrolls; a click outside the trigger and the popover, Esc, the heading ✕ (`Popover heading`), or picking a `Menu` item closes it. It opens with `opacity 0 → 1`, `y ±4 → 0`, `scale 0.98 → 1`, `0.15s`, app curve.

### `ProductCard`: [src/components/ProductCard.jsx](src/components/ProductCard.jsx)

| Element | Trigger | Animation | Values | Library |
|---|---|---|---|---|
| Product mockup (or a custom product's cover image) | Card hover | Zooms in | `scale 1 → 1.05`, `900ms`, `cubic-bezier(.22,1,.36,1)` | Tailwind |
| Arrow badge (bottom right) | Card hover | Rises and fades in | `translateY 12px → 0`, `opacity 0 → 1`, `transition-all duration-500` | Tailwind |

### `PackageCard`: [src/components/PackageCard.jsx](src/components/PackageCard.jsx)

| Element | Trigger | Animation | Values | Library |
|---|---|---|---|---|
| Card | Hover | Light card: a shadow appears. Dark card: the background brightens. | Shadow `0 20px 50px -20px rgba(0,0,0,.18)`, or bg `static-white-10% → static-white-10%`. `transition-all duration-500` | Tailwind |
| Collage | Card hover | Zooms in | `scale 1 → 1.04`, `900ms`, `cubic-bezier(.22,1,.36,1)` | Tailwind |
| Arrow circle | Card hover | Rotates | `rotate 0 → 45°`, `500ms` | Tailwind |

### `OptionGroup` (dropdowns for every option): [src/components/OptionGroup.jsx](src/components/OptionGroup.jsx)

| Element | Trigger | Animation | Values | Library |
|---|---|---|---|---|
| Option dropdown (every option type: size, swatch, segmented, card, file version; the shared [Select](#select-srccomponentsuiselectjsx)) | Click / Enter / Space on the trigger; ↑ ↓ Enter Esc inside | Opens a popover list under the trigger on tablet and desktop, a bottom sheet titled with the option's name on phones. The chosen row has a ✓. Picking a row changes the option and closes the list. Each row reads the label plus its note and, when prices show, its price or add-on ("8 × 10"", "Glazing · Shatter-resistant") | Popover `0.15s` fade and drop; list at most 288px tall (60% of the screen in the sheet) and scrolls past that, so long lists need no fold | React + framer-motion |
| Phone tap areas | < 640px | The trigger is the `md` 40px select (even where `compact` asks for `sm`); sheet rows are 48px | n/a | n/a |
| **in / cm** switch (size options with dimensions) | Click / ← → | The thumb slides to the chosen unit and every size row's title changes ("8 × 10"" ↔ "20 × 25 cm"), on this option and every other size option in the store (Product, Builder, Quick buy, and the Product page's "Each photo becomes its own … in 20 × 25 cm" note), and in the cart drawer, Cart page, Builder, package pages, checkout order summary and order confirmation ("2 × Framed Print 20 × 25 cm"). Inch measurements in other option labels switch with it: Depth "0.75" Gallery" ↔ "1.9 cm Gallery", Thickness "1"" ↔ "2.5 cm", in their rows and in variant lines. Saved for later visits; inches by default. The chosen size, prices and cart contents don't change | Thumb `layoutId` slide `0.35s`, `[0.22, 1, 0.36, 1]`; `localStorage['store-v3:size-unit']`; cm = `round(in × 2.54)` | framer-motion + React |
| Prices | Any option changes | The store shows no prices on the choices (every caller passes `showPrices={false}`): the product page's headline price, Quick buy's "each" price and the Builder's "Price each" follow the whole combination instead. With `showPrices` on (Storybook), size rows re-read their price and card rows their difference from the current choice ("+$20" / "−$10" / "Incl."). No transition | `showPrices`; `choicePrices()` → `prices` | React |

### `ChoiceCard` and `Swatches`: [src/components/ui/ChoiceCard.jsx](src/components/ui/ChoiceCard.jsx), [Swatches.jsx](src/components/ui/Swatches.jsx)

Radio cards and colour pickers on both sides: OptionGroup, Download photo, Payment, the editors' colour swatches, and on the dashboard New gallery, Copy or move, New album page sizes and the settings radios. Checkbox cards (`control="checkbox"`): the Download pane's sources and Download photo's checks. Action cards (`control="action"`): the sign-in role picker, Quick buy's products and store link, and the whole-gallery offer.

| Element | Trigger | Animation | Values | Library |
|---|---|---|---|---|
| Card / swatch | Hover | Border (card: and fill) darkens | Card border `edge-4 → edge-3`, fill `surface-1 → surface-2`; swatch ring `scrim-10 → scrim-20`. Tailwind default | Tailwind |
| Card / swatch | Click or tap | Picks it (`role="radio"`, `aria-checked`); the old one clears. The radio dot, when shown, fills | Selected: `edge-0` border on `surface-2`; swatch 2px `edge-0` ring | Tailwind |
| Group | ← → ↑ ↓ while one has focus | Focus moves to the next or previous option (wrapping round) and picks it; disabled ones are skipped | n/a | React |
| Card / swatch | Keyboard focus | 2px `edge-focus` ring | n/a | Tailwind |
| Checkbox card | Click or tap | Toggles it (`role="checkbox"`, `aria-checked`); the box fills and the check pops in. A `row` card fills `surface-2` while ticked | Check `scale 0 → 1`, 0.2s, app curve | framer-motion |
| Indeterminate checkbox (`Checkbox indeterminate`, e.g. "Select all" over a partly ticked list) | Click or tap | Shows a dash while some are ticked (`aria-checked="mixed"`). Clicking calls `onChange(true)` (tick all); clicking again unticks all, and the dash returns once some but not all are ticked | Dash / tick `scale 0 → 1`, 0.2s, app curve | framer-motion |
| Action card | Hover / click or tap | Hover: fill `surface-2` (card: border `edge-3`), the › turns `type-0` and nudges 2px right. Click runs the action. With `trailing="icon"` or `"text"` and no `onTrailingClick`, the right-hand CTA is drawn only: clicking it, or anywhere on the card, runs the card's action. With `onTrailingClick` the CTA is its own button: clicking it runs only `onTrailingClick` (the card isn't clicked and doesn't show hover while the pointer is on the CTA), and Tab reaches the card, then the CTA | Tailwind default | Tailwind |

### `ProductMockup`: [src/components/ProductMockup.jsx](src/components/ProductMockup.jsx)

| Element | Trigger | Animation | Values | Library |
|---|---|---|---|---|
| Scene | `zoom` prop changes (Product page "Detail" view) | Zooms into the piece | `scale → zoom` (1 or 2.1), `0.8s`, `ease`, `transformOrigin: 30% 30%` | framer-motion |
| Piece | Size, frame or photo changes | Resizes smoothly to its new width and aspect | `layout`, `0.6s`, `ease` | framer-motion `layout` |
| Frame / edge / cover colour, mat, photo tone, sheen | An option with a look changes (delivered or added by the photographer, see `src/lib/looks.js`) | Repaints at once, no transition | `looksOf(product, variant)` → background / `--photo-filter` / `--photo-sheen` | CSS |
| Lab shot ([ProductScene](src/components/ProductScene.jsx), Framed Print) | Frame changes (Natural ↔ Walnut) | The WHCC photo cross-fades to the other frame's; the client's photo moves into the new frame's opening | Shot `opacity` `0.4s`; opening `0.6s`, `ease` | framer-motion |
| Lab opening (Framed Print) | Size, orientation or Mat changes | The mat opening re-cuts to the print's ratio (8 × 10" → 4:5, 20 × 30" → 2:3, landscape → 5:4 …) and the photo re-crops in it; "No mat" grows it to fill the frame | `x` / `y` / `width` / `height` attributes, `0.6s`, `ease` | framer-motion |

### `CroppedImage`: [src/components/CroppedImage.jsx](src/components/CroppedImage.jsx)

| Element | Trigger | Animation | Values | Library |
|---|---|---|---|---|
| Image | Finishes loading | Fades in over a grey placeholder, the first time only. A photo that has already loaded shows at once when its tile is rebuilt (changing Orientation or Thumbnail size), so the grid doesn't blank and fade back in | `opacity 0 → 1`, `duration-500` | Tailwind |

### `CropEditor`: [src/components/CropEditor.jsx](src/components/CropEditor.jsx)

| Element | Trigger | Animation | Values | Library |
|---|---|---|---|---|
| Print frame | Photo or aspect changes (keyed on `photo.id + aspect`) | Fades and scales in | `opacity 0 → 1`, `scale 0.97 → 1`, `0.45s`, `ease` | framer-motion |
| Photo pan / zoom | Pointer drag, two-finger pinch, mouse wheel | Moves directly with input. There is no tween: each move commits a new crop, clamped by `clampCrop` | Wheel: `zoom × (1 − deltaY × 0.0015)`. Pinch: zoom × distance ratio. Pan: pointer delta ÷ frame size | Pointer events (custom) |
| Rule-of-thirds grid | While dragging | Fades in | `opacity 0 → 1`, `duration-300` | Tailwind |
| Cursor | Drag start / end | `grab` ↔ `grabbing` | Instant | CSS |

The zoom slider beside the editor (the shared `Slider`, `.range` in `src/index.css`) has no fill animation; its filled track follows the `--p` CSS variable. Its thumb edge darkens on hover and the thumb scales to 1.1 while dragged (150ms).

### `CartDrawer`: [src/components/CartDrawer.jsx](src/components/CartDrawer.jsx)

The drawer opens from the header cart button on every store screen. It also opens on its own 350ms after Builder's "Add to cart".

| Element | Trigger | Animation | Values | Library |
|---|---|---|---|---|
| Overlay | Open / close | Fade (with a static `backdrop-blur-[2px]`) | `opacity 0 → 1`, `0.25s` (the Foundations `Dialog`) | framer-motion + Radix `forceMount` |
| Panel | Open / close | Slides in from the right (`Dialog variant="panel"`) | `x 100% → 0`, `0.5s`, `ease`. Exit `x → 100%` | framer-motion + Radix |
| Cart line | Added | Fades and rises | `opacity 0 → 1`, `y 12 → 0`, `0.4s`, `ease`. `initial={false}` on the list, so lines already there don't animate when the drawer opens | framer-motion |
| Cart line | Removed | Slides right and fades | `opacity → 0`, `x → 40`, `0.4s`, `ease` | framer-motion |
| Cart line | Another line is removed | Moves to its new position | `layout` | framer-motion |
| Cart line | Hover | Background | `→ surface-2`, Tailwind default | Tailwind |
| Quantity (`Stepper`, printed per-photo lines only) | Tap − / +, type, ↑ / ↓ | Sets how many copies of that image (1–20; − / + disable at the limits; typing commits on blur or Enter). The line's price, the title's item count and the subtotal update at once. `sm` (38px); `xl` (48px, 40px buttons) on phones | Colour, Tailwind default | Tailwind |
| Edit / Remove icon buttons (no Duplicate in the drawer; it's on the Cart page) | Hover / press / focus | `IconButton` `ghost` (✎ `PencilSimple`, 🗑 `Trash`) at the right of the line's action row, beside the quantity stepper. Hover shows the tooltip "Edit" / "Remove". Edit closes the drawer and opens `/build/edit/{id}`; Remove deletes the line at once. `md` (36px); `lg` (40px) on phones | IconButton | Tailwind |
| Close button | Hover | Background. 36px; 40px on phones (`Dialog touch`) | Tailwind default | Tailwind |

### Store page change: [src/components/Layout.jsx](src/components/Layout.jsx)

Every store screen inside `Layout` (`/store`, `/shop`, product, packages, cart, previews). The header and cart drawer stay put. The page and the footer change together: the footer sits in the same keyed wrapper as the page, so it never shows before the page does (opening the store from the gallery's Shop button, or moving between store pages).

| Element | Trigger | What happens | Values | Library |
|---|---|---|---|---|
| Page + footer | Route change (keyed on `pathname`, `AnimatePresence mode="wait"`) | The old page and its footer fade out, then the new ones fade in | `opacity 0 → 1`, exit `→ 0`, `0.5s`, `ease` | framer-motion |
| Page content (`main`) | Same | Rises into place as it fades in | `y 12 → 0`, `0.5s`, `ease` | framer-motion |

---

## Gallery (`/g/:galleryId`)

### Cover: [src/gallery/templates/cover/Cover.jsx](src/gallery/templates/cover/Cover.jsx)

| Element | Trigger | Animation | Values | Library |
|---|---|---|---|---|
| Cover photo | Page load, or a new cover photo chosen | Settles in from a slight zoom. The image is keyed on `src`, so a new photo replays this | `scale 1.08 → 1`, `opacity 0 → 1`, `1.6s`, `ease` | framer-motion |
| Cover photo | Page scroll | Parallax: moves down more slowly than the page | `y 0% → 18%` across `scrollYProgress 0 → 1`. Offset `['start start', 'end start']` | framer-motion `useScroll` + `useTransform` |
| Text block (date, name, CTAs) | Page scroll | Fades out as the cover leaves | `opacity 1 → 0` across `scrollYProgress 0 → 0.6` | framer-motion `useTransform` |
| Text block | Position, alignment or width changes in the editor | Glides to its new place | `layout="position"`, `0.5s`, `ease` | framer-motion |
| Cover frame | Editor opens / closes, or the phone sheet collapses | Shrinks to the space beside (desktop) or above (phone) the editor, and grows back | `left` / `bottom`, `550ms`, `cubic-bezier(.22,1,.36,1)` | Tailwind |
| Watermark (Photo tile, Lightbox) | Photo shown | Drawn over the photo when the brand kit's watermark is on and set to show there; it never takes clicks. In the Lightbox it sits on the photo itself (measured when it loads and when the window resizes), not on the black around it | none | n/a |
| Terms & conditions link (footer small print) | Click | Opens the kit's text in a window (Dialog). ✕, Esc or the backdrop close it. Shown only when the kit has terms on and not empty | Dialog defaults | Radix |
| Logo ("In text" position) | Page load | Fade up | `y 12 → 0`, `0.9s`, `ease`, delay `0.2s` | framer-motion |
| Date · photo count | Page load | Fade up | `opacity 0 → 1`, `y 12 → 0`, `0.9s`, `ease`, delay `0.3s` | framer-motion |
| Client name (H1) | Page load | Fade up | `y 24 → 0`, `1s`, `ease`, delay `0.4s` | framer-motion |
| "Photographed by" | Page load | Fade up | `y 16 → 0`, `0.9s`, `ease`, delay `0.55s` | framer-motion |
| CTA row | Page load | Fade up | `y 16 → 0`, `0.9s`, `ease`, delay `0.7s` | framer-motion |
| "View gallery" button | Click | Smooth-scrolls to the grid. Also has the [Button](#button-srccomponentsuibuttonjsx) press and hover effects | `scrollIntoView({ behavior: 'smooth' })` | Browser native |
| "Shop prints" button | Hover | [Button](#button-srccomponentsuibuttonjsx) arrow `slide` interaction | n/a | Tailwind |
| "Print store" link (top right) | Hover / press | A `Button` rendered as a link to `/store`: `glass` on a photo cover (`static-white-10 → static-white-20`), `light` on a composed one | Tailwind default | Tailwind |

### Cover editor: [src/gallery/templates/cover/CoverEditor.jsx](src/gallery/templates/cover/CoverEditor.jsx), [controls.jsx](src/gallery/templates/cover/controls.jsx)

Opens from the dashboard's Design step only; the client gallery has no "Edit cover" button. The pane, sheet, tabs, tab body and footer come from the shared [EditorPane.jsx](src/gallery/templates/editor/EditorPane.jsx). It uses Radix Dialog with a transparent overlay, so the cover stays visible as the live preview. Clicks outside don't close it; Done, Esc and ✕ do.

| Element | Trigger | Animation | Values | Library |
|---|---|---|---|---|
| Pane (tablet / desktop) | Open / close | Slides in from the left | `x -100% → 0`, exit `→ -110%`, `0.55s`, `ease` | framer-motion + Radix |
| Sheet (phone) | Open / close | Slides up from the bottom | `y 100% → 0`, `0.55s`, `ease` | framer-motion + Radix |
| Sheet (phone) | Grab handle or Preview / Edit button | Collapses to a `64px` bar to show the whole cover, and expands back to `58svh` | `height`, `500ms`, `cubic-bezier(.22,1,.36,1)` | Tailwind |
| Tabs (Templates / Layout / Text / Photo) | Tab changes | The 2px underline slides to the chosen tab | `layoutId="editor-tab-{title}"` (one per editor), `0.4s`, `ease` | framer-motion |
| Tab body | Tab changes | Crossfade with a small rise | Enter `opacity 0 → 1`, `y 8 → 0`. Exit `y → -8`. `0.2s`, `ease`. `mode="wait"` | framer-motion |
| Template card (`TemplateCard`) | Hover / selected / keyboard focus | Ring `border → edge-3` on hover, `ring-2 edge-0` and a `primary` ✓ badge when selected; keyboard focus draws a 2px `edge-focus` ring round the card | Tailwind default | Tailwind |
| Template card | Click | Applies the template's layout and which pieces show (both buttons on for every template); words are kept. The Layout and Text tabs then show only the settings that cover uses; the rest are removed, not greyed out (list in PRD "Settings each cover hides") | Instant | React |
| Segmented controls (alignment, title size, width, logo, buttons) | Option chosen | The white thumb slides (the shared `Tabs variant="fill"`); keyboard focus shows a 2px inset ring | `layoutId="tabs-{id}"`, `0.35s`, `ease` | framer-motion |
| Position grid cell | Hover / selected | Fill `→ static-white-10` on hover; selected gets `static-white-20`, a white ring and longer bars | Tailwind default | Tailwind |
| Switch | Toggle | Knob slides, track `control-off → type-0` | `x 0 → 16`, `0.25s`, `ease` | framer-motion + Tailwind |
| Text field (`TextField` → `Field` with `limit`) | Focus / typing / switch | Border `→ edge-focus`, `ring-4 focus-halo`. The `n/limit` counter turns amber from 90% and red at the limit; typing stops at the limit. Turning the field's switch off fades it to 60% and disables the input (the Title shows "Required — the client’s name is shown instead") | Tailwind default | Tailwind |
| Swatches (Style tab background) | Pick | Five in a row: **Gallery** first (the default: follows the photographer's gallery background, so the cover matches the nav bar and grid), then Paper, Linen, White, Ink, each of which overrides it for the cover only. The preview recolours at once | Instant | n/a |
| Swatches (Style tab background) | Hover / pick / ← → ↑ ↓ | See [ChoiceCard and Swatches](#choicecard-and-swatches-srccomponentsuichoicecardjsx) | Tailwind default | Tailwind |
| Photo card (Photo tab) | Hover / focus | A `Crosshair` "Set focal point" button and the `PencilSimple` edit button are always shown top right. Crosshair opens the Focal point dialog; pencil opens a menu: Choose from gallery, Upload new (a sheet on phones), each opening the Change photo dialog | `150ms` | Tailwind |
| Upload box (Change photo dialog) | Hover / drag over | Border `→ type-3` and `surface-2` fill on hover; `type-0` border while a file is dragged over | Tailwind default | Tailwind |
| Upload box | File being read | The upload icon becomes a spinner | `animate-spin` | Tailwind keyframes |
| Collection chips (Photo tab) | Chosen | Fill `surface-2 → type-0`, text `→ white`. No sliding pill | Tailwind default | Tailwind |
| Photo thumbnail (`PhotoTile`, Photo tab) | Hover / chosen | Hover `brightness-110`; chosen gets `ring-2 ring-edge-0 ring-offset-2` and a check badge. Thumbnails load lazily | Tailwind default | Tailwind |
| Cover photo | Thumbnail or upload chosen | The cover replays its entrance zoom (see Cover above) | n/a | framer-motion |

### Footer and footer editor: [src/gallery/templates/footer/Footer.jsx](src/gallery/templates/footer/Footer.jsx), [FooterEditor.jsx](src/gallery/templates/footer/FooterEditor.jsx), [FooterSection.jsx](src/gallery/templates/footer/FooterSection.jsx)

Opens from the dashboard's Design step only; the client gallery footer has no "Edit footer" button. The editor uses the cover editor's shell ([EditorPane.jsx](src/gallery/templates/editor/EditorPane.jsx)): same pane and sheet motion, phone collapse, underlined tabs (Templates / Content / Socials / Style), tab body crossfade, Reset all and Done. It's non-modal (`modal={false}`): there's no overlay, so the preview stage can scroll, and `FooterSection` locks page scroll itself. Done, Esc and ✕ close it; clicks outside don't.

| Element | Trigger | Animation | Values | Library |
|---|---|---|---|---|
| Preview stage | Editor opens / closes | Fades in beside the pane (or above the phone sheet); follows the sheet as it collapses | `opacity 0 → 1`, `0.35s`, `ease`; `left` / `bottom`, `550ms`, `cubic-bezier(.22,1,.36,1)` | framer-motion + Tailwind |
| Links and buttons in the stage | Click | Nothing: the preview is display only | n/a | n/a |
| "Live preview" label | Stage scrolls | Stays pinned to the top-left of the stage | `sticky top-0` | CSS |
| Template card (`TemplateCard`) | Hover / selected | Ring `border → edge-3` on hover, `ring-2 edge-0` and a `primary` ✓ badge when selected. Thumbnails are real footers at 1280px, scaled to the card | Tailwind default | Tailwind |
| Template thumbnails | Template chosen / content edited | Re-render live with the current text and socials; height follows the template | `ResizeObserver` scale of a 1280px render | React |
| Footer (page and stage) | Template, text, social or background change | Updates instantly; no transition between templates. Dark swaps colour tokens, no motion | n/a | n/a |
| Switch / Segmented (Content, Socials) | Toggle / option chosen | Same as the cover editor controls | See Cover editor | framer-motion |
| Email field | Invalid address | Border and hint turn `destructive`; the email disappears from the footer until it's valid | Tailwind default | Tailwind |
| Terms of use / Privacy policy fields (Content › Links & small print) | Typing / switch | Placeholder "yourstudio.com/terms" (or /privacy), hint "A link to your page, opens in a new tab". The link appears in the footer's small print as soon as the address is valid; one that isn't shows "Enter a web address, like yourstudio.com/terms" in `destructive` and stays out of the footer. The switch hides the link without clearing the address | Tailwind default | Tailwind |
| Social profile row | Focus | Border `→ type-0`, `ring-4 focus-halo`. The resolved link shows under the input | Tailwind default | Tailwind |
| Socials source note (`Alert`) | Socials tab opens | From the brand kit: "From the “<kit>” brand kit. Changes here apply to this gallery only." The first edit makes the list the gallery's own and the note becomes "This gallery has its own links, not the “<kit>” brand kit’s." with **Use brand kit’s**, which puts the kit's list back (rows swap instantly). No note when the kit has no social links | n/a | n/a |
| "Add a profile" button | Hover | Secondary `Button` hover fill | Tailwind default | Tailwind |
| "Add a profile" button / trash button | Click | The row appears or disappears instantly; the button moves between the list and the "Add a profile" row | n/a | n/a |
| Background swatches (Style) | Pick | Five in a row: **Gallery** first (the default: follows the gallery background; White when that is Default), then White, Page, Grey, Dark, which override it for the footer only | Instant | n/a |
| Background swatches (Style) | Chosen | Same as the cover editor swatches | Tailwind default | Tailwind |
| Card photo thumbnails (`PhotoTile`, Style, Photo card only) | Hover / chosen | Same as the cover photo picker, ✓ badge included | Tailwind default | Tailwind |
| Footer links and back to top | Hover | Text `type-1` / `type-3` → `type-0` | Tailwind default | Tailwind |
| Social icon buttons, "Book a session" | Hover / press | Social links: outline `lg` [IconButton](#iconbutton-srccomponentsuiiconbuttonjsx) (`as="a"`); "Book a session": outline [Button](#button-srccomponentsuibuttonjsx); the Let's talk button has the `slide` arrow | Tailwind default | Tailwind |
| Wordmark template email | Hover | Underline `border → type-0`, arrow nudges up-right | `translate 0.5`, Tailwind default | Tailwind |
| "Back to top" | Click | Smooth-scrolls to the top of the page | `scrollTo({ behavior: 'smooth' })` | Browser native |
| "Terms of use" / "Privacy policy" | Hover / click | Text `type-3 → type-0` and underlined on hover; opens the photographer's page in a new tab | Tailwind default | Tailwind + browser |
| "Powered by Aftershoot" | Hover / click | Text `type-3 → type-0` and underlined on hover; opens aftershoot.com in a new tab. Shown in every template's small print until the photographer turns off **Show “Powered by Aftershoot”** in the dashboard (Account › Profile › Branding); the footer editor has no switch for it | Tailwind default | Tailwind + browser |

### Collection headings and heading editor: [src/gallery/templates/set-header/SectionHeader.jsx](src/gallery/templates/set-header/SectionHeader.jsx), [SectionEditor.jsx](src/gallery/templates/set-header/SectionEditor.jsx)

Opens from the dashboard's Design step only; collection headings in the client gallery have no edit pencil. The editor uses the shared shell ([EditorPane.jsx](src/gallery/templates/editor/EditorPane.jsx)): same pane and sheet motion, phone collapse, underlined tabs (Templates / Text), tab body crossfade, Reset all and Done. Like the footer editor it's non-modal (`modal={false}`), and `SectionEditor` locks page scroll itself. Done, Esc and ✕ close it; clicks outside don't.

| Element | Trigger | Animation | Values | Library |
|---|---|---|---|---|
| Edit pencil | Hover | Background `surface-1 → surface-2`, icon `type-1 → type-0` | Tailwind default | Tailwind |
| Preview stage | Editor opens / closes | Fades in beside the pane (or above the phone sheet); follows the sheet as it collapses | `opacity 0 → 1`, `0.35s`, `ease`; `left` / `bottom`, `550ms`, `cubic-bezier(.22,1,.36,1)` | framer-motion + Tailwind |
| "Live preview · <collection>" label | Stage scrolls | Stays pinned to the top-left of the stage | `sticky top-0` | CSS |
| "Different layout for each set" switch (top of Templates) | Toggle | Off (default): one template, position and details for every heading. On: a collection picker appears under it, and picking a template, position, size, spacing or the label switch changes only that collection's heading (the page and stage update instantly). Type and Match cover still change every heading. Turning it off shows the shared layout on every heading; each set's own is remembered | Knob slides as in the cover editor; the picker appears instantly | framer-motion |
| Template card (`TemplateCard`) | Hover / selected | Ring `border → edge-3` on hover, `ring-2 edge-0` and a `primary` ✓ badge when selected. Cards are stacked in one column, each a full-width 3:1 frame of the same height; thumbnails are real headings rendered at 1280px, scaled to the card and centred (shrunk further if taller) ([FitThumb.jsx](src/gallery/templates/editor/FitThumb.jsx)) | Tailwind default; `ResizeObserver` scale | Tailwind + React |
| Template thumbnails | Words or type change | Re-render live with the current words, font and cover match | n/a | React |
| Collection picker (Templates and Text, only while "Different layout for each set" is on; off, the editor edits the heading whose pencil opened it) | Collection chosen | The fields, the selected template and the stage switch to that collection instantly. A popover list on tablet/desktop, a bottom sheet on phones | n/a | n/a |
| Label / title / note fields | Typing | Same as the cover editor's text fields. The heading on the page and in the stage update as you type | Tailwind default | Tailwind |
| "Match the cover’s title" switch (top of the Text tab, above Position) | Toggle | Knob slides as in the cover editor. While on, the text alignment and the title's font family, weight and text size fade to `45%` opacity and ignore clicks; label and note type stay editable | `transition-opacity`, Tailwind default | framer-motion + Tailwind |
| Font family / Weight dropdowns (under each of Label, Title, Note) | Option chosen | That piece's type changes on every heading instantly. A popover list on tablet/desktop, a bottom sheet titled "Font family" / "Weight" on phones | n/a | n/a |
| ⓘ after Text alignment, Space around, Text size | Hover, or Tab to it | Shows the control's explanation in a `Tooltip` above it. Not on phones | Fade in `0.2s`, app curve | framer-motion |
| Segmented controls (text alignment, title side, space around, text size) | Option chosen | Same as the cover editor | `layoutId="tabs-{id}"`, `0.35s`, `ease` | framer-motion |
| Headings (page and stage) | Template, type or spacing change | Update instantly; no transition between templates | n/a | n/a |
| Headings | Cover changes while Match cover is on | The title's font, weight, case and size, and the alignment, follow the cover instantly | n/a | n/a |

### Sample gallery banner: [src/gallery/components/SampleBanner.jsx](src/gallery/components/SampleBanner.jsx)

A sticky dark bar at the top of the page, above the cover, when a sample gallery opens with `?tour=sample` (one of the dashboard welcome's sample cards, in a new tab). It reads "A sample gallery, as your clients see it", or names the genre on a built-in genre sample: "A sample wedding gallery, as your clients see it" (couple, family, portrait). The tab remembers it (`sessionStorage['store-v3:sample-tour']`), so moving around the gallery and the store and coming back keeps it; other tabs don't show it. Not shown in the dashboard's preview or on other galleries. On the tour the sign-in screen never shows: the gallery opens straight away with every action on, whatever the sample gallery's Settings say.

| Interaction | Result |
|---|---|
| **Use this as a template** | Ends the tour for the tab, makes an empty draft "Untitled gallery" with this sample's cover layout, grid and footer design (none of its text or photos; see `copyDesign` in `gallery/lib/sampleDesign.js`) and opens its Design step on the upload screen (**Browse folder** / **Browse files**) in the same tab. The photographer's photos then fill that design, and the first ones in start the dashboard's guided tour (Design's looks, Settings, then Share). It also ends the dashboard welcome screen, so that screen doesn't come back. |
| Banner appears | From 640px the **Use this as a template** button pulses twice (grows to 1.06× and back, 1.4s), 1.2s after the page opens, then stays still. No pulse when the device asks for reduced motion. Hovering it nudges its arrow right. |
| Sample opens | A built-in genre sample shows its own design (cover template, grid, footer template) the first time it opens; later changes saved on it stay. |
| Scroll | The bar stays pinned at the top; once the nav bar reaches it, the nav sticks directly under it (`--gallery-sticky-top`). Collection tab jumps, "back to grid" when switching views and the phone dock's "stuck" check all allow for its height (`stickyTop()`). The lightbox, selection bar and sheets cover it. |
| Phones | The top bar shows only its title (the second line, "Like this look? …", shows from 640px). The action sits in a `BottomCTA` fixed to the bottom of the screen, full width (`2xl`); it slides in and out (`y 100% ↔ 0`, 0.45s). Only one bottom bar shows at a time: the CTA shows on the cover; once the phone dock appears in the grid the CTA slides away; when the footer scrolls into view the dock hides and the CTA comes back. While multi-selecting the CTA is away so the selection bar has the bottom. |

### Sign-in: [src/gallery/components/SignIn.jsx](src/gallery/components/SignIn.jsx), [visitor.js](src/gallery/lib/visitor.js)

Shown in front of the gallery when its Settings were saved and a step is left (see PRD G41). Never shown in the dashboard preview or on the sample gallery's tour (`?tour=sample`). Steps show one at a time; which ones depends on the visitor's audience.

| Element | Trigger | Animation | Values | Library |
|---|---|---|---|---|
| Cover photo | Screen opens | Fades in and settles from a slight zoom | `opacity 0 → 1`, `scale 1.06 → 1`, `1.2s`, `ease` | framer-motion |
| Step | A step is passed / "Change" | The next step slides in from the right (back: from the left) | `opacity 0 → 1`, `x ±24 → 0`, `0.3s`, `ease`, `mode="wait"`. Exit reverses it | framer-motion |
| Role card | Tap | Saves the role and moves to the next step. A `ChoiceCard control="action"`: hover border `→ edge-3`, background `→ surface-2`, › nudges 2px right | Tailwind default | Tailwind |
| "Not the client? Change" | Tap | Clears the role, email, password and face scan and goes back to the role cards. Only after a role was picked from the cards | n/a | n/a |
| Email → Continue | Submit (Enter or button) | Disabled while empty. Invalid: "Enter a valid email address". Approved only and not on the list: "This email isn't on the list for {roles}…". Errors turn the field `border-destructive` and clear on typing | n/a | n/a |
| Password field | Open gallery (Enter or button) | Letters and numbers, masked, 20 max; Open gallery is disabled under 4. Wrong: the field shakes, clears and shows "That password isn't right…" | `x [0, -10, 10, -6, 6, 0]`, `0.4s`, `ease` | framer-motion |
| Set password (set link) | Open set (Enter or button) | On a set link (`?set=<set-name>`) to a set with its own password, this step replaces the gallery password: "Enter the password for {set}", "{photographer} shared a password for this set with you.", the field labelled "Set password". Any length from 1 (20 max); Open set is disabled while empty. Wrong: the same shake, clear and "That password isn't right…". Right: the set stays open for this visit, and the gallery shows only that set | `x [0, -10, 10, -6, 6, 0]`, `0.4s`, `ease` | framer-motion |
| Face scan | Selfie taken / uploaded | The [Find people](#find-people-srcgallerycomponentsfacepanejsx-facesjs) scan, then "Is this you?": "Yes, that's me" signs in, "That's not me, scan again" restarts the camera | Same as Find people | framer-motion |
| Last step passed | — | The gallery replaces the screen at the top of the page, then a toast: "Welcome, {first name}" for approved people, else "Signed in as {email}" | toast after `300ms` | n/a |
| Expired link | Screen opens | "This link has expired" with the date. No actions | n/a | n/a |

### Password-protected sets: [src/gallery/components/SetLock.jsx](src/gallery/components/SetLock.jsx)

A set the photographer gave its own password (dashboard Settings → Sets → ⋯) is left out of the grid, tabs, lightbox, Favourites, face filter, downloads and sharing. In the All view a "Password-protected sets" section after the grid shows a card for each one the visitor's audience can see. Not shown on a set link (the password is asked at sign-in there).

| Element | Trigger | Animation | Values | Library |
|---|---|---|---|---|
| Card | Shown | The set's first photo, blurred, with a lock; its name and "{n} photos · Password protected" | n/a | n/a |
| Enter password | Click | Opens "Open {set}" ("{photographer} shared a password for this set with you."): a [Dialog](#dialog-srccomponentsuidialogjsx) on tablet / desktop, a bottom sheet on phones, the field focused. Esc, ✕, Cancel or a click outside closes it | Dialog defaults | framer-motion |
| Password field | Type | Letters and numbers only, 20 max; Open set is disabled while empty | n/a | n/a |
| Open set | Click / Enter | Wrong: the field shakes, clears, turns red and "That password isn’t right. Check the message from {photographer}." shows under it (cleared once typing starts again). Right: the dialog closes, the card goes, the set joins the gallery (tabs and grid) and a toast says "{set} is open". It stays open for this visit (the browser tab); a new tab asks again | `x [0, -10, 10, -6, 6, 0]`, `0.4s`, `ease` | framer-motion |

### Screenshot protection: [src/gallery/components/ScreenshotGuard.jsx](src/gallery/components/ScreenshotGuard.jsx)

| Element | Trigger | Animation | Values | Library |
|---|---|---|---|---|
| Shield | Print Screen, ⌘⇧3/4/5 | Blurs the whole page behind "Photos are protected · Screenshots are turned off in this gallery." for 2.5s; Print Screen also empties the clipboard | `opacity 0 → 1`, `0.15s`; `backdrop-blur-2xl`, `bg-surface-0-90` | framer-motion |
| Shield | Window loses focus / tab hidden | Shown until focus returns, then cleared after `250ms` | Same as above | framer-motion |
| Photo | Right-click / long press | No context menu ("Save image") | n/a | Browser native |

### Nav bar: [src/gallery/components/NavBar.jsx](src/gallery/components/NavBar.jsx)

The nav bar, the grid and the collection headings sit on the gallery background the photographer picked in the dashboard (Default/Page `surface-0`, White, Grey or Dark, with light text on Dark). A change made in the dashboard shows in an open gallery tab and the dashboard preview without a reload.

Buttons for actions the photographer turned off (Favourites, Hidden, Download) are left out. Search is left out when the photos aren't labelled. Find people (the faces at the end of the search field, or its own button when there's no word search) shows only when face search is on and the gallery has key faces, here and in the phone dock.

| Element | Trigger | Animation | Values | Library |
|---|---|---|---|---|
| Collection tab underline | Active collection changes (tap or scroll-spy) | The underline slides to the new tab | `layoutId="collection-underline"`, `0.4s`, `ease` | framer-motion |
| Collection tab text | Hover / active | Colour `type-2 → type-0` | Tailwind default | Tailwind |
| Collection tab row | Active tab changes | The row scrolls sideways to centre the active tab | `row.scrollTo({ behavior: 'smooth' })` | Browser native |
| Collection tab | Tap | The page scrolls so the section heading sits under the nav. Scroll-spy is locked until `scrollend`, wheel or touch (1.5s fallback) | `window.scrollTo({ behavior: 'smooth' })` | Browser native |
| Search field (desktop) / magnifier (tablet) | Click / focus | Opens the [search pop-over](#search-srcgallerycomponentssearchboxjsx-searchjs) under it: on desktop the field itself takes focus; on tablet the magnifier (`active` while open or in the Search view) opens the pop-over with the field focused at its top. The field keeps the words of the search | `Popover`: `opacity`, `y −4 → 0`, `scale .98 → 1`, `0.15s`, `ease` | framer-motion |
| Find people button | Click | Tablet and desktop, only when the photos aren't labelled for words (face search alone): an icon-only button (`UserFocus`, `title` "Find people") in Search's place. Opens the [Find people panel](#find-people-srcgallerycomponentsfacepanejsx-facesjs). `active` while it's open or the Search view shows. With word search, there's no separate button: the faces in the search field open the panel | Tailwind default | Tailwind |
| Download button | Click | Opens the [Download pane](#download-srcgallerycomponentsdownloadpanejsx) on the current view (Favourites, a set or Search) or Whole gallery. `surface-2` (`active`) while the pane is open. An icon button with no label at every width (beside Shop in the phone top bar). Not shown when the photographer has turned downloads off | Tailwind default | Tailwind |
| Hidden / Favourites buttons | Hover / pressed | Background `→ surface-2`. Opening the view swaps the tab row for its header and starts the grid with a "Favourites" / "Hidden" heading in the collection-heading style ("N photos" over the title; none while the view is empty). Both are icon plus count at every width, with no label. On phones they move to the [dock](#phone-dock) instead. Shop is an icon-only 40px circle at every width (`title` "Shop prints") | Tailwind default | Tailwind |
| Hidden button | Hover / pressed | Background `→ surface-2`; the eye-slash icon turns bold while the Hidden view is open | Tailwind default | Tailwind |
| Favourites / Hidden toggle, set tab | Click | Opens that view (or goes back to all photos if it's already open) and jumps back to the top of the grid if scrolled past it. Any selection is cleared | `scrollTo({ behavior: 'instant' })` | Browser native |
| Set tab | Hover | Text `type-2 → type-0`. No underline: sets aren't part of scroll-spy | Tailwind default | Tailwind |
| Bucket header (Favourites, Hidden or a set) | View opens | Replaces the tab row instantly: a set shows "‹ All photos" and Delete set; Favourites and Hidden show "‹ All photos" alone. All three are named by the heading above the grid, drawn like a collection heading | n/a | n/a |
| Delete set | Click | A browser `confirm()` dialog; on OK the action runs and the gallery returns to all photos | n/a | Browser native |
| Account button | Click | Shown only after a sign-in. Opens a [Menu](#menu-srccomponentsuimenujsx) (264px popover on tablet / desktop, a bottom sheet on phones) headed by the avatar, the email and "Viewing as {role}", with one item: **Sign out**, which closes the menu, clears the session and shows the sign-in screen again. The button keeps its `surface-2` fill while the menu is open. Outside tap or Esc closes the popover | `opacity 0 → 1`, `y -4 → 0`, `scale 0.98 → 1`, `0.15s`, `ease` | framer-motion |
| Photographer name | Hover / click | Text `type-2 → type-0` and an underline appears. Click opens [`/portfolio`](#portfolio-portfolio-srcportfolioportfoliopagejsx) | Tailwind default | Tailwind |

#### Phone dock

On phones (below 640px) the top bar keeps only the names, the Download icon and the Shop icon; Search (People when there's only face search), Favourites, Hidden and Select live in a floating dock rendered into `document.body`. Search opens the search pop-over as a bottom sheet.

| Element | Trigger | Animation | Values | Library |
|---|---|---|---|---|
| Dock | The nav sticks to the top and the grid still covers 60% of the screen / scrolling back to the cover or into the footer | Rises in, drops out | `opacity 0 → 1`, `y 24 → 0`, `0.3s`, `ease`. Exit reverses it | framer-motion |
| Dock | Selection starts / ends | Leaves so the [selection tray](#selection-bar-tray-srcgallerycomponentsselectionbarjsx) can take its place, and comes back | Same as above | framer-motion |
| Dock button | Tap | Scales down while pressed. Opens the same view, pane or sheet as the desktop button; Select turns selection mode on | `active:scale-[.96]`, Tailwind default | Tailwind |
| Dock button | View or sheet open | `surface-2` pill, text `type-2 → type-0` | Tailwind default | Tailwind |
| Count badge | Favourites / Hidden count changes | Shown when above 0, `99+` past 99. No motion | n/a | n/a |

### Download: [src/gallery/components/DownloadPane.jsx](src/gallery/components/DownloadPane.jsx), [downloads.js](src/gallery/lib/downloads.js)

Opens from the nav's Download button, the selection bar's Download, or a one-photo download that needs the PIN or is past the limit. Same modal shell as Find people: Esc, ✕ and overlay taps close it. Top to bottom: Size and Single photos, the allowance (with a limit), then what to download. It starts fresh on the first step each time.

| Element | Trigger | Animation | Values | Library |
|---|---|---|---|---|
| Overlay / pane | Open / close | As [Find people](#find-people-srcgallerycomponentsfacepanejsx-facesjs) | `x 100% → 0`, `0.5s`, `ease` | framer-motion |
| Steps (pick → PIN → preparing → done) | Download, back, PIN accepted, zip ready | Directional slide; back reverses it. The body scrolls to the top in between | `x ±24`, `opacity`, `0.3s`, `ease`, `AnimatePresence mode="wait"` | framer-motion |
| Allowance bar | Pane opens / photos downloaded | The bar shrinks to what's left; "You've used all M downloads" and "Ask {photographer} if you need more." at zero | `width`, `0.5s`, `ease` | framer-motion |
| Notes under the list | Pane opens / choice changes | `12-R type-3` lines, as they apply: "Photos in {set} can’t be downloaded, so they aren’t included." ("Photos in N sets …"; sets the photographer made not downloadable are left out of every option and their collections aren't listed), "N photos are in more than one of these, so they download once.", "Photos you’ve hidden aren’t included." | n/a | n/a |
| Source row | Tap | Ticks or unticks it: `surface-2` background, the check pops in. Any mix can be ticked; Whole gallery is on its own (ticking it clears the rest, ticking anything else unticks it). The footer's count, note and button update at once, counting shared photos once, with "N photos are in more than one of these, so they download once." under the list. Nothing ticked: "Choose what to download", disabled. Rows with no photos are disabled ("Tap the heart on a photo to add it" for Favourites) | Check `scale 0 → 1`, `0.2s`, `ease` | framer-motion |
| Web size / High res | Tap | The white pill slides to it; the hint below changes to that size's resolution ("2,048px long edge. Good for phones, screens and sharing." / "Full resolution, as delivered. Best for printing."). Downloads are free: no prices, and every new photo counts against the limit in either size | `Tabs variant="fill"` thumb (`layoutId`), `0.35s`, `ease` | framer-motion |
| Over-the-limit note | The choice has more new photos than are left | Opens above the button: "Only N downloads left, and M photos here are new to you. We'll download the first N new, plus the K you've downloaded before." (at zero: "You have no downloads left, so only the K photos you've downloaded before are included.") The button reads "Download X of Y" | `height 0 → auto`, `opacity`, `0.3s`, `ease` | framer-motion |
| Download N photos | Tap | With a download PIN not yet entered this visit: the PIN step. Otherwise one photo saves and goes to done; 2+ go to preparing. Disabled as "Nothing to download" / "No downloads left" | Step slide | framer-motion |
| PIN field | Fourth digit typed, or "Unlock and download" | Right PIN: unlocks for the visit and starts the download. Wrong: the field shakes, clears, gets a `destructive` border and "That PIN isn't right. Check the message from {photographer}." | `x 0, -10, 10, -6, 6, 0`, `0.4s` | framer-motion |
| Preparing | Step opens | The bar fills, with "Packing k of N photos · size". Cancel goes back without downloading | `1.2–4s` (`1200 + 10ms` per photo), `requestAnimationFrame` | JS |
| Done | Zip ready / one photo saved | The green check pops in: "Your download has started", the file name, "N photos · size" and, with a limit, "N downloads left". "Done" closes; "Download something else" goes back to the list | `scale 0.4 → 1`, `0.35s`, `ease` | framer-motion |
| Tile / lightbox download | Click | Not shown on photos in a set that can't be downloaded; if one is reached anyway, it toasts "Photos in this set can’t be downloaded" and does nothing else. Needs the PIN, or new and none left: the lightbox closes and the pane opens on "This photo". Otherwise, with both sizes allowed and no saved size: opens "Download photo" (below). With a saved size, or one size allowed: saves the photo and toasts "Downloading name · size"; after a saved size the toast has **Change**. With a download limit the toast ends "· N downloads left" ("· No downloads left") and the button's count badge drops by one (not for a photo downloaded before). | n/a | n/a |
| Single photos: Web size / High res / Ask every time | Tap | The white pill slides to it and the line below changes. Saves the size tile and lightbox downloads use without asking (Ask every time clears it). Downloads nothing | `Tabs variant="fill"` thumb (`layoutId`), `0.35s`, `ease` | framer-motion |

### Download photo: [src/gallery/components/SizePrompt.jsx](src/gallery/components/SizePrompt.jsx)

Opens from a tile or lightbox download when the photographer allows both sizes and no size is saved, or, with the photographer's **Personal use only** setting on, whenever the visitor hasn't agreed to personal use in this gallery yet, or as **"Download size"** from the toast's **Change** (rows marked *Change* below). A centred dialog over the gallery or lightbox on tablet and desktop; a bottom sheet on phones (drag down, backdrop tap or Esc closes). Esc, ✕, the overlay and Cancel close it without downloading.

| Element | Trigger | Animation | Values | Library |
|---|---|---|---|---|
| Dialog | Opens / closes | Desktop: fades and scales in; phone: sheet slides up | `opacity`, `scale 0.96 → 1`, `y 8 → 0`, `0.3s`, `ease`; sheet `y 100% → 0`, `0.35s` | framer-motion |
| Web size / High res card (`ChoiceCard`) | Tap, or ← → ↑ ↓ | Selects it: dark border, `surface-2`, the radio dot pops in. Each card shows its resolution as the hint ("1,600px long edge. Good for phones, screens and sharing.", "4,000px long edge. Sharp enough to print."); no prices. Opens on the first allowed size (Web size), or the saved size. *Change*: also an "Ask every time" card, and it opens on the saved size | Dot `scale 0 → 1`, `0.2s`, `ease` | framer-motion |
| Allowance card | Opens (download limit only) | Shows "N of M downloads left" and the bar, with "This photo uses 1 download, leaving N." or "You've downloaded this photo before, so it's free." | n/a | n/a |
| Remember my choice | Tap | Ticks or unticks. Starts unticked. Not in *Change* | Check `scale 0 → 1`, `0.2s` | framer-motion |
| I’ll use these photos for personal, non-commercial use only | Tap | Ticks or unticks. Only with the photographer's **Personal use only** setting on. Starts unticked; Download is disabled until it's ticked. Shown only until the visitor has agreed once in this gallery. Below it, "Contact {photographer}" opens an email to the photographer (`mailto:`) | Check `scale 0 → 1`, `0.2s` | framer-motion |
| Download | Tap | Saves the personal-use agreement for this gallery if it was asked. Closes, saves the photo in that size and toasts "Downloading name · size". Ticked: saves the size for this gallery (next single downloads don't ask) and the toast gets **Change**. Unticked: clears any saved size, so it asks every time | n/a | n/a |
| *Change*: Also download this photo again in {size} | Tap | Ticks or unticks (starts unticked; hidden on Ask every time). The hint says "Free · you've downloaded it before" or "Uses 1 download" with a limit, otherwise the file name. The button becomes "Save and download" | Check `scale 0 → 1`, `0.2s` | framer-motion |
| *Change*: Save | Tap | Closes and saves the size (or Ask every time) without downloading: toasts "Single photos will download in {size}" / "We'll ask which size each time". "Save and download" also saves the photo again in that size, with the usual download toast | n/a | n/a |

### Search: [src/gallery/components/SearchBox.jsx](src/gallery/components/SearchBox.jsx), [search.js](src/gallery/lib/search.js)

Search runs on the grid itself: the field sits in the nav (desktop), behind a magnifier (tablet) or Search in the dock (phones), and opens a pop-over (a bottom sheet on phones). Empty, it starts light: the visitor's Recent searches (once they have some), two Suggested things this gallery has, and its Sets. Typed, it adds what the words name: "Go to" actions (Favourites, Hidden photos, Download photos), "In the store" products, and the sets whose names hold the words. The grid behind it filters as you type; nothing needs confirming.

| Element | Trigger | Animation | Values | Library |
|---|---|---|---|---|
| Pop-over | Field focus (desktop), magnifier (tablet), dock Search (phones) | Fades and drops in under the field, aligned to its right edge, 440px wide; phones: the bottom sheet slides up with the field focused (the keyboard opens) | `Popover` `0.15s`; `BottomSheet` `y 100% → 0`, `0.35s`, `ease` | framer-motion |
| Search field | Type | The grid filters on every keystroke, in any language. The first word opens the Search view and jumps to the top of the grid; emptying the field (with nobody chosen) goes back to all photos. Above the tags: words it knows show "Looking for" tags (e.g. Bride, Flowers) and "N photos" on the right, or "None with these people" / "No photos"; words it can't place add "Skipped “…”."; nothing it knows shows "No photos match “…”. Try a simpler word, like “flowers” or “dance”, in any language." Empty, the placeholder names up to three things this gallery has ("Try “flowers”, “dance” or “cake”") | `scrollTo({ behavior: 'instant' })` on the first word | Browser native |
| Suggested tag (`Chip`) | Tap | Two shown (the first two of `galleryTags`), plus any the words already ask for. Adds that thing as a chip in the field ("Flowers"; half-typed words that already mean something become a chip first) and the grid filters at once; a tag already asked for (in any language) is selected, and tapping it takes out the chip (or the words in it) that ask for it. Desktop / tablet keep focus in the field |
| Keyword chip (in the field) | Enter, a comma, or closing the pop-over / sheet | The words typed so far become a selected `Chip` with ✕ in the field; the field empties for the next keyword. New chips join on the right; the first chip never moves while you type. More chips than fit: the chip row scrolls sideways when swiped or scrolled (a 16px fade marks each edge with chips cut off), and the input stays visible after it | n/a | n/a |
| Keyword chip ✕ | Tap (or Backspace in an empty field: the last chip) | Removes that keyword; the grid updates at once. Removing the last one with nobody chosen goes back to all photos. Focus stays in the field | n/a | n/a | Chip press as in Foundations | Tailwind |
| Search field ✕ ("Clear search") | Tap | Clears the chips and the words (back to all photos when nobody is chosen) and keeps focus | n/a | n/a |
| Enter / Esc / outside click | Key / click | Closes the pop-over and keeps the result (the typed words become a chip); Esc also leaves the field | `Popover` exit reverses | framer-motion |
| Recent search (`Chip` with `ClockCounterClockwise`) | Tap | Only while the field is empty: up to five, newest first. Replaces the search with that one (its keywords as chips) and the grid filters at once. A search is added when the pop-over closes on words that found photos (moved to the front if it was already there) | n/a | n/a |
| Clear (Recent heading, `link` `Button` `sm`) | Tap | Empties the recent searches for this gallery, no confirmation | n/a | n/a |
| Set (`Chip`, `Stack` icon for the client's own sets) | Tap | Empty: the first six (collections, then the client's sets). Typed: only those whose names hold a typed word. Closes the pop-over, empties the search and opens it: a collection jumps the grid to it, a client set opens that set | n/a | n/a |
| Go to row (ghost `Button lg`: Favourites `Heart` + count, Hidden photos `EyeSlash` + count, Download photos `DownloadSimple`) | Tap | Shown when the words name the action ("fav", "favourites", "heart", "hide", "hidden", "download", …) and the photographer allows it. Closes the pop-over, takes those words out of the search, then opens Favourites / Hidden, or the Download pane (on the Search view when words or people are left, else Whole gallery) | n/a | n/a |
| In the store row (ghost `Button lg`, `Storefront`, the product name then its category `type-3`) | Tap | Up to three products whose name, style or category the words name ("canvas" → Gallery Canvas · Wall Art). Closes the pop-over and opens `/product/:id` | Route change | React Router |
| Find people (faces in the search field) | Click / tap | The faces at the end of the search field (the chosen people, else the first three key faces; `title` "Find people"). Closes the pop-over if it's open (clicking them never opens it) and opens the [Find people panel](#find-people-srcgallerycomponentsfacepanejsx-facesjs). On the pressed fill while the search has people. On tablet and phones they're in the field at the top of the pop-over or sheet. Only with face search on | Tailwind default | Tailwind |
| Show N photos (phone sheet) | Tap | Closes the sheet onto the filtered grid. Reads "Done" when the field is empty and "Close" when nothing matches | `BottomSheet` exit | framer-motion |
| Search view header | View opens | Replaces the tab row instantly, like a set: "‹ All photos", then with people: a chip per face (no photo count), "Add faces" (opens the Find people panel) and, with 2+ people, "Clear all"; with words alone: nothing more. The words aren't repeated here and there's no "Change": they're chips in the search field. "‹ All photos" goes back to all photos and empties the field. |
| Face chip (Search header) | Click | Removes that person from the search; the grid updates at once. Removing the last person with no words typed goes back to all photos | n/a | n/a |
| Clear all (Search header) | Click | Only with 2+ people: drops every person, no confirmation; the words stay (no words: back to all photos) | n/a | n/a |
| Search results | Shown | Best matches come first. An empty result says "No photos match “…” right now. They may be hidden, or try other words." | n/a | n/a |

### Find people: [src/gallery/components/FacePane.jsx](src/gallery/components/FacePane.jsx), [faces.js](src/gallery/data/faces.js)

Opens from the faces at the end of the search field (or the nav's "Find people" button / People in the dock when the photos aren't labelled for words), or "Add faces" in the Search view when people are chosen. Titled "Find people". The Foundations `Dialog` (`variant="panel"`), like quick buy: Esc, ✕ and taps on the overlay close it, and the people don't change until "Show N photos" or "Yes, show my photos". Words already typed in the search field stay part of the search and narrow the counts. It reopens with the last applied people and on the first step. (The Builder's Photos step opens it too.)

| Element | Trigger | Animation | Values | Library |
|---|---|---|---|---|
| Overlay | Open / close | Fades in and out | `scrim-35`, `backdrop-blur-[2px]`, `0.25s` | framer-motion |
| Pane | Open / close | Slides in from the right, and back out | `x 100% → 0`, `0.5s`, `ease` | framer-motion |
| Find me tile (first in the face grid) | Hover / tap | Hover: dashed border darkens (`edge-3 → edge-0`) and the icon turns `type-0`. Tap: the circle presses to 0.96 and the scan step opens | Tailwind default; `scale .96` | Tailwind + framer-motion (step slide) |
| Steps (faces → scan → match) | Find me, back, scan result | The old step slides out and fades as the new one comes in from the side it's heading; back reverses it. The body scrolls to the top in between | `x ±24`, `opacity`, `0.3s`, `ease`, `AnimatePresence mode="wait"` | framer-motion |
| Face avatar | Hover | Ring `border → type-3` | Tailwind default | Tailwind |
| Face avatar | Tap | Toggles the person. Ring becomes `ring-2 type-0`, the count turns `type-0`, and the check badge pops in (and out when unchosen) | Badge `scale 0.4 → 1`, `opacity`, `0.2s`, `ease` | framer-motion + Tailwind |
| "Show photos with" | Second person chosen / back to one | The control above the faces turns on (and back to disabled, thumb on "Any of them", hint "Choose two or more people to show them together."); nothing moves | Tab colour transition | Tailwind |
| Any of them / All together (`Tabs variant="fill"`) | Tap | The white thumb slides to the chosen option; the hint below and the count on the button update at once | Thumb `layoutId`, `0.35s`, `ease` | framer-motion |
| Show N photos | Tap | Applies the people (with any words typed), closes the pane, opens the Search view and jumps to the top of the grid. Disabled (40% opacity) with nobody chosen ("Choose people"), with no photos of them matching the words ("No matching photos") or no photos together. Clear (beside it) unchooses everyone; the words stay | `scrollTo({ behavior: 'instant' })` | Browser native |
| Camera | Scan step opens | Asks for the front camera; the live picture fades in once it starts. Leaving the step, or taking the selfie, turns the camera off | `opacity`, `0.3s` | Tailwind + `getUserMedia` |
| Take selfie | Tap | The frame freezes as a still, then the scan runs for 2.2s: a white band sweeps down and back up over the face and the guide ring becomes one arc spinning round. Then the match step | Band `top -20% → 100% → -20%`, `easeInOut`; arc `rotate 360`, `1.1s`, linear, repeating | framer-motion |
| Upload a selfie / Upload a photo instead | Tap | Opens the file picker; an image starts the same scan | n/a | Browser native |
| Match faces | Match step opens | The selfie slides in from the right and the matched face from the left until they overlap, then the green check pops in | `x ±24`, `opacity`, `0.45s`; badge `scale 0.4 → 1`, `0.3s` delay, `0.35s` | framer-motion |
| Yes, show my photos / Add other people / That's not me | Tap | Applies just that person (with any words typed); or goes back to the faces with them chosen; or goes back with them unchosen and a "Tap your face below" note | Step slide as above | framer-motion |

### Photo grid and tile: [GalleryGrid.jsx](src/gallery/components/GalleryGrid.jsx), [Photo.jsx](src/gallery/components/Photo.jsx)

| Element | Trigger | Animation | Values | Library |
|---|---|---|---|---|
| Tile image | Finishes loading | Fade in | `opacity 0 → 1`, `500ms`, `ease-out` | Tailwind |
| Tile (and its image) | First time it scrolls into view, as the grid loads and as each new batch scrolls in (only with a grid Reveal other than None, the default) | The chosen reveal: Basic - Blur (out of a 16px blur), Basic - Color (greyscale and faded → full colour), Pop (scale 0.85 → 1), Align (rises 64px, tiles in a row stepping in 120ms apart), Zoom (image 130% → 100% inside the tile), Parallax (fades in, then the image drifts inside the tile as the page scrolls), Unveil (wipes open from the bottom while the image settles from 120%). Tiles in a row start one stagger apart (60–120ms). Plays once per tile; changing the Reveal in the dashboard replays it in the preview. Nothing plays under reduced motion | `REVEALS` in `src/components/ui/interactions.jsx`, 700–1400ms, app curve, viewport trigger 10% above the bottom | framer-motion |
| Tile image | Hover (only with the grid's Hover effect on, the default) | Slight zoom | `scale 1 → 1.02`, `500ms`, `ease-out` | Tailwind |
| Bottom gradient | Hover (only with Hover effect on; hidden on touch screens) | Fades in | `opacity 0 → 1`, `duration-300` | Tailwind |
| Tile | Grid Corners set to Rounded | 12px corners (`rounded-lg`) on every tile; Edgy (default) is square | n/a | n/a |
| Action buttons (heart, download, share, buy; heart, download and share only when allowed for the visitor; download and share also hidden on photos in a set the photographer made not downloadable / not shareable) | Hover or keyboard focus (hidden on touch) | Fade in. With a download limit the download button carries a count of downloads left | `opacity 0 → 1`, `duration-300` | Tailwind |
| Each action button | Hover | Background `surface-1-90 → surface-1` | Tailwind default | Tailwind |
| Favourite heart badge (top left) | Tile hover | Hides so it doesn't double up with the action row | Instant `opacity 0` | Tailwind |
| Infinite-scroll spinner | Next batch loading (350ms simulated delay) | Spins | `animate-spin` (1s linear infinite) | Tailwind keyframes |
| Hide button (top right; only when the visitor may hide photos) | Tile hover or keyboard focus (hidden on touch) | Fades in with the tile actions; background `surface-1-90 → surface-1` on hover | Tailwind default | Tailwind |
| Hide button | Click | The photo leaves the grid at once (the rest reflow with no animation) and a toast says where to find it. In the Hidden view the button unhides instead and the photo leaves that list | n/a | n/a |
| Select check (top left) | Tile hover or keyboard focus (pointer devices; never on touch) | Fades in. Fill `scrim-20 → scrim-35` on hover. Click enters selection mode with that photo selected. Not shown inside a set | `opacity 0 → 1`, `duration-200` | Tailwind |
| Tile | Long press (touch) | Enters selection mode with that photo selected; a short vibration. The tap that follows is ignored, and the system image menu is suppressed | Hold `450ms`; cancelled by more than `10px` of movement, scrolling or lifting the finger. `navigator.vibrate(10)` | Pointer events (custom) |
| Tile | Tap / click while selecting | Toggles the photo instead of opening the lightbox. Shift-click selects the range from the last photo toggled. Hover zoom and hover actions are off; the heart badge moves to the bottom left | n/a | n/a |
| Selected tile image | Selected / deselected | Shrinks into the tile with rounded corners; the check fills `primary` with a white tick | `scale 1 → 0.9`, `border-radius 0 → 4px`, `500ms`, `ease-out` | Tailwind |

### Lightbox / loupe: [src/gallery/components/Lightbox.jsx](src/gallery/components/Lightbox.jsx)

| Element | Trigger | Animation | Values | Library |
|---|---|---|---|---|
| Viewer | Open / close | Fade | `opacity 0 → 1`, `0.25s`. Exit reverses it | framer-motion |
| Photo | Next / previous (arrows, keys, film strip, swipe) | Slides in the direction of travel | Enter `x dir×80 → 0`, `opacity 0 → 1`. Exit `x → dir×−80`, `opacity → 0`. `0.25s`, `easeOut`. `mode="popLayout"`, `initial={false}`, `custom={dir}` | framer-motion variants |
| Photo | Swipe (coarse pointer only) | Rubber-bands under the finger and snaps back. A swipe moves to the next photo | `drag="x"`, `dragElastic 0.7`, `dragSnapToOrigin`. Counts as a swipe at > `60px` offset or > `400px/s` | framer-motion drag |
| Header icons, prev / next | Hover | Background `→ static-white-10`, text `static-white-80 → static-white` | Tailwind default | Tailwind |
| Download / Share icons | Shown | Only when the visitor's audience allows them **and** the photo's set does (a set made not downloadable or not shareable hides that icon on its photos) | n/a | n/a |
| Download icon | Click / downloads left change | Same as the [tile download](#download-srcgallerycomponentsdownloadpanejsx). With a download limit it carries a white count badge of downloads left, which drops after each new photo | n/a | n/a |
| Heart | Toggle | Icon switches between outline and red fill | Instant | n/a |
| Hide / unhide (header) | Click | The photo leaves the current view; the viewer steps to the next photo (or the previous one at the end) with the usual slide, and closes if none are left. Toast confirms | See Photo above | framer-motion |
| Film-strip thumb | Current / hover | Current: `opacity 100%` + white ring. Others `50%`, hover `80%` | Tailwind default | Tailwind |
| Film strip | Index changes | Scrolls to centre the current thumb | `scrollIntoView({ behavior: 'smooth', inline: 'center' })` | Browser native |

### Selection bar (tray): [src/gallery/components/SelectionBar.jsx](src/gallery/components/SelectionBar.jsx)

Shown while multi-selecting: a white tray at the bottom of the screen with the count, the actions and a film strip of every selected photo. Esc closes the Add to menu or the name field if one is open, otherwise leaves selection; ⌘/Ctrl+A selects everything in view (not while typing).

| Element | Trigger | Animation | Values | Library |
|---|---|---|---|---|
| Tray | Selection starts / ends | Rises in from the bottom, drops out | `opacity 0 → 1`, `y 24 → 0`, `0.3s`, `ease`. Exit reverses it | framer-motion |
| "N selected" | Count changes | Number changes instantly; announced politely to screen readers | `aria-live="polite"` | n/a |
| "Select all N" | Click | Selects every photo in view. Hidden once everything is selected | n/a | n/a |
| "Clear selection" | Click | Empties the selection but stays in selection mode; the strip shows "Tap photos to add them here" and the actions disable. Hidden when nothing is selected | n/a | n/a |
| ✕ (header; phone top bar) | Click | Leaves selection, like Esc | See Tray | framer-motion |
| Phone top bar | Selection starts / ends on a phone | Drops in over the nav's name row, rises out. Holds ✕, **New set** (opens the name sheet; at the limit, the toast), Favourite (heart; filled red when every selected photo is a favourite), Hide, Download and Share. The tray then shows only the count, one link (Clear selection, or Select all N with nothing selected) and the strip | `opacity 0 → 1`, `y -12 → 0`, `0.3s`, `ease` | framer-motion |
| Film strip | A photo is selected / deselected | Its thumb pops in or out, the others slide over; a newly selected photo scrolls into view (centred) when it's off the strip | `opacity 0 → 1`, `scale 0.9 → 1`, `0.2s`, `ease`, `layout`; `scrollTo({ behavior: 'smooth' })` | framer-motion |
| Strip thumb ✕ | Hover / focus (always shown on touch screens) → click | Removes that photo from the selection; its tile in the grid unticks | `opacity 0 → 100%`, Tailwind default | Tailwind |
| Strip | Scroll / swipe | Scrolls sideways, no scrollbar | n/a | Browser native |
| Icon actions (Hide, Download, Share; each only when the photographer allows it) | Hover / disabled | `IconButton ghost`: background `→ surface-2`, icon `type-2 → type-0`. Disabled at 40% opacity when nothing is selected | Tailwind default | Tailwind |
| "Add to" (tablet / desktop) | Click | Opens a menu above the button: **Favourites** (or **Remove from favourites**, red filled heart, when every selected photo is one; only when favourites are on) and **New set** ("N of 2 sets"). Disabled when nothing is selected | See [Menu](#menu-srccomponentsuimenujsx) | framer-motion |
| Favourites | Pick | Runs, toasts, and the tray leaves (selection ends) | See Tray | framer-motion |
| Favourites | Past the favourites limit | Nothing is added; toast "Only N more fit. You can favourite up to M photos." (or "…Remove one to add another." when none fit) | n/a | n/a |
| Download | Click | Opens the [Download pane](#download-srcgallerycomponentsdownloadpanejsx) with "Selected photos" ticked. Selection ends once the download starts; closing the pane keeps it. Not shown when downloads are off | See pane | framer-motion |
| Share | Click | Opens the share sheet, or copies links with a toast, leaving out photos in sets that can't be shared. Selection stays | n/a | Browser native |
| Hide | Click | Only with "Allow hiding in bulk" (Client role), not in the Hidden view. Hides every selected photo, toasts "Hid N photos — find them under Hidden" and selection ends | See Tray | framer-motion |
| New set (tablet / desktop) | Pick | A name panel floats up above the tray's right edge; the name is pre-selected. Enter or "Create set" makes the set, toasts, and selection ends | Panel `opacity 0 → 1`, `y 8 → 0`, `scale 0.98 → 1`, `0.2s`, `ease`. Exit reverses it | framer-motion |
| New set (phone) | Pick | The name form opens in a [BottomSheet](#bottomsheet-and-select-srccomponentsuiselectjsx) | Same as BottomSheet | framer-motion |
| New set | At the two-set limit | No form: a toast asks to delete a set first | n/a | n/a |

### Menu: [src/components/ui/Menu.jsx](src/components/ui/Menu.jsx)

| Element | Trigger | Animation | Values | Library |
|---|---|---|---|---|
| Trigger | Click | Opens the menu; the caret turns over. Click again to close | `rotate 180°`, 200ms | Tailwind |
| Popover (tablet / desktop) | Open / close | Fades and slides from the trigger's side. Closes on a pick, a click outside or Esc | `opacity 0 → 1`, `y ±4 → 0`, `scale 0.98 → 1`, `0.15s`, `ease` | framer-motion |
| Sheet (phones, < 640) | Open / close | A [BottomSheet](#bottomsheet-and-select-srccomponentsuiselectjsx) of 48px rows; closes on a pick, ✕, backdrop, drag down or Esc | Same as BottomSheet | framer-motion |
| Item | Hover / keyboard focus / pick | `surface-2` background; a pick closes the menu, then runs the action | Tailwind default | Tailwind |

### Toast: [src/components/ui/Toast.jsx](src/components/ui/Toast.jsx), [src/gallery/components/Toaster.jsx](src/gallery/components/Toaster.jsx)

The gallery's `Toaster` renders the Foundations `ToastStack` at the bottom; the Builder renders one at the top for its notices.

| Element | Trigger | Animation | Values | Library |
|---|---|---|---|---|
| Toast pill | Download / share / favourite / hide / set feedback | Rises in, drops out. A toast with an action ("Change" after a remembered-size download) has a white `13-SB` text button that takes clicks (`static-white-10` on hover) and stays 5s instead of 2.6s; Change opens "Download size" ([Download photo](#download-photo-srcgallerycomponentssizepromptjsx)), which downloads nothing unless asked | Enter `opacity 0 → 1`, `y 12 → 0`. Exit `opacity → 0`, `y → 8`. `0.2s`, `ease` (`[0.22, 1, 0.36, 1]`) | framer-motion |
| Toast stack | Selection tray shows / hides | Moves up above the tray (`224px`), and back down. On phones it otherwise sits at `96px`, above the dock | `bottom 24px → 224px` (`96px` on phones), `duration-300` | Tailwind |

### Dialog: [src/components/ui/Dialog.jsx](src/components/ui/Dialog.jsx)

Every modal surface on both sides. Centred: every dashboard dialog and the gallery's Download photo. Panel: Download, Find people, Buy, the store cart and the dashboard's phone menu (from the left).

| Element | Trigger | Animation | Values | Library |
|---|---|---|---|---|
| Backdrop | Open / close | Fades in and out; a click on it closes | `scrim-35`, 2px blur, `0.25s` | framer-motion + Radix |
| Centred card (640px and up) | Open / close | Fades in, rising and growing slightly | `opacity 0 → 1`, `y 10 → 0`, `scale 0.97 → 1`, `0.25s`, `ease`. Exit `y → 6`, `scale → 0.98` | framer-motion + Radix |
| Sheet (centred dialog under 640px) | Open / close | Slides up from the bottom | `y 100% → 0`, `0.4s`, `ease` | framer-motion + Radix |
| Sheet handle | Drag down | Follows the finger; past 80px or a 500px/s flick it closes, otherwise it springs back | `dragElastic` 0.6 downwards | framer-motion |
| Panel | Open / close | Slides in from its side | `x ±100% → 0`, `0.5s`, `ease` | framer-motion + Radix |
| Focus | Open | The first field (centred form), otherwise the surface; never ✕. Tab stays inside. On close focus returns to what opened it | n/a | Radix |
| ✕, Esc | Press | Closes | n/a | Radix |

### Tooltip: [src/components/ui/Tooltip.jsx](src/components/ui/Tooltip.jsx)

Every control's tooltip, on both sides: icon buttons (photo tile actions, lightbox, selection bar, pane close and back), the top bar's Search magnifier (tablet) / Hidden / Favourites / Download / Shop prints (useful at tablet width, where they're icons only), the layout options, the portfolio links, the select check, the portfolio grid / list switch, circle colour swatches and ⓘ icons.

| Element | Trigger | Animation | Values | Library |
|---|---|---|---|---|
| Tooltip | Mouse rests on the control | Opens after 400ms: fades in and moves 4px out from the control. Moving to the next control within 600ms opens its tooltip at once | `opacity 0 → 1`, 4px slide, `0.2s`, app curve | framer-motion |
| Tooltip | Tab to the control | Opens at once | Same | framer-motion |
| Tooltip | Pointer leaves, a click, blur, `Esc`, scroll or resize | Fades out | `0.12s` | framer-motion |
| Placement | Not enough room on its side | Opens on the opposite side; stays 8px inside the window | n/a | n/a |
| Touch, under 640px | Any | No tooltip | n/a | n/a |
| Pinned (`open`, Storybook only) | Page scrolls, resizes or reflows | Stays by its trigger: measured again each time; no 8px window clamp while the trigger is out of view | n/a | `ResizeObserver` |

### Alert: [src/components/ui/Alert.jsx](src/components/ui/Alert.jsx)

| Element | Trigger | Animation | Values | Library |
|---|---|---|---|---|
| CTA (`cta`, ghost `Button`) | Click or tap | Runs `onCta`; the alert itself doesn't change | `Button` ghost states | React |
| Icon CTA (`iconCta`, ✕ by default) | Click or tap | Runs `onIconCta` (the caller hides the alert to dismiss it). Hover or focus shows its `iconCtaLabel` ("Dismiss") as a `Tooltip` | `IconButton` ghost states | React |

### Campaign banners: [src/components/ui/PromoBanner.jsx](src/components/ui/PromoBanner.jsx), [src/components/CampaignBanner.jsx](src/components/CampaignBanner.jsx)

Made in the dashboard's Campaigns tab. Which ones show: see Architecture › Campaign banners and coupons.

| Element | Trigger | Result |
|---|---|---|
| Strip (gallery: above the cover; store: replaces the top bar) | Page opens | Shows in the page flow (the store's is part of the fixed header, 40px). ✕ closes it for the session (`sessionStorage`); it comes back in a new tab. |
| Card between photos | Scroll | Full width in its own row after the first N photos, where the photographer set it. No ✕. |
| Welcome pop-up | Gallery opens | A `Dialog` over the cover, once per session. ✕, Esc, the backdrop or the button closes it (and counts as seen). On phones it's a bottom sheet you can drag down. |
| Home banner (store) | Open `/store` or Shop all | Sits above the page's content. No ✕. |
| Button | Click or tap | Goes to Shop all, Packages, or back to the gallery (inside the gallery: scrolls to the photos). In the dashboard's preview links stay on the page. |
| Code chip | Click or tap | Copies the code; the icon becomes a ✓ for 1.5s. The code works at checkout while the campaign is live (the cart's Discount code field: "That code isn't valid" otherwise). |

### Quick buy panel: [src/gallery/components/QuickBuy.jsx](src/gallery/components/QuickBuy.jsx)

The panel opens from "Buy print" (the bag button) on a tile or in the lightbox. The title is "Buy". Under "What would you like to make?" a row of underlined category tabs (the catalog's quick-buy categories, or every category with a one-photo product when the catalog's Quick buy is off, in the store's category order, scrolling sideways when they don't fit; left out when there's only one) picks which products list below; tapping a tab swaps the list. Going Back from a product returns to its tab, and opening straight on a product starts on its category. Digital Download (under Digital Downloads, only while the gallery's store catalog shows Digital Download) reads "$15 this photo", or "Yours: download it from the photo" once owned. With nothing to list it reads "Nothing to make from one photo here yet. Prints, albums and packages are in the full store." On the Product step the header has a **Full store** button (outline, `Storefront` icon) beside ✕ that closes the panel and opens `/store`. Under the products, "Save with a package" lists up to 3 packages as rows like the product rows (most loved first, then biggest saving; each with what's in it and its price. The "Save N%" badge is hidden for now, `SHOW_PACKAGE_SAVE_BADGE`): tapping a row closes the panel and opens that package's page (`/packages/{id}`) to build it in the store; **See all →** opens `/packages`. The row is left out when the store has no packages. Last comes the **Shop the full print store** card, which also closes the panel and opens `/store`. The step bars read Product → {options} → Crop → Added to cart, where {options} names the product's option groups once one is picked: "Size" for one, "Size & frame" for two, "Size & more" for three or more (or when two don't fit), and "Options" before a product is chosen or when it has none. A file skips Options and Crop: its steps are **Product → Details → Added to cart** (the Crop bar is left out). Details shows the mockup (its label follows the file), the **File** cards when there are several versions (tap to switch; price and footer follow), what the file includes and a note: "Nothing to ship or crop. Pay at checkout and the download unlocks in this gallery.", "Already in your cart. Pay at checkout and it unlocks here." (with **View cart**), or "You already own this photo in 3,600px long edge. Download it from the photo." (with **Close**). Owned and in-cart are checked for the version picked. **Add to cart** goes to the Added step with Checkout / View cart / Keep browsing. On phones the Added step pins **Checkout** (primary, on top) and **View cart (n)** in a footer bar at the bottom of the sheet (same look as `BottomCTA`: `surface-1-95`, top hairline, 48px buttons); "Make something else with this photo" and "Keep browsing the gallery" stay in the body. Options and Crop keep their price + button footer.

| Element | Trigger | Animation | Values | Library |
|---|---|---|---|---|
| Overlay | Open / close | Fade (with a static `backdrop-blur-[2px]`) | `opacity 0 → 1`, `0.25s` (the Foundations `Dialog`) | framer-motion + Radix |
| Panel | Open / close | Slides in from the right (`Dialog variant="panel"`) | `x 100% → 0`, `0.5s`, `ease` | framer-motion + Radix |
| Step progress bars (`StepProgress`: 4 for prints, 3 for files) | Step changes | Each bar fills when reached; going Back empties the one left | `width 0% ↔ 100%`, `0.45s`, `ease`, `initial={false}` | framer-motion |
| Step body | Step changes | Slides in the direction of travel. The body scrolls to the top once the old step has left | Enter `x dir×24 → 0`, `opacity 0 → 1`. Exit `x → dir×−24`. `0.3s`, `ease`. `mode="wait"` | framer-motion variants |
| Category tab (step 1) | Tap | The 2px underline slides to the tab, which turns `type-0`; the product list fades and rises in | Underline `layoutId`, `0.4s`, `ease`. List `opacity 0 → 1`, `y 6 → 0`, `0.25s`, `ease` | framer-motion |
| Product row (step 1) | Hover | Border `→ type-3`. The caret nudges right and darkens | Caret `translateX 0 → 2px`, Tailwind default | Tailwind |
| Mockup preview (step 2) | Option change | See [ProductMockup](#productmockup-srccomponentsproductmockupjsx) and [OptionGroup](#optiongroup-dropdowns-for-every-option-srccomponentsoptiongroupjsx) | n/a | framer-motion + Tailwind |
| Unit price and total | Option or quantity change | [AnimatedNumber](#animatednumber-prices-srccomponentsuiindexjsx) roll | n/a | framer-motion |
| Quantity (`Stepper`) | Tap − / +, type, ↑ / ↓ | − / + change the count by 1 (1–20; each button disables at its limit). Tapping the count opens the number pad; the typed count commits on blur or Enter, clamped to 1–20, and an empty entry puts the last count back. Box edge darkens on hover and turns `edge-focus` while focused | Colour, Tailwind default | Tailwind |
| Crop editor (step 3) | Drag, pinch, wheel | See [CropEditor](#cropeditor-srccomponentscropeditorjsx) | n/a | n/a |
| Orientation (`Tabs variant="fill"`, step 3) | Tap Portrait / Landscape | The white thumb slides to it and the crop resets. 36px options, 40px on phones | Thumb `layoutId`, `0.35s`, `ease` | framer-motion |
| Zoom (`Slider`, step 3) | Drag, arrow keys, or the − / + magnifiers | The crop zooms live; − / + nudge by 10% and disable at 100% / 300%. The thumb edge darkens on hover and scales to 1.1 while dragged. On phones it is `Slider size="xl"` (40px tall row, 40px − / +) | Thumb `150ms` | CSS |
| Phone tap areas | < 640px | The header's ← and ✕ are 40px (`Dialog touch`); Full store, See all, Reset and Keep browsing are `xl` Buttons; the quantity is `Stepper size="xl"`; option dropdowns are the `md` select (through `OptionGroup`) | n/a | n/a |
| Quality note (`Alert`, step 3) | Zoom or size change | Tone follows the print DPI: success "Great quality", neutral "Good quality", warning "Low resolution"; Reset puts the crop back to the default | Instant | React |
| "In your cart" badge (done step) | Step appears | Pops in | `scale 0.6 → 1`, `opacity 0 → 1`, `0.4s`, `ease`, delay `0.15s` | framer-motion |

---

## Portfolio (`/portfolio`): [src/portfolio/PortfolioPage.jsx](src/portfolio/PortfolioPage.jsx)

| Element | Trigger | Animation | Values | Library |
|---|---|---|---|---|
| Page | Arrival | Jumps to the URL hash target (for example `#work` from "View all"), or to the top. Runs once on arrival, so later in-page links keep their smooth scroll | `scrollIntoView({ behavior: 'instant' })` in a rAF, or `scrollTo({ top: 0, behavior: 'instant' })` | Browser native |
| Section links (Work / About / Contact), "View work", "Get in touch" | Click | Smooth-scrolls to the section, which stops `64px` below the top so the sticky header doesn't cover it | `html { scroll-behavior: smooth }` + `scroll-mt-16` | Browser native |

### Header: [src/portfolio/components/PortfolioHeader.jsx](src/portfolio/components/PortfolioHeader.jsx)

Shared by both portfolio pages. It is sticky at `top-0` and does not hide on scroll.

| Element | Trigger | Animation | Values | Library |
|---|---|---|---|---|
| Back link (Gallery / Portfolio) | Hover / press | [Button](#button-srccomponentsuibuttonjsx) `ghost`: background `→ surface-2`. Caret only on phones | Button | Tailwind |
| Section links (`md` and up) | Hover / press | [Button](#button-srccomponentsuibuttonjsx) `ghost`: background `→ surface-2` | Button | Tailwind |
| "Enquire" | Hover / press | [Button](#button-srccomponentsuibuttonjsx) (`sm`). Opens `mailto:` | n/a | Tailwind |

### Hero: [src/portfolio/components/Hero.jsx](src/portfolio/components/Hero.jsx)

| Element | Trigger | Animation | Values | Library |
|---|---|---|---|---|
| "Hello! I'm …" | In view | [SplitText](#splittext-srccomponentsuiindexjsx), no delay | n/a | framer-motion |
| Disciplines line | In view | [Reveal](#reveal-srccomponentsuiindexjsx) | `y 16`, delay `0.25s` | framer-motion |
| Bio | In view | [Reveal](#reveal-srccomponentsuiindexjsx) | `y 16`, delay `0.35s` | framer-motion |
| CTA row | In view / hover | [Reveal](#reveal-srccomponentsuiindexjsx) `y 16`, delay `0.45s`, plus [Button](#button-srccomponentsuibuttonjsx) hover. "View work" has the arrow slide | n/a | framer-motion + Tailwind |
| Portrait | Page load | Settles in from slightly small | `scale 0.96 → 1`, `opacity 0 → 1`, `1.1s`, `ease` | framer-motion |
| Facts strip | In view | [Reveal](#reveal-srccomponentsuiindexjsx) | `y 12`, no delay | framer-motion |

### Selected work: [src/portfolio/components/WorkGrid.jsx](src/portfolio/components/WorkGrid.jsx)

| Element | Trigger | Animation | Values | Library |
|---|---|---|---|---|
| Toolbar (tabs, search, sort, view) | Scroll | Sticks under the header | `sticky top-16` | CSS |
| Genre tab underline | Genre changes | The underline slides to the new tab | `layoutId="genre-underline"`, `0.4s`, `ease` | framer-motion |
| Genre tab text | Hover / active | Colour `type-2 → type-0` | Tailwind default | Tailwind |
| Genre tab, sort, view toggle | Change while the toolbar is stuck | Scrolls back up so the first results sit just below the toolbar | `window.scrollTo({ top: sectionTop − 8, behavior: 'smooth' })`, only when the section's top is above the viewport | Browser native |
| Search field | Typing | Results filter on every keystroke. No scroll jump | n/a | n/a |
| Search field | Focus | Border `input → type-0` | Tailwind default | Tailwind |
| Clear search (✕) | Hover | Background `→ surface-2` | Instant (no transition) | Tailwind |
| Sort select | Hover | Background `→ surface-2`. The shared `Select`: a popover list from 768px, a `BottomSheet` below that | Tailwind default | Tailwind |
| Grid / list toggle | Click | The white chip and shadow jump to the chosen icon (no sliding pill) | Tailwind default | Tailwind |
| Gallery card (grid view) | Mounts (first batch, each new batch, filter change) | Fade up | `opacity 0 → 1`, `y 16 → 0`, `0.6s`, `ease`. No stagger. Cards that stay mounted across a filter change don't replay | framer-motion |
| Gallery card / row | Hover | See [ProjectCard and ProjectRow](#projectcard-and-projectrow-srcportfoliocomponentsprojectcardjsx) | n/a | Tailwind |
| Infinite scroll | Sentinel within `1200px` of the viewport | Reveals the next batch (12 in grid view, 30 in list view) after a `350ms` simulated delay. Footer text reads "Loading more galleries…", then "Showing all N galleries" | `useInfinite` from `gallery/lib/hooks.js`. Resets to one batch when genre, sort, search or view changes | IntersectionObserver |
| "Clear filters" (no results) | Click | [Button](#button-srccomponentsuibuttonjsx) `secondary`, full width on phones. Clears the search and the genre | Button | Tailwind |

### `ProjectCard` and `ProjectRow`: [src/portfolio/components/ProjectCard.jsx](src/portfolio/components/ProjectCard.jsx)

| Element | Trigger | Animation | Values | Library |
|---|---|---|---|---|
| Cover image | Card hover | Slight zoom | `scale 1 → 1.03`, `700ms`, `cubic-bezier(.22,1,.36,1)` | Tailwind |
| Cover image | Mouse moves across the cover | Scrubs through up to 5 preview photos: the cover's width is split into equal bands, one per photo | Frame `= floor(x / width × frames)`. Frames swap instantly (`opacity 0 / 100`, no transition), pre-scaled to `1.03` to match the zoomed cover. Resets to the cover on leave. Mouse only (`pointerType === 'mouse'`); the extra frames mount on first hover | Pointer events (custom) |
| Bottom gradient, progress bars, arrow disc | Card hover | Fade in | `opacity 0 → 1`, `duration-300` | Tailwind |
| Progress bar | Frame changes | Active bar `static-white-40 → static-white` | `transition-colors`, Tailwind default | Tailwind |
| Card | Keyboard focus | Focus ring around the cover | `ring-2 ring-ring ring-offset-2` | Tailwind |
| List row | Hover | Background `→ surface-2` | Tailwind default | Tailwind |
| List row arrow (`md` and up) | Row hover | Nudges up and right, colour `type-3 → type-0` | `translate 2px, -2px`, Tailwind default | Tailwind |

### Contact footer: [src/portfolio/components/Contact.jsx](src/portfolio/components/Contact.jsx)

Shared by both portfolio pages.

| Element | Trigger | Animation | Values | Library |
|---|---|---|---|---|
| Heading and buttons | In view | [Reveal](#reveal-srccomponentsuiindexjsx), no delay | n/a | framer-motion |
| Details (availability, location, social) | In view | [Reveal](#reveal-srccomponentsuiindexjsx), delay `0.1s` | n/a | framer-motion |
| Email button | Hover / press | Only without a form. [Button](#button-srccomponentsuibuttonjsx) with the `slide` arrow. Opens `mailto:` | n/a | Tailwind |
| "Browse galleries" | Click | On `/portfolio`: smooth-scrolls to `#work`. On a gallery page: navigates to `/portfolio#work` and lands there instantly | n/a | Browser native / router |
| Contact form | Submit | Only with the form on (the default). The lead form picked in the dashboard ([`LeadForm`](src/photographer-dashboard/contacts/LeadForm.jsx)): errors under each field on send, updating as they're fixed; valid, it saves the response and makes the visitor a lead in Contacts (`submitForm`), then shows the form's thank-you with **Send another**. Form off or deleted: the email button instead | n/a | React state + `store-v3:contact-forms` |
| Email row | Click | Only beside a form. Opens `mailto:` | n/a | Browser native |
| "Back to top" | Click / hover | Smooth-scrolls to the top. Text `type-3 → type-0` on hover | `scrollTo({ top: 0, behavior: 'smooth' })` | Browser native + Tailwind |

## Website (`/site`): [src/website/WebsitePage.jsx](src/website/WebsitePage.jsx)

| Element | Trigger | Animation | Values | Library |
|---|---|---|---|---|
| Page | Arrival | Jumps to the URL hash target, or to the top (once, on arrival) | `scrollIntoView({ behavior: 'instant' })` | Browser native |
| Header links, Enquire, Hero button, "Enquire about <package>" | Click | Smooth-scroll to the section, stopping `64px` below the top (`scroll-mt-16`). Enquire / buttons go to `#contact`, or open `mailto:` when Contact is hidden | `html { scroll-behavior: smooth }` | Browser native |
| Site title | Click | Smooth-scrolls to the top | `scrollTo({ top: 0, behavior: 'smooth' })` | Browser native |
| Full-bleed hero photo | Mount | Scales from 1.06 to 1 | `1.6s`, app curve | framer-motion |
| Split hero photo | Mount | Fades and scales from 0.97 | `1.1s`, app curve | framer-motion |
| Hero headline | Mount / text change | [SplitText](#splittext-srccomponentsuiindexjsx) (re-runs when the headline changes) | n/a | framer-motion |
| Section heads, cards, rows | In view | [Reveal](#reveal-srccomponentsuiindexjsx); cards stagger `0.06s` | n/a | framer-motion |
| Portfolio card | Hover / click | [`ProjectCard`](#projectcard-and-projectrow-srcportfoliocomponentsprojectcardjsx) scrub; opens `/portfolio/<slug>` | n/a | framer-motion / router |
| "View full portfolio" | Click | Navigates to `/portfolio` | n/a | router |
| FAQ | Click a question | [Accordion](#accordion-srccomponentsuiindexjsx); the first starts open | n/a | framer-motion |
| Contact form | Submit | The lead form picked in the dashboard ([`LeadForm`](src/photographer-dashboard/contacts/LeadForm.jsx)). Checks its visible fields (required ones, email format); errors show under each field and update as they're fixed. Valid: saves the response and makes the visitor a lead in Contacts (`submitForm`), then the form's thank-you message replaces it, with **Send another**. Form off or deleted: an email button (`mailto:`) instead | n/a | React state + `store-v3:contact-forms` |
| Dashboard preview | Message from the Website tab | Smooth-scrolls to `top` or the section id (64px offset) | `usePreviewTarget` + `scrollToEl` | Browser native |

## Portfolio gallery (`/portfolio/:slug`): [src/portfolio/ProjectPage.jsx](src/portfolio/ProjectPage.jsx)

| Element | Trigger | Animation | Values | Library |
|---|---|---|---|---|
| Page | Slug changes (including "More …" cards) | Jumps to the top | `scrollTo({ top: 0, behavior: 'instant' })` | Browser native |
| Genre eyebrow | Hover / click | Colour `type-3 → type-0`. Opens the portfolio filtered to that genre, at `#work` | Tailwind default | Tailwind |
| Title (H1) | Page load | Fade up | `opacity 0 → 1`, `y 16 → 0`, `0.8s`, `ease`. Not keyed on the slug, so it doesn't replay when moving between galleries | framer-motion |
| Photo grid | Load | No animation. Each image reserves its space from `dims.json` (`aspect-ratio`) on a `surface-2` placeholder, so nothing shifts as photos load. The first 6 load eagerly | n/a | n/a |
| Photo grid | Breakpoint changes | Re-runs `masonry()` with 2 / 3 / 3 columns. No transition | n/a | n/a |
| "More …" cards | In view | One [Reveal](#reveal-srccomponentsuiindexjsx) for the whole row (no stagger), plus [ProjectCard](#projectcard-and-projectrow-srcportfoliocomponentsprojectcardjsx) hover | n/a | framer-motion + Tailwind |
| "View all" | Hover | Text `type-1 → type-0`, underline appears | Tailwind default | Tailwind |
| Contact footer | n/a | See [Contact footer](#contact-footer-srcportfoliocomponentscontactjsx) | n/a | n/a |

---

## Store shell: [src/components/Layout.jsx](src/components/Layout.jsx)

Applies to `/store`, `/shop`, `/product/:id`, `/packages`, `/packages/:id` and `/cart`.

| Element | Trigger | Animation | Values | Library |
|---|---|---|---|---|
| Header | Scroll down past 240px / scroll up | Hides upward, shows again on scroll up. Stays visible while the mobile menu is open | `y 0 ↔ -100%`, `0.45s`, `ease` | framer-motion `useScroll` + `useMotionValueEvent` |
| Header bar | Scroll past 12px | The bottom border appears. The background is always solid `surface-0` | Border `transparent → border`, `transition-colors duration-500` | Tailwind |
| Nav underline (desktop) | Route changes | Slides to the active link | `layoutId="nav-underline"`, `0.4s`, `ease` | framer-motion |
| Nav links, "Back to gallery", footer links | Hover | Colour / background | Tailwind default | Tailwind |
| Wordmark, footer links (Shop categories, "{client} gallery"), "Back to {client} gallery" (phone menu) | Tap | Text links with a 40px tall tap area on phones (the footer lists drop their 10px gaps there to make room). A footer category opens `/shop/{id}`; "{client} gallery" opens that gallery (`galleryPath(id)`) | n/a | n/a |
| Cart button count | Item count changes | The Button's `count` badge pops in with the new number (not on page load). The button's name reads "Open cart, N items" | `scale 0.6 → 1`, `0.3s`, `ease` | framer-motion (in `Button`) |
| Cart button | Hover / press | [Button](#button-srccomponentsuibuttonjsx) `default`: background `→ primary-hover` (#303030), presses to 0.98 | Button | Tailwind |
| Mobile menu | Open / close | Wipes down from the top | `clipPath inset(0 0 100% 0) → inset(0 0 0% 0)`, `0.6s`, `ease`. Exit reverses it | framer-motion |
| Mobile menu links | Menu opens | Staggered fade up | `opacity 0 → 1`, `y 24 → 0`, `0.6s`, `ease`, delay `0.15 + i × 0.05s` | framer-motion |
| Page content (`<main>`) | Route changes | The old page fades out, then the new one fades up | Enter `opacity 0 → 1`, `y 12 → 0`. Exit `opacity → 0`. `0.5s`, `ease`. `mode="wait"`. The window jumps to the top instantly on each path change | framer-motion |
| Top bar | Page opens | `LEXIE10`'s black bar, or a live campaign's strip ([Campaign banners](#campaign-banners-srccomponentsuipromobannerjsx-srccomponentscampaignbannerjsx)). | h-10 | n/a |
| Cart drawer | Cart button | See [CartDrawer](#cartdrawer-srccomponentscartdrawerjsx) | n/a | n/a |

---

## Store home (`/store`): [src/pages/Home.jsx](src/pages/Home.jsx)

Only while the catalog's **Store home page** switch is on (dashboard; off by default). While it's off, opening `/store` (Buy prints / Shop prints / Print store, the wordmark) replaces the URL with `/shop` and shows Shop all, with the usual page fade.

Store pages have no "Store" breadcrumb, since the header tabs (Shop all, each category, Packages) already move between sections. The tab pages themselves (Shop all, a category, Packages) have no breadcrumb. A product page's trail starts at its tab: "<Category> / <Product>" (the category links to `/shop/<category>`); a package page's reads "Packages / <Package>" (Packages links to `/packages`).


| Element | Trigger | Animation | Values | Library |
|---|---|---|---|---|
| "N photos from…" pill (when the catalog's Photo count badge is on) | Page load | Fade up | `opacity 0 → 1`, `y 10 → 0`, `0.8s`, `ease` | framer-motion |
| Hero headline | In view | [SplitText](#splittext-srccomponentsuiindexjsx), delay `0.1s` | n/a | framer-motion |
| Hero paragraph | Page load | Fade up | `y 16 → 0`, `0.9s`, `ease`, delay `0.5s` | framer-motion |
| Hero CTAs | Page load | Fade up | `y 16 → 0`, `0.9s`, `ease`, delay `0.62s` | framer-motion |
| Hero image 1 (portrait photo) | Page load | Scale in | `scale 0.94 → 1`, `opacity 0 → 1`, `1.2s`, `ease`, delay `0.2s` | framer-motion |
| Hero image 1 | Scroll | Parallax up | `y 0 → -120px` across hero `scrollYProgress 0 → 1` | framer-motion `useScroll` + `useTransform` |
| Hero image 2 (framed-print mockup) | Page load / scroll | Scale in, then parallax | `scale 0.94 → 1`, `1.2s`, delay `0.35s`. Scroll `y 0 → -40px` | framer-motion |
| Hero image 3 (album mockup) | Page load / scroll | Rise in, then parallax | `y 40 → 0`, `opacity 0 → 1`, `1.2s`, delay `0.5s`. Scroll `y 0 → -200px`. Both drive `y` on the same element | framer-motion |
| "Packages from" price card (when the Packages price card is on and a package is on sale) | Page load | Pop in | `scale 0.8 → 1`, `opacity 0 → 1`, `0.8s`, `ease`, delay `0.9s` | framer-motion |
| Section headings | In view | [SplitText](#splittext-srccomponentsuiindexjsx) | n/a | framer-motion |
| Category cards | In view | [Reveal](#reveal-srccomponentsuiindexjsx), delay `(i % 2) × 0.1s` | n/a | framer-motion |
| Category card mockup | Hover | Zoom | `scale 1 → 1.04`, `1100ms`, `cubic-bezier(.22,1,.36,1)` | Tailwind |
| Category arrow circle | Hover | Rotate | `rotate 0 → 45°`, `500ms` | Tailwind |
| Bestsellers row (desktop, fine pointer, ≥768px) | Drag | Drag carousel with a little overscroll | `drag="x"`, `dragConstraints` = wrapper, `dragElastic 0.08`. Cursor `grab` / `grabbing` | framer-motion drag |
| Bestsellers row (touch / below 768px) | Swipe | Native horizontal scroll that snaps to each card | `snap-x snap-mandatory`, `snap-start` | CSS scroll-snap |
| Product cards | Hover | See [ProductCard](#productcard-srccomponentsproductcardjsx) | n/a | Tailwind |
| Package cards (dark section) | In view / hover | [Reveal](#reveal-srccomponentsuiindexjsx) delay `i × 0.08s`, plus [PackageCard](#packagecard-srccomponentspackagecardjsx) hover | n/a | framer-motion + Tailwind |
| FAQ | Click | [Accordion](#accordion-srccomponentsuiindexjsx). The first item is open by default | n/a | framer-motion |

The words, the hero's three images (photo or product mockup; the motion above is the same whichever it is), the second hero button, the badge, the price card and each section below the hero (and their order) come from the catalog's store page settings (`useStoreCopy()`); a hidden section, or an FAQ with no questions, isn't rendered. Embedded as the store page editor's preview (`/preview/store`), the page shows the unsaved words and scrolls to the section being edited.

**Built but not rendered** (commented out in `Home()`):

| Element | Animation | Values | Library |
|---|---|---|---|
| `Marquee` strip | Infinite horizontal scroll, pauses on hover | `translateX 0 → -50%`, `40s linear infinite`. Images `grayscale 30% → 0` on hover, `500ms` | CSS `@keyframes marquee` + Tailwind |
| `HowItWorks` steps | Reveal; card bg on hover; icon tilt | Bg `→ surface-2` `500ms`. Icon `rotate 0 → -12°` `500ms` | framer-motion + Tailwind |

---

## Shop (`/shop`, `/shop/:categoryId`): [src/pages/Shop.jsx](src/pages/Shop.jsx)

| Element | Trigger | Animation | Values | Library |
|---|---|---|---|---|
| Page title | Load / category change | [SplitText](#splittext-srccomponentsuiindexjsx). It is keyed on the category, so it replays on every switch | n/a | framer-motion |
| Product grid item | Enters | Staggered fade up | `opacity 0 → 1`, `y 30 → 0`, `0.7s`, `ease`, delay `i × 0.05s` | framer-motion |
| Product grid item | Leaves (category filter) | Fade and shrink | `opacity → 0`, `scale → 0.96`. `mode="popLayout"` | framer-motion |
| Product card | Hover | See [ProductCard](#productcard-srccomponentsproductcardjsx) | n/a | Tailwind |
| Package grid item (Shop all only, below the products under "Packages") | Enters | Same fade up as the product grid, delay `(i % 2) × 0.05s` | `opacity 0 → 1`, `y 30 → 0`, `0.7s`, `ease`; `layout` | framer-motion |
| Package card | Hover | See [PackageCard](#packagecard-srccomponentspackagecardjsx) | n/a | Tailwind |
| "Buying more than one piece?" banner (category pages only) | Hover | Background `→ surface-3`. The arrow nudges right | Arrow `translateX 0 → 4px`, Tailwind default | Tailwind |

---

## Product detail (`/product/:id`): [src/pages/Product.jsx](src/pages/Product.jsx)

| Element | Trigger | Animation | Values | Library |
|---|---|---|---|---|
| Preview carousel (`Carousel`, "Product preview", no autoplay) | Dots, ‹ / › under the image, ← / → while focus is inside, or a horizontal swipe | Three slides: the mockup in a room, the same mockup up close (`ProductMockup zoom={2.1}`), and the photo on its own. **Framed Print** shows WHCC's photos instead, five slides: the chosen frame with the client's photo; the print held in a hand at the chosen size, to scale (a `Badge size="md"` bottom-left: "16 × 20" print, to scale", in the chosen in / cm unit); Walnut and Natural side by side (both with the photo); the frame corners; and the back with its hanging wire. Changing Size goes to slide 2 (the hand picture for the new size; a landscape print turns it 90°); changing any other option goes back to slide 1, where the change shows. The next slide fades and slides in 24px; it wraps at both ends. Digital products show the one mockup, no carousel | `0.4s`, app curve; slides clipped at the sides (`overflow-x-clip`) | framer-motion |
| Preview | Picking a product image thumbnail, or back to "Preview with your photo" | Crossfade between the image and the carousel | `opacity 0 → 1`, exit `→ 0`, `0.4s`. `mode="wait"`, `initial={false}` | framer-motion |
| Price | Option change | [AnimatedNumber](#animatednumber-prices-srccomponentsuiindexjsx): the one price for the whole combination (the choices themselves show no prices, `OptionGroup showPrices={false}`). Printed products show under it "Starting price for one piece with the options below. The final cost is worked out at checkout, once you choose a delivery method." ("one set of 3" / "one book with 20 photos") | n/a | framer-motion |
| Options | Hover / select | [OptionGroup](#optiongroup-dropdowns-for-every-option-srccomponentsoptiongroupjsx). The mockup resizes with `layout` `0.6s` | n/a | Tailwind + framer-motion |
| "Choose photos" CTA | Hover / press | [Button](#button-srccomponentsuibuttonjsx) with the `slide` arrow | n/a | Tailwind |
| Phones: bottom CTA | Page load, under 640px | The "Choose photos from gallery" / "Add to cart" button leaves the page and sits in a `BottomCTA` fixed to the bottom of the screen (full width, 56px, portalled to `<body>`), so it stays visible while scrolling the options. It slides up `y 100% → 0`. Tablet and desktop keep it under the options | `0.45s`, `ease` | [BottomCTA](src/components/ui/BottomCTA.jsx) |
| "Save more in a package" rows | Hover | Background `→ surface-2`. The arrow nudges right `4px` | Tailwind default | Tailwind |
| Delivery / Licence | Click | [Accordion](#accordion-srccomponentsuiindexjsx), digital products only. The first item is open by default. Details, Shipping & production and Care are hidden for now (`HIDE_INFO_SECTIONS`), so printed products show no accordion. In the dashboard preview, the editor's Content tab opens every item | n/a | framer-motion |
| Related products ("You may also like") | Hover | [ProductCard](#productcard-srccomponentsproductcardjsx). Lists every other product in the same category in a grid (1 column on phones, 2 from 640px, 3 from 1024px), wrapping onto more rows past three. Not rendered when the category holds only this product | n/a | Tailwind |
| Image thumbnails (photographer's own products with images; 64px [PhotoTile](src/components/ui/PhotoTile.jsx)s, `aria-pressed`) | Click | Shows that image in the preview with the same crossfade; the first thumbnail (the mockup, "Preview with your photo") goes back to it, and changing an option does too. The view switcher hides while an image shows. Selected: 2px `edge-0` ring with a 2px offset and a ✓ badge; others fade to 85% on hover | `0.4s` crossfade | framer-motion + Tailwind |
| Breadcrumbs (product and package pages: <Category> / <Product>, Packages / <Package>) | Tap | Text links; 40px tall on phones | n/a | n/a |
| Whole Gallery Download button | Click | No Builder: adds the item to the cart and opens the [CartDrawer](#cartdrawer-srccomponentscartdrawerjsx). Its File cards pick the version; the button reads "In your cart" (opens the drawer) once that version is added, and "You own the whole gallery in this file" (disabled) once bought. Digital products show no view switcher | n/a | n/a |
| In the dashboard's live preview (`/preview/product/:id`, also `/preview/package/:id`) | Editor change / tab switch / click | Re-renders with the unsaved draft on every change (no motion). A tab switch smooth-scrolls to the size and option pickers (`options`) or the top (128px offset). Links and the main button do nothing; pickers, views and thumbnails work as usual | `usePreviewData`, `usePreviewTarget` + `scrollToEl`, `useStayOnPage` | Browser native |

---

## Packages (`/packages`): [src/pages/Packages.jsx](src/pages/Packages.jsx)

| Element | Trigger | Animation | Values | Library |
|---|---|---|---|---|
| Title | In view | [SplitText](#splittext-srccomponentsuiindexjsx) | n/a | framer-motion |
| Package cards | In view / hover | [Reveal](#reveal-srccomponentsuiindexjsx) delay `(i % 2) × 0.1s`, plus [PackageCard](#packagecard-srccomponentspackagecardjsx) hover | n/a | framer-motion + Tailwind |

## Package detail (`/packages/:id`): [src/pages/PackageDetail.jsx](src/pages/PackageDetail.jsx)

| Element | Trigger | Animation | Values | Library |
|---|---|---|---|---|
| Product mockup tiles (left) | Page load | Staggered fade up | `opacity 0 → 1`, `y 24 → 0`, `0.8s`, `ease`, delay `i × 0.1s` | framer-motion |
| "What's included" rows | In view | [Reveal](#reveal-srccomponentsuiindexjsx), delay `i × 0.06s` | n/a | framer-motion |
| CTA | Hover / press | [Button](#button-srccomponentsuibuttonjsx) with the `slide` arrow | n/a | Tailwind |
| Phones: bottom CTA | Page load, under 640px | "Choose photos for this package" sits in a fixed `BottomCTA` (full width, 56px) instead of under the included list | `0.45s`, `ease` | BottomCTA |
| Other packages | Hover | [PackageCard](#packagecard-srccomponentspackagecardjsx) | n/a | Tailwind |

---

## Builder (`/build/:kind/:id`): [src/pages/Builder.jsx](src/pages/Builder.jsx)

### Frame (all steps)

| Element | Trigger | Animation | Values | Library |
|---|---|---|---|---|
| Steps (top bar: `Tabs variant="fill"`, "Steps": Photos · Crop · Review) | Step changes / tap a step | The white thumb slides to the active step; steps show their label only, with no ✓ on a passed step. Steps that can't be reached yet are disabled. Options are 36px, 40px on phones, where the labels always show | Thumb `layoutId`, `0.35s`, `ease` | framer-motion |
| Total (bottom bar, second line under the summary) | Selection or variant change | [AnimatedNumber](#animatednumber-prices-srccomponentsuiindexjsx), the amount highlighted in `16-SB` `type-0` with its label in `12-R` `type-2`: "$X total" / "$X package price[ incl. $Y extra photos]"; "From $X" before any photo is picked. Packages that save show the compare-at value struck through (`type-3`) before it. The top bar shows no price at any width: its right side is an empty spacer that keeps the steps centred | n/a | framer-motion |
| Selection warning (bottom bar, Photos step) | Selection breaks the product rule (set multiples, book min / max) | A third line in `12-R` `type-warning` under the total ("Add 2 more photos…" etc.); the total stays visible | n/a | n/a |
| Step content | Step changes | Old step slides out left, new step slides in from the right | Enter `opacity 0 → 1`, `x 24 → 0`. Exit `x → -24`. `0.45s`, `ease`. `mode="wait"`. The window jumps to the top on each step change | framer-motion |
| Notice toast (top centre, `ToastStack placement="top"` with an info icon) | Validation or variant-switch message | Drops in, fades out after 2.2s | Enter `opacity 0 → 1`, `y -8 → 0`. Exit `opacity → 0`, `y → -4`. `0.2s`, `ease` | framer-motion |
| Close button (`IconButton` `lg`, 40px) | Hover | Background | Tailwind default | Tailwind |
| Back / Continue buttons | Hover / press | [Button](#button-srccomponentsuibuttonjsx) `2xl`. On phones Back is the ← alone, still named "Back" | n/a | Tailwind |
| Add to cart | Click | Goes to the product or package page, then opens the [CartDrawer](#cartdrawer-srccomponentscartdrawerjsx) after `350ms` | `setTimeout` | n/a |

### Step 1: Photos

| Element | Trigger | Animation | Values | Library |
|---|---|---|---|---|
| Collection tabs (`Tabs`, underline `md`, 48px row; `lg` on phones, each tab at least 40px wide) | Collection changes | The underline slides | Underline `layoutId`, `0.4s`, `ease` | framer-motion |
| Select all / Fill selection / Clear | Tap | Ghost `Button` `md`; `xl` (40px) on phones. Select all / Fill selection acts on the photos in view (collection and face filter) and is hidden when none are in view | n/a | Tailwind |
| People (ghost `Button` `md` with `UserFocus`; `xl` on phones) | Tap | Opens the "Find people" `FacePane` (side panel; full screen on phones). "Show N photos" or "Yes, that's me" closes it and filters the grid. Only when the gallery has key faces | Panel motion as in the gallery | framer-motion |
| Face filter chip (selected `Chip` with `FaceStack`, "1 person" / "N people [together]", count) + ✕ (`IconButton` ghost `sm`; `lg` on phones, "Show everyone") | Tap chip / ✕ | Chip reopens the panel with the current people; ✕ clears the filter. The chip replaces the People button while a filter is on | n/a | n/a |
| Face filter, no matches | Collection / filter leaves no photos | "No photos of these people[ in {collection}]." (all-together: "No photos with all of these people together here.") and an outline "Show everyone" button (full width on phones) | n/a | n/a |
| Photo tile | Enters (first load / collection change) | Staggered fade up | `opacity 0 → 1`, `y 20 → 0`, `0.6s`, `ease`, delay `min(i, 12) × 0.03s` (capped at 0.36s) | framer-motion |
| Photo grid | Collection changes | Reflows | `layout` on the masonry container | framer-motion |
| Photo tile frame | Select / deselect | A dark frame grows around the photo | Padding `0 → 6px` (`p-1.5`), bg `transparent → type-0`, `transition-all duration-300` | Tailwind |
| Photo image | Hover (unselected only) | Zoom | `scale 1 → 1.03`, `duration-700` | Tailwind |
| Selection badge (top right) | Hover / select | Unselected: a hollow ring scales up on hover. Selected: a white disc with the order number | `scale 0.9 → 1`, bg `scrim-20 → white`. `transition-all duration-300` | Tailwind |
| Preview button (top left, `IconButton variant="photo"`, "Preview {name}") | Tile hover or keyboard focus | Fades in. Always visible on touch screens (`pointer: coarse`), which have no hover. 32px; 40px on phones | `opacity 0 → 1`, Tailwind default | Tailwind |
| Slot pill (package or multi-item) | Hover / active | Border and outline | Tailwind default | Tailwind |
| Item card + Next CTA (package or multi-item, phones only) | Tap the bottom bar's primary button | Instead of the scrolling pill row, one full-width item card sits at the top ("Item 2 of 4" in `12-SB` caps, then the `SlotPill` for that item, not tappable). The bottom bar's primary button reads "Next: {next item name}" and moves to that item's photos (the window jumps to the top). If this item isn't filled correctly the button doesn't move on and the notice toast shows the rule ("Add 2 more photos…"). A ← icon button (named "Previous item") appears beside it from the second item on. On the last item the button reads "Continue to crop" (or "Review") as before. Tablet and desktop keep the pills | n/a | React |
| Builder lightbox photo | Next / previous / arrow keys | Crossfade with a slight scale | Enter `opacity 0 → 1`, `scale 0.98 → 1`. Exit `opacity → 0`. `0.3s`. `mode="wait"`. The Radix overlay itself does not animate | framer-motion + Radix |
| Builder lightbox ✕ / ‹ / › | Tap | `IconButton variant="dark"` `lg` (40px), named "Close", "Previous photo", "Next photo" | Tailwind default | Tailwind |
| Selected-photo chips (bottom bar, ≥768px; 56px square thumbs, square corners, 8px apart) | Select / deselect | Pop in / out, and the others shift over | `opacity 0 → 1`, `scale 0.6 → 1`. Exit reverses it. `layout`, framer default | framer-motion |
| Selected-photo chip ("View photo N") | Click / tap | Opens the photo in the Builder lightbox (the same preview as the grid, ← / → to browse, "Selected" there deselects it). Hover fades the thumb to 85% | Lightbox: see above; hover Tailwind default | Radix Dialog + framer-motion |
| ✕ on a selected-photo chip ("Remove photo") | Click / tap | Always visible in the thumb's top-right corner (4px in): `IconButton variant="photo"` `xs` (24px, 14px icon: `static-white-90` fill with a blur, `type-0` icon). Removes the photo from the selection; its chip pops out | Chip exit as above | framer-motion |

### Step 2: Crop

| Element | Trigger | Animation | Values | Library |
|---|---|---|---|---|
| Crop stage | Drag, pinch, wheel; photo change | See [CropEditor](#cropeditor-srccomponentscropeditorjsx) | n/a | framer-motion + pointer events |
| Film-strip thumbs ("Crop photo N", `aria-current` on the current one) | Current / hover | Current: `ring-2 ring-offset-2`. Others `opacity 70%`, hover `100%` | Tailwind default | Tailwind |
| ‹ / › on the crop stage | Tap | `IconButton variant="outline"` `lg` (40px), "Previous photo" / "Next photo"; disabled at the ends | Tailwind default | Tailwind |
| ← / → keys (anywhere on the Crop step) | Keydown | Move to the previous / next photo, the same as ‹ / ›; nothing happens at the ends. Ignored with a modifier held, while typing in a field, and while focus is on a control that uses arrows itself (zoom `Slider`, orientation `Tabs`, radios, menus, dialogs) | n/a | `window` keydown in `CropStep` |
| Film strip scroll | Current photo changes | The strip scrolls sideways just enough to show the current thumb (12px margin); the page does not scroll | `scrollBy`, `behavior: 'smooth'` | Browser native |
| Print options panel ("Switch" / "Cancel", a `secondary` Button: `sm`, `xl` on phones) | Open / close | Expands | `height 0 → auto`, `opacity 0 → 1`, `0.4s`, `ease`. `initial={false}` | framer-motion |
| Apply buttons | A draft option changes | The side panel scrolls to keep them visible | `scrollIntoView({ block: 'nearest', behavior: 'smooth' })` | Browser native |
| Orientation (`Tabs variant="fill"`, Portrait / Landscape) | Tap | The white thumb slides to it and the crop resets. 36px options, 40px on phones | Thumb `layoutId`, `0.35s`, `ease` | framer-motion |
| Zoom (`Slider`) | Drag, arrow keys, or the − / + magnifiers | The crop zooms live (100–300%); − / + nudge by 10% and disable at the ends. On phones it is `Slider size="xl"`: the whole 40px row takes a tap and − / + are 40px | Thumb `150ms` | CSS |
| Reset / Remove photo | Tap | `Button` `md`; `xl` (40px) on phones | n/a | Tailwind |

### Step 3: Review

| Element | Trigger | Animation | Values | Library |
|---|---|---|---|---|
| Item cards | Step appears | Staggered fade up | `opacity 0 → 1`, `y 16 → 0`, `0.6s`, `ease`, delay `si × 0.08s` | framer-motion |
| "Edit crops" (ghost `Button` `sm`, `xl` on phones) | Click | Jumps back to step 2 at that item, using the step slide above | n/a | framer-motion |
| Digital Download build | Steps | The Crop step is skipped: the top bar shows Photos → Review, the Photos button reads "Review" with "N photos → N high-res files", Review shows plain thumbnails (no "Edit crops") and a download note, and editing a cart line starts on Photos | Same step slide | framer-motion |

---

## Cart (`/cart`): [src/pages/Cart.jsx](src/pages/Cart.jsx)

| Element | Trigger | Animation | Values | Library |
|---|---|---|---|---|
| Title | In view | [SplitText](#splittext-srccomponentsuiindexjsx) | n/a | framer-motion |
| Cart line | Added (for example by Duplicate) | Fade up | `opacity 0 → 1`, `y 16 → 0`, `0.5s`, `ease`. `initial={false}` on the list | framer-motion |
| Cart line | Removed | Slides left and fades | `opacity → 0`, `x → -40`, `0.3s` (the exit sets its own duration) | framer-motion |
| Cart line | Neighbour added or removed | Moves to its new position | `layout` | framer-motion |
| Quantity (`Stepper`, printed per-photo lines) | Tap − / +, type, ↑ / ↓ | Each image is its own line; the stepper sets its copies (1–20), next to "$X each". Price, "N items" and the summary update at once. Adding the same image again (same product, options and crop) from the Builder or Quick buy raises this count instead of adding a line. `sm` (38px); `xl` (48px) on phones. Replaces the "Qty N · N photos" text and photo strip on these lines | Colour, Tailwind default | Tailwind |
| Edit / Duplicate / Remove | Hover | Duplicate shows on set, album and package lines only (per-photo lines use the quantity stepper). Edit and Duplicate: ghost [Button](#button-srccomponentsuibuttonjsx). Remove: `negative-outline` Button (red text and edge, `surface-1 → destructive-bg` on hover). `md` (32px); `xl` (40px) on phones | Tailwind `duration-300` | Tailwind |
| Digital lines | n/a | One line per file, no quantity stepper. "Edit photos" instead of Edit, no Duplicate; "Original resolution · No watermark · Instant download". With only files in the cart, shipping reads "Instant download" and the drawer note "Taxes calculated at checkout. Downloads unlock as soon as you pay." | n/a | n/a |
| Discount code (`PromoField`) | Apply or Enter | A valid code (any case) swaps the `Field` for a "{CODE} · N% off" row; anything else shows "That code isn’t valid" as the field's error, which clears as soon as you type. ✕ (`IconButton`, "Remove code", 32px, 40px on phones) takes the code off and brings the field back | n/a | n/a |
| Promo code, totals, empty state | n/a | No animation | n/a | n/a |
| Phones: bottom CTA | Page load, under 640px | **Checkout** sits in a fixed `BottomCTA` instead of in the Summary card. The empty cart puts **Shop products** (primary, on top) and **See packages** in the bar | `0.45s`, `ease` | BottomCTA |

---

## Checkout (`/checkout`): [src/pages/Checkout.jsx](src/pages/Checkout.jsx), [CheckoutShell.jsx](src/components/CheckoutShell.jsx)

| Element | Trigger | Animation | Values | Library |
|---|---|---|---|---|
| Form column (shared with Payment) | Page load | Fade up | `opacity 0 → 1`, `y 14 → 0`, `0.6s`, `ease` | framer-motion |
| Text fields | Focus | See [Field](#field-text-input-srccomponentsuiindexjsx) | n/a | Tailwind |
| Delivery method (`ChoiceCard`s in a `ChoiceGroup` "Delivery method", radio at the start, price as `aside`) | Hover / select / ←→↑↓ | Selected: `edge-0` border on `surface-2`, the `Radio` dot pops in. Arrow keys move and pick | Radio dot `scale 0 → 1`, `0.2s`, `ease` | framer-motion |
| "Fill demo details" | Tap | Fills the form with demo details. Ghost `Button` `sm`; `xl` (40px) on phones | n/a | n/a |
| Steps (Cart › Details › Payment, `nav` "Checkout steps") | Tap an earlier step | Goes back to it; the current step is bold with `aria-current="step"`. In the header from 640px; on phones a 48px row of its own under the header, with 40px tall links, so Cart and Details stay reachable | n/a | n/a |
| "Continue to payment" | Hover / press | [Button](#button-srccomponentsuibuttonjsx) with the `slide` arrow | n/a | Tailwind |
| Phones: bottom CTA | Page load, under 640px | **Continue to payment** sits in a fixed `BottomCTA`; it submits the form (`form="checkout-form"`), so validation and errors work as on desktop | `0.45s`, `ease` | BottomCTA |
| Files-only cart | Page load | Only Email (full row) and First / Last name, with "Nothing to ship: your downloads unlock…"; no address or delivery method. Continue checks just those three | n/a | n/a |

## Payment (`/payment`): [src/pages/Payment.jsx](src/pages/Payment.jsx)

| Element | Trigger | Animation | Values | Library |
|---|---|---|---|---|
| Form column | Page load | Same fade up as Checkout (`CheckoutShell`) | n/a | framer-motion |
| Payment method cards (Pay online / Pay offline) | Click | Selects the card (`role="radio"`): dark border, `surface-2` fill, icon switches to its filled weight, the `Radio` dot pops in. The main button reads **Pay online · $X** (with a lock) or **Place order · $X**, and the note below changes ("Your photographer will share how to pay…" for offline) | Radio dot `scale 0 → 1`, `0.2s`, `ease` | framer-motion |
| "Pay online" / "Place order" | Click | Empties the cart, scrolls to the top and shows the **order confirmation** (`OrderConfirmation`, no order summary column): "Thank you for your order!", the client's details and a receipt card ("Order confirmed" online, "Order placed" offline, order number, date, items, Price summary). Online files are recorded as bought for the gallery first; offline nothing unlocks. A files-only Payment shows Contact and "Instant download in your gallery" | Page fades up (`CheckoutShell`); check circle `scale 0.4 → 1`, `opacity 0 → 1`, `0.35s`, `ease` | framer-motion |
| Phones: bottom CTA | Page load, under 640px | **Pay online · $X** / **Place order · $X** sits in a fixed `BottomCTA`; the explanatory note stays under the method cards. On the order confirmation the actions ("Continue to gallery", "Download N photos") move to the bar too, primary on top | `0.45s`, `ease` | BottomCTA |
| "Price summary" (confirmation card) | Click | Collapses or expands the totals (subtotal, discount, shipping or delivery, tax, total, savings). Open by default | Height and opacity `0 ↔ auto`, `0.3s`, `ease`; caret turns 180°, `0.3s` | framer-motion, Tailwind |
| "Continue to gallery" / "Download in your gallery" | Click | Goes to the gallery the client came from | Button arrow `slide` interaction on hover | Tailwind |
| "Download photo / N photos" | Click | Shown after paying online for 1–10 photos bought one by one (not the whole gallery). Saves the files | n/a | n/a |

---

## Gaps and inconsistencies

These are observations, not changes. They are useful when tidying up motion.

1. **No reduced-motion support.** Nothing checks `prefers-reduced-motion`: there is no `MotionConfig reducedMotion="user"`, no `useReducedMotion`, and no `motion-safe:` classes. The parallax, the 1.6s cover zoom and the 40s marquee would be the first to tone down.
2. **Hover timing differs from DesignSystem.md.** That doc says 0.3s for hover changes. Most hovers use bare `transition`, which is Tailwind's 150ms. Only `Button` and a few tiles use `duration-300`.
3. **`ease` is redeclared in about 15 files.** A single export (for example from `src/lib/utils.js`) would keep it in one place.
4. **Two different lightboxes.** The gallery loupe slides horizontally (`0.25s`, `easeOut`, swipe support). The Builder lightbox crossfades with a scale (`0.3s`, no swipe) and has no overlay animation.
5. **Some animations use framer defaults.** The cart and Quick buy overlays, the bottom-bar photo chips and the Accordion plus icon set no `transition`. They use framer's spring/tween defaults instead of the shared `ease`.
6. **The Home hero image 3** has both an entrance `y` (`40 → 0`) and a scroll-linked `y` (`0 → -200px`) on the same element.
7. **Portfolio hover scrub is mouse-only.** Touch visitors see only the cover, and there is no keyboard equivalent.
8. **Portfolio photos don't fade in.** Gallery tiles fade in over `500ms` when loaded; portfolio covers and gallery-page photos appear abruptly over the grey placeholder.
9. **Two toggle styles.** The portfolio grid/list toggle jumps between options, while fill `Tabs` (DownloadPane's Size, the editors' segmented settings) slide a thumb with `layoutId`.
10. **Portfolio header is always visible.** The store header hides on scroll down; the portfolio header stays put, and the work toolbar stacks under it, so about 170px of the viewport is chrome while browsing work on mobile (120px on desktop).
11. **Cover editor collection chips don't slide.** They switch instantly, while the editor's tab bar and segmented controls slide a pill with `layoutId`.
12. **Footer changes don't animate.** Switching footer templates or backgrounds swaps the layout instantly, while the cover's text block glides between positions. Adding or removing a social profile has no motion either.
13. **The footer has no entrance motion.** The gallery grid and cover reveal on scroll; the footer simply appears.
14. **Collection headings don't animate.** Switching heading templates, fonts or spacing swaps instantly, and the headings have no scroll reveal, while the portfolio's section headings use `SplitText`.
15. **Delete and clear confirmations use `window.confirm`.** Deleting a set, clearing favourites and unhiding all use the browser's dialog, unlike every other dialog in the app (Radix, animated).
16. **Selection mode has no drag-select and no entry on tablets without a long press.** The Select button is only in the phone dock (below 640px), and touch tablets don't show the hover check.
17. **Hiding has no motion.** A hidden photo vanishes and the grid reflows instantly, where the selected-tile shrink and the lightbox slide are animated. A short fade or collapse would make the change easier to follow.
