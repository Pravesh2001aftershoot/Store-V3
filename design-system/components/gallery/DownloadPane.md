# DownloadPane

The right-hand side panel where a gallery visitor downloads many photos at once: pick a size and what to download, then enter a PIN and wait for the zip. Downloads are free: each size shows the resolution the photographer picked.

| | |
|---|---|
| Source | `src/gallery/components/DownloadPane.jsx` (`export default function DownloadPane`; inner `Pane`, `PickStep`, `SingleSize`, `SourceRow`, `PickFooter`, `PinStep`, `PreparingStep`, `DoneStep`; also exports [`Allowance`](Allowance.md)) |
| Used in | `GalleryPage` (one instance). Opened from the `NavBar` Download button (on the current view: Favourites, People, a set, else Whole gallery), the `SelectionBar` Download ("Selected photos"), a tile or lightbox download that needs the PIN or is past the limit ("This photo") |
| Built on | The Foundations [Dialog](../primitives/Dialog.md) (`variant="panel"`: its own `DialogHeader` and a `DialogBody` that scrolls each step), framer-motion (`motion`, `AnimatePresence`, `layoutId`), [Button](../primitives/Button.md), [Allowance](Allowance.md), [Tabs](../primitives/Tabs.md), [ChoiceCard](../primitives/ChoiceCard.md), `downloadPhotos`, `fitAllowance`, Phosphor icons |

## Anatomy

1. **Overlay**: full-screen `scrim-35` scrim with a 2px backdrop blur.
2. **Pane**: a white column fixed to the right edge.
3. **Header**: back arrow (PIN step only), title, subtitle (pick step only), close circle.
4. **Body**: a scrolling area holding one step at a time:
   - **Pick**: Size pill and its resolution hint, Single photos pill, Allowance card (with a limit), the source checkbox list and its notes.
   - **PIN**: lock icon, title, line, 4-digit field, error line, Unlock button, footnote.
   - **Preparing**: zip icon, title, file name, progress bar, count line, Cancel.
   - **Done**: green check, title, file name, count line, downloads-left chip, Done and Download something else.
5. **Footer** (pick step only): over-the-limit note (optional), summary line, primary button.

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `open` | boolean | | Shows the pane. The inner state resets each time it opens (the `Pane` remounts). |
| `onClose` | `() => void` | | Called by Esc, ✕, an overlay tap and Done. |
| `sources` | `[{ id, label, group?, photos, empty? }]` | | The checkbox rows, in display order. `id: 'all'` is Whole gallery. `group` puts the row under a heading ("Your sets", "Collections"). `empty` replaces "No photos" on an empty row. |
| `initial` | string | | Source id ticked on open. Falls back to `'all'` when that source is missing or empty. |
| `initialSize` | size id | | Size to start on (`'web'` or `'high'`). Wins over `sizePref`. `GalleryPage` passes the panel's `size`, which nothing sets today. |
| `dl` | object | | The `useDownloads()` value: `rules` (`sizes` with each size's resolution `hint`, `limit`), `left`, `used`, `locked`, `isNew`, `record`, `unlock`. |
| `sizePref` | size id or `null` | | The saved size for single photos. Also the pane's starting size when allowed. `null` means Ask every time. |
| `onSizePref` | `(id \| null) => void` | | Called by the Single photos pill. |
| `gallery` | `{ title, photographer }` | | Used in the zip name and in PIN copy. |
| `hiddenCount` | number | | Above 0, adds "Photos you’ve hidden aren’t included." under the list. |
| `blockedSets` | string[] | `[]` | Names of the sets this visitor sees whose photos can't be downloaded (dashboard Settings → Sets → Set settings). Non-empty adds "Photos in {set} can’t be downloaded, so they aren’t included." ("Photos in N sets …" for 2+) as the first note under the list. `GalleryPage` also leaves those photos out of every source and doesn't list those collections; the pane itself filters nothing. |
| `onStarted` | `(sourceIds) => void` | | Runs once the files are on their way. `GalleryPage` uses it to end selection when "Selected photos" was downloaded. |

### Flow

`pick → pin → preparing → done`, `pick → preparing → done`, `pick → done` (one photo). Back from any step returns to `pick`. A one-photo job skips preparing and saves at once. Jobs of 10 photos or fewer (`REAL_FILES_MAX`) save real files; larger zips are simulated.

## Variants

The pane has one look. Its steps are the variants.

| Step | Header title | Icon circle | Background | Text | Actions |
|---|---|---|---|---|---|
| Pick | "Download" + subtitle | none | `surface-1` (#ffffff) | `type-0` (#181818) to `type-3` (#919191) | Footer button |
| PIN | "Download PIN" + back arrow | 56px `surface-2` (#f6f6f6), 24px `LockSimple` in `type-0` | `surface-1` | | `2xl` primary "Unlock and download" |
| Preparing | "Download" | 56px `surface-2`, 24px `FileZip` | `surface-1` | | Ghost `xl` Cancel |
| Done | "Download" | 56px `success` (#15803d), white 24px bold `Check` | `surface-1` | | `2xl` primary Done, ghost `xl` Download something else |

### Size tabs

Shown when the photographer allows more than one size; otherwise one line: the size label in `14-R` `type-1` and "· {hint}" in `12-R` `type-3`.

| Part | Spec |
|---|---|
| Label | "Size", `11-SB` uppercase `type-2`, 8px below (`mb-2`) |
| Tabs | The Foundations [Tabs](../primitives/Tabs.md) `variant="fill" size="sm" role="radiogroup"`: one tab per allowed size ("Web size", "High res"), equal columns on the `surface-2` track, the chosen one on the sliding `surface-1` thumb. No prices |
| Hint | 6px below (`mt-1.5`), `12-R type-3`, the chosen size's resolution: "{edge}px long edge[, watermarked]. Good for phones, screens and sharing." (Web size: 1,200 / 1,600 / 2,048px), "{edge}px long edge. Sharp enough to print." (High res: 3,200 / 4,000px) or "Full resolution, as delivered. Best for printing." (High res, original) |

### Single photos tabs (`SingleSize`)

20px below the size hint (`mt-5`). Label "Single photos" (`11-SB` uppercase `type-2`). The same `Tabs` fill as Size. Options: the allowed sizes, then "Ask every time". A `12-R type-3` line below says what a one-photo download does. Changing it calls `onSizePref` and downloads nothing.

### Source checkbox rows (`SourceRow`)

| Part | Spec |
|---|---|
| List | `role="group"` `aria-label="What to download"`; groups 20px apart (`space-y-5`); rows 2px apart (`space-y-0.5`), pulled out 14px each side (`-mx-3.5`) so the covers line up with the content |
| Group heading | `11-SB` uppercase `type-2`, 8px side padding, 6px below |
| Row | A Foundations `ChoiceCard` (`control="checkbox" variant="row"`, `md`): `role="checkbox"`, full width, `rounded-xl`, 14px / 12px padding, 12px gap; fills `surface-2` on hover and while ticked. Empty sources are `disabled` (50%). |
| Cover | 44px square (`h-11 w-11`), `rounded-lg` (12px), `surface-2`, first photo `object-cover`; a 20px `Images` icon in `type-3` when empty |
| Text | Name `14-M` (14/20, 500) `type-0`; under it `12-R tabular-nums type-2` "N photos" (or `empty`, or "No photos"), then `type-3` "· all downloaded before" / "· N downloaded before" |
| Checkbox | The card's indicator, at the end: the 20px `Checkbox` box. On: `type-0` fill and border, 12px bold `Check` |
| Notes | Under the list, `12-R type-3`, 4px apart: the overlap line and the hidden-photos line |

### Footer (`PickFooter`)

| Part | Spec |
|---|---|
| Container | `border-t`, 20px sides, 12px top, `12px + env(safe-area-inset-bottom)` bottom, 12px between rows |
| Over-the-limit note | Only when some new photos don't fit the allowance. `rounded-lg surface-2`, 12px / 10px padding, 8px gap, 16px `Info` in `type-2`, `12-R-P` (12/18, 400) `type-1` |
| Summary | `12-R type-2`, truncated, takes the free width |
| Button | [Button](../primitives/Button.md) `default` `xl` (40px) |

## Sizes

The pane has one size. Its controls are fixed too.

| Scale | Prop value | Height | Padding (x / y) | Gap | Type token | Icon | Radius |
|---|---|---|---|---|---|---|---|
| XS | — | — | — | — | — | — | — |
| S | — (segmented tabs) | 32px | 4px / 0 | 4px | `13-M` | — | full |
| M | — (pane, fixed) | Full height (minus 16px from `sm`) × up to 440px wide | Header 20px / 16px top, 12px bottom; body 20px | — | Title `16-SB` (16/20, 600) | 16px (back, ✕) | 0 on phones, 16px (`rounded-2xl`) from `sm` |
| L | — | — | — | — | — | — | — |

Other fixed heights: header icon buttons 36px (`h-9 w-9`), source rows 60px (44px cover + 16px padding), PIN field 56px.

## States

| State | Trigger | What changes |
|---|---|---|
| Default | Opens | Pick step. The `initial` source is ticked; size is `initialSize`, then `sizePref`, then the first allowed size. |
| Hover | Pointer over | Segmented tab text `type-2 → type-0`. Source row fills `surface-2`. Back arrow fills `surface-2`. Close circle `surface-2 → surface-3`. Footer and step buttons per Button. |
| Focus-visible | Keyboard | Source rows: 2px `ring` (#181818), no outline. Header back / close (`IconButton`): 2px `ring` with a 2px offset. Segmented tabs have no custom ring (browser default outline). PIN field: border `→ type-0` on focus. |
| Pressed | `:active` | Buttons scale to 0.98 (Button). Rows and tabs have no press state. |
| Selected / checked | Tab or row chosen | Tab: `type-0` text on the sliding `surface-1` pill. Source row: `surface-2` fill, checkbox fills `type-0`, check pops in. Whole gallery is exclusive: ticking it clears the rest; ticking anything else unticks it. |
| Disabled | Source with no photos; footer with nothing to download; PIN under 4 digits | Source row in the `ChoiceCard` disabled colours (`type-3` text, disabled checkbox), no pointer events. Footer button 40% opacity with "Choose what to download", "Nothing to download" or "No downloads left". Unlock button 40% opacity. |
| Over the limit | More new photos than downloads left | Footer note opens; the button reads "Download X of Y"; only the first `left` new photos plus those downloaded before are taken. |
| Wrong PIN | 4 digits that don't match | Field shakes, clears, border turns `destructive` (#dc2626), and the error line shows. Typing a digit clears the red border and message. |
| Loading | Preparing step | Bar fills `surface-2 → type-0` with "Packing k of N photos · {size}". |
| Done | Zip ready or one photo saved | Done step. With a limit, a `surface-2` chip shows downloads left. |
| Empty | No sources ticked | Footer button disabled, "Choose what to download". There is no empty state for the list itself; `GalleryPage` always passes Whole gallery. |
| Error | | No error state beyond the wrong PIN. A failed save isn't handled. |

## Spacing and layout

- Overlay: `fixed inset-0 z-50`.
- Pane: the `Dialog` panel: `fixed inset-y-0 right-0 z-50`, `w-full sm:w-[440px]`, `flex flex-col`, `--ui--surface-dialog`, `shadow-2xl`. From `sm`: `inset-y-2 right-2` (8px from the top, bottom and right) and `rounded-2xl` (16px).
- Header: `flex items-center gap-2`, `border-b`, `px-5 pb-3 pt-4` (20px sides, 12px bottom, 16px top). The back arrow sits 6px into the left padding (`-ml-1.5`).
- Body: `flex-1 min-h-0 overflow-y-auto overflow-x-hidden`, each step padded 20px (`p-5`).
- Pick step: sections 24px apart (`space-y-6`).
- Centred steps (PIN, preparing, done): `flex flex-col items-center text-center`, 8px top padding. Icon circle, then title 20px below (`mt-5`), line 4px below, actions 24px below (`mt-6`) in a full-width `grid gap-2` stack.
- PIN field: `mt-6`, 56px tall, `w-full max-w-[220px]`, `rounded-xl`. Error line `mt-2`, at least 18px tall so the layout doesn't jump. Lines max 300px (PIN).
- Progress bar: 6px (`h-1.5`), full width, `rounded-full`.

## Responsive behaviour

| Width | Behaviour |
|---|---|
| Phone (< 640) | The pane fills the screen edge to edge, square corners. Footer: summary and button stack (`max-sm:flex-col max-sm:items-stretch`), summary centred, button full width (`max-sm:w-full`). The footer stays at the bottom of the pane, so the primary action is a bottom fixed bar, per CLAUDE.md. Step actions are full-width stacks with the primary on top. The pane has no dropdowns: every choice is a segmented pill or a checkbox row, so the bottom-sheet rule doesn't apply. |
| Tablet (640–1023) | Floating pane, 440px max, 8px from the top, bottom and right, 16px corners. Footer summary and button share one row, button auto width. |
| Desktop (≥ 1024) | Same as tablet. |

## Motion

All easing is the app curve `[0.22, 1, 0.36, 1]` unless noted.

| What moves | Property | Duration | Easing / spring | Trigger |
|---|---|---|---|---|
| Overlay | opacity 0 → 1 | framer default (about 0.3s) | framer default | Open / close |
| Pane | x 100% → 0 (and back) | 0.5s | app curve | Open / close (the `Dialog` panel) |
| Step body | opacity 0 → 1, x ±24px by direction | 0.3s | app curve, `AnimatePresence mode="wait"` | Step change; back reverses it. The body scrolls to the top after the exit. |
| Size / Single photos tabs | `Tabs` thumb position (`layoutId`) | 0.35s | app curve | Tab chosen |
| Source checkbox tick | scale 0 → 1 | 0.2s | app curve | Ticked / unticked |
| Over-the-limit note | height 0 → auto, opacity | 0.3s | app curve | Choice goes over the limit |
| PIN field | x 0, -10, 10, -6, 6, 0 px | 0.4s | app curve | Wrong PIN (remounts via `key`) |
| Progress bar | width 0 → 100% | `min(4000, 1200 + 10 × photos)` ms | linear, `requestAnimationFrame` | Preparing step opens |
| Done icon circle | scale 0.4 → 1, opacity | 0.35s | app curve | Step opens |
| Rows, tabs, close | colour | Tailwind default (150ms) | CSS default | Hover |

## Accessibility

- `Dialog` (Radix): focus is trapped, Esc and overlay taps close. Focus goes to the panel itself on open, not a control. `DialogHeader`'s title is the header title; there's no description (`aria-describedby={undefined}`).
- Back and close are buttons labelled "Back" and "Close".
- Size and Single photos are `role="radiogroup"` with `role="radio"` and `aria-checked` tabs.
- Source rows are `role="checkbox"` with `aria-checked`, inside `role="group"` `aria-label="What to download"`. Empty rows use `disabled`. Covers are `alt=""`.
- PIN: a `<form>` (Enter submits), `aria-label="Download PIN"`, `inputMode="numeric"`, `autoComplete="one-time-code"`, `autoFocus`, `aria-invalid` after a wrong try. The error line is `aria-live="polite"`.
- Progress bar: `role="progressbar"` with `aria-valuemin` 0, `aria-valuemax` 100 and `aria-valuenow`.

## Content

- Header: "Download" / "Choose one or more to download"; "Download PIN".
- Pick: "Size", "Single photos", "Ask every time". Size hints (from the photographer's resolution): "2,048px long edge. Good for phones, screens and sharing." (Web size; "1,200px long edge, watermarked. …" with the watermark on), "3,200px long edge. Sharp enough to print." or "Full resolution, as delivered. Best for printing." (High res). Single photos line: "Downloading one photo from the gallery or full screen saves it in {size} without asking." / "Downloading one photo from the gallery or full screen asks which size first."
- Source labels (from `GalleryPage`): "This photo" / "Selected photos", "Photos of this person" / "Photos of these people", "Whole gallery", "Favourites" (empty: "Tap the heart on a photo to add it"), set names under "Your sets", collection titles under "Collections".
- Notes: "Photos in Golden Hour can’t be downloaded, so they aren’t included." / "Photos in 2 sets can’t be downloaded, so they aren’t included."; "N photos are in more than one of these, so they download once." / "1 photo is in more than one of these, so it downloads once."; "Photos you’ve hidden aren’t included."
- Footer note: "Only N downloads left, and M photos here are new to you. We’ll download the first N new, plus the K you’ve downloaded before." / "You have no downloads left, so only the K photos you’ve downloaded before are included."
- Footer summary: "{size}", "{size} · uses N downloads", "{size} · free re-download".
- Footer button: "Choose what to download", "Nothing to download", "No downloads left", "Download X of Y", "Download N photos".
- PIN: "Enter your download PIN", "{photographer} shared a 4-digit PIN with you for downloads.", placeholder "••••", "That PIN isn’t right. Check the message from {photographer}.", "Unlock and download", "You’ll only need it once per visit."
- Preparing: "Preparing your download", "{gallery} – {sources}.zip" (sources: "Portraits", "Portraits + Details", "Portraits + 2 more"), "Packing k of N photos · {size}", "Cancel".
- Done: "Your download has started", file name, "N photos · {size}", "N downloads left" / "No downloads left", "Done", "Download something else".

## Usage

- **Do:** pass Whole gallery (`id: 'all'`) in `sources`; the pane falls back to it and merges in its order.
- **Do:** open it on the source the visitor is looking at (`initial`), so one tap downloads it.
- **Do:** keep choices as `Tabs` fill and `ChoiceCard` rows, with no prices: downloads are free (digital files are sold in [QuickBuy](QuickBuy.md) and the store). They work the same on every width, with no dropdown.
- **Don't:** add a second primary action to the footer. Secondary paths (Download something else) live in the done step.
- **Don't:** reuse the pane for a single photo with no PIN or limit. That's `SizePrompt`'s job.

## Known gaps

- Hard-coded values: close hover `surface-3`; selected tab shadow `0_1px_2px_rgba(0,0,0,.08)`; `text-static-white` on the success circles.
- The pane shell (overlay, pane, header, step slide) is copied from `FacePane` rather than shared.
- The `Tabs` fill radiogroups have no arrow-key support.
- Step actions (PIN, preparing, done) sit inline in the scrolling body, not in the fixed footer, so on a short phone screen they can scroll out of view. The footer exists on the pick step only.
- Mixed button heights in the done stack: `2xl` (48px) primary, `xl` (40px) ghost.
- Preparing is simulated, and jobs over 10 photos (`REAL_FILES_MAX`) save no files.
- Wrong PINs have no limit or lockout.
- The Allowance bar doesn't change colour at zero; only the copy changes.
