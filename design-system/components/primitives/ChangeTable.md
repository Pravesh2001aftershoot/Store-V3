# ChangeTable

A Setting · Before · After table for dialogs that ask the user to review changes before saving.

| | |
|---|---|
| Source | `src/components/ui/ChangeTable.jsx` (`export function ChangeTable`) |
| Used in | Photographer dashboard › Gallery › Settings: the **Review access changes** dialog on Save. |
| Built on | A native `<table>` (header cells are `scope="col"`, each row's label is a `scope="row"` header), `cn()` |

## Anatomy

1. **Scroll box**: scrolls vertically past `maxHeight` (320px by default); overscroll stays inside it.
2. **Header row**: one pill (`rounded-full` ends), `surface-2` fill, `12-M type-2` labels. It's sticky, so it stays visible while the rows scroll under it.
3. **Rows**: a 1px `edge-4` line between rows, none after the last. 12px padding top and bottom; 16px at the outer edges, 12px between columns.
4. **Label** (first column, 36% wide): `13-M type-0`. Under it an optional **sub-label** (`sub`) in `12-R type-3`, 2px below: the role the row belongs to.
5. **Before**: `13-R type-2`. **After**: `13-M type-0`. Both wrap anywhere, so full links fit. An empty value shows "—".

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `rows` | `[{ key, label, sub?, before, after }]` | | The rows, in order. `before` / `after` are nodes. |
| `columns` | `[string, string, string]` | `['Setting', 'Before', 'After']` | The header labels. |
| `maxHeight` | number (px) | `320` | The body scrolls past this. |
| `caption` | string | | A screen-reader caption. |
| `className` | string | | Layout only. |

## States

Not interactive: no hover, focus or disabled states.

### Tokens (L1)

| Token | Points at |
|---|---|
| `--ui--surface-change-table-head` | `surface-2` |
| `--ui--text-change-table-head` | `type-2` |
| `--ui--text-change-table-label` | `type-0` |
| `--ui--text-change-table-sub` | `type-3` |
| `--ui--text-change-table-before` | `type-2` |
| `--ui--text-change-table-after` | `type-0` |
| `--ui--border-change-table-row` | `edge-4` |

Storybook: Foundations/ChangeTable › Tokens (L1).
