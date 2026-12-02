# FooterSection

The gallery footer together with its editor and a live preview stage that shows the footer at the width left beside or above the editor.

| | |
|---|---|
| Source | `src/gallery/templates/footer/FooterSection.jsx` (`export default FooterSection`) |
| Used in | `GalleryPage` (`src/gallery/GalleryPage.jsx`), at the end of `/g/:galleryId` |
| Built on | `Footer`, `FooterEditor` (on `EditorPane`, `modal={false}`), `useFooterConfig`, `usePortfolio` (profile defaults), `useBreakpoint`, framer-motion `AnimatePresence` |

## Anatomy

1. **Footer**: the page's `Footer`, with "Edit footer" while not editing.
2. **Preview stage** (while editing): a fixed panel filling the space beside or above the editor, `bg-surface-2` (#f6f6f6), scrolling on its own.
   - **"Live preview" pill**: sticky at the stage's top left.
   - **Footer copy**: a second `Footer` pinned to the bottom of the stage (`mt-auto`), with no `onEdit`.
3. **Footer editor**: `FooterEditor`, a 400px left pane on tablet and desktop, a bottom sheet on phones.

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `gallery` | object | | Passed to `Footer` and the editor. |
| `coverPhoto` | photo | | Used for the Photo card when no `layout.photoId` is set, or the id isn't found. |
| `photos` | photo[] | | Every gallery photo, for the Photo card picker. |
| `onGallery` | function | | "View gallery" in the footer. |
| `editable` | boolean | `true` | `false` hides "Edit footer". `GalleryPage` passes `!embedded`. |

Internal state: `editing`, `peek`. Defaults for the words come from `defaultContent(gallery, profile)` and the socials from `defaultSocials(profile)`, where `profile` is the portfolio profile set up in the dashboard.

## Variants

None. The footer's look comes from its config (see `Footer.md`).

## Sizes

| Scale | Prop value | Notes |
|---|---|---|
| XS / S / M / L | — | No size prop. |

## States

| State | Trigger | What changes |
|---|---|---|
| Closed | Default | Only the page footer shows, with "Edit footer" (when `editable`). |
| Open, tablet / desktop | "Edit footer" | `peek` resets, the editor opens, the stage fades in at `left: 416px` (`PANE_W` 400 + 16), `top: 0`, `right: 0`, `bottom: 0`. The page's "Edit footer" disappears. `<html>` gets `overflow: hidden` so the page behind doesn't scroll. |
| Open, phone | "Edit footer" | The stage sits above the sheet: `left: 0`, `bottom: 58svh` (`SHEET_H`). |
| Peek (phone) | Sheet handle or Preview / Edit | Stage `bottom` becomes 64px (`PEEK_H`). |
| Links in the stage | Click on any `a` or `button` | Ignored: `onClickCapture` calls `preventDefault()` and `stopPropagation()`. The preview is display only. |
| Closed again | Done, Esc, ✕ | The stage fades out; `<html>` overflow is restored. |
| Not editable | `editable={false}` | No "Edit footer". |
| Hover / focus / loading / error / empty | | Not handled here; see `Footer`. |

## Spacing and layout

- Stage: `fixed right-0 top-0 z-40 flex flex-col overflow-y-auto overscroll-contain bg-surface-2`, with `left` / `bottom` from the inset.
- "Live preview" wrapper: `sticky top-0 z-10 self-start p-3` (12px). The pill: `rounded-full bg-surface-1/90 px-2.5 py-1.5 shadow-sm backdrop-blur`, `11-SB` (11/12, 600, +0.5%) uppercase `type-2` (#71717a).
- The footer copy sits at the bottom of the stage (`mt-auto`), the way it ends a page.

## Responsive behaviour

| Width | Behaviour |
|---|---|
| Phone (< 640) | Editor is a bottom sheet (`58svh`, or a 64px bar while peeking); the stage fills the space above it. |
| Tablet (640–1023) | Editor is the 400px left pane; the stage fills the rest. The footer inside responds to the stage's width (container queries). |
| Desktop (≥ 1024) | Same as tablet. |

Phone rules (CLAUDE.md): Reset all and Done stack full width at the bottom of the sheet (from `EditorPane`). The stage has no buttons of its own.

## Motion

| What moves | Property | Duration | Easing | Trigger |
|---|---|---|---|---|
| Stage | `opacity 0 → 1` (exit reverses) | 0.35s | `[0.22, 1, 0.36, 1]` | Open, close |
| Stage | `left`, `bottom` | 550ms | `cubic-bezier(0.22,1,0.36,1)` | Peek, breakpoint change |
| Editor pane / sheet | see `EditorPane` | 0.55s | app curve | Open, close |

## Accessibility

- The editor is non-modal (`modal={false}`): no overlay, so the stage can scroll. Esc, ✕ and Done close it; clicks outside don't.
- The stage's footer copy keeps its links and buttons focusable, but activating them does nothing.
- "Live preview" is plain text, not a heading or live region.

## Content

"Live preview" (stage label). Other copy is in `Footer`.

## Usage

- **Do:** keep the stage's footer and the page footer on the same `footer.config`, so edits show in both.
- **Don't:** make the stage clickable; it would navigate away from the editor.

## Known gaps

- The stage's links stay in the tab order even though they do nothing.
- The scroll lock sets `document.documentElement.style.overflow` directly, separate from Radix's own lock used by the modal cover editor.
- Unlike `CoverSection`, opening the editor doesn't scroll the page; the stage covers it instead.
