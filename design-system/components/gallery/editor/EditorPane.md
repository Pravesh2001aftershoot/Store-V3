# EditorPane

The shell shared by every gallery editor: a left pane on tablet and desktop, a collapsible bottom sheet on phones, with a header, underlined tabs, a scrolling body and a Reset / Done footer.

| | |
|---|---|
| Source | `src/gallery/templates/editor/EditorPane.jsx` (`export default EditorPane`, plus `PANE_W`, `SHEET_H`, `PEEK_H`) |
| Used in | Client side: `CoverEditor`, `FooterEditor`, `SectionEditor`. The constants are also read by `CoverSection`, `FooterSection` and `SectionEditor` to inset their live preview. Dashboard: imported directly by `GridEditor`, `GalleryInfoEditor`, `PortfolioEditor` and `WebsiteEditor` (with `resetLabel` "Reset section" / "Reset website"), and through the three gallery editors in `DesignStep` (`inline` when docked) |
| Built on | Radix Dialog (`@radix-ui/react-dialog`), framer-motion (`motion`, `AnimatePresence`), Phosphor `ArrowCounterClockwise`, `CaretDown`, `CaretUp`, `Check`, `X`, the `Button` (Done, Reset, the phone Preview / Edit) and `IconButton` primitives, `cn()` |

## Anatomy

1. **Container**: a fixed left pane (tablet/desktop), a fixed bottom sheet (phone), or an in-place column (`inline`). All `surface-1` (#ffffff).
2. **Overlay** (modal only): a transparent full-screen `Dialog.Overlay` that blocks clicks on the page without hiding it.
3. **Grab handle** (phone sheet only): a 40×4px `border` (#e4e4e7) bar in a full-width button.
4. **Header row**: the title (`Dialog.Title`), then the Preview / Edit button (a secondary `Button`, phone sheet only), then the ✕ close circle (when `onClose` is set).
5. **Tab bar** (only with 2+ tabs): underlined text tabs sitting on the header's bottom border, with a sliding 2px underline.
6. **Body**: the scrolling area that holds `children`, keyed on the tab so it crossfades.
7. **Footer** (when there's `onReset` or `onClose`): "Reset all" (ghost) on the left, "Done" (primary) on the right.

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `open` | boolean | | Shows the pane. Inline panes render nothing while `false`. |
| `onClose` | function | | Called by ✕, Done, Esc. Leave it out (inline only) for an always-open pane: no ✕, no Done, Esc does nothing. Floating panes need it. |
| `phone` | boolean | | Bottom sheet layout instead of the left pane. The caller decides (`useBreakpoint() === 'mobile'` in the gallery, `!docked` in the dashboard). |
| `peek` | boolean | | Phone sheet only: collapses the sheet to the 64px bar. |
| `onPeek` | `(next: boolean) => void` | | Called by the grab handle and the Preview / Edit pill. |
| `title` | string | | Header title. Also keys the tab underline's `layoutId` (`editor-tab-{title}`). |
| `previewLabel` | string | `'Preview'` | The grab handle's `aria-label` while the sheet is open. |
| `tabs` | `[{ id, label }]` | | Tab list. With 0 or 1 tab no tab bar renders. Required: `tabs.length` is read unguarded. |
| `tab` | string | | Current tab id. Keys the body animation. |
| `onTab` | `(id) => void` | | Called on tab click. |
| `onReset` | function | | Shows the Reset button in the footer. |
| `resetLabel` | string | `'Reset all'` | Reset button text, for example "Reset section". |
| `modal` | boolean | `true` | `false` drops the overlay and the scroll lock, so the preview beside the pane can scroll. |
| `inline` | boolean | `false` | Renders in place (fills its parent) with no motion, no overlay and no phone sheet. Used by the dashboard to dock editors. |
| `children` | node | | The current tab's controls. |

Exported constants: `PANE_W = 400` (pane width in px), `SHEET_H = '58svh'` (open sheet height), `PEEK_H = 64` (collapsed bar height in px).

## Variants

| Variant | Background | Text / icon | Border | Shadow | Use for |
|---|---|---|---|---|---|
| Left pane (`phone` false) | `surface-1` | `type-0` (#181818) title | none on the container; hairlines inside | `shadow-2xl` | Tablet and desktop editing beside a live preview |
| Bottom sheet (`phone` true) | `surface-1` | `type-0` | none on the container | `shadow-2xl` | Phones; collapses to a bar to see the preview |
| Inline (`inline`) | `surface-1` | `type-0` | none | none | Dashboard Design step, docked beside its own preview |
| Modal (`modal` true, default) | Transparent overlay | | | | `CoverEditor` (cover is the preview, no scrolling needed) |
| Non-modal (`modal={false}`) | No overlay | | | | `FooterEditor`, `SectionEditor`, whose preview stages scroll |

## Sizes

Fixed size. One row.

| Scale | Prop value | Height | Width | Padding (x / y) | Radius |
|---|---|---|---|---|---|
| M | — | Pane: full height minus 8px top and bottom (`inset-y-2`). Sheet: `58svh`, or 64px when `peek`. Inline: 100% of parent. | Pane: 400px. Sheet: full width. | 20px (`px-5`) for header, body and footer | Pane `rounded-2xl` (16px). Sheet `rounded-t-2xl` (16px top corners). Inline none. |

Inner parts:

| Part | Height | Padding | Type token | Icon | Radius |
|---|---|---|---|---|---|
| Title | 20px line | | `16-SB` (16/20, 600), `truncate` | | |
| Preview / Edit button | 36px (`Button variant="secondary" size="lg"`) | 12px left / 16px right | `14-M` | 16px `CaretDown` / `CaretUp` | `rounded-full` |
| ✕ close | 36×36px (`h-9 w-9`) | | | 16px `X` | `rounded-full` |
| Tab | 40px (`h-10`) | none, 24px between tabs (`gap-6`) | `13-M` (13/20, 500) | | |
| Reset | 32px (`Button` ghost `md`); 48px on phones | 14px x | `13-M` | 16px `ArrowCounterClockwise` | `rounded-full` |
| Done | 40px (`Button` `md`); 48px on phones | 20px x | `14-M` (14/20, 500) | 16px bold `Check` | `rounded-full` |

## States

| State | Trigger | Background | Text / icon | Border / ring | Other (opacity, scale, cursor) |
|---|---|---|---|---|---|
| Default | Open | `surface-1` | Title `type-0` | Header `border-b border` (#e4e4e7), footer `border-t` | |
| Hover (pill, ✕) | Pointer over | `surface-2` (#f6f6f6) → `surface-3` (#e4e4e7) | | | `transition` (CSS default 150ms) |
| Hover (tab) | Pointer over | | `type-2` (#71717a) → `type-0` | | |
| Selected tab | `tab === t.id` | | `type-0` | 2px `type-0` underline at the bottom (`h-0.5`), sitting on the header border (`-mb-px`) | `aria-selected="true"` |
| Focus-visible | Keyboard | | | Browser default outline on the pills. The ✕ (`IconButton`) shows a 2px `ring` with a 2px offset; the tabs (`Tabs size="sm"`) turn `type-0` and underline their text. Buttons in the footer use the `Button` ring (2px `ring` #181818, 2px offset). | |
| Pressed | `:active` | | | | Reset and Done scale to 0.98 (from `Button`) |
| Collapsed / peek (phone) | `peek` true | | Pill reads "Edit" with `CaretUp` | Header loses its bottom border | Height 64px. Tab bar hidden. Body `invisible`. Footer not rendered. |
| Expanded (phone) | `peek` false | | Pill reads "Preview" with `CaretDown` | | Height `58svh` |
| No tabs | `tabs.length <= 1` | | | | Header gets 12px bottom padding (`pb-3`) instead of the tab bar |
| Not closable | No `onClose` (inline only) | | | | No ✕, no Done. Footer shows only when `onReset` is set. |
| No footer | Neither `onReset` nor `onClose` | | | | Footer not rendered |
| Disabled | | | | | Not built in |
| Loading | | | | | Not built in |
| Error | | | | | Not built in |
| Empty | | | | | Not built in; the body shows whatever `children` render |

## Spacing and layout

- **Pane (tablet/desktop):** `fixed z-50`, 8px from the top, bottom and left (`inset-y-2 left-2`), 400px wide (`style.width = PANE_W`). `flex flex-col`.
- **Sheet (phone):** `fixed z-50 inset-x-0 bottom-0`, height from `style.height` (`58svh` or 64px).
- **Overlay:** `fixed inset-0 z-50`, transparent, only when `modal`.
- **Inline:** `flex h-full min-h-0 flex-col`. The parent sets the width.
- **Header:** `shrink-0 px-5`. Desktop row has 16px top padding (`pt-4`); phone row 2px (`pt-0.5`) under the grab handle. Row gap 8px (`gap-2`). Grab handle button: 10px top, 4px bottom (`pt-2.5 pb-1`).
- **Tab bar:** 8px below the title row (`mt-2`), tabs 24px apart (`gap-6`), left-aligned, `-mb-px` so the underline sits on the header border.
- **Body:** `min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-5`; the inner wrapper has 16px top and 24px bottom padding (`pt-4 pb-6`).
- **Footer:** `border-t px-5`, 12px top padding (`pt-3`), bottom padding `calc(12px + env(safe-area-inset-bottom))`, 8px gap (`gap-2`). Reset pulls 8px left (`-ml-2`) on tablet/desktop so its label lines up with the body text. A `flex-1` spacer pushes Done right.

## Responsive behaviour

The pane does not read the window size. The caller passes `phone`. In the gallery that's `useBreakpoint() === 'mobile'` (< 640).

| Width | Behaviour |
|---|---|
| Phone (< 640) | Bottom sheet, `58svh` tall, with a grab handle and a Preview / Edit pill that collapse it to a 64px bar so the whole preview shows. Footer: Reset and Done stack full width, 48px each, Done on top (`max-sm:flex-col-reverse max-sm:items-stretch max-sm:h-12 max-sm:w-full`), per CLAUDE.md rule 1. Done sits at the bottom of the sheet, which meets rule 2 ("editor panes already keep their actions at the bottom"). The pane has no dropdowns of its own; rule 3 is up to the controls inside. |
| Tablet (640–1023) | 400px left pane, 8px inset, rounded 16px. Footer in one row: Reset left, Done right. |
| Desktop (≥ 1024) | Same as tablet. |
| Inline (dashboard docked) | Fills its column. No sheet, no grab handle, no Preview pill, whatever the width. The footer still stacks below 640 through the `max-sm:` classes. |

## Motion

| What moves | Property | Duration | Easing / spring | Trigger |
|---|---|---|---|---|
| Pane | `x` `-100%` → `0`; exit → `-110%` | 0.55s | `[0.22, 1, 0.36, 1]` | Open / close (tablet, desktop) |
| Sheet | `y` `100%` → `0`; exit → `100%` | 0.55s | `[0.22, 1, 0.36, 1]` | Open / close (phone) |
| Sheet | `height` `58svh` ↔ 64px | 500ms | `cubic-bezier(0.22,1,0.36,1)` (Tailwind `transition-[height]`) | Grab handle or Preview / Edit |
| Tab underline | position (`layoutId="editor-tab-{title}"`) | 0.4s | `[0.22, 1, 0.36, 1]` | Tab change |
| Body | `opacity 0 → 1`, `y 8 → 0`; exit `opacity → 0`, `y → -8` | 0.2s | `[0.22, 1, 0.36, 1]`, `AnimatePresence mode="wait"`, `initial={false}` | Tab change |
| Pills, ✕, tabs | colour | 150ms | CSS default (`transition`) | Hover |
| Inline pane | none | | | Renders in place without motion |

## Accessibility

- Radix `Dialog` gives `role="dialog"` and Esc to close (through `onOpenChange` → `onClose`). `Dialog.Title` names it. `aria-describedby` is set to `undefined` on purpose (no description).
- `onInteractOutside` is prevented, so taps on the preview never close the pane. Only ✕, Done and Esc close it.
- `onOpenAutoFocus` is prevented, so focus stays where it was when the pane opens. Keyboard users have to Tab into it.
- Modal panes trap focus and lock page scroll (Radix). Non-modal and inline panes do neither.
- ✕ is `Dialog.Close` with `aria-label="Close"`.
- Grab handle: `aria-label` is "Show settings" while collapsed, `previewLabel` (for example "Preview cover") while open.
- The Preview / Edit pill has visible text but no `aria-expanded` or `aria-pressed`.
- Tabs: `role="tablist"` / `role="tab"` with `aria-selected`. No `aria-controls`, no `tabpanel`, no arrow-key navigation; each tab is its own Tab stop.

## Content

- Titles in use: "Customize cover", "Customize footer", "Customize headings".
- Preview labels: "Preview cover", "Preview footer", "Preview heading". Default "Preview".
- Pill: "Preview" (open) / "Edit" (collapsed).
- Footer: "Reset all" (default `resetLabel`) and "Done".
- Close label: "Close". Collapsed handle label: "Show settings".

## Usage

- **Do:** pass `modal={false}` when the preview beside the pane needs to scroll, and lock page scroll yourself (as `FooterSection` and `SectionEditor` do).
- **Do:** inset the live preview by `PANE_W + 16` on tablet/desktop and by `SHEET_H` / `PEEK_H` on phones, so nothing hides under the pane.
- **Do:** give each editor a unique `title`; it keys the tab underline.
- **Don't:** use it with 5+ tabs on phones. The tab bar doesn't scroll sideways.
- **Don't:** leave out `onClose` on a floating (non-inline) pane. Esc would throw.

## Known gaps

- No custom focus-visible ring on the pills, ✕ or tabs; they fall back to the browser outline.
- Focus doesn't move into the pane on open (`onOpenAutoFocus` prevented), and non-modal panes don't trap focus.
- Tabs lack `aria-controls` / `tabpanel` and arrow-key navigation.
- The Preview / Edit pill doesn't expose its state (`aria-expanded`).
- Reset is `sm` (32px) and Done is `md` (40px) on tablet/desktop, so the footer buttons differ in height.
- `tabs` has no default; passing nothing throws on `tabs.length`.
- The tab underline `layoutId` comes from `title`, so two open panes with the same title would share it.
- The tab bar doesn't scroll, so long or many tab labels overflow on narrow widths.
