# SizePrompt

The "Download photo" and "Download size" dialog: asks which size one photo downloads in, or changes the saved size, and turns into a "Buy for $X" flow when High res is sold.

| | |
|---|---|
| Source | `src/gallery/components/SizePrompt.jsx` (`export default SizePrompt`; inner `Body`, `Step`, `SizeCard`, `CheckRow`, `useIsPhone`) |
| Used in | `GalleryPage` (one instance, driven by `panel.kind === 'size'`). Opened by `downloadOne` from a tile or lightbox download (`mode: 'download'`) and by the download toast's **Change** (`mode: 'change'`). It is the only panel that opens over the lightbox |
| Built on | Radix Dialog (tablet / desktop), `BottomSheet` from `src/components/ui/Select.jsx` (phone), framer-motion, `Button`, `Allowance` from `DownloadPane.jsx`, [OrderSummary](./OrderSummary.md) and [GalleryOffer](./GalleryOffer.md) from `BuyDownloads.jsx`, `usePortfolio()` (photographer email), Phosphor `ArrowLeft`, `Check`, `X` |

## Anatomy

1. **Overlay**: `black/30` with a 2px blur (dialog) or `black/40` (sheet).
2. **Container**: a centred dialog card (tablet / desktop) or a bottom sheet with a drag handle (phone).
3. **Header**: title ("Download photo" or "Download size") and a ✕ button.
4. **Size step** (`step === 'size'`):
   1. Photo row: thumb and file name ("Download photo" only).
   2. Intro line ("Download size" only).
   3. Allowance card (download limit, free size picked).
   4. "Size" label.
   5. Size radio cards (`SizeCard`), each with an optional price tag.
   6. Order summary (one paid file, must buy).
   7. Whole-gallery offer (`GalleryOffer`).
   8. Checkbox row: "Remember my choice" or "Also download this photo again in {size}" (`CheckRow`).
   9. Personal-use checkbox row and the commercial-use line (when asked).
   10. Footer: ghost Cancel + primary action.
5. **High res step** (`step === 'files'`, several paid files):
   1. Sub-header: ← button, "High res" and a hint line.
   2. One radio card per paid file.
   3. Whole-gallery offer.
   4. Footer: ghost Back + primary action.

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `prompt` | `{ mode, photo, size, remember? }` or `null` | | Open while set. `mode` is `'download'` or `'change'`; `size` is the size to start on; `remember` pre-ticks "Remember my choice". |
| `sizes` | `[{ id, label, hint, price?, version? }]` | | The sizes the photographer offers (`dl.rules.sizes`). |
| `dl` | `useDownloads()` result | | Rules, allowance (`used`, `left`, `isNew`), ownership (`owns`, `ownsSize`, `ownsAll`, `isPaid`) and `quote`. |
| `photographer` | string | | Name for the allowance card and "Contact {photographer}". |
| `termsAgreed` | boolean | `true` | `false` adds the personal-use checkbox in "Download photo" (read once when the prompt opens). |
| `galleryPhotos` | photo[] | `[]` | Every photo in the gallery, for the whole-gallery price. |
| `onBuy` | `(photo, sizeId) => void` | | "Buy for $X". `GalleryPage` opens [QuickBuy](./QuickBuy.md) on Digital Download in that version. |
| `onBuyGallery` | `(sizeId) => void` | | The whole-gallery offer, called with `file:{version}`. `GalleryPage` opens the Download pane on Whole gallery. Leave it out to hide the offer. |
| `onClose` | `() => void` | | ✕, Esc, the overlay, Cancel, and sheet drag-down. |
| `onDone` | `(sizeId, flag) => void` | | Download mode: `(size, remember)`. Change mode: `(size or null for Ask every time, alsoDownload)`. |

`Body` is keyed on `mode:photo.id`, so reopening resets every choice.

## Variants

| Variant | Trigger | Body | Primary button | Use for |
|---|---|---|---|---|
| Download photo | `mode: 'download'` | Photo row, optional allowance card, size cards, "Remember my choice" | "Download", or "Buy for $X" (`tabular-nums`) for a paid size this photo doesn't own | First single download when no size is saved, or when the visitor must buy, is out of free downloads or hasn't agreed to personal use |
| Download size | `mode: 'change'` | Intro line, size cards plus "Ask every time", "Also download this photo again in {size}" with a 36px thumb | "Save", or "Save and download" when the box is ticked | Changing the saved size from the toast. Downloads nothing unless asked |
| High res step | Tap the shared "High res" card (several paid files) | ← sub-header, one card per file, whole-gallery offer | "Buy for $X" / "Download"; "Done" in change mode or while the personal-use box is unticked | Picking a file version in the same dialog without making it taller |

When High res is not sold (`dl.rules.paid` unset), cards have no price tags and there is no High res step, order summary or offer.

### Size cards per case

| Case | Cards |
|---|---|
| No paid sizes | One card per `sizes` entry (plus "Ask every time" in change mode). |
| One paid file | Web size ("Free") and that file ("$15" or "Yours"). The order summary and offer sit under the cards. |
| Several paid files | Web size and one shared **High res** card, in place of the first paid file. Its hint is "Best for printing. Choose from N file sizes." or, once a file is picked, "{file} · tap to change". |

## Sizes

Fixed size; one row.

| Scale | Prop value | Width | Padding | Radius |
|---|---|---|---|---|
| M (only) | — | Dialog `w-full max-w-[400px]`; sheet full width, up to 85vh tall | Dialog 20px (`p-5`); sheet 16px sides (`px-4`), 24px + safe area at the bottom | Dialog `rounded-2xl` (16px); sheet `rounded-t-2xl` |

Inner parts:

| Part | Height | Padding (x / y) | Gap | Type token | Icon / control | Radius |
|---|---|---|---|---|---|---|
| `SizeCard` | About 62px (20px label + 16px hint + 24px padding + 2px border) | 14px / 12px (`px-3.5 py-3`) | 12px (`gap-3`) | Label `14-M` (14/20, 500), hint `12-R` (12/16, 400) | 20px radio, 10px dot | `rounded-xl` (12px) |
| Price tag | 16px (12px line + 4px padding) | 8px / 2px (`px-2 py-0.5`) | 8px from the label | `11-SB` (11/12, 600, +0.5% tracking) | — | `rounded-full` |
| `CheckRow` | About 52px (36px text + 16px padding) | 8px / 8px (`px-2 py-2`) | 12px | Label `14-M`, hint `12-R` | 20px box, 12px check; optional 36px thumb | `rounded-xl` |
| Back (High res step) | 32px (`h-8 w-8`) | — | 12px to the title | — | `ArrowLeft` 14px | `rounded-full` |
| Close (dialog) | 36px (`h-9 w-9`) | — | — | — | `X` 16px | `rounded-full` |
| Footer buttons | 40px (`Button size="md"`) | 20px x | 8px (`gap-2`) | `14-M` | — | `rounded-full` |

## States

### SizeCard (radio)

| State | Trigger | Background | Text | Border / ring | Other |
|---|---|---|---|---|---|
| Default | | transparent | Label `type-0` (#181818), hint `type-2` (#71717a) | 1px `border` (#ebebeb); radio ring `type-3` (#919191) | |
| Hover | Pointer over | `surface-2` (#f6f6f6) | | | |
| Focus-visible | Keyboard | | | 2px `ring` (#181818), no outline | |
| Selected (`aria-checked`) | Tap, or the starting size | `surface-2` | | Border `type-0`; radio ring `type-0` with a 10px `type-0` dot | Dot pops in |
| Disabled | Out of free downloads (`freeOut`) on Web size | | Hint replaced by "You’ve used all your free downloads." | | 50% opacity, no pointer events |
| High res, picked | Several paid files, a paid size chosen | `surface-2` | Hint "{file} · tap to change"; tag shows that file's price | `type-0` | |

### Price tag (on a SizeCard)

| Tone | When | Background | Text | Ring |
|---|---|---|---|---|
| Free (no tone) | Size has no price or price 0 | `surface-1` (#ffffff) | `type-1` (#474747) | 1px `border` |
| `paid` | A paid size this photo doesn't own; or "from $X" on the High res card | `type-0` | `surface-1` | none |
| `owned` | `dl.ownsSize(photo, size)`; or the High res card when any file is owned | `success-bg` (#ecfdf3) | `success` (#15803d) | none |
| None | High res not sold, or the "Ask every time" card | Not rendered | | |

### CheckRow (checkbox)

| State | Trigger | Row | Box |
|---|---|---|---|
| Default | | transparent | 1px `type-3` border on `surface-1` |
| Hover | Pointer over | `surface-2` | |
| Focus-visible | Keyboard | 2px `ring` | |
| Checked (`aria-checked`) | Tap | | `type-0` fill and border, 12px bold `Check` in `surface-1`, pops in |
| Hidden | Change mode on "Ask every time", or a size the photo must buy | Row not rendered | |

### Primary button

| State | Trigger | Label |
|---|---|---|
| Download | Free size, or a paid size this photo owns | "Download" |
| Buy | Paid size not owned (`mustBuy`), download mode | "Buy for {$quote.total}" |
| Disabled | Personal-use box shown and unticked (`needsAgree`) | "Download", at 40% opacity (`Button` disabled) |
| Done (High res step) | Change mode, or `needsAgree` | "Done" (returns to the first step) |
| Save | Change mode | "Save", or "Save and download" when "Also download…" is ticked and the size isn't Ask every time |

### Other parts

| Part | State | What changes |
|---|---|---|
| Allowance card | Shown | Download limit set and the picked size is free (hidden while a paid size is picked). Note: "This photo uses 1 download, leaving N." or "You’ve downloaded this photo before, so it’s free." |
| Order summary | Shown | Size step only, one paid file, download mode, `mustBuy`. 12px above (`mt-3`). |
| Whole-gallery offer | Shown | Download mode, High res sold, photo not owned, gallery not fully owned, `onBuyGallery` passed, and the quote has a gallery price that isn't already the order. Size step only with one paid file; High res step otherwise. |
| Personal-use row | Shown | `termsAgreed` false at open, download mode, and not `mustBuy`. |
| Commercial-use line | With an email | "Contact {photographer}" is a `mailto:` link, `type-0`, underlined (2px offset). Without an email it's plain text with a full stop. |

### Not handled

| State | |
|---|---|
| Loading | None. Downloads start after the dialog closes. |
| Error | None. |
| Empty | None. `sizes` is assumed to have at least one entry. |

## Spacing and layout

### Container

- Dialog overlay: `fixed inset-0 z-[70]`, above the lightbox. Positioner: `fixed inset-0 z-[70] grid place-items-center p-4` (16px margin on small tablets), `pointer-events-none` so only the card takes clicks.
- Dialog card: `w-full max-w-[400px] rounded-2xl bg-surface-1 p-5 shadow-2xl`.
- Dialog header: `mb-4` (16px), `flex items-center gap-2` (8px); title `16-SB` (16/20, 600) `type-0`; ✕ 36px `surface-2`, `#ececec` on hover.
- Sheet (`BottomSheet`): `fixed inset-0 z-[80]`; sheet `max-h-[85vh] overflow-y-auto rounded-t-2xl surface-1 px-4`, bottom padding `calc(24px + env(safe-area-inset-bottom))`, shadow `0 -20px 50px -20px rgba(0,0,0,.25)`. Handle 40×4 `bg-border` pill, 12px top / 8px bottom padding. Header `mb-3`: `16-SB` title and a 32px `type-2` ✕ (`surface-2` on hover).

### Size step

- Photo row: `flex items-center gap-3`. Thumb 44px tall (`h-11`), width from the photo's aspect ratio (`aspect-ratio: w / h`, 3 / 2 fallback), max 88px, square corners, `surface-2` behind it. Name `14-M` `type-0`, truncated.
- Intro (change mode): `13-R` (13/16, 400) `type-2`.
- Allowance card: 16px above (`mt-4`). See `Allowance` in `DownloadPane.jsx`: `rounded-xl surface-2 p-4`, `14-SB` title, 6px `type-0` bar on `surface-1`, `12-R-P` `type-2` note.
- "Size" label: `11-SB` uppercase `type-2`, 8px below (`mb-2`); 20px above in download mode (`mt-5`), 16px in change mode (`mt-4`).
- Cards: `role="radiogroup"`, 8px apart (`space-y-2`).
- `CheckRow`: 12px above (`mt-3`), bleeds 8px each side (`-mx-2`, `w-[calc(100%+16px)]`) so its hover fill lines up with the cards. Box 2px below the top (`mt-0.5`), `rounded-sm` (8px). Hint truncates to one line. Thumb 36px, `rounded-md` (10px), `surface-2`.
- Commercial-use line: 4px above (`mt-1`), indented 32px (`pl-8`) to line up with the checkbox label, `12-R` `type-2`.
- Footer: 20px above (`mt-5`), `flex justify-end gap-2` (8px).

### High res step

- Sub-header: `flex items-center gap-3`; 32px ← circle (`surface-2`, `#ececec` hover); "High res" `14-M` `type-0` over a `12-R` `type-2` line.
- Cards: 16px below (`mt-4`), `role="radiogroup"` (`aria-label="File size"`), `space-y-2`. Each card's hint is the version's note (for example "No watermark"), one short line, so the step stays about as tall as the first.
- Offer, then the footer, as in the size step.

## Responsive behaviour

| Width | Behaviour |
|---|---|
| Phone (< 640) | `useIsPhone()` (`(max-width: 639px)`) swaps the dialog for the shared `BottomSheet`, as CLAUDE.md phone rule 3 asks. The sheet slides up, closes on backdrop tap, Esc or a drag down (more than 80px or 500px/s). Footer buttons share one row at equal width (`max-sm:flex-1`), Cancel / Back left and the primary right. They don't stack (see Known gaps). The sheet's footer is the end of its content, not a fixed bar; the sheet itself is pinned to the bottom of the screen. |
| Tablet (640–1023) | Centred dialog, max 400px, 16px from the screen edges. Footer buttons right-aligned at auto width. |
| Desktop (≥ 1024) | Same as tablet. |

## Motion

All eased transitions use the app curve `ease = [0.22, 1, 0.36, 1]`.

| What moves | Property | Duration | Easing | Trigger |
|---|---|---|---|---|
| Dialog overlay | opacity 0 → 1 → 0 | 0.25s | framer default (no `ease`) | Open / close |
| Dialog card | enter `opacity 0, scale 0.96, y 8` → `1, 1, 0`; exit `opacity 0, scale 0.98, y 4` | 0.3s | `ease` | Open / close |
| Sheet backdrop | opacity | 0.25s | framer default | Open / close |
| Sheet | `y` 100% → 0 → 100% | 0.35s | `ease` | Open / close |
| Step (`Step`) | `opacity 0, x 12` → `opacity 1, x 0` | 0.25s | `ease` | Mount, and every switch between the size and High res steps (both directions slide in from the right; no exit animation) |
| Radio dot | `scale 0 → 1`, and back on exit | 0.2s | `ease` | Select / deselect |
| Check mark | `scale 0 → 1`, and back on exit | 0.2s | `ease` | Tick / untick |
| Cards, rows, close | colours (`transition`) | Tailwind default (150ms) | CSS default | Hover |

## Accessibility

- Tablet / desktop: Radix Dialog. Modal, focus trapped, Esc and overlay click close. `Dialog.Title` names it. `aria-describedby={undefined}`. `onOpenAutoFocus` is prevented, so focus doesn't jump to the first card on open; Tab moves into the dialog.
- Phone: `BottomSheet` is `role="dialog" aria-modal="true"` with `aria-label` set to the title, locks body scroll and closes on Esc. It doesn't trap focus.
- Size and file cards are `<button role="radio" aria-checked>` inside `role="radiogroup"` (`aria-label="Size"` / `"File size"`). Each card is a tab stop; arrow keys don't move between them. Disabled cards use `disabled`.
- Checkbox rows are `<button role="checkbox" aria-checked>`; the label and hint are inside the button, so they are its name.
- Close (`aria-label="Close"`) and the High res ← (`aria-label="Back"`) are icon-only and labelled.
- Focus-visible: cards, checkbox rows and the ← show a 2px `ring`; the dialog ✕ shows the browser default outline.
- Thumbs are `alt=""` and `draggable={false}`.
- "Contact {photographer}" is a real `mailto:` link.

## Content

| Where | Copy |
|---|---|
| Titles | "Download photo", "Download size" |
| Change intro | "For photos you download one at a time, from the gallery or a full-screen photo. Nothing downloads until you choose to." |
| Section label | "Size" |
| Ask every time card | "Ask every time" / "Choose a size each time you download a photo." |
| High res card | "High res"; hint "Best for printing. Choose from {N} file sizes." or "{file} · tap to change" |
| Price tags | "Free", "{$price}", "from {$min}", "Yours" |
| Disabled hint | "You’ve used all your free downloads." |
| Allowance notes | "This photo uses 1 download, leaving {N}.", "You’ve downloaded this photo before, so it’s free." |
| Remember | "Remember my choice" / "Don’t ask again in this gallery. You can change it any time." |
| Also download | "Also download this photo again in {size}" / "Uses 1 download", "Free · you’ve downloaded it before", or the file name (no limit) |
| Personal use | "I’ll use these photos for personal, non-commercial use only" / "We’ll remember this for your next downloads." / "Need them for commercial use? Contact {photographer}" |
| High res step | "High res" / "Choose a file size. Pay once, download any time." (change mode: "Choose a file size.") |
| Buttons | "Cancel", "Back", "Download", "Buy for {$total}", "Done", "Save", "Save and download" |

## Usage

- **Do:** open it through `GalleryPage`'s `openPanel({ kind: 'size', … })`. It's the one panel allowed over the lightbox.
- **Do:** pass `onBuyGallery` only where the Download pane can take over; leaving it out hides the whole-gallery offer.
- **Do:** keep the High res step's card hints to one short line so the dialog doesn't change height.
- **Don't:** use it for more than one photo. Multi-photo downloads go through the Download pane.
- **Don't:** take payment here. "Buy for $X" hands off to QuickBuy and the store checkout.

## Known gaps

- Footer buttons on phones share one row (`max-sm:flex-1`) instead of stacking full width with the primary on top (CLAUDE.md phone rule 1).
- Hard-coded hover colour `#ececec` on the dialog ✕ and the High res ←.
- The dialog overlay fade has a duration (0.25s) but no easing, so it uses framer's default curve.
- The dialog ✕ (36px, `surface-2`) and the sheet ✕ (32px, transparent, `type-2`) look different for the same action.
- Price tags use `11-SB`, a subheading token that DesignSystem.md says must be uppercase; the tags are not uppercased.
- The personal-use label wraps to two lines in `14-M` (a single-line token) instead of a paragraph token; the hint under it truncates to one line.
- Radio cards have no arrow-key navigation, and the phone sheet has no focus trap.
- The `Step` slide always enters from the right, even when going back, and has no exit animation.
