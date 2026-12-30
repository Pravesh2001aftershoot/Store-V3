# SearchBox

The gallery's search: a search field and, while it's in use, a pop-over that starts light (recent searches, two suggested things this gallery has, its sets) and, as you type, also offers the actions, sets and store products the words name. Typing or tapping a tag filters the grid behind it at once, so visitors search without leaving the grid. People and face scan live in the Find people panel ([FacePane](FacePane.md)), reached from the faces at the end of the field.

| | |
|---|---|
| Source | `src/gallery/components/SearchBox.jsx` (`export function SearchBox`) |
| Used in | `NavBar`: the field itself on desktop, a magnifier `IconButton` on tablet, and on phones a sheet opened from Search in the dock. Only when the gallery's photos are labelled (`find`). |
| Built on | Foundations `Popover` (a popover on tablet and desktop, `BottomSheet` on phones), `Field`, `Chip`, `Badge`, `Eyebrow`, `Button`; [FaceStack](FaceStack.md); `galleryTags`, `parseQuery`, `suggestions`, `toggleTag`, `splitQuery`, `joinQuery`, `queryText`, `normalise`, `matchShortcuts`, `matchProducts`, `isShortcutWord`, `withoutShortcut` from `src/gallery/lib/search.js` |

## Anatomy

1. **Field**: `Field type="search" corner="pill" variant="muted"`, `icon={MagnifyingGlass}`, a ghost `IconButton` ✕ "Clear search" as `trailing` while anything is in it (chips or typed words), then **Find people** (below), `enterKeyHint="search"`, `aria-label="Search photos"`. `size="lg"` (44px) when it sits in the nav on desktop; `size="xl"` (48px, 16px text below 768px) when it sits at the top of the pop-over (tablet) or sheet (phones). Placeholder from the gallery: "Try “flowers”, “dance” or “cake”" (the first word of up to three specific things it has, from `suggestions(photos, 3)`); with fewer than two, "Try “flowers”, “novia” or “花嫁”". The placeholder hides once there's a chip.
   - **Keyword chips** (`Field`'s `chips`): one `Chip size="sm" selected` per keyword with an `X` on the right (32px, up to 160px wide, the label truncating), 6px apart, before the input. A tapped tag adds one with the tag's label ("Flowers"); the typed words become one on Enter, a comma, or when the pop-over closes. New chips join on the right. When they don't fit, the chip row scrolls sideways on its own and never moves while you type, so the first chip stays put; an 8px fade marks each edge with chips cut off. The ✕ and the Find people faces keep their width; the chips get the rest, 8px before them. With nothing typed the input after the chips folds away (12px for the caret while focused); once you type it keeps 64px. `aria-label` "Remove “Flowers” from the search".
2. **Pop-over**: the Foundations `Popover` with `padded` (16px), 440px wide (kept inside the screen), aligned to the field's right edge, 8px below it; `space-y-4` between its parts. Phones: the `BottomSheet` titled "Search".
3. **Status** (once something is typed, `aria-live="polite"`): "Looking for" `12-R type-3`, a `Badge tone="muted" size="md"` per thing understood, and on the right "N photos" / "None with these people" / "No photos" `12-R type-2 tabular-nums`. Words it can't place add a full-width "Skipped “…”." `12-R type-3`. Nothing understood: "No photos match “…”. Try a simpler word, like “flowers” or “dance”, in any language." `12-R type-2`.
4. **Go to** (typed, when the words name an action in `shortcuts`): `Eyebrow tone="subtle"` "Go to", 4px above full-width, left-aligned ghost `Button size="lg"` rows (the list bleeds 8px each side): **Favourites** (`Heart`) and **Hidden photos** (`EyeSlash`) followed, 8px on, by their count `type-3 tabular-nums`; **Download photos** (`DownloadSimple`).
5. **In the store** (typed, when the words name products): the same heading and rows, `Storefront`, the product name then its category `type-3` ("Gallery Canvas  Wall Art"), up to three. Each row is a `Link` to `/product/:id`.
6. **Chip groups**: each an `Eyebrow tone="subtle"` (12-SB, uppercase) 10px above a wrapping row (`gap-2`) of `Chip size="md"`:
   - **Recent** (field empty, with `recent`): up to five past searches, newest first, `ClockCounterClockwise` icon, truncating. A `link` `Button size="sm"` "Clear" at the heading's right (with `onClearRecent`).
   - **Suggested**: the first two things in 3+ of the gallery's photos (`galleryTags(photos)`, specific things first: Flowers, Dancing & party, …), plus any thing the words already ask for. A chip is `selected` when the words ask for that thing, in any language.
   - **Sets** (with `places`): the collections, then the client's sets (`Stack` icon); the first six while the field is empty, the ones whose names hold a typed word (3+ letters, or a whole word) once typing.
   - **Find people** (with `onPeople`): the last thing in the field's `trailing`, 2px after the ✕. A ghost `Button size="md"` (32px, 4px side padding) holding a `FaceStack size="xs"` (up to three 24px faces, 8px overlap): the chosen people while `people` > 0, otherwise the key faces. `active` (the ghost button's pressed fill) while people are chosen. No faces at all: a ghost `IconButton size="sm"` with `UserFocus` instead. Clicking it closes the pop-over (it never opens it: the press doesn't take focus from the field) and calls `onPeople`. `aria-label` and `title` "Find people", `aria-haspopup="dialog"`.
7. **Sheet button** (phones only): a full-width primary `Button size="xl"`: "Show N photos" when the words find photos, "Close" when they find none, "Done" when the field is empty.

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `photos` | photo[] | | The browsable gallery (hidden photos left out): the tags and the placeholder come from it. |
| `q` | string | | The keywords and the words being typed, each keyword followed by a comma (`"Flowers, novia, dan"`; see `splitQuery`). |
| `onQ` | `(q) => void` | | Called on every keystroke, chip added or removed, ✕ and tag tap. `GalleryPage` updates the grid at once. |
| `matches` | number | | Photos the search finds (words and people), for the status and the sheet button. |
| `people` | number | `0` | People chosen in the Find people panel. Changes "No photos" to "None with these people" and lights the Find people button. |
| `faces` | person id[] | `[]` | Faces on the Find people button at the end of the field: `NavBar` passes the chosen people, else the key faces. |
| `shortcuts` | `[{ id: 'favs' \| 'hidden' \| 'download', label, icon, count?, onSelect(restQ) }]` | `[]` | The actions the photographer allows. A Go to row shows for each the words name; tapping closes this, calls `onQ` without those words, then `onSelect` with what's left. |
| `recent` | string[] | `[]` | Past searches, newest first: the Recent chips while the field is empty. |
| `onRecent` | `(text) => void` | | Called when the pop-over closes on words that found photos (`queryText(q)`). |
| `onClearRecent` | `() => void` | | Adds Clear to the Recent heading. |
| `places` | `[{ id, label, icon?, onSelect }]` | `[]` | Set names (collections, then client sets with `Stack`). Tapping one closes this, empties the search and calls `onSelect`. |
| `onPeople` | `() => void` | | Face search on: adds the Find people button at the end of the field, which closes this and opens the people panel. |
| `open` / `onOpenChange` | boolean / `(open) => void` | | Held by the nav, so the dock can open it. Closing it turns the typed words into a chip. |
| `trigger` | `({ open, toggle }) => node` | | Leave out on desktop: the field is the trigger. Tablet: a magnifier `IconButton`. Phones: `() => null` (the dock opens it); the field moves into the pop-over or sheet. |
| `width` | number | `440` | Pop-over width in px. |
| `className` | string | | Layout only, on the trigger's wrapper. `NavBar` gives it `mr-1 w-[240px] xl:w-[280px]` on desktop. |

## States

| State | What changes |
|---|---|
| Closed | The field alone in the nav (desktop), or the magnifier (tablet). |
| Open, first visit | Two Suggested tags and the Sets. |
| Open, with recent searches | Recent chips with Clear above the Suggested tags. |
| Typed, names an action or product | Go to and / or In the store rows above the tags. With nothing else understood, no status line; those words are never listed as "Skipped". |
| Typed, names a set | Sets narrows to the matching names. |
| Typed, understood | Status with tags and the count above the tags; matching chips selected. The grid behind shows the results. |
| Keywords | A chip per keyword in the field, the placeholder hidden; with more than fit, the chip row scrolls sideways (the input stays visible on the right). |
| Typed, some words unknown | Adds "Skipped “…”." under the status. |
| Typed, nothing understood | The no-match line; no chip selected. The grid shows its empty message. |
| No tags | A gallery with no thing in 3+ photos: the Suggested block is left out. |
| Face search off | No faces at the end of the field. |
| People chosen | The field's faces are the chosen people, on the pressed fill. |

## Spacing and layout

Pop-over 16px padding, 16px between status, Go to, In the store, Recent, Suggested and Sets. Chip-group headings 10px above their chips (the heading row is at least 20px tall, so Clear fits); chips 8px apart. Row-group headings 4px above their rows. In the field, the ✕ and the Find people button sit 2px apart at its right end.

## Responsive behaviour

| Width | Behaviour |
|---|---|
| Phone (< 640) | No field in the nav. Search in the dock opens the bottom sheet: field (`xl`, focused) at the top, status, Go to, In the store, Recent, Suggested, Sets, then "Show N photos". The field keeps its faces. |
| Tablet (640–1023) | A ghost magnifier `IconButton` (`lg`) in the actions; the pop-over has the field (`xl`, focused) at its top. |
| Desktop (≥ 1024) | The field in the nav, 240px wide (280px from 1280px). Focusing it opens the pop-over. |

## Motion

The Foundations `Popover` (150ms fade and 4px drop on the app curve) and `BottomSheet` (350ms slide up). Chip and field transitions as in Foundations.

## Accessibility

- The field is a `searchbox` named "Search photos"; on desktop it carries `aria-expanded` and `aria-controls` for the pop-over, which is a `dialog` named "Search".
- Esc closes the pop-over and leaves the field; Enter closes it and keeps the result. Outside clicks close it.
- The Find people button is named "Find people" (`aria-haspopup="dialog"`); its faces are decorative.
- The status line is `aria-live="polite"`, so the understood things and the count are read as you type.
- Tags are toggle buttons (`aria-pressed`). Keyword chips in the field are plain buttons named "Remove “…” from the search"; Backspace in an empty field removes the last one.

## Content

- Placeholder: "Try “…”, “…” or “…”" from the gallery; fallback "Try “flowers”, “novia” or “花嫁”".
- "Recent", "Clear", "Suggested", "Sets", "Go to", "Favourites", "Hidden photos", "Download photos", "In the store", "Find people", "Clear search", "Remove “…” from the search", "Looking for", "N photos", "None with these people", "No photos", "Skipped “…”.", "No photos match “…”. Try a simpler word, like “flowers” or “dance”, in any language.", "Show N photos", "Close", "Done".

## Usage

- **Do:** keep the grid filtering live: pass `onQ` straight to the gallery's search state.
- **Do:** pass `onPeople` only when face search is on.
- **Don't:** add a separate Find people button next to the field: its faces are the entry (the nav keeps one only when there's no word search).

## Known gaps

- Word search is simulated: a fixed list of 25 things and their words in 13 languages (`src/gallery/lib/search.js`); anything else is skipped.
- While you type, a half-typed word under 4 letters means nothing yet, so the grid briefly shows its empty message.
- Tabbing out of the field doesn't close the pop-over; Esc, Enter or an outside click does.
- Action and product words are English only, and typing one alone ("fav") still filters the grid behind to its empty message until a row is tapped.
- Recent searches are saved in the browser, so they don't follow the visitor to another device.
