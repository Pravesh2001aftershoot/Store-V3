# SizePrompt

The "Download photo" and "Download size" dialog: asks which size one photo downloads in, or changes the saved size. Downloads are free: each size card shows the resolution the photographer picked.

| | |
|---|---|
| Source | `src/gallery/components/SizePrompt.jsx` (`export default SizePrompt`; inner `Body`, `Step`, `SizeCard`, `CheckRow`) |
| Used in | `GalleryPage` (one instance, driven by `panel.kind === 'size'`). Opened by `downloadOne` from a tile or lightbox download (`mode: 'download'`) and by the download toast's **Change** (`mode: 'change'`). It is the only panel that opens over the lightbox |
| Built on | The Foundations [Dialog](../primitives/Dialog.md) (`size="sm"`: a centred card, a bottom sheet with a drag handle on phones), framer-motion, `Button`, `Allowance` from `DownloadPane.jsx`, `usePortfolio()` (photographer email) |

## Anatomy

1. **Overlay**: `scrim-35` with a 2px blur (dialog) or `scrim-40` (sheet).
2. **Container**: a centred dialog card (tablet / desktop) or a bottom sheet with a drag handle (phone).
3. **Header**: title ("Download photo" or "Download size") and a ✕ button.
4. **Body** (one step):
   1. Photo row: thumb and file name ("Download photo" only).
   2. Intro line ("Download size" only).
   3. Allowance card (download limit, "Download photo" only).
   4. "Size" label.
   5. Size cards (`SizeCard`, a [ChoiceCard](../primitives/ChoiceCard.md) in a `ChoiceGroup`): the size's label over its resolution hint. No price tags.
   6. Checkbox row: "Remember my choice" or "Also download this photo again in {size}" (`CheckRow`).
   7. Personal-use checkbox row and the commercial-use line (when asked).
   8. Footer: ghost Cancel + primary action.

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `prompt` | `{ mode, photo, size, remember? }` or `null` | | Open while set. `mode` is `'download'` or `'change'`; `size` is the size to start on; `remember` pre-ticks "Remember my choice". |
| `sizes` | `[{ id, label, hint, edge }]` | | The sizes the photographer offers (`dl.rules.sizes`): Web size and/or High res, `hint` built from the photographer's resolution ("2,048px long edge. Good for phones, screens and sharing.", "3,200px long edge. Sharp enough to print.", "Full resolution, as delivered. Best for printing."). |
| `dl` | `useDownloads()` result | | Rules (`limit`) and allowance (`used`, `left`, `isNew`). |
| `photographer` | string | | Name for the allowance card and "Contact {photographer}". |
| `termsAgreed` | boolean | `true` | `false` adds the personal-use checkbox in "Download photo" (read once when the prompt opens). |
| `onClose` | `() => void` | | ✕, Esc, the overlay, Cancel, and sheet drag-down. |
| `onDone` | `(sizeId, flag) => void` | | Download mode: `(size, remember)`. Change mode: `(size or null for Ask every time, alsoDownload)`. |

`Body` is keyed on `mode:photo.id`, so reopening resets every choice.

## Variants

| Variant | Trigger | Body | Primary button | Use for |
|---|---|---|---|---|
| Download photo | `mode: 'download'` | Photo row, optional allowance card, size cards, "Remember my choice" | "Download" | First single download when no size is saved, or while the visitor hasn't agreed to personal use |
| Download size | `mode: 'change'` | Intro line, size cards plus "Ask every time", "Also download this photo again in {size}" with a 36px thumb | "Save", or "Save and download" when the box is ticked | Changing the saved size from the toast. Downloads nothing unless asked |
Cards: one per `sizes` entry (Web size, High res), plus "Ask every time" in change mode. Stories: "Download photo" (defaults: 2,048px and Original resolution) and "Download photo, picked resolutions" (1,200px and 3,200px).

## Sizes

Fixed size; one row.

| Scale | Prop value | Width | Padding | Radius |
|---|---|---|---|---|
| M (only) | — | Dialog 400px (the screen less 32px at most); sheet full width, up to 92% tall | 20px sides; header 20px top (sheet: under the handle), body 12px top and 20px bottom; safe area under the sheet |

Inner parts:

| Part | Height | Padding (x / y) | Gap | Type token | Icon / control | Radius |
|---|---|---|---|---|---|---|
| `SizeCard` | About 62px (20px label + 16px hint + 24px padding + 2px border) | 14px / 12px (`px-3.5 py-3`) | 12px (`gap-3`) | Label `14-M` (14/20, 500), hint `12-R` (12/16, 400) | 20px radio, 10px dot | `rounded-xl` (12px) |
| `CheckRow` (`ChoiceCard control="checkbox" variant="row"`, `md`) | About 60px (36px text + 24px padding) | 14px / 12px | 12px | Label `14-M`, hint `12-R` | 20px box at the start, 12px check; optional 36px thumb as `aside` | `rounded-xl` |
| Close (dialog) | 36px (`h-9 w-9`) | — | — | — | `X` 16px | `rounded-full` |
| Footer buttons | 40px (`Button size="xl"`) | 20px x | 8px (`gap-2`) | `14-M` | — | `rounded-full` |

## States

### SizeCard (radio)

| State | Trigger | Background | Text | Border / ring | Other |
|---|---|---|---|---|---|
| Default | | transparent | Label `type-0` (#181818), hint `type-2` (#71717a) | 1px `border` (#e4e4e7); radio ring `type-3` (#919191) | |
| Hover | Pointer over | `surface-2` (#f6f6f6) | | | |
| Focus-visible | Keyboard | | | 2px `ring` (#181818), no outline | |
| Selected (`aria-checked`) | Tap, or the starting size | `surface-2` | | Border `type-0`; radio ring `type-0` with a 10px `type-0` dot | Dot pops in |
### CheckRow (checkbox)

| State | Trigger | Row | Box |
|---|---|---|---|
| Default | | transparent | `Checkbox` box: 0.5px edge on `surface-1` |
| Hover | Pointer over | `surface-2` | |
| Focus-visible | Keyboard | 2px `edge-focus` ring | |
| Checked (`aria-checked`) | Tap | `surface-2` (`row` selected fill) | `type-0` fill and border, 12px bold `Check` in `surface-1`, pops in |
| Hidden | Change mode on "Ask every time" | Row not rendered | |

### Primary button

| State | Trigger | Label |
|---|---|---|
| Download | Download mode | "Download" |
| Disabled | Personal-use box shown and unticked (`needsAgree`) | "Download", at 40% opacity (`Button` disabled) |
| Save | Change mode | "Save", or "Save and download" when "Also download…" is ticked and the size isn't Ask every time |

### Other parts

| Part | State | What changes |
|---|---|---|
| Allowance card | Shown | Download limit set, download mode. Every size counts the same. Note: "This photo uses 1 download, leaving N." or "You’ve downloaded this photo before, so it’s free." |
| Personal-use row | Shown | `termsAgreed` false at open, download mode. |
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
- Dialog card: the `Dialog` `sm` card (400px, `rounded-2xl`, `--ui--surface-dialog`).
- Dialog header: `mb-4` (16px), `flex items-center gap-2` (8px); title `16-SB` (16/20, 600) `type-0`; ✕ 36px `surface-2`, `surface-3` on hover.
- Sheet (phones): the `Dialog` sheet: `rounded-t-3xl`, up to 92% tall, a 40 × 4px handle (drag down to close), safe-area padding.

### Body

- Photo row: `flex items-center gap-3`. Thumb 44px tall (`h-11`), width from the photo's aspect ratio (`aspect-ratio: w / h`, 3 / 2 fallback), max 88px, square corners, `surface-2` behind it. Name `14-M` `type-0`, truncated.
- Intro (change mode): `13-R` (13/16, 400) `type-2`.
- Allowance card: 16px above (`mt-4`). See `Allowance` in `DownloadPane.jsx`: `rounded-xl surface-2 p-4`, `14-SB` title, 6px `type-0` bar on `surface-1`, `12-R-P` `type-2` note.
- "Size" label: `11-SB` uppercase `type-2`, 8px below (`mb-2`); 20px above in download mode (`mt-5`), 16px in change mode (`mt-4`).
- Cards: `role="radiogroup"`, 8px apart (`space-y-2`).
- `CheckRow`: a Foundations `ChoiceCard` (`control="checkbox" variant="row" indicator="start"`). 12px above (`mt-3`), bleeds 14px each side (`-mx-3.5`, `w-[calc(100%+28px)]`) so its text lines up with the cards'. Hint truncates to one line. Thumb 36px, `rounded-md`, `surface-2`, in the `aside`.
- Commercial-use line: 4px above (`mt-1`), indented 32px (`pl-8`) to line up with the checkbox label, `12-R` `type-2`.
- Footer: 20px above (`mt-5`), `flex justify-end gap-2` (8px).

## Responsive behaviour

| Width | Behaviour |
|---|---|
| Phone (< 640) | The `Dialog` turns into a bottom sheet by itself: slides up (`0.4s`, app curve), drag the handle down to close. |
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
| Step (`Step`) | `opacity 0, x 12` → `opacity 1, x 0` | 0.25s | `ease` | Mount (no exit animation) |
| Radio dot | `scale 0 → 1`, and back on exit | 0.2s | `ease` | Select / deselect |
| Check mark | `scale 0 → 1`, and back on exit | 0.2s | `ease` | Tick / untick |
| Cards, rows, close | colours (`transition`) | Tailwind default (150ms) | CSS default | Hover |

## Accessibility

- `Dialog` (Radix) at every width: modal, focus trapped, Esc, ✕ and backdrop close; on phones the handle drag closes too. The title names it. Focus goes to the dialog itself on open (`initialFocus={false}`), not ✕.
- Size cards are `<button role="radio" aria-checked>` inside `role="radiogroup"` (`aria-label="Size"`). Each card is a tab stop; arrow keys don't move between them.
- Checkbox rows are `ChoiceCard control="checkbox"`: `<button role="checkbox" aria-checked>`; the label and hint are inside the button, so they are its name.
- Close (`aria-label="Close"`) is icon-only and labelled.
- Focus-visible: cards, checkbox rows and the dialog ✕ (`IconButton`) show a 2px `ring`.
- Thumbs are `alt=""` and `draggable={false}`.
- "Contact {photographer}" is a real `mailto:` link.

## Content

| Where | Copy |
|---|---|
| Titles | "Download photo", "Download size" |
| Change intro | "For photos you download one at a time, from the gallery or a full-screen photo. Nothing downloads until you choose to." |
| Section label | "Size" |
| Ask every time card | "Ask every time" / "Choose a size each time you download a photo." |
| Size cards | "Web size" / "{edge}px long edge[, watermarked]. Good for phones, screens and sharing."; "High res" / "{edge}px long edge. Sharp enough to print." or "Full resolution, as delivered. Best for printing." ({edge} is 1,200 / 1,600 / 2,048 for Web size, 3,200 / 4,000 for High res) |
| Allowance notes | "This photo uses 1 download, leaving {N}.", "You’ve downloaded this photo before, so it’s free." |
| Remember | "Remember my choice" / "Don’t ask again in this gallery. You can change it any time." |
| Also download | "Also download this photo again in {size}" / "Uses 1 download", "Free · you’ve downloaded it before", or the file name (no limit) |
| Personal use | "I’ll use these photos for personal, non-commercial use only" / "We’ll remember this for your next downloads." / "Need them for commercial use? Contact {photographer}" |
| Buttons | "Cancel", "Download", "Save", "Save and download" |

## Usage

- **Do:** open it through `GalleryPage`'s `openPanel({ kind: 'size', … })`. It's the one panel allowed over the lightbox.
- **Do:** pass the sizes from `dl.rules.sizes`, so each card's hint is the photographer's resolution.
- **Don't:** use it for more than one photo. Multi-photo downloads go through the Download pane.
- **Don't:** add prices or a buy step. Downloads are free; digital files are sold through [QuickBuy](./QuickBuy.md) and the store.

## Known gaps

- Footer buttons on phones share one row (`max-sm:flex-1`) instead of stacking full width with the primary on top (CLAUDE.md phone rule 1).
- The dialog overlay fade has a duration (0.25s) but no easing, so it uses framer's default curve.
- The dialog ✕ (36px, `surface-2`) and the sheet ✕ (32px, transparent, `type-2`) look different for the same action.
- The personal-use label wraps to two lines in `14-M` (a single-line token) instead of a paragraph token; the hint under it truncates to one line.
- The phone sheet has no focus trap.
- The body sits in a `Step` wrapper with a slide, though there's only one step, so it only animates on mount.
