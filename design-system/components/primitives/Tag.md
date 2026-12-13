# Tag

A short status or price label next to a title. Not interactive.

| | |
|---|---|
| Source | `src/components/ui/atoms.jsx` (`export function Tag`) |
| Used in | The price tags on `SizePrompt` size cards ("Free", "$15", "from $9", "Yours"); order and item statuses in the dashboard's Orders (`OrderParts.jsx`); the plan status in Account. |
| Built on | `cn()` |

## Anatomy

A `rounded-full` inline-flex pill holding one or two words.

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `tone` | `neutral` · `dark` · `success` · `warn` · `danger` · `info` | `neutral` | Colour treatment. |
| `children` | node | | The text. |
| `className` | string | | Merged last. |

## Variants

| Tone | Background | Text | Border | Use for |
|---|---|---|---|---|
| `neutral` | `surface-1` (#ffffff) | `type-1` (#474747) | 1px `border` ring (#e4e4e7) | "Free" |
| `dark` | `primary` (#181818) | `primary-foreground` (#fafafa) | none | Prices: "$15", "from $9" |
| `success` | `success-bg` (#f0fdf4) | `type-success` (#15803d) | none | "Yours", Confirmed, Delivered |
| `warn` | `warning-bg` (#fffbeb, amber-50) | `type-warning` (#b45309, amber-700) | none | Needs attention: Pending, Awaiting payment |
| `danger` | `destructive-bg` (#fef2f2, red-50) | `type-error` (#dc2626) | none | Went wrong: Failed, Not charged |
| `info` | `info-bg` (#eff6ff, blue-50) | `type-info` (#2563eb) | none | On its way: Shipped, In transit |

## Sizes

One size: about 20px tall, 8px × 2px padding (`px-2 py-0.5`), `11-SB` with `tabular-nums`. No size variants.

### Tokens (L1)

`--ui--{surface|text|border}-tag-{tone}` in `src/index.css`, each pointing at a semantic token (the same ones the Button tokens use). No states, since a tag isn't interactive; only `neutral` has a border. `neutral`: `surface-1` / `type-1` / `edge-4`. `dark`: `primary` / `type-inverse`. `success`: `success-bg` / `type-success`. `warn`: `warning-bg` / `type-warning`. `danger`: `destructive-bg` / `type-error`. `info`: `info-bg` / `type-info`. Storybook: Foundations/Tag › Tokens (L1).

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
