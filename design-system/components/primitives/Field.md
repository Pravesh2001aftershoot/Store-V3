# Field

A labelled single-line text input with an optional error message, used in checkout, payment and the website contact form.

| | |
|---|---|
| Source | `src/components/ui/index.jsx` (`export function Field`) |
| Used in | 18 places: `Checkout` (12: email, phone, names, address, city, state, ZIP, country), `Payment` (4: card number, name on card, expiry, CVC), `WebsitePage` contact form (3: name, email, event date) |
| Built on | A native `<label>` wrapping an `<input>`, classes merged with `cn()` |

## Anatomy

1. **Wrapper**: a block `<label>`, so clicking anywhere on it focuses the input.
2. **Label text**: a block `<span>` above the input.
3. **Input**: a 44px box with the `corner` style (6px by default), full width.
4. **Error message** (optional): a block `<span>` below the input.
5. **Hint** (optional): a quiet line below the input, in place of the error when there is none.

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `label` | node | | The text above the input. Always pass it. |
| `error` | string or falsy | | Shows the message below the input and turns the border `destructive`. `false`, `''` or `undefined` hide it. |
| `hint` | string | | A quiet `12-R type-3` line below the input (Account: "This is your sign-in email…"). Hidden while `error` shows. |
| `corner` | `rounded` · `pill` · `sharp` | `rounded` | Corner style, the same as `Button`. `rounded` is 6px (`rounded-[6px]`), the Button rule for controls 44px and taller. `pill` also widens the side padding to 16px (`px-4`, suffix 40px right padding). |
| `suffix` | node | | A unit inside the field on the right (`%`), `14-R` in the placeholder colour; the input gets 36px right padding. Dashboard New catalog's markup. |
| `className` | string | | Merged with `cn()` on the **wrapper**, not the input. Callers use it for grid spans (`sm:col-span-2`). |
| `...props` | | | Passed to the `<input>`: `value`, `onChange`, `type` (`email`, `tel`, `date`), `placeholder`, `autoComplete`, `inputMode="numeric"`, `disabled`, `name`. |

`Checkout` builds `value`, `onChange` and `error` with a helper (`f('email')`). `WebsitePage` passes `error={tried && errors.name}` so errors show only after the first submit.

## Variants

One look.

| Variant | Background | Text / icon | Border | Shadow | Use for |
|---|---|---|---|---|---|
| Disabled | `surface-2` | `type-2`, not-allowed cursor | 1px `input` | none | A read-only value shown in a form (Account email) |
| Default | `surface-1` (#ffffff) | Input text `type-0` (#181818); label `type-1` (#474747); placeholder `type-3` (#919191) | 1px `input` (#e4e4e7) | none | Every text, email, phone, date or number entry in a form |

## Sizes

One fixed size, no size variants.

| Scale | Prop value | Height | Padding (x / y) | Gap | Type token | Icon | Radius |
|---|---|---|---|---|---|---|---|
| M | (none) | Input 44px (`h-11`) | 14px / 0 (`px-3.5`) | 6px label to input (`mb-1.5`); 4px input to error (`mt-1`) | Label `text-13-m` (13/20, 500); input `text-14-r` (14/20, 400); error `text-12-r` (12/16, 400) | none | `rounded-[6px]` (`corner="rounded"`, default); `rounded-full` (`pill`); 0 (`sharp`) |

With a label and no error the field is 70px tall (20 + 6 + 44).

### Tokens (L1)

`--ui--{surface|text|border|ring}-field[-{part|state}]` in `src/index.css`, each pointing at a semantic token. Input: `surface-1` fill, `edge-4` border, `type-0` text, `type-3` placeholder. Focus: `edge-focus` border and a 4px `focus-halo` ring. Error: `edge-error` border, `type-error` message. Disabled: `surface-2` fill, `type-2` text. Label `type-1`, hint `type-3`. Storybook: Foundations/Field › Tokens (L1).

## States

| State | Trigger | What changes |
|---|---|---|
| Default | | As in Variants. |
| Hover | Pointer over | No change. |
| Focus | Input focused (mouse or keyboard) | Border turns `type-0` (#181818); a 4px `focus-halo` ring appears (`focus:ring-4 focus:ring-focus-halo`). No outline. |
| Filled | Has a value | Text in `type-0`; no other change. |
| Error | `error` is a non-empty string | Border `destructive` (#dc2626). The message shows below in `12-R` `type-error`. While focused the border goes back to `type-0` (the focus class wins), the message stays. |
| Disabled | `disabled` passed through | Only the browser default (greyed text, `not-allowed` cursor). No styled disabled state. |
| Loading, selected | | Not built in. |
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

- **Do:** use it for every single-line text input on the client side so labels, height and focus match.
- **Do:** show errors only after the first submit attempt, as `WebsitePage` and `Checkout` do.
- **Don't:** use a placeholder as the only label.
- **Don't:** put width or margin on the input through `className`; it goes on the wrapper.

## Known gaps

- No `<textarea>` version. The website contact form writes its own "Message" textarea with the same label span.
- The input is `14-R` on phones, so iOS Safari zooms in when it is focused. Other phone inputs in the app use `16-R` (`SignIn` email, the new set name) to avoid this.
- Focus overrides the error border, so a focused field with an error shows a black border.
- No `aria-invalid` / `aria-describedby`, no `ref` forwarding, and no styled disabled state.
- No hint text slot (the cover editor's `TextField` has one; `Field` doesn't).
