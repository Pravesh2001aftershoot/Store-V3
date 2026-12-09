# Select

A dropdown that is a native `<select>` on tablet and desktop and opens a bottom sheet of options on phones.

| | |
|---|---|
| Source | `src/components/ui/Select.jsx` (`export function Select`), re-exported from `src/components/ui/index.jsx` |
| Used in | 5 places: `Shop` (Sort by), portfolio `WorkGrid` (Sort by), and the gallery heading editor `SectionEditor` (3: Collection, Font family, Weight) |
| Built on | Native `<select>`; on phones a `<button>` plus `BottomSheet` (same file); Phosphor `CaretDown` and `Check`; a local `useIsPhone()` media-query hook; `cn()` |

## Anatomy

1. **Wrapper**: a `relative` flex box that holds the trigger and the caret.
2. **Trigger**: a 40px pill. A native `<select>` (`appearance-none`) on tablet and desktop; a `<button>` showing the current option's label on phones.
3. **Caret**: a 14px `CaretDown`, 16px from the right edge, that ignores clicks (`pointer-events-none`).
4. **Option sheet** (phones only): a `BottomSheet` titled with `title`, holding a list of option rows.
5. **Option row** (phones only): a 48px full-width button with the label on the left and an 18px `Check` on the right when it is the current value.

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `value` | string or number | | The current value. Must match an option's `value`. |
| `onChange` | `(value) => void` | | Called with the picked option's value. Receives the value itself, not an event. |
| `options` | `[{ value, label }]` | | The choices, in order. |
| `title` | string | | Names the control: `aria-label` on the native select, the sheet's title and the list's `aria-label` on phones. Every caller passes one ("Sort by", "Collection", "Font family", "Weight"). |
| `className` | string | | Merged with `cn()` on the wrapper. Used to control width (`w-full md:flex md:w-full`, `w-auto shrink-0 md:w-auto`). |
| `triggerClassName` | string | | Merged with `cn()` on the trigger (both the native select and the phone button). Used to restyle the pill; see Variants. |

No `disabled`, `placeholder` or `name` props.

## Variants

There is one built-in style. Two callers restyle it with `triggerClassName`.

| Variant | Background | Text / icon | Border | Shadow | Use for |
|---|---|---|---|---|---|
| Default (`Shop`) | `surface-1` (#ffffff) | `type-0` (#181818) text and caret (inherited on desktop, set on the phone button) | 1px `border` (#e4e4e7) | none | Sort controls in a page header |
| Toolbar (`WorkGrid`) | `surface-1`; `surface-2` (#f6f6f6) on hover | `type-0` | 1px `input` (#e4e4e7); `type-0` on focus | none | The portfolio toolbar, next to the 36px search and view toggle |
| Filled field (`SectionEditor`, `FIELD` const) | `surface-2` | `type-0`, `text-14-m` | transparent; `type-0` on focus | none | Dropdowns inside the heading editor pane, under a `13-M` label |

## Sizes

| Scale | Prop value | Height | Padding (x / y) | Gap | Type token | Icon | Radius |
|---|---|---|---|---|---|---|---|
| XS | — | — | — | — | — | — | — |
| S | (`WorkGrid` override `h-9`) | 36px | 14px left / 36px right (`pl-3.5 pr-9`) | — | `text-14-r` (14/20, 400) | 14px caret | `rounded-full` |
| M | (none, default) | 40px (`h-10`) | 16px left / 40px right (`pl-4 pr-10`) | — | `text-14-r`; `text-14-m` (14/20, 500) in `SectionEditor` | 14px caret | `rounded-full` |
| L | — | — | — | — | — | — | — |

The component has no `size` prop; the 36px size is a caller override. The 40px right padding leaves room for the caret. Phone option rows are 48px (`h-12`), 12px side padding (`px-3`), `text-16-r` (16/20, 400), `rounded-lg` (12px).

### Tokens (L1)

Colours come from its own L1 tokens in `src/index.css`, each pointing at an L0 primitive: `--ui--surface-select` (grey-0), `--ui--border-select` (grey-150), `--ui--text-select` (grey-900), `--ui--text-select-option` (grey-700), `--ui--text-select-option-selected` (grey-900), `--ui--surface-select-option-hover` (grey-75). The desktop trigger inherits its text colour; the phone sheet is `BottomSheet`'s tokens. Full list: DesignSystem.md › Foundation component tokens.

## States

| State | Trigger | What changes |
|---|---|---|
| Default | | As in Variants. |
| Hover | Pointer over the trigger | No change by default. `WorkGrid` adds `hover:bg-surface-2`. |
| Focus | Trigger focused | No change by default (`outline-none`, no ring). `WorkGrid` and `SectionEditor` add `focus:border-type-0`. `Shop` shows no focus at all. |
| Open (tablet / desktop) | Click, or Space / arrow keys on the select | The browser's native option list. |
| Open (phone) | Tap the trigger | The bottom sheet slides up with every option; `aria-expanded="true"` on the trigger. |
| Selected option (phone) | The row whose `value` equals `value` | Text `type-0` and an 18px `Check` on the right. Other rows are `type-1` (#474747) with no check. `aria-selected` on each row. |
| Option hover (phone) | Pointer over a row | Row background `surface-2`. |
| Pick (phone) | Tap a row | Calls `onChange(value)` and closes the sheet. |
| Disabled, loading, error | | Not built in. |
| Empty | `value` matches no option | Phone: the trigger shows no text. Tablet / desktop: the native select shows the first option. |

## Spacing and layout

- Phone: the wrapper is `flex w-full`, so the trigger is full width by default (`Shop`). `WorkGrid` keeps it at its content width (`w-auto shrink-0`) because it shares a toolbar row.
- From 768px (`md:`) the wrapper is `inline-flex w-auto` and the trigger `w-auto`, so it is as wide as its longest option plus padding. `SectionEditor` keeps it full width (`md:w-full`) so two dropdowns fill a 2-column row (`grid-cols-2 gap-3`).
- The caret is absolutely placed `right-4` (16px), vertically centred by the wrapper's `items-center`.
- The phone sheet follows `BottomSheet` (`z-[80]`), so a select inside a dialog or an editor pane opens on top of it.

## Responsive behaviour

| Width | Behaviour |
|---|---|
| Phone (< 768, see Known gaps) | A `<button>` trigger opens a `BottomSheet` of options, per the CLAUDE.md rule that dropdowns open as a bottom sheet on phones. Full width unless the caller sets `w-auto`. |
| Tablet (768–1023) and desktop (≥ 1024) | Native `<select>` with the browser's own popup. Auto width unless the caller sets one. |

The switch happens live: `useIsPhone()` listens to `matchMedia('(max-width: 767px)')`.

## Motion

| What moves | Property | Duration | Easing | Trigger |
|---|---|---|---|---|
| Option row | background | 150ms | Tailwind default `transition` | Hover (phone) |
| Sheet | See `BottomSheet` (slide 350ms, app curve; backdrop fade 250ms) | | | Open / close (phone) |

The native select has no motion.

## Accessibility

- Tablet / desktop: a native `<select>` with `aria-label={title}`, so it has full keyboard and screen reader support.
- Phone: the trigger is a `<button>` with `aria-haspopup="dialog"` and `aria-expanded`. It has no `aria-label`, so its name is the current option's label, not the title.
- The sheet is a `role="dialog"` labelled by `title`. The list is a `<ul role="listbox">` labelled by `title`; each row is a `<button role="option" aria-selected>`.
- Phone list keyboard support is Tab between rows and Enter / Space to pick. There are no arrow keys, and focus doesn't move into the sheet when it opens (see `BottomSheet`).
- The caret is decorative.

## Content

- `title` is a short noun phrase: "Sort by", "Collection", "Font family", "Weight". It is the sheet heading on phones, so write it as a title.
- Option labels are short and in sentence case. Real sets: "Featured", "Price: low to high", "Price: high to low" (`Shop`); "Newest", "Oldest", "Most photos" (`WorkGrid`); "Sans", "Serif", "Classic", "Mono" and "Light", "Regular", "Bold" (`SectionEditor`); "{collection} · N photos" (Collection).

## Usage

- **Do:** use it for every client-side dropdown so phones get the bottom sheet automatically.
- **Do:** always pass `title`; it is the only accessible name on desktop and the sheet heading on phones.
- **Do:** add a focus style in `triggerClassName` (`focus:border-type-0`) until the default has one.
- **Don't:** build a new sheet or popover for a list of options; reuse this.
- **Don't:** use it for actions (a ⋯ menu). It always shows a current value.

## Known gaps

- The phone switch is at 767px (`max-width: 767px`), not the 640px phone breakpoint in CLAUDE.md and `useBreakpoint()`. Between 640 and 767px it shows a sheet while the rest of the page uses its tablet layout. `SizePrompt` has its own `useIsPhone()` at 639px.
- No default focus style: the trigger is `outline-none` with no ring, so `Shop`'s select shows no keyboard focus.
- The native select passes `e.target.value` (always a string) while the sheet passes the option's own value. Number values (Weight: 300, 400, 600) arrive as numbers on phones and strings on desktop; `SectionEditor` wraps them in `Number()`.
- No `disabled` or `placeholder` support, and an unmatched `value` looks different on phone (blank) and desktop (first option).
- The phone trigger isn't named by `title`, and the listbox has no arrow-key support.
- The trigger border defaults to `border` (#e4e4e7), while `Field` and the `outline` button use `input` (#e4e4e7).
