# CoverSection

The gallery cover together with its editor: it owns whether the editor is open and shrinks the cover into a live preview beside or above it.

| | |
|---|---|
| Source | `src/gallery/templates/cover/CoverSection.jsx` (`export default CoverSection`) |
| Used in | `GalleryPage` (`src/gallery/GalleryPage.jsx`), first thing on `/g/:galleryId` |
| Built on | `Cover`, `CoverEditor` (on the shared `EditorPane`), `useCoverPhoto` (`cover/photo.js`), `useBreakpoint` (`gallery/lib/hooks.js`) |

## Anatomy

1. **Cover**: the `Cover` component, given an `inset` while editing.
2. **Cover editor**: `CoverEditor`, a Radix dialog with a transparent overlay. A 400px left pane on tablet and desktop, a bottom sheet on phones (see `EditorPane`).

CoverSection draws nothing of its own.

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `gallery` | object | | Passed to `Cover` and `CoverEditor`. |
| `cover` | object | | The result of `useCoverConfig()`, kept in `GalleryPage` so collection headings can match the cover. |
| `photo` | photo | | The gallery's default cover photo; `useCoverPhoto` falls back to it. |
| `photos` | photo[] | | Every gallery photo, for the Photo tab and for slots 1–4 (multi-photo covers). |
| `collections` | array | | Collection tabs, for the Photo tab's chips. |
| `onEnter` | function | | Passed to `Cover` (primary CTA). |
| `editable` | boolean | `true` | `false` hides "Edit cover". `GalleryPage` passes `!embedded`, so the dashboard preview can't open it. |

Internal state: `editing` (editor open) and `peek` (phone sheet collapsed to its bar). The chosen photo is saved per gallery under `galleryKey(id, 'cover-photo')`.

## Variants

None. The cover's look comes from `cover.config` (see `Cover.md` and `Composed.md`).

## Sizes

| Scale | Prop value | Height | Notes |
|---|---|---|---|
| XS / S / M / L | — | — | No size prop. The cover is `100svh` (at least 520px, and from 1024px wide at most 62.5vw). |

## States

| State | Trigger | What changes |
|---|---|---|
| Closed | Default | `inset` is `{ left: 0, bottom: 0 }`; "Edit cover" shows (when `editable`). |
| Open, tablet / desktop | "Edit cover" | Page jumps to the top (`scrollTo({ top: 0, behavior: 'instant' })`), `peek` resets to false, the editor opens. The cover frame's `left` becomes 416px (`PANE_W` 400 + 16). |
| Open, phone | "Edit cover" | As above, but the frame's `bottom` becomes `58svh` (`SHEET_H`). |
| Peek (phone) | Sheet grab handle or Preview / Edit | `bottom` becomes 64px (`PEEK_H`), so nearly the whole cover shows. |
| Closed again | Done, Esc, ✕ | `editing` false; the frame grows back. |
| Not editable | `editable={false}` | No "Edit cover"; the editor can't open. |
| Hover / focus / disabled / loading / error / empty | | Not handled here; see `Cover`. |

## Spacing and layout

- Desktop / tablet inset: `left: 416px` (400px pane at `left-2` plus a gap).
- Phone inset: `bottom: 58svh`, or `64px` while peeking.
- The cover frame animates between insets (see Motion).

## Responsive behaviour

| Width | Behaviour |
|---|---|
| Phone (< 640) | `useBreakpoint() === 'mobile'`. The editor is a bottom sheet; the cover shrinks above it. Peek collapses the sheet to a 64px bar. |
| Tablet (640–1023) | The editor is the 400px left pane; the cover shrinks to the right of it. |
| Desktop (≥ 1024) | Same as tablet. |

Phone rules (CLAUDE.md): the editor's Reset all and Done stack full width at the bottom of the sheet (from `EditorPane`). No other buttons here.

## Motion

| What moves | Property | Duration | Easing | Trigger |
|---|---|---|---|---|
| Cover frame | `left`, `bottom` | 550ms | `cubic-bezier(0.22,1,0.36,1)` | Open, close, peek |
| Editor pane / sheet | `x -100% → 0` / `y 100% → 0` | 0.55s | app curve | Open, close (in `EditorPane`) |
| Sheet height | `58svh ↔ 64px` | 500ms | app curve | Peek (in `EditorPane`) |

## Accessibility

- The editor is a Radix dialog: focus is trapped and Esc closes it. Clicks outside don't close it.
- Opening jumps to the top instantly so the cover is in view under the pane.

## Content

No copy of its own. "Edit cover" lives in `Cover`.

## Usage

- **Do:** keep `cover` state in the page (`useCoverConfig`) and pass it in, so headings can follow the cover.
- **Don't:** render `Cover` and `CoverEditor` separately; this wrapper keeps the inset and the open state in step.

## Known gaps

- `CoverSection` imports `PANE_W`, `PEEK_H` and `SHEET_H` from `CoverEditor`, while `FooterSection` and `SectionEditor` import them from `EditorPane`.
- Opening the editor scrolls to the top without animation.
