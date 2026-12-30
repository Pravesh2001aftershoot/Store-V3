# Select

A dropdown that opens a popover list of options on tablet and desktop (never the browser's native menu) and opens a bottom sheet of options on phones. One component for both sides: the photographer dashboard's own Select was merged into it.

| | |
|---|---|
| Source | `src/components/ui/Select.jsx` (`export function Select`, plus `SELECT_SIZE_NAMES`, `SELECT_CORNER_NAMES`, `SELECT_VARIANT_NAMES`), re-exported from `src/components/ui/index.jsx` |
| Used in | Client: portfolio `WorkGrid` (Sort by), the gallery heading editor `SectionEditor` (Collection, Font family, Weight). Dashboard: 28 places (catalog and package lines, the Settings step's Web size and High res resolution, analytics and billing filters, carriers, contact type, gallery and set pickers, Account fields) |
| Built on | A `<button>` trigger plus `Popover` on tablet and desktop, `BottomSheet` (same file) on phones; Phosphor `CaretDown` and `Check`; a local `useIsPhone()` media-query hook; `cn()` |

## Anatomy

1. **Wrapper**: a `relative inline-flex` box that holds the trigger and the caret. It takes `className` (layout only: width, margin, flex).
2. **Trigger**: `w-full` inside the wrapper. A `<button>` showing the current option's label (or the placeholder) on every width; it opens the popover list or, on phones, the sheet.
3. **Caret**: a `CaretDown` (12px at `sm`, 16px otherwise) in `--ui--text-select-caret`, vertically centred, ignoring clicks.
4. **Option sheet** (phones only): a `BottomSheet` titled with `label`, holding a list of option rows.
5. **Option row** (phones only): a 48px full-width button with the label on the left and a 20px `Check` on the right when it is the current value.
6. **Action row** (optional, `action`): one row above the options on every width (36px+, `text-14-m`, 16px icon in the popover; 48px, `text-16-m`, 20px icon in the sheet), then a 0.5px `--ui--border-select-divider` line with 4px above and below. It isn't an option: it has no ✓ and never becomes the value.

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `value` | string or number | | The current value. Should match an option's `value`. |
| `onChange` | `(value) => void` | | Called with the picked option's value. Receives the value itself, not an event. |
| `options` | `[{ value, label, disabled? }]` | | The choices, in order. A `disabled` option can't be picked (greyed in the native list, `type-3` in the sheet). |
| `label` | string | | Names the control: `aria-label` on the select and the phone button, the sheet's title and the list's `aria-label`. Always pass one. |
| `placeholder` | string | | Shown in `type-3` while `value` matches no option (a disabled first option on desktop, the button text on phones). |
| `size` | `sm` · `md` · `lg` | `md` | Height, type and caret; see Sizes. |
| `corner` | `pill` · `rounded` · `sharp` | `pill` | Corner style, the same as `Button`: `rounded-full`; 4px, or 6px at `lg` (44px), for dashboard forms and rows; or square. |
| `variant` | `outline` · `muted` · `subtle` | `outline` | The fill and edge; see Variants. |
| `action` | `{ label, icon?, onClick }` | | One action row at the top of the list (a Phosphor icon component for `icon`). Picking it closes the list and calls `onClick`; `onChange` isn't called. Settings › Preset uses it for "New preset". |
| `className` | string | | On the wrapper, for layout only (`w-full`, `w-[200px] max-sm:w-full`, `min-w-0 flex-1`). Don't restyle the trigger. |

## Variants

| Variant | Background | Text / caret | Border | Use for |
|---|---|---|---|---|
| `outline` (default) | `surface-1` (#ffffff) | `type-0` text, `type-2` caret | 0.5px (`--stroke`) `edge-4` (#e4e4e7) | Sort controls (`WorkGrid`), dashboard forms at `lg` |
| `muted` | `surface-2` (#f6f6f6) | `type-0`, `type-2` caret | transparent | Dropdowns inside editor panes (`SectionEditor`, the store editors' side panel) |
| `subtle` | `surface-0` (#fafafa) | `type-0`, `type-2` caret | 0.5px (`--stroke`) `edge-4` | Dashboard rows and lists (`sm`, `rounded`) |

## Sizes

| Scale | Prop value | Height | Padding (left / right) | Type token | Caret | Use |
|---|---|---|---|---|---|---|
| S | `sm` | 36px (`h-9`) | 12px / 32px (`pl-3 pr-8`) | `text-13-r` | 12px, 12px from the right | Dashboard rows, toolbars (`WorkGrid`) |
| M | `md` (default) | 40px (`h-10`) | 16px / 40px (`pl-4 pr-10`) | `text-14-r` | 16px, 16px from the right | Client sort and editor dropdowns |
| L | `lg` | 44px (`h-11`) | 14px / 36px (`pl-3.5 pr-9`) | `text-14-r` | 16px, 12px from the right | Next to a 44px `Field` in forms |

The right padding leaves room for the caret. Phone option rows are 48px (`h-12`), 12px side padding (`px-3`), `text-16-r` (16/20, 400), `rounded-lg`.

### Tokens (L1)

`--ui--{surface|text|border}-select[-{part}][-{state}]` in `src/index.css`, each pointing at a semantic token. Trigger: `surface-select` → `surface-1`, `surface-select-muted` → `surface-2`, `surface-select-subtle` → `surface-0`; `border-select` → `edge-4`, `border-select-muted` → transparent, `border-select-hover` → `edge-3`, `border-select-focus` → `edge-focus`; `text-select` → `type-0`, `text-select-placeholder` → `type-3`, `text-select-caret` → `type-2`. Phone options: transparent, `surface-2` on hover, press and keyboard focus; `type-1` text, `type-0` when selected, `type-3` when disabled (`text-select-option-disabled`). Action row: `surface-select-action` → transparent, `-hover` / `-active` / `-focus` → `surface-2`; `text-select-action` → `type-0`; `border-select-divider` → `edge-4`. The sheet itself uses the `BottomSheet` tokens. Storybook: Foundations/Select › Tokens (L1) and › Sizes, corners and variants.

## States

| State | Trigger | What changes |
|---|---|---|
| Default | | As in Variants. |
| Hover | Pointer over the trigger | The border turns `edge-3` (#a1a1aa) (`--ui--border-select-hover`); a `muted` select gains that edge. |
| Focus | Keyboard focus on the trigger | The border turns `edge-focus` (#181818) (`--ui--border-select-focus`). |
| Placeholder | `value` matches no option and `placeholder` is set | The placeholder in `type-3`. |
| Open (tablet / desktop) | Click, Enter or Space on the trigger | A `Popover` the width of the trigger under it, fading and dropping in (`0.15s`). Rows are 36px+ (`14-R`) in a list at most 288px tall (`max-h-72`) that scrolls; the chosen one has a ✓; focus lands on it. ↑ ↓ move between rows, Enter picks, Esc or an outside click closes. |
| Open (phone) | Tap the trigger | The bottom sheet slides up with every option; `aria-expanded="true"` on the trigger. |
| Selected option (phone) | The row whose `value` equals `value` | Text `type-0` and a 20px `Check` on the right. Other rows are `type-1` (#474747) with no check. `aria-selected` on each row. |
| Option hover / press / focus (phone) | Pointer, press or keyboard on a row | Row background `surface-2`. |
| Action row | `action` set; click, tap or Enter on it | Closes the list and calls `action.onClick()`. The value doesn't change. ↑ ↓ reach it with the options. |
| Disabled option | `disabled: true` | Can't be picked; `type-3` text in the sheet (no fade). |
| Pick (phone) | Tap a row | Calls `onChange(value)` and closes the sheet. |
| Disabled select, loading, error | | Not built in. |

## Spacing and layout

- The wrapper is `inline-flex` and as wide as its content unless `className` sets a width. Callers set `w-full` in forms and grids, `shrink-0` in toolbars.
- The caret is absolutely placed and vertically centred (`top-1/2 -translate-y-1/2`).
- The phone sheet follows `BottomSheet` (`z-[80]`), so a select inside a dialog or an editor pane opens on top of it.

## Responsive behaviour

| Width | Behaviour |
|---|---|
| Phone (< 768, see Known gaps) | A `<button>` trigger opens a `BottomSheet` of options, per the CLAUDE.md rule that dropdowns open as a bottom sheet on phones. As wide as the caller sets it. |
| Tablet (768–1023) and desktop (≥ 1024) | The popover list under the trigger. |

The switch happens live: `useIsPhone()` listens to `matchMedia('(max-width: 767px)')`.

## Motion

| What moves | Property | Duration | Easing | Trigger |
|---|---|---|---|---|
| Option row | background | 150ms | Tailwind default `transition` | Hover (phone) |
| Sheet | See `BottomSheet` (slide 350ms, app curve; backdrop fade 250ms) | | | Open / close (phone) |

The popover fades and drops in (`opacity 0 → 1`, `y -4 → 0`, `scale 0.98 → 1`, `0.15s`, `[0.22, 1, 0.36, 1]`).

## Accessibility

- Tablet / desktop: a button with `aria-label={label}`, `aria-haspopup="listbox"` and `aria-expanded`; the list is a `listbox` of `option`s with `aria-selected`, with ↑ ↓ / Enter / Esc.
- Phone: the trigger is a `<button>` with `aria-label={label}`, `aria-haspopup="dialog"` and `aria-expanded`.
- The sheet is a `role="dialog"` labelled by `label`. The list is a `<ul role="listbox">` labelled by `label`; each row is a `<button role="option" aria-selected>`.
- Phone list keyboard support is Tab between rows and Enter / Space to pick. There are no arrow keys, and focus doesn't move into the sheet when it opens (see `BottomSheet`).
- The caret is decorative.

## Content

- `label` is a short noun phrase: "Sort by", "Collection", "Font family", "Weight". It is the sheet heading on phones, so write it as a title.
- Option labels are short and in sentence case. Real sets: "Newest", "Oldest", "Most photos" (`WorkGrid`); "Sans", "Serif", "Classic", "Mono" and "Light", "Regular", "Bold" (`SectionEditor`); "{collection} · N photos" (Collection).

## Usage

- **Do:** use it for every dropdown, client side and dashboard, so phones get the bottom sheet automatically.
- **Do:** always pass `label`; it is the accessible name and the sheet heading on phones.
- **Do:** change the look with `size`, `corner` and `variant`; `className` is for layout only.
- **Don't:** build a new sheet or popover for a list of options; reuse this.
- **Don't:** use it for actions (a ⋯ menu). It always shows a current value. One `action` row that adds a new choice (New preset) is fine; more than that is a `Menu`.

## Known gaps

- The phone switch is at 767px (`max-width: 767px`), not the 640px phone breakpoint in CLAUDE.md and `useBreakpoint()`. Between 640 and 767px it shows a sheet while the rest of the page (and the dashboard) uses its tablet layout. `SizePrompt` has its own `useIsPhone()` at 639px.
- No `disabled` prop on the whole select. Without a `placeholder`, an unmatched `value` shows blank on phones and the first option on desktop.
- The phone listbox has no arrow-key support.
