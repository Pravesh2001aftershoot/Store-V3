# SearchBox

The gallery's search: a search field and, while it's in use, a pop-over of tags for the things this gallery has (Flowers, Dancing & party, Cake, …). Typing or tapping a tag filters the grid behind it at once, so visitors search without leaving the grid. People and face scan live in the Find people panel ([FacePane](FacePane.md)), reached from the pop-over.

| | |
|---|---|
| Source | `src/gallery/components/SearchBox.jsx` (`export function SearchBox`) |
| Used in | `NavBar`: the field itself on desktop, a magnifier `IconButton` on tablet, and on phones a sheet opened from Search in the dock. Only when the gallery's photos are labelled (`find`). |
| Built on | Foundations `Popover` (a popover on tablet and desktop, `BottomSheet` on phones), `Field`, `Chip`, `Tag`, `Eyebrow`, `Button`; [FaceStack](FaceStack.md); `galleryTags`, `parseQuery`, `suggestions`, `toggleTag`, `splitQuery`, `joinQuery`, `queryText` from `src/gallery/lib/search.js` |

## Anatomy

1. **Field**: `Field type="search" corner="pill" variant="muted"`, `icon={MagnifyingGlass}`, a ghost `IconButton` ✕ "Clear search" as `trailing` while anything is in it (chips or typed words), `enterKeyHint="search"`, `aria-label="Search photos"`. `size="lg"` (44px) when it sits in the nav on desktop; `size="xl"` (48px, 16px text below 768px) when it sits at the top of the pop-over (tablet) or sheet (phones). Placeholder from the gallery: "Try “flowers”, “dance” or “cake”" (the first word of up to three specific things it has, from `suggestions(photos, 3)`); with fewer than two, "Try “flowers”, “novia” or “花嫁”". The placeholder hides once there's a chip.
   - **Keyword chips** (`Field`'s `chips`): one `Chip size="sm" selected` per keyword with an `X` on the right (32px, up to 160px wide, the label truncating), 6px apart, before the input. A tapped tag adds one with the tag's label ("Flowers"); the typed words become one on Enter, a comma, or when the pop-over closes. New chips join on the right. When they don't fit, the chip row scrolls sideways on its own and never moves while you type, so the first chip stays put; a 16px fade marks each edge with chips cut off. The input sits after the chips, at least 64px wide. `aria-label` "Remove “Flowers” from the search".
2. **Pop-over**: the Foundations `Popover` with `padded` (16px), 440px wide (kept inside the screen), aligned to the field's right edge, 8px below it; `space-y-4` between its parts. Phones: the `BottomSheet` titled "Search".
3. **Status** (once something is typed, `aria-live="polite"`): "Looking for" `12-R type-3`, a `Tag tone="muted" size="md"` per thing understood, and on the right "N photos" / "None with these people" / "No photos" `12-R type-2 tabular-nums`. Words it can't place add a full-width "Skipped “…”." `12-R type-3`. Nothing understood: "No photos match “…”. Try a simpler word, like “flowers” or “dance”, in any language." `12-R type-2`.
4. **Tags**: `Eyebrow tone="subtle"` "In these photos" (12-SB, uppercase), 10px above a wrapping row (`gap-2`) of `Chip size="md"`, one per thing in 3+ of the gallery's photos (`galleryTags(photos)`): the specific things first (Flowers, Dancing & party, Rings & jewellery, Cake, Kids, Sky, Drinks & toasts, Couple, Outdoors, Decor, Shoes, Water), then the rest (Bride, Groom, Ceremony, Guests, …). A chip is `selected` when the words already ask for that thing, in any language.
5. **Find people** (with `onPeople`): a hairline across the pop-over (`border-t`, bleeds to its edges), then a full-width, left-aligned ghost `Button size="lg"` "Find people" followed, 8px on, by the key faces (`FaceStack size="xs"`).
6. **Sheet button** (phones only): a full-width primary `Button size="xl"`: "Show N photos" when the words find photos, "Close" when they find none, "Done" when the field is empty.

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `photos` | photo[] | | The browsable gallery (hidden photos left out): the tags and the placeholder come from it. |
| `q` | string | | The keywords and the words being typed, each keyword followed by a comma (`"Flowers, novia, dan"`; see `splitQuery`). |
| `onQ` | `(q) => void` | | Called on every keystroke, chip added or removed, ✕ and tag tap. `GalleryPage` updates the grid at once. |
| `matches` | number | | Photos the search finds (words and people), for the status and the sheet button. |
| `people` | number | `0` | People chosen in the Find people panel. Changes "No photos" to "None with these people". |
| `faces` | person id[] | `[]` | Key faces shown on the Find people row. |
| `onPeople` | `() => void` | | Face search on: adds the Find people row, which closes this and opens the people panel. |
| `open` / `onOpenChange` | boolean / `(open) => void` | | Held by the nav, so the dock can open it. Closing it turns the typed words into a chip. |
| `trigger` | `({ open, toggle }) => node` | | Leave out on desktop: the field is the trigger. Tablet: a magnifier `IconButton`. Phones: `() => null` (the dock opens it); the field moves into the pop-over or sheet. |
| `width` | number | `440` | Pop-over width in px. |
| `className` | string | | Layout only, on the trigger's wrapper. `NavBar` gives it `mr-1 w-[240px] xl:w-[280px]` on desktop. |

## States

| State | What changes |
|---|---|
| Closed | The field alone in the nav (desktop), or the magnifier (tablet). |
| Open, empty | Tags (and Find people). |
| Typed, understood | Status with tags and the count above the tags; matching chips selected. The grid behind shows the results. |
| Keywords | A chip per keyword in the field, the placeholder hidden; with more than fit, the chip row scrolls sideways (the input stays visible on the right). |
| Typed, some words unknown | Adds "Skipped “…”." under the status. |
| Typed, nothing understood | The no-match line; no chip selected. The grid shows its empty message. |
| No tags | A gallery with no thing in 3+ photos: the tags block is left out. |
| Face search off | No Find people row. |

## Spacing and layout

Pop-over 16px padding, 16px between status, tags and Find people. Tags heading 10px above the chips; chips 8px apart. The Find people row has 8px padding above it and the hairline spans the full pop-over width.

## Responsive behaviour

| Width | Behaviour |
|---|---|
| Phone (< 640) | No field in the nav. Search in the dock opens the bottom sheet: field (`xl`, focused) at the top, status, tags, Find people, then "Show N photos". |
| Tablet (640–1023) | A ghost magnifier `IconButton` (`lg`) in the actions; the pop-over has the field (`xl`, focused) at its top. |
| Desktop (≥ 1024) | The field in the nav, 240px wide (280px from 1280px). Focusing it opens the pop-over. |

## Motion

The Foundations `Popover` (150ms fade and 4px drop on the app curve) and `BottomSheet` (350ms slide up). Chip and field transitions as in Foundations.

## Accessibility

- The field is a `searchbox` named "Search photos"; on desktop it carries `aria-expanded` and `aria-controls` for the pop-over, which is a `dialog` named "Search".
- Esc closes the pop-over and leaves the field; Enter closes it and keeps the result. Outside clicks close it.
- The status line is `aria-live="polite"`, so the understood things and the count are read as you type.
- Tags are toggle buttons (`aria-pressed`). Keyword chips in the field are plain buttons named "Remove “…” from the search"; Backspace in an empty field removes the last one.

## Content

- Placeholder: "Try “…”, “…” or “…”" from the gallery; fallback "Try “flowers”, “novia” or “花嫁”".
- "In these photos", "Find people", "Clear search", "Remove “…” from the search", "Looking for", "N photos", "None with these people", "No photos", "Skipped “…”.", "No photos match “…”. Try a simpler word, like “flowers” or “dance”, in any language.", "Show N photos", "Close", "Done".

## Usage

- **Do:** keep the grid filtering live: pass `onQ` straight to the gallery's search state.
- **Do:** pass `onPeople` only when face search is on.
- **Don't:** open the Find people panel from inside the pop-over without closing the pop-over first (the row does it for you).

## Known gaps

- Word search is simulated: a fixed list of 25 things and their words in 13 languages (`src/gallery/lib/search.js`); anything else is skipped.
- While you type, a half-typed word under 4 letters means nothing yet, so the grid briefly shows its empty message.
- Tabbing out of the field doesn't close the pop-over; Esc, Enter or an outside click does.
