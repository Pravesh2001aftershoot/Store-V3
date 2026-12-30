# Stepper

A number input with − and + buttons either side, for small counts such as print quantity.

| | |
|---|---|
| Source | `src/components/ui/Stepper.jsx` (`export function Stepper`, `STEPPER_SIZES`, `STEPPER_CORNERS`) |
| Used in | QuickBuy Options step (Quantity, 1–20). |
| Built on | `IconButton` (ghost), Phosphor `Minus` / `Plus`, `cornerClass()` |

## Anatomy

1. **Box**: a bordered `surface-1` container.
2. **Decrease**: a ghost `IconButton` with `Minus`.
3. **Value**: a centred, typeable text field (`tabular-nums`).
4. **Increase**: a ghost `IconButton` with `Plus`.

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `value` | number | | Current value. |
| `onChange` | `(n) => void` | | Called with the new value, clamped to `min`–`max`. |
| `min` | number | `1` | Lowest value; − disables at it. |
| `max` | number | `99` | Highest value; + disables at it. |
| `step` | number | `1` | Amount − / + and ↑ / ↓ move by. |
| `size` | `sm` · `md` · `lg` · `xl` | `md` | See Sizes. |
| `corner` | `pill` · `rounded` · `sharp` | `pill` | Box and button corners. `rounded` is 6px on the box (38px+), 4px on the buttons. |
| `label` | string | `"Quantity"` | `aria-label` of the value field. |
| `decreaseLabel` / `increaseLabel` | string | `"Fewer"` / `"More"` | Names of − / +. |
| `disabled` | boolean | `false` | Edge `edge-5`, value `type-3`, − / + in their disabled style (no fade); blocks input. |
| `className` | string | | Layout only. |

## Variants

| Variant | Background | Text / icon | Border | Shadow | Use for |
|---|---|---|---|---|---|
| Default | `--ui--surface-stepper` (`surface-1`, #ffffff) | Value `--ui--text-stepper` (`type-0`, #181818); icons per ghost `IconButton` | `--ui--border-stepper` (`edge-4`, #ebebeb), 1px | none | Quantities |

## Sizes

| Scale | Prop value | Height | Padding (x / y) | Gap | Type token | Icon | Radius |
|---|---|---|---|---|---|---|---|
| S | `sm` | 38px | 2px | 4px | `13-M`, value 28px wide | 16px in 32px buttons | per `corner` |
| M | `md` (default) | 42px | 4px | 4px | `14-M`, value 32px wide | 16px in 32px buttons | per `corner` |
| L | `lg` | 46px | 4px | 4px | `16-M`, value 40px wide | 16px in 36px buttons | per `corner` |
| XL | `xl` | 48px | 4px | 4px | `16-M`, value 40 × 40px | 20px in 40px buttons | per `corner` |

### Tokens (L1)

`--ui--surface-stepper`, `--ui--border-stepper[-hover|-focus]` (`edge-4` / `edge-3` / `edge-focus`), `--ui--border-stepper-disabled` (`edge-5`), `--ui--text-stepper` (`type-0`), `--ui--text-stepper-disabled` (`type-3`). − / + read the ghost icon button tokens. Storybook: Foundations/Stepper › Tokens (L1).

## States

| State | Trigger | Background | Text / icon | Border / ring | Other |
|---|---|---|---|---|---|
| Default | | `surface-1` | `type-0` | `edge-4` | |
| Hover | Pointer over the box | | | `edge-3` | Buttons show their ghost hover fill |
| Focus-visible | Focus in the value or a button | | | `edge-focus` on the box | Buttons add their own focus ring |
| At limit | `value` = `min` or `max` | | − or + disabled | | |
| Typing | Editing the value | | Shows the draft (digits only) | | Commits on blur or Enter |
| Disabled | `disabled` | | Value `type-3`; − / + disabled | `edge-5` | No pointer events |

## Spacing and layout

`inline-flex items-center gap-1`; sits on the right of a label row (`flex justify-between`) in QuickBuy.

## Responsive behaviour

| Width | Behaviour |
|---|---|
| Phone (< 640) | The store passes `xl` on phones (QuickBuy quantity) so − / + and the value are 40px tap areas. Other sizes keep 32–36px buttons. |
| Tablet / desktop | Same. |

## Motion

Colour transitions only (border 150ms; buttons per `IconButton`).

## Accessibility

- The value is `role="spinbutton"` with `aria-valuemin`, `aria-valuemax`, `aria-valuenow` and `aria-label`; `inputMode="numeric"` opens the number pad.
- ↑ / ↓ step by `step`. Enter or blur commits a typed value; empty or non-numeric input puts the last value back.
- − / + are named by `decreaseLabel` / `increaseLabel` (`aria-label` and `title`).

## Content

Default names: "Quantity", "Fewer", "More".

## Usage

- **Do:** use it for small integer counts with a clear range.
- **Don't:** use it for prices or large numbers; use a `Field`.

## Known gaps

- No long-press auto-repeat on − / +.
