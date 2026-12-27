# Stat

A quiet number with a label and an optional hint, for summary strips on the dashboard.

| | |
|---|---|
| Source | `src/photographer-dashboard/components/ui.jsx` (`Stat`) |
| Used in | Campaigns summary strip, Account › Billing plan card |
| Built on | — |

## Anatomy
1. Label. 2. Value. 3. Hint (optional).

## API
| Prop | Type | Default | What it does |
|---|---|---|---|
| `label` | string | | Uppercase label. |
| `value` | string \| number | | The figure. |
| `hint` | string | | A line under the value. |

## Variants
| Part | Type | Token |
|---|---|---|
| Label | `11-SB` uppercase | `--ui--text-dash-stat-label` → `type-3` |
| Value | `20-M`, `tabular-nums` | `--ui--text-dash-stat-value` → `type-0` |
| Hint | `12-R` | `--ui--text-dash-stat-hint` → `type-2` |

## Spacing and layout
Value 4px under the label, hint 2px under the value. `min-w-0`: value and hint truncate to the column. The strip around it belongs to the page: Campaigns uses a `rounded-2xl border surface-1` card, `p-5`, 24px gaps, 2 columns (4 from 640px); Billing a `border-t` row, 2 columns (4 from 768px).

## Usage
- **Do:** keep values short; put the detail in the hint.
- **Don't:** use it for a figure the photographer acts on; it has no link or button.

## Tokens
`--ui--text-dash-stat-label`, `--ui--text-dash-stat-value`, `--ui--text-dash-stat-hint`.

## Known gaps
None.
