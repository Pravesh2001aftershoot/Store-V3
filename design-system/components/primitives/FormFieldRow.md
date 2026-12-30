# FormFieldRow

One field in the lead form builder, with its settings folded under it.

| | |
|---|---|
| Source | `src/photographer-dashboard/contacts/FormFieldRow.jsx` (default export) |
| Used in | Dashboard: form builder (`/dashboard/crm/forms/:formId`), Fields list |
| Built on | `Switch`, `Badge`, `IconButton`, `Menu`, `Field`, `Checkbox`, `Tooltip` |
| Story | Primitives/Form field row |

## Anatomy

1. **Row**: a `rounded-xl` `border` `surface-1` list item (`surface-2-60` while hidden), 8px padding.
2. **Toggle**: a button across the row that opens the settings: a 36px `rounded-lg` `surface-2` tile with the kind's 18px icon, the label `14-M` (`type-3` while hidden, with a `muted` **Hidden** `Badge`), and `12-R type-3` "Short answer · Required" (the kind, then Required or Optional). A 14px caret turns when open.
3. **Show**: a `Switch` ("Show <label>"). Name and Email get a 16px `LockSimple` with the tooltip "Always on · Name and email make the contact, so every form asks for them."
4. **⋯**: a ghost `sm` `IconButton` opening a `Menu`: Move up, Move down (disabled at the ends), then **Remove field** (danger; not on Name and Email).
5. **Settings** (open): under a `border-t`, 12px apart: **Label** (`Field` `md`, 60 characters; empty goes back to the kind's label on blur), **Placeholder (optional)** (text kinds, 60), **Options** (dropdowns: one per line, up to 12 of 40 characters, "Add at least one option" when empty), and a **Required** `Checkbox` (locked on for Name and Email). Opens and closes over 250ms on the app curve.

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `field` | field | | `{ id, kind, label, placeholder, required, hidden, options? }`. |
| `open` | boolean | `false` | Settings shown. |
| `onToggle` | `() => void` | | Click on the row. |
| `onChange` | `(patch) => void` | | Any setting, and the switch (`{ hidden }`). |
| `onMove` | `(-1 \| 1) => void` | | Move up / down. |
| `onRemove` | `() => void` | | Remove field. |
| `first`, `last` | boolean | `false` | Disables Move up / Move down. |

## States

| State | Trigger | Change |
|---|---|---|
| Default | | As described. |
| Open | Click the row | Settings slide open; caret turns. |
| Hidden | Switch off | Row dims, **Hidden** tag, "Optional" in the meta line. |
| Locked | Name or Email | Lock instead of the switch, Required fixed on, no Remove. |

## Tokens

L1 `surface-1`, `surface-2`, `surface-2-60`, `border`, `type-0`, `type-1`, `type-3`, `ring`; the `Switch`, `Badge`, `IconButton`, `Menu`, `Field` and `Checkbox` component tokens.
