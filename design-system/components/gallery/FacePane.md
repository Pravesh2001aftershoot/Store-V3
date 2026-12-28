# FacePane

"Search" (in the gallery) or "Find people" (in the Builder): the right-hand side panel where a gallery visitor searches the gallery by what's in the photos, in any language, and by face, by scanning a selfie or picking key faces.

| | |
|---|---|
| Source | `src/gallery/components/FacePane.jsx` (`export default function FacePane`; inner `Pane`, `SearchStep`, `PickStep`, `MatchStep`; also exports `MATCH`, [`FaceStack`](FaceStack.md), [`ScanStep`](ScanStep.md)) |
| Used in | `GalleryPage` (one instance, `search` on when the photos are labelled, `faces` on when face search is allowed and the gallery has key faces). Opened from the [SearchPill](SearchPill.md) (desktop and tablet nav), Search in the phone dock, and "Change" in the Search view header. The Builder's Photos step uses it without `search`. `MATCH` is also read by `NavBar` for the People view header's hint. |
| Built on | The Foundations [Dialog](../primitives/Dialog.md) (`variant="panel"`: its own `DialogHeader`, a `DialogBody` that scrolls each step, and a `DialogFooter stack={false}` with Clear in `start` and "Show N photos" in `end`), framer-motion (`motion`, `AnimatePresence`, `layoutId`), [Button](../primitives/Button.md), [Avatar](../primitives/Avatar.md) (`face`), [Field](../primitives/Field.md), [Chip](../primitives/Chip.md), [Tag](../primitives/Tag.md), `findPhotos` / `parseQuery` / `suggestions` from `src/gallery/lib/search.js`, [Tabs](../primitives/Tabs.md) (`fill`), [ScanStep](ScanStep.md), `people` / `personById` / `withFaces` / `SCAN_MATCH` from `src/gallery/data/faces.js`, Phosphor icons |

## Anatomy

1. **Overlay**: full-screen `scrim-35` scrim with a 2px backdrop blur.
2. **Pane**: a white column fixed to the right edge.
3. **Header**: back arrow (scan and match steps), title, subtitle (picker only), close circle.
4. **Body**: one step at a time:
   - **Picker**: with `search`, the search field and its status row (Try chips, or Looking for tags and the count), then a hairline; then (with `faces`) the Find yourself card, the "Show photos with" pill (always shown; disabled until two or more people are chosen), "People in this gallery" heading and count, optional "not me" note, and the face grid.
   - **Scan**: [ScanStep](ScanStep.md).
   - **Match**: selfie and matched face, check badge, title, line, three stacked buttons.
5. **Footer** (picker only): Clear (when anything is typed or chosen) and the primary "Show N photos" button.

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `open` | boolean | | Shows the pane. The inner state resets each time it opens. |
| `onClose` | `() => void` | | Called by Esc, ✕ and an overlay tap. |
| `photos` | photo[] | | The browsable gallery (hidden photos left out). Every count is taken from it. |
| `filter` | `{ ids, mode, q? }` | | The applied search. The picker starts from it. `mode` is `'any'` or `'all'`; `q` the words (used only with `search`). |
| `onApply` | `(ids, mode, q) => void` | | Applies it. `GalleryPage` closes the pane, opens the Search view and jumps to the grid. Sent `mode` is `'any'` for one person; `q` is trimmed (`''` from the match step). |
| `search` | boolean | `false` | Adds the search field and titles the pane "Search". |
| `faces` | boolean | `true` | Shows the people part (Find yourself, Show photos with, the face grid). |

`MATCH` (exported): `[{ id: 'any', label: 'Any of them', hint }, { id: 'all', label: 'All together', hint }]`.

## Variants

The steps are the variants.

| Step | Header title | Subtitle | Back arrow | Footer | Primary action |
|---|---|---|---|---|---|
| Picker, `search` | "Search" | "Find photos by what’s in them or who’s in them" ("Find photos by what’s in them" without `faces`) | no | yes | "Show N photos" (footer) or Enter |
| Picker | "Find people" | "Show only the photos of the people you choose" | no | yes | "Show N photos" (footer) |
| Scan | "Scan your face" | none | yes | no | See [ScanStep](ScanStep.md) |
| Match | "Is this you?" | none | yes | no | "Yes, show my photos" (body) |

### Search field (`search`)

| Part | Spec |
|---|---|
| Field | `Field type="search" size="xl" corner="pill" variant="muted"` (48px, `surface-2`, 16px text below 768px), `icon={MagnifyingGlass}`, `onClear` (✕ while filled), `enterKeyHint="search"`, `aria-label="Search photos"`, placeholder "Try “flowers”, “novia” or “花嫁”". Focused 350ms after the pane opens. Enter applies. |
| Status row | 12px below (`mt-3`), min 28px, `aria-live="polite"`, `flex flex-wrap gap-1.5`. Empty: "Try" `12-R type-3` and up to six `Chip size="sm"` from `suggestions()`; a tap fills the field. Typed and understood: "Looking for" `12-R type-3`, a `Tag tone="muted" size="md"` per thing, and on the right "N photos" / "None with these people" / "No photos" `12-R type-2 tabular-nums`; unplaced words add a full-width "Skipped “…”." `12-R type-3`. Nothing understood: "No photos match “…”. Try a simpler word, like “flowers” or “dance”, in any language." `12-R type-2`. |
| Divider | With `faces`, the people part starts after a `border-t` with 24px above and below. |

### Find yourself card

| Part | Spec |
|---|---|
| Card | `flex items-center gap-3` (12px), `rounded-xl` (12px), `surface-2` (#f6f6f6), 16px padding (`p-4`) |
| Icon | 44px (`h-11 w-11`) `surface-1` (#ffffff) circle, 24px `ScanSmiley` in `type-0` (#181818) |
| Text | "Find yourself" `14-SB` (14/20, 600) `type-0` over "Take a selfie and we’ll show every photo you’re in." `12-R` (12/16, 400) `type-2` (#71717a) |
| Button | [Button](../primitives/Button.md) `default` `sm` (32px) "Scan". Goes to the scan step and clears the "not me" note. |

### Face grid

| Part | Spec |
|---|---|
| Heading row | `flex items-baseline justify-between gap-3`, 12px below (`mb-3`): "People in this gallery" `11-SB` (11/12, 600, +0.5% tracking) uppercase `type-2`; "N chosen" / "Choose one or more" `12-R type-3` (#919191) |
| "Not me" note | After "That’s not me": `rounded-lg` (12px) `surface-2`, 12px / 8px padding, `12-R type-1` (#474747), 12px below |
| Grid | 4 columns (`grid-cols-4`), 12px column gap, 16px row gap |
| Face button | `flex flex-col items-center gap-1.5` (6px), `rounded-xl`; a square `Avatar face size="fill"` filling the column (the selection rings sit on a wrapping span), then "N photos" `12-R tabular-nums` |
| Avatar ring | Off: 1px `border` (#e4e4e7) ring, 2px offset in `surface-1`. On: 2px `type-0` ring |
| Check badge | On only: 24px `type-0` circle, 12px bold `Check` in `surface-1`, `ring-2 ring-surface-1`, 2px past the bottom right (`-bottom-0.5 -right-0.5`) |

### "Show photos with" pill

Between the Find yourself card and "People in this gallery", 24px from each (`space-y-6`). Always shown. Label `11-SB` uppercase `type-2`, 8px below. The Foundations `Tabs variant="fill" size="sm" role="radiogroup"` (two equal options on the `surface-2` track, the chosen one on the sliding `surface-1` thumb). Hint below, 6px down, `12-R type-3`. With fewer than two people chosen both options are `disabled` (text `--ui--text-tab-disabled` / `--ui--text-tab-selected-disabled`, no pointer events), the thumb sits on "Any of them" and the hint reads "Choose two or more people to show them together."; the chosen `mode` is kept and comes back when a second person is picked.

### Match step

| Part | Spec |
|---|---|
| Faces | The selfie, 96px (`h-24 w-24`) `rounded-full object-cover`, overlapped 20px (`-ml-5`) by the matched `Avatar face size="3xl" ring` (128px). Both have a 4px `surface-1` ring. |
| Badge | 32px `success` (#15803d) circle, white 16px bold `Check`, 4px `surface-1` ring, 4px in from the avatar's bottom right |
| Text | 24px below: "We found you in N photos" `20-M` (20/24, 500) `type-0`; 4px below: "Check it’s you before we filter the gallery." `13-R` (13/16, 400) `type-2` |
| Actions | 24px below, a full-width `grid gap-2` stack: `default` `lg` "Yes, show my photos", `outline` `lg` "Add other people", `ghost` `md` "That’s not me" |

### Footer

`flex items-center gap-2`, `border-t`, 20px sides, 12px top, `12px + env(safe-area-inset-bottom)` bottom. Left: `ghost` `sm` "Clear" (pulled 8px left, `-ml-2`), only when someone is chosen. Right: `default` `xl` button. On phones it fills the rest of the row beside Clear, and the full width when Clear isn't shown.

## Sizes

Fixed size, one row.

| Scale | Prop value | Height | Padding (x / y) | Gap | Type token | Icon | Radius |
|---|---|---|---|---|---|---|---|
| M | — (fixed) | Full height (minus 16px from `sm`) × up to 440px wide | Header 20px / 16px top, 12px bottom; body 20px | — | Title `16-SB` (16/20, 600) | 16px (back, ✕) | 0 on phones, 16px (`rounded-2xl`) from `sm` |

Face cells are about 91px at the 440px pane and about 78px at 390px wide ((pane − 40px padding − 36px gaps) ÷ 4).

## States

| State | Trigger | What changes |
|---|---|---|
| Default | Opens | Picker, with the applied filter chosen. |
| Hover | Pointer over | Unchosen face ring `border → type-3`. Pill tab text `type-2 → type-0`. Back arrow fills `surface-2`; close circle `surface-2 → surface-3`. Buttons per Button. |
| Focus-visible | Keyboard | Face buttons: 2px `ring` (#181818) round the whole cell (`rounded-xl`), no outline. Header back / close (`IconButton`): 2px `ring` with a 2px offset. Pill tabs have no custom ring (browser default outline). |
| Pressed | `:active` | Buttons scale to 0.98. Faces and tabs have no press state. |
| Selected / on | Face tapped | 2px `type-0` ring, check badge pops in, count text `type-2 → type-0`. Heading reads "N chosen". Two or more: the "Show photos with" pill turns on. |
| Disabled | Nothing typed or chosen, no photos for the words, or no photos with them all together | Footer button 40% opacity, "Search or choose people" (`search`; "Type what to look for" without `faces`) / "Choose people" / "No matching photos" / "No photos together". Fewer than two chosen: the "Show photos with" pill is disabled. |
| Not me | "That’s not me" on the match step | Back to the picker with the matched person unchosen and the `surface-2` note above the grid. |
| Scanning / waiting / blocked camera | Scan step | See [ScanStep](ScanStep.md). |
| Empty | No key faces | Not handled in the pane: the grid is empty and the match step renders nothing (`SCAN_MATCH` is null). `GalleryPage` hides the People button when there are no faces, so the pane can't open then. |
| Loading / error | | None beyond the scan step. |

## Spacing and layout

- The `Dialog` panel: backdrop and pane at `z-50`, the pane 440px (`w-full sm:w-[440px]`), `flex flex-col`, `--ui--surface-dialog`, `shadow-2xl`; from `sm`: `inset-y-2 right-2` (8px) and `rounded-2xl` (16px).
- Header `flex items-center gap-2 border-b px-5 pb-3 pt-4`; back arrow 36px (`h-9 w-9`) pulled 6px left; close 36px `surface-2` circle.
- Body `flex-1 min-h-0 overflow-y-auto overflow-x-hidden`, each step padded 20px.
- Picker sections 24px apart (`space-y-6`).
- Match step centred, 8px top padding.

## Responsive behaviour

| Width | Behaviour |
|---|---|
| Phone (< 640) | The pane fills the screen, square corners. The face grid stays 4 columns (about 78px faces at 390px). The footer stays at the bottom of the pane, so "Show N photos" is a bottom fixed bar, per CLAUDE.md. The match step's three buttons are a full-width stack, primary on top. The footer's Clear and Show buttons stay on one row at auto width; they don't follow the full-width stacked rule. No dropdowns: Any of them / All together is a segmented pill. |
| Tablet (640–1023) | Floating pane, 440px max, 8px from the top, bottom and right, 16px corners. |
| Desktop (≥ 1024) | Same as tablet. |

## Motion

All easing is the app curve `[0.22, 1, 0.36, 1]` unless noted.

| What moves | Property | Duration | Easing / spring | Trigger |
|---|---|---|---|---|
| Overlay | opacity 0 → 1 | framer default (about 0.3s) | framer default | Open / close |
| Pane | x 100% → 0 (and back) | 0.5s | app curve | Open / close (the `Dialog` panel) |
| Step body | opacity, x ±24px by direction | 0.3s | app curve, `AnimatePresence mode="wait"` | Scan, back, scan result. Body scrolls to the top after the exit. |
| Face check badge | scale 0.4 → 1, opacity | 0.2s | app curve | Chosen / unchosen |
| Face ring, count colour | colour | Tailwind default (150ms) | CSS default | Hover, chosen |
| Match pill | position (the `Tabs` thumb `layoutId`) | 0.35s | app curve | Tab chosen |
| Match faces | selfie x 24 → 0, avatar x -24 → 0, opacity | 0.45s | app curve | Match step opens |
| Match badge | scale 0.4 → 1, opacity | 0.35s after a 0.3s delay | app curve | Match step opens |

## Accessibility

- `Dialog` (Radix): focus trap, Esc and overlay taps close. Focus goes to the panel itself on open (not ✕). `DialogHeader`'s title is the header title; no description.
- Back and close are labelled "Back" and "Close".
- The search field is `type="search"` (a `searchbox`) labelled "Search photos"; its status row is `aria-live="polite"`, so what it understood and the count are announced as you type.
- Face buttons use `aria-pressed` and `aria-label="{name}, in N photos"` (pluralised). Avatars are `alt=""`.
- "Show photos with" is `Tabs` with `role="radiogroup"`: `role="radio"` and `aria-checked`, a 2px inset focus ring. No arrow-key navigation (a `Tabs` gap).
- Match step images: the selfie is `alt="Your selfie"`; the matched face is `alt=""`.

## Content

- Titles: "Search", "Find people", "Scan your face", "Is this you?". Subtitles: "Find photos by what’s in them or who’s in them", "Find photos by what’s in them", "Show only the photos of the people you choose".
- Search: "Try “flowers”, “novia” or “花嫁”", "Try", "Looking for", "N photos", "None with these people", "No photos", "Skipped “…”.", "No photos match “…”. Try a simpler word, like “flowers” or “dance”, in any language."
- Find yourself: "Find yourself", "Take a selfie and we’ll show every photo you’re in.", "Scan".
- Picker: "People in this gallery", "N chosen" / "Choose one or more", "N photos", "Sorry about that. Tap your face below to see your photos."
- Match pill: "Show photos with", "Any of them" ("Photos with at least one of these people."), "All together" ("Only photos where they’re all in the same shot."); under two people: "Choose two or more people to show them together."
- Footer: "Clear"; "Search or choose people" / "Type what to look for" / "Choose people" / "No matching photos" / "No photos together" / "Show N photos" ("Show 1 photo").
- Match: "We found you in N photos", "Check it’s you before we filter the gallery.", "Yes, show my photos", "Add other people", "That’s not me".

## Usage

- **Do:** pass the browsable photos (hidden left out) so the counts match what the gallery will show.
- **Do:** keep the gallery unchanged until the visitor confirms ("Show N photos" or "Yes, show my photos").
- **Don't:** open it when the gallery has no key faces; it has no empty state.

## Known gaps

- Hard-coded values: close hover `surface-3`; pill shadow `0_1px_2px_rgba(0,0,0,.08)`; `text-static-white` on the match badge.
- The shell (overlay, pane, header, step slide) is duplicated in `DownloadPane`.
- Footer buttons don't go full width or stack on phones (CLAUDE.md rule 1).
- The match step's buttons sit in the scrolling body, not a fixed footer.
- "N photos" under each face and "We found you in N photos" aren't pluralised ("1 photos"); the face `aria-label` and the footer button are.
- No empty state for a gallery without faces; the match step returns `null` when `SCAN_MATCH` is missing.
- The scan is simulated: it always matches `SCAN_MATCH` (the first person).
- Word search is simulated: a fixed list of 25 things and their words in 13 languages (`src/gallery/lib/search.js`); anything else is skipped. The match step's "Yes, show my photos" drops any typed words.
- Pill tabs and header buttons have no `focus-visible` ring.
