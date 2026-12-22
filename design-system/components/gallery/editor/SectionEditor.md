# SectionEditor

The collection heading editor: two tabs (Templates, Text) in the shared `EditorPane`, plus its own live preview stage showing the heading over a few of the collection's photos.

| | |
|---|---|
| Source | `src/gallery/templates/set-header/SectionEditor.jsx` (`export default SectionEditor`). Options and rules in `set-header/config.js` |
| Used in | `GalleryPage` (opened by the pencil on a collection heading, panel kind `heading`). Dashboard: `DesignStep`, `inline` when docked (no stage, no `onClose`), floating otherwise |
| Built on | `EditorPane` (`modal={false}`), `FitThumb`, `SectionHeader`, the client `Select` (`src/components/ui/Select.jsx`), controls `Label`, `Section`, `Segmented`, `Switch`, `TextField`, the Foundations [TemplateCard](../../primitives/TemplateCard.md), `useBreakpoint`, framer-motion, Phosphor `ArrowCounterClockwise` |

## Anatomy

1. **Preview stage** (not inline): a fixed `background` (#fafafa) panel beside or above the pane, with a sticky "Live preview · {collection}" pill, the heading, and up to 6 of the collection's photos.
2. **Shell**: `EditorPane`, title "Customize headings", non-modal.
3. **Tabs**: Templates · Text. Opens on Templates.
4. **Templates tab**: two switch rows (and the collection picker), then one column of 5 template cards.
5. **Text tab**: an intro hint (with picker and restore button), Position, then Label, Title and Note groups, each a field plus Font family / Weight dropdowns and a Text size control.
6. **Footer**: "Done" only (no Reset); hidden when docked without `onClose`.

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `open` | boolean | | Shows the editor and the stage. Opening also expands the phone sheet (`peek` back to `false`). |
| `onClose` | function | | ✕ / Done / Esc. Left out by the dashboard's docked editor. |
| `collection` | string | | The collection being edited (its title). |
| `onCollection` | `(title) => void` | | Called by the collection picker. |
| `sections` | `[{ title, start, end }]` | | Collections with their photo ranges. |
| `headings` | headings hook result | | `state` (`perSet`, `type`), `words`, `scoped`, `setPerSet`, `setType`, `setPieceType`, `setContent`, `clearContent`, `reset`. |
| `photos` | array | | Ordered gallery photos; the stage shows the collection's first 6. |
| `cover` | object | | Passed by both callers but not read. |
| `inline` | boolean | `false` | Docks the pane in place and drops the stage. |

The component works out `phone` itself (`useBreakpoint() === 'mobile'`, < 640) and owns `peek`. Saved per gallery with `forGallery('sections', …)` (key `store-v3:gallery:{id}:sections`).

## Variants

| Variant | What changes |
|---|---|
| Shared layout ("Different layout for each set" off, default) | One template, position and details for every heading. No collection picker; the editor edits the heading whose pencil opened it. Text tab hint: "Each section header has its own words. Layout and style are shared by all of them." Label hint ends "on every collection". |
| Per set (on) | A collection picker shows in both tabs. Template, position, size, spacing and the label and note switches change only this collection. Type and Match cover still change every heading. Text tab hint: "Each section header has its own words and layout. Type is shared by all of them." Label hint ends "on {collection}". |
| Match the cover's title (on, default) | Text alignment and the title's Font family, Weight and Text size are locked at 45%. Template thumbnails use the cover's title size and alignment. |

Controls also follow the template (`SUPPORTS`): **Text alignment** only for Classic and Numbered; **Title side** only for Split; the Note hint changes for Split.

## Sizes

Fixed size (the `EditorPane`).

| Scale | Prop value | Height | Padding (x / y) | Gap | Type token | Icon | Radius |
|---|---|---|---|---|---|---|---|
| M | — | Pane height | 20px from the pane | Sections 20px | See each part below | 13–14px | See below |

## Preview stage

- `fixed right-0 top-0 z-40`, scrolls on its own (`overflow-y-auto overscroll-contain`), `bg-background`. Inset: `left: PANE_W + 16` (416px) on tablet/desktop; `left: 0` and `bottom: 58svh` (or 64px when collapsed) on phones.
- Sticky label row, 12px padding (`p-3`), `11-SB` uppercase `type-2`: a pill `rounded-full`, `surface-1-90`, `backdrop-blur`, `shadow-sm`, 10px x / 6px y padding, "Live preview · {collection}".
- Content `max-w-[1800px]`, 16px sides (32px from `md`), 32px bottom padding: the `SectionHeader` for this collection, then a 3-column grid (8px gap, 90% opacity) of up to 6 photos, each 4:5 on `surface-2`.
- While open (and not inline) the page behind can't scroll (`document.documentElement.style.overflow = 'hidden'`).

## Templates tab

### Switch rows (untitled `Section`)

- "Different layout for each set": `14-M type-0` text + `Switch` (same label), `gap-3`.
- While on, the **collection picker** under it.

### Collection picker

The client `Select`, titled "Collection", options "{title} · {n} photos". Trigger (`FIELD`): 40px (`h-10`), full width, `rounded-full`, `surface-2` (#f6f6f6), transparent border (`type-0` on focus), 16px left / 40px right padding, `14-M type-0`, a 16px `CaretDown` 16px from the right. Native `<select>` from 768px up; below 768px a button that opens the `BottomSheet` (title "Collection", 48px `16-R` rows, check on the chosen one).

### Template cards

- One column, 16px apart (`space-y-4`), 20px under the switch row (`mt-5`). Order: Classic, Centered, Split, Numbered, Inline.
- Card: a Foundations [TemplateCard](../../primitives/TemplateCard.md), full width (`aria-label="{name} template"`, `aria-pressed`). Frame `rounded-xl`, 2px padding, a ring. Name `13-M type-0`, 8px below.
- Thumbnail: `FitThumb aspect="3/1"` on `bg-background`, rendering `SectionHeader` at 1280px with the current words and type (about 119px tall in the pane). An empty note is filled with "Quiet moments before the ceremony, as the light turned gold." so note-based templates keep their shape.

| State | Frame ring | Badge |
|---|---|---|
| Default | 1px `border` | none |
| Hover | 1px `edge-3` | none |
| Focus-visible | 2px `edge-focus` ring with a 2px offset round the card | |
| Selected | 2px `edge-0` | 20px `primary` circle with a 12px bold `Check` in `primary-foreground`, a 2px `surface-1` ring and a shadow, 8px from the top right |

## Text tab

### Intro (`Section` with hint only)

- Hint: see Variants.
- Collection picker while per set is on.
- "Match the cover’s title": `14-M type-0` text with a `12-R type-2` line 2px under it, "Use the cover title’s font, weight, size and alignment", + `Switch`. It sits first in the tab, above Position, because it locks the alignment and the title's type below it.

### Position

| Control | Options | Info (ⓘ) | Shows for |
|---|---|---|---|
| Text alignment | Left · Center · Right | "Where the heading sits across the page", or "Set by the cover while Match the cover’s title is on" | Classic, Numbered. Locked while matching the cover. |
| Title side | Title left · Title right | | Split |
| Space around | Compact · Regular · Airy | "Room above and below the heading" | All |

### Label, Title, Note (three untitled `Section`s)

Each is a `TextField`, then a **font row**, then a **Text size** `Segmented` (Small · Medium · Large).

| Piece | Limit | Placeholder | Hint | Switch | Text size info | Locked by Match cover |
|---|---|---|---|---|---|---|
| Label | 32 | "{n} photos" | "Small text with the title · shown on every collection" / "· shown on {collection}", or "Hidden on every collection" / "Hidden on {collection}" when off | "Show label" | "Size of the label" | No |
| Title | 40 | The collection name | "The collection’s heading", or "Empty — “{collection}” is shown" | none | "Size of the title" (or the cover message) | Font family, Weight, Text size |
| Note (multiline) | 160 | "Add a few words about this collection" | "Sits beside the title" (Split) or "Optional — a line or two under the title"; "Hidden on every collection" / "Hidden on {collection}" when off | "Show note" | "Size of the note" | No |

**Font row** (`FontRow`): two columns, 12px gap. Each has a `Label` ("Font family", "Weight") and a `Select` with the same 40px `surface-2` pill trigger as the picker. Font family: Sans, Serif, Classic, Mono. Weight: Light, Regular, Bold. The bottom sheet is titled "Font family" / "Weight".

**Locked** (`Locked` wrapper): while Match the cover's title is on, the wrapped controls fade to 45% (`opacity-45`), ignore pointer input (`pointer-events-none select-none`) and carry `aria-disabled`. Inside it, controls stack 16px apart (`space-y-4`).

## States

| State | Trigger | What changes |
|---|---|---|
| Default | Open | Templates tab; sheet expanded on phones. |
| Per set on | Switch | Picker appears in both tabs; hints change. |
| Match cover on | Switch (default on) | Alignment and title type at 45%, no clicks, `aria-disabled`. Thumbnails follow the cover's size and alignment. |
| Label off | Label switch | Label field at 60%, hint "Hidden …"; its Font family, Weight and Text size controls are hidden. |
| Note off | Note switch | Note field at 60%, hint "Hidden …"; its Font family, Weight and Text size controls are hidden; the heading shows no note. |
| Title empty | Blank title | Hint "Empty — “{collection}” is shown" (no error styling). |
| Counter near / at limit | 90% / 100% | Counter `type-warning` / `type-error`. |
| Template selected | `layout.template === id` | 2px `type-0` ring and dark check badge. |
| Phone collapsed | Grab handle or "Preview" | Sheet to 64px; the stage grows to `bottom: 64px`. |
| Error, loading | | Not handled. |

## Spacing and layout

- Switch rows: `flex items-center justify-between gap-3`; the section's 12px stack gap between them.
- Template list 16px gap, 20px under the switches.
- Font row 12px column gap. Locked groups 16px stack gap (other groups 12px).
- Pane padding and dividers come from `EditorPane` and `Section`.

## Responsive behaviour

| Width | Behaviour |
|---|---|
| Phone (< 640) | `EditorPane` bottom sheet (`58svh`, collapses to 64px); the stage fills the space above it and follows the collapse. Done spans the full width of the sheet footer (rule 1); there's no Reset. Dropdowns (picker, Font family, Weight) open as a `BottomSheet` (rule 3). |
| Tablet (640–1023) | 400px left pane, stage to the right. From 640 to 767 the dropdowns still open as a bottom sheet (`Select` switches at 768); from 768 they're popover lists. |
| Desktop (≥ 1024) | Same as tablet, popover lists. |
| Dashboard docked | `inline`: no stage, always open (no ✕ or Done). |
| Dashboard not docked | Not inline: the editor uses its own breakpoint, so on a tablet it opens as a left pane with its own stage while the other Design editors open as sheets. |

## Motion

| What moves | Property | Duration | Easing | Trigger |
|---|---|---|---|---|
| Stage | opacity 0 → 1 (and back) | 0.35s | `[0.22, 1, 0.36, 1]` | Open / close |
| Stage | `left` / `bottom` | 550ms | `cubic-bezier(0.22,1,0.36,1)` | Sheet collapse, breakpoint change |
| Pane / sheet, tabs, tab body | see `EditorPane` | 0.55s / 0.4s / 0.2s | app curve | Open, tab change |
| Locked controls | opacity 100% ↔ 45% | 150ms | CSS default (`transition-opacity`) | Match cover toggled |
| Segmented pill, Switch knob | see those specs | 0.35s / 0.25s | app curve | Value change |
| Card rings | colour | 150ms | CSS default | Hover, focus, selection |
| Bottom sheet (phone dropdowns) | `y 100% → 0` | 0.35s | app curve | Open |
| Headings on the page and stage | none | | | Change instantly |

## Accessibility

- Dialog, title and tabs from `EditorPane`. Non-modal: no focus trap.
- Template cards (`TemplateCard`) are buttons with `aria-label="{name} template"` and `aria-pressed`, with a 2px `edge-focus` focus ring round the card. Thumbnails are `inert`.
- Dropdowns are labelled: the trigger gets `aria-label` from `title`; it has `aria-haspopup` and `aria-expanded`, and the popover and the phone sheet are a `listbox` of `option`s with `aria-selected`.
- Switches have their own labels ("Different layout for each set", "Match the cover’s title", "Show label", "Show note").
- ⓘ icons carry their text as `aria-label` and `title`.
- Locked controls carry `aria-disabled` but stay focusable and keyboard-operable: a keyboard user can still change a locked select or segmented option.
- The stage is decorative (`alt=""` photos) and not announced.

## Content

- Title "Customize headings". Preview label "Preview heading". Tabs "Templates", "Text".
- Stage pill "Live preview · {collection}".
- Template names: "Classic", "Centered", "Split", "Numbered", "Inline".
- Switch rows: "Different layout for each set"; "Match the cover’s title" / "Use the cover title’s font, weight, size and alignment".
- Picker options "{title} · {n} photos".
- All other labels, hints, placeholders and info texts are in the tab tables above.

## Usage

- **Do:** leave Match the cover's title on by default so the cover and grid read as one piece.
- **Do:** keep type shared; only layout and words are per collection.
- **Don't:** add a control to Position without listing it in `SUPPORTS`; the editor shows only what the template uses.

## Known gaps

- `cover` is accepted but never read.
- The selected badge is a `type-0` circle with a white check; the cover and footer editors use a white circle with a dark check.
- `Select` treats < 768 as phone while the editor treats < 640 as phone, so 640–767 gets a left pane with bottom-sheet dropdowns.
- The `FIELD` trigger class repeats `w-full` and `md:w-full`, and the wrapper repeats `w-full md:flex md:w-full`, to undo `Select`'s `md:w-auto` defaults.
- `Locked` uses 45% while the cover and footer editors fade disabled groups to 50%, and `Locked` stacks at 16px against the section's 12px.
- `aria-disabled` doesn't stop keyboard input on locked controls.
- The stage's sticky pill uses `shadow-sm` and `surface-1-90` with blur, the only frosted element in the editors.
- In the dashboard (not docked) the editor ignores the `phone` / `peek` the other Design editors share and uses its own.
- Headings don't animate between templates (Interaction.md gap 14).
