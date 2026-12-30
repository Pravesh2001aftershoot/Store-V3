# Field

The single-line text input on both sides: labelled form fields (checkout, payment, the website contact form, dashboard forms), search boxes, and the compact inputs in dashboard rows and editor panels.

| | |
|---|---|
| Source | `src/components/ui/Field.jsx` (`export const Field`, plus `FIELD_SIZE_NAMES`, `FIELD_VARIANT_NAMES`), re-exported from `src/components/ui/index.jsx` |
| Used in | Client: `Checkout` (12), `Payment` (4), `WebsitePage` contact form (3), gallery `SignIn` (email, password: `xl`), `SelectionBar` set name (`md`; `xl` in the sheet). Dashboard: form fields (contacts, account, catalogs, orders, approved people), every search (galleries, contacts, photos, settings, analytics, catalogs, portfolio galleries), the gallery settings inputs (password, download limits, expiry date), add-a-line inputs (website inclusions, portfolio specialities, album notes), and the store editors' option, choice and highlight names and `NumberInput` |
| Built on | A native `<label>` (a `<span>` when there's no `label`) wrapping an `<input>`; the ✕ is the shared `IconButton`; corners from `corners.js` |

## Anatomy

1. **Wrapper**: a block `<div>`.
2. **Label row** (optional): the label text, a `<label htmlFor>` tied to the input, with `labelAside` (e.g. a `Switch`) at the end.
3. **Box**: a `<label htmlFor>` flex row with the fill, 0.5px (`--stroke`) edge, corner and focus ring, so clicking anywhere on it focuses the input; it holds, 8px apart:
   - **Leading icon** (optional, `icon`): 16px, `type-3`.
   - **Prefix** (optional): text such as `$`, `type-3`.
   - **Chips** (optional, `chips`): removable `Chip`s before the input, 6px apart, in their own row that scrolls sideways (no scrollbar) when they don't fit. The row stays where the visitor left it: new chips join on the right and typing doesn't move it. An 8px fade marks each edge with chips cut off. The input takes only what the chips leave: empty and at rest it folds to nothing, so the chips run up to the `trailing` controls with 8px between them; focused and empty it keeps 12px for the caret; once something is typed it keeps at least 64px, and the chip row narrows (and crops) to make room.
   - **Input**: transparent, fills the rest (a `<textarea>` with `multiline`).
   - **Suffix** (optional): a unit such as `%`, `type-3`.
   - **End** (optional): a 32px button centred in the height (the right padding shrinks so it is): the clear ✕ (`onClear`) or anything in `trailing`.
4. **Meta row** (optional): the error message, or the hint, on the left; the `n/limit` counter (`limit`) on the right.

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `label` | node | | The text above the input. Leave it out only where the caller shows its own label or the field explains itself (a search); then pass `aria-label`. |
| `size` | `sm` · `md` · `lg` · `xl` · `inline` | `lg` | Height and type: 36px `13-R`, 40px `14-R`, 44px `14-R`, the same steps as `Select`; `xl` 48px, `16-R` on phones and `14-R` from 768px. `inline` has no height or type of its own: it takes the text size of where it sits, for renaming a title or set name in place (`InlineName`, the image panel's set name, portfolio gallery titles). |
| `variant` | `outline` · `muted` · `subtle` | `outline` | Fill and edge, matching `Select`: white with an edge; grey fill with no edge (editor side panels); page fill with an edge (settings cards). |
| `corner` | `rounded` · `pill` · `sharp` | `rounded` | Corner style, the same as `Button`: `rounded` is 4px, 6px at `lg`. `pill` widens the side padding to 16px. |
| `icon` | Phosphor icon | | A leading 16px icon (`MagnifyingGlass` for search). |
| `onClear` | function | | Shows a ghost `IconButton` ✕ ("Clear") while `value` is non-empty; called on click. |
| `trailing` | node | | Anything on the right instead of the ✕, e.g. a remove `IconButton`. Use a 32px (`sm`) control. |
| `prefix` | node | | Text before the value (`$`, `+$`, a currency), in `type-3`. `PriceInput`. |
| `suffix` | node | | A unit after the value (`%`), in `type-3`. Dashboard New catalog's markup. |
| `modified` | boolean | `false` | The value differs from the original: the edge darkens to `edge-2` (`PriceInput` against the catalog price). |
| `numeric` | boolean | `false` | Tabular figures, so prices and counts line up. |
| `align` | `start` · `center` | `start` | `center` for short numbers (`NumberInput`). |
| `error` | string, `true` or falsy | | A string shows below the input and turns the edge `edge-error`; `true` turns the edge red without a message (the caller shows its own, as the gallery password does). |
| `hint` | string | | A quiet `12-R type-3` line below the input. Hidden while `error` shows. |
| `limit` | number | | Sets `maxLength` and shows an `n/limit` counter at the end of the hint row (`12-R tabular-nums`): `--ui--text-field-hint`, amber `--ui--text-field-count-near` from 90%, `--ui--text-field-error` at the limit. |
| `multiline` | boolean | `false` | A `<textarea>` instead of an `<input>` (`rows`, default 2; no resize). The box grows to fit the rows. |
| `chips` | node[] | | Removable `Chip`s before the value, e.g. the gallery search's keywords ([SearchBox](../gallery/SearchBox.md): `Chip size="sm" selected` with an `X` on the right). The caller owns adding and removing them; a chip's `onClick` should `preventDefault()` so the wrapping label doesn't move focus. Single-line only. |
| `labelAside` | node | | Something at the end of the label row, such as a show/hide `Switch` (the editors' `TextField`). |
| `id` | string | auto | The input's id; the label points at it with `htmlFor`. Generated with `useId` when left out. |
| `className` | string | | Merged with `cn()` on the **wrapper**, not the input. Layout only: width, grid spans, `flex-1`. |
| `ref` | | | Forwarded to the `<input>` (or `<textarea>`) (focus a search from a shortcut). |
| `...props` | | | Passed to the `<input>`: `value`, `onChange`, `type` (`email`, `tel`, `date`, `search`), `placeholder`, `maxLength`, `autoComplete`, `inputMode`, `disabled`, `onKeyDown`, `onBlur`, `aria-*`. |

`Checkout` builds `value`, `onChange` and `error` with a helper (`f('email')`). `WebsitePage` passes `error={tried && errors.name}` so errors show only after the first submit.

## Variants

| Variant | Background | Border (0.5px) | Use for |
|---|---|---|---|
| `outline` (default) | `surface-1` (#ffffff) | 0.5px (`--stroke`) `edge-4` | Forms, searches, add-a-line inputs |
| `muted` | `surface-2` | none (transparent) | The store editors' side panel, beside `muted` selects |
| `subtle` | `surface-0` | 0.5px `edge-4` | Inputs inside `surface-1` cards (gallery settings, album notes) |
| Disabled (any) | `surface-2` | as the variant | A read-only value (Account email); `type-2` text, not-allowed cursor |

Text `type-0`, placeholder `type-3`, label `type-1`, icon `type-3` in every variant.

## Sizes

| Scale | Prop value | Height | Side padding | Type token | Radius (`rounded`) | Use for |
|---|---|---|---|---|---|---|
| S | `sm` | 36px (`h-9`) | 12px; 16px as a pill | `text-13-r` | 4px | Dense toolbars and rows, editor panels |
| M | `md` | 40px (`h-10`) | 12px; 16px as a pill | `text-14-r` | 4px | Searches, settings inputs |
| L | `lg` (default) | 44px (`h-11`) | 14px; 16px as a pill | `text-14-r` | 6px | Labelled form fields |
| XL | `xl` | 48px (`h-12`) | 14px; 16px as a pill | `text-16-r` below 768px (iOS doesn't zoom on focus), `text-14-r` from 768px | 6px | Touch forms that stand alone: the gallery `SignIn` email and password, the set name in `SelectionBar`'s sheet |

Icon, prefix and suffix sit 8px from the text. With an end button the right padding is 2 / 4 / 6px, which centres the 32px button. The label is `text-13-m` 6px above; errors and hints `text-12-r` 4px below. A labelled `lg` field with no error is 70px tall (20 + 6 + 44).

### Tokens (L1)

`--ui--{surface|text|border|ring}-field[-{part|state}]` in `src/index.css`, each pointing at a semantic token. Input: 0.5px (`--stroke`) edge, `surface-1` fill (`surface-field-muted` → `surface-2`, `surface-field-subtle` → `surface-0`), `edge-4` border (`border-field-muted` → transparent), `type-0` text, `type-3` placeholder, icon (`text-field-icon`) and prefix / suffix (`text-field-affix`). Modified: `border-field-modified` → `edge-2`. Focus: `edge-focus` border and a 4px `focus-halo` ring. Error: `edge-error` border, `type-error` message. Disabled: `surface-2` fill, `type-2` text. Label `type-1`, hint `type-3`. Counter (`limit`): `text-field-hint`, then `text-field-count-near` → `type-warning` from 90%, `text-field-error` at the limit. Storybook: Foundations/Field › Tokens (L1).

## States

| State | Trigger | What changes |
|---|---|---|
| Default | | As in Variants. |
| Hover | Pointer over | No change. |
| Focus | Input focused (mouse or keyboard) | Border turns `edge-focus`; a 4px `focus-halo` ring appears. No outline. |
| Filled | Has a value | Text in `type-0`; no other change. |
| Error | `error` is a non-empty string | Border `destructive` (#dc2626). The message shows below in `12-R` `type-error`. While focused the border goes back to `type-0` (the focus class wins), the message stays. |
| Disabled | `disabled` passed through | `surface-2` fill, `type-2` text, `not-allowed` cursor. |
| Loading, selected | | Not built in. |
| With chips | `chips` passed | The chips sit before the input; past the field's width their row scrolls sideways on its own, with an 8px fade on each edge that has chips cut off. Empty, the chips get every px up to the end controls (8px gap; 12px more for the caret while focused); once something is typed, the input takes 64px of it. Focus and typing don't scroll it. |
| Clearable | `onClear` and a value | A ✕ shows on the right; clicking it calls `onClear`. Hidden while empty. |
| Empty | No value | Shows `placeholder` in `type-3` if one is passed. Most fields have none; `Checkout` and `Payment` pass "you@email.com", "For delivery updates", "1234 1234 1234 1234", "MM / YY", "123". |

## Spacing and layout

- Block level, full width of its column (`w-full` on the input).
- Callers lay fields out in a grid: `grid gap-4 sm:grid-cols-2` (16px gaps, two columns from 640px), with long fields spanning both (`sm:col-span-2`).
- The error message adds 20px (4px + 16px) below the input, which pushes the next row down.

## Responsive behaviour

| Width | Behaviour |
|---|---|
| Phone (< 640) | One column (from the callers' grids). Field size doesn't change. The submit button below the form is full width, per CLAUDE.md: `Checkout` and `Payment` use a 56px `w-full` button at every width; the website contact form uses `w-full sm:w-auto`. The component itself has no button. |
| Tablet / desktop | Two columns where the caller's grid allows. |

## Motion

| What moves | Property | Duration | Easing | Trigger |
|---|---|---|---|---|
| Input | border colour, box-shadow (ring) | 150ms | Tailwind default `transition` (`cubic-bezier(0.4, 0, 0.2, 1)`) | Focus, blur, error |

## Accessibility

- The `<label>` wraps the input, so the label text is the input's accessible name and clicking it focuses the input.
- Use the right `type`, `autoComplete` and `inputMode` so phones show the right keyboard and browsers autofill (all callers do).
- The error isn't linked to the input: no `aria-invalid`, no `aria-describedby`, and no `role="alert"`, so screen readers don't hear it when it appears.
- The focus ring is very light (`focus-halo`); the darker border is what shows focus.

## Content

- Labels are short nouns in sentence case: "Email", "First name", "Card number", "Apartment, suite (optional)". Mark optional fields with "(optional)" in the label; required ones get no marker.
- Errors are short and say what to do. `Checkout`: "Required", "Enter a valid email". Website contact form: "Please add your name", "Please add a valid email".
- Placeholders show the format, not the label: "MM / YY", "1234 1234 1234 1234".

## Usage

- **Do:** use it for every single-line text input, on both sides, so height, corners and focus match. Pick `size`, `variant` and `corner` to match the `Select`s and `Button`s beside it.
- **Do:** show errors only after the first submit attempt, as `WebsitePage` and `Checkout` do.
- **Don't:** use a placeholder as the only label.
- **Don't:** put width or margin on the input through `className`; it goes on the wrapper.

## Known gaps

- The website contact form still writes its own "Message" textarea instead of `Field multiline`.
- The input is `14-R` on phones, so iOS Safari zooms in when it is focused. Other phone inputs in the app use `16-R` (`SignIn` email, the new set name) to avoid this.
- Focus overrides the error border, so a focused field with an error shows a black border.
- No `aria-describedby` linking the error or hint (pass `aria-invalid` yourself, as the gallery password does).
- The gallery link's name (an input inside the link text) and the email recipients box (chips plus an input) are their own patterns, not `Field`; the recipients box could move onto `chips`.
