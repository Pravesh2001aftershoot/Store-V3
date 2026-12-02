# AnimatedNumber

A number, usually a price, that rolls up to its new value when it changes.

| | |
|---|---|
| Source | `src/components/ui/index.jsx` (`export function AnimatedNumber`) |
| Used in | 4 places, all prices formatted with `money()`: `Product` (headline price), `Builder` (total in the bottom bar), `QuickBuy` (2: the order total and the "each" price on the product step) |
| Built on | framer-motion (`AnimatePresence mode="popLayout"`, `motion.span`) |

## Anatomy

1. **Window**: an outer `relative inline-flex` span with `overflow-hidden` and `tabular-nums`. It clips the rolling value to one line.
2. **Value**: an inner `inline-block` motion span holding `format(value)`, keyed by `value`. When the value changes, the old span rolls out and a new one rolls in.

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `value` | number (or any value usable as a React key) | | The number to show. A change starts the roll. |
| `format` | `(value) => node` | `(n) => n` | Turns the value into text. Every caller passes `money` from `src/lib/utils.js` (US dollars, no decimals for whole amounts: `$65`, `$64.50`). |

No `className`: type, size and colour come from the parent element.

## Variants

Not applicable. It inherits the parent's type token and colour. In use: `text-30-m` (Product), `text-16-sb` (Builder total, QuickBuy total), `text-14-m` (QuickBuy "each" price).

## Sizes

Not applicable. The window is exactly one line of the inherited type.

## States

| State | Trigger | What changes |
|---|---|---|
| Initial | First render | Shows the value with no animation (`AnimatePresence initial={false}`). |
| Changing | `value` changes | The old value slides up and out while the new one slides up from below (see Motion). |
| Same value | Parent re-renders with the same `value` | Nothing. |
| Hover, focus, pressed, selected, disabled, error | | Not applicable. |
| Loading / empty | | Not built in. Callers show text instead: `QuickBuy` shows "Yours" instead of the number when the file is owned. |

## Spacing and layout

- Inline (`inline-flex`), sits on the baseline row of its parent. Callers put it in `flex items-baseline` rows next to a struck-through compare-at price or an "each" suffix.
- `tabular-nums` keeps digit widths equal, so the width only changes when the number of characters does.
- `popLayout` takes the exiting value out of the layout straight away, so the window is sized by the new value.

## Responsive behaviour

| Width | Behaviour |
|---|---|
| All widths | Same. |

## Motion

| What moves | Property | Duration | Easing | Trigger |
|---|---|---|---|---|
| New value | `y` `100%` → `0`, `opacity` 0 → 1 | 350ms | app curve `[0.22, 1, 0.36, 1]` | `value` changes |
| Old value | `y` `0` → `-100%`, `opacity` 1 → 0 | 350ms | app curve | Same |

It always rolls upward, whether the number goes up or down.

## Accessibility

- Plain text in a `<span>`. During the 350ms roll both values are in the DOM.
- No `aria-live`, so screen readers aren't told when a price changes. The new value is read when the user reaches it.
- It does not respect `prefers-reduced-motion`.

## Content

Whatever `format` returns. With `money`: "$65", "$64.50", "$1,240".

## Usage

- **Do:** use it for prices and totals that change while the user picks options (size, quantity, frame, photos).
- **Do:** pass `format={money}` for prices so they match every other price in the store.
- **Don't:** use it for numbers that never change on screen; plain text is enough.
- **Don't:** use it for counts that change many times a second; each change starts a new roll.

## Known gaps

- Always rolls up; there is no direction for a lower value.
- No `aria-live` and no reduced-motion handling.
- No `className` prop, so it can't be styled directly; it relies on the parent.
- Keyed by `value`, not by the formatted text, so two values that format to the same string still roll.
