# TextField

A labelled text input (or two-line textarea) with a hint, a live `n/limit` counter, an optional show/hide switch and an error line.

| | |
|---|---|
| Source | `src/gallery/templates/cover/controls.jsx` (`export function TextField`) |
| Used in | Client side: `CoverEditor` (Label, Title, Subtitle, Primary button, Secondary button), `FooterEditor` (Wordmark, Tagline, Button, Email, Location, Terms of use, Privacy policy), `SectionEditor` (Label, Title, Note). Dashboard also imports it: `ShareStep`, `WebsiteEditor`, `GalleryInfoEditor`, `PortfolioEditor`, `GalleryForm`, `AlbumsPage`, `CatalogsPage`, `PackageEditor`, `StorePageScreen` |
| Built on | Native `<input>` / `<textarea>`, `Switch`, React `useId` |

## Anatomy

1. **Header row**: the `<label>` on the left; a `Switch` on the right when `onToggle` is set.
2. **Field box**: a bordered `rounded-lg` box that holds the input and the meta row, so the focus ring wraps both.
3. **Input**: a 40px `<input>`, or a 2-row `<textarea>` when `multiline`.
4. **Meta row**: the hint or the problem message on the left, the `n/limit` counter on the right.

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `label` | string | | Visible label, tied to the input with `htmlFor`. Also builds the switch's label. Required (it's lower-cased unguarded when `onToggle` is set). |
| `hint` | node | | Help text in the meta row. Replaced by the problem message when there is one. |
| `value` | string | | The text. Required (its `length` is read). |
| `onChange` | `(text) => void` | | Called with the new text, cut to `limit`. |
| `limit` | number | | Maximum length. Enforced with `maxLength` and a `slice`. |
| `multiline` | boolean | | Renders a 2-row `<textarea>`. |
| `required` | boolean | | When the value is blank, shows "Required — the client’s name is shown instead". |
| `error` | string | | A problem message. Wins over the required message. |
| `enabled` | boolean | `true` | `false` disables the input, fades the field to 60% and hides any problem. |
| `onToggle` | `(on) => void` | | Adds a `Switch` (bound to `enabled`) labelled "Show {label in lower case}". |
| `placeholder` | string | | Placeholder text. |
| `type` | string | | Input `type` (`email`, `url`). Ignored when `multiline`. |

## Variants

| Variant | Background | Text / icon | Border | Shadow | Use for |
|---|---|---|---|---|---|
| Single line | `surface-1` (#ffffff) | `type-0` (#181818); placeholder `type-3` (#919191) | 1px `input` (#e4e4e7) | none | Titles, buttons, email, links |
| Multiline | `surface-1` | Same | Same | none | Cover subtitle, footer tagline, heading note |
| With switch | Same | Same | Same | none | Optional pieces: cover Label / Subtitle / buttons, footer fields, heading Label |

## Sizes

One size per variant.

| Scale | Prop value | Height | Padding (x / y) | Gap | Type token | Icon | Radius |
|---|---|---|---|---|---|---|---|
| M | single line | About 60px box: 40px input (`h-10`) + 18px meta row + 2px border | 12px x (`px-3`); meta row 6px bottom (`pb-1.5`), pulled up 4px (`-mt-1`) | 6px header → box (`mb-1.5`); 8px hint → counter (`gap-2`) | Label `13-M` (13/20, 500); input `14-R` (14/20, 400); meta `11-R` (11/16, 400) | — | 12px (`rounded-lg`) |
| L | `multiline` | About 78px box: 2 rows of 20px + 10px top padding (`pt-2.5`) + 26px meta row (`pt-1 pb-1.5`) + border | Same | Same | Same | — | 12px |

## States

| State | Trigger | Field box | Meta row | Other |
|---|---|---|---|---|
| Default | | 1px `input` border | Hint in `type-3`; counter `type-3` | |
| Hover | | No change | | |
| Focus | Input focused (`focus-within`) | Border `type-0`, 4px `black/5` ring (`ring-4 ring-black/5`) | | `transition` (150ms) |
| Near limit | `n ≥ 90% of limit` | | Counter `amber-600` (Tailwind default #d97706) | |
| At limit | `n ≥ limit` | | Counter `destructive` (#dc2626) | Typing and pasting stop at the limit |
| Required and empty | `required` and blank (after trim) | Border `destructive` | "Required — the client’s name is shown instead" in `destructive` | Only while `enabled` |
| Error | `error` set | Border `destructive` | The `error` text in `destructive`, in place of the hint | Only while `enabled`. Focus still turns the border `type-0`. |
| Disabled (switched off) | `enabled` false | Unchanged colours; no problem shown | Hint shows again | Whole field 60% opacity (`transition-opacity`), input `disabled` with `cursor-not-allowed`. The switch stays usable. |
| Loading, empty list | | | | Not handled |

## Spacing and layout

- Header row: `mb-1.5 flex items-center justify-between gap-3`.
- Box: `rounded-lg border bg-surface-1`.
- Input: `block w-full resize-none bg-transparent px-3 outline-none`, `h-10` single line or `pt-2.5` multiline (`rows={2}`).
- Meta row: `flex items-center justify-between gap-2 px-3 pb-1.5`, `-mt-1` (single) or `pt-1` (multiline). The message truncates (`truncate`); the counter never shrinks (`shrink-0`).

## Responsive behaviour

| Width | Behaviour |
|---|---|
| Phone (< 640) | Same layout, full width. The input stays at 14px, so iOS Safari zooms in on focus (other client fields switch to `16-R` on phones). |
| Tablet (640–1023) | Same. |
| Desktop (≥ 1024) | Same. |

No buttons or option lists, so CLAUDE.md rules 1–3 don't apply beyond the switch (a toggle, exempt).

## Motion

| What moves | Property | Duration | Easing | Trigger |
|---|---|---|---|---|
| Field box | border colour, ring | 150ms | CSS default (`transition`) | Focus, error |
| Whole field | opacity 100% ↔ 60% | 150ms | CSS default (`transition-opacity`) | Switch toggled |
| Switch knob | see `Switch` | 0.25s | app curve | Switch toggled |

## Accessibility

- `<label htmlFor>` names the input. The switch has its own `aria-label` ("Show subtitle").
- The counter is `aria-live="polite"`, so screen readers hear the count as it changes.
- The hint and error aren't linked with `aria-describedby`, and there's no `aria-invalid` on error.
- `disabled` takes the input out of the tab order while the piece is hidden.

## Content

- Labels are short nouns: "Title", "Subtitle", "Primary button", "Email", "Terms of use".
- Hints say what the field does or where it shows: "Usually the client’s names", "Scrolls to the photos", "Shown as a link", "A link to your page, opens in a new tab".
- Built-in message: "Required — the client’s name is shown instead".
- Caller errors: "Enter a full email address, like name@studio.com", "Add an email, or turn it off", "Enter a web address, like yourstudio.com/terms".

## Usage

- **Do:** set a `limit` on every field; the counter and the cap depend on it.
- **Do:** use `onToggle` for optional pieces, so hiding keeps the words.
- **Do:** keep messages short; they truncate on one 11px line.
- **Don't:** use `required` outside the cover title; its message names the client.

## Known gaps

- The required message is hard-coded for the cover title ("the client’s name is shown instead").
- `amber-600` is Tailwind's palette, not a token (DesignSystem.md has no warning token).
- No `aria-invalid` / `aria-describedby`; the error isn't announced.
- The live counter announces every keystroke.
- 14px input text on phones triggers iOS zoom.
- Long errors and hints truncate instead of wrapping.
- `limit` has no default; leaving it out shows "n/undefined" and the near-limit check never fires.
