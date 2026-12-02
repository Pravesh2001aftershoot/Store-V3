# Tag

A short status or price label next to a title. Not interactive.

| | |
|---|---|
| Source | `src/components/ui/atoms.jsx` (`export function Tag`) |
| Used in | Storybook only so far. Hand-written as the price tags on `SizePrompt` size cards ("Free", "$15", "from $9", "Yours"). |
| Built on | `cn()` |

## Anatomy

A `rounded-full` inline-flex pill holding one or two words.

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `tone` | `neutral` · `dark` · `success` | `neutral` | Colour treatment. |
| `children` | node | | The text. |
| `className` | string | | Merged last. |

## Variants

| Tone | Background | Text | Border | Use for |
|---|---|---|---|---|
| `neutral` | `surface-1` (#ffffff) | `type-1` (#474747) | 1px `border` ring (#ebebeb) | "Free" |
| `dark` | `type-0` (#181818) | `surface-1` | none | Prices: "$15", "from $9" |
| `success` | `success-bg` (#ecfdf3) | `success` (#15803d) | none | "Yours" |

## Sizes

One size: about 20px tall, 8px × 2px padding (`px-2 py-0.5`), `11-SB` with `tabular-nums`. No size variants.

## States

Not interactive: no hover, focus or disabled states.

## Spacing and layout

Sits inline after a label with an 8px gap (`gap-2`).

## Responsive behaviour

Same at every width.

## Motion

None.

## Accessibility

Plain text, read in order after the label.

## Content

One or two words or a price. Sentence case.

## Usage

- **Tag vs Badge:** `Tag` is a price or ownership marker beside a label (`11-SB`, `tabular-nums`); `Badge` is a product label such as "Bestseller" or "New" (`11-M`).
- **Don't:** make it clickable.

## Known gaps

- `11-SB` is a subheading token, which DesignSystem.md says should be uppercase; tags use it in sentence case, as `SizePrompt` does.
