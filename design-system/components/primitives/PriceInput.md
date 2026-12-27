# Price input

A money field for dashboard prices: a `$` (or `+$`) prefix, whole numbers or cents, and an edge that darkens while the value differs from its original.

| | |
|---|---|
| Source | `src/photographer-dashboard/components/ui.jsx` (`PriceInput`) |
| Used in | Product sizes and options (`VariantPrices`), Package editor, Custom product editor, Website editor's price list |
| Built on | `Field` |

## Anatomy
1. `Field` (`size="sm"`, `numeric`). 2. Prefix. 3. Value.

## API
| Prop | Type | Default | What it does |
|---|---|---|---|
| `value` | number | | The price. |
| `onChange` | function | | Called with the new number (rounded to cents) as you type, or `null` when the field is left empty. |
| `original` | number | | The price to compare with; a different `value` sets `modified`. |
| `label` | string | | The field's `aria-label`. |
| `prefix` | string | `$` | `+$` for an option's extra cost; the store currency on the website. |
| `placeholder` | string | | Shown with `blankZero` when the value is 0. |
| `blankZero` | boolean | `false` | Shows 0 as an empty field (its placeholder, no prefix) instead of "0". |
| `corner` | `pill` | | Passed explicitly, switches to the filled `muted` look. |
| `className` | string | | Layout only: width (104px by default). |

## Variants
| Variant | Look | Use for |
|---|---|---|
| Default | `Field` `outline`, pill | Dashboard tables and rows |
| `corner="pill"` | `Field` `muted` (filled) | The store editors' side panel |

## Sizes
`Field size="sm"`: 36px, `13-R`. 104px wide by default.

## States
| State | What changes |
|---|---|
| Modified | `value !== original`: the edge darkens (`Field` `modified` → `edge-2`). |
| Empty | While typing, nothing is sent; leaving the field empty sends `null` (clears the override). |
| Blank zero | 0 shows as empty with its placeholder, no prefix. |

Hover, focus and disabled come from `Field`.

## Accessibility
`inputMode="decimal"` (number keypad on phones), named by `label`. Anything but digits and one `.` is stripped; 7 characters at most.

## Usage
- **Do:** pass `original` so a changed price shows.
- **Don't:** use it for quantities or percentages.

## Tokens
The `Field` tokens (`--ui--*-field-*`).

## Known gaps
None.
