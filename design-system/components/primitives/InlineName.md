# Inline name

A name shown as text that turns into a field when clicked: a dashboard page title, a catalog, album, form or campaign name.

| | |
|---|---|
| Source | `src/photographer-dashboard/components/InlineName.jsx` (`InlineName`) |
| Used in | Form builder title, catalog header (Store), album titles (Album designer), email and campaign editor names, the gallery image panel |
| Built on | `Field` (`size="inline"`), `Tooltip` |

## Anatomy
1. Text button (name, pencil). 2. While editing: the shared `Field`.

## API
| Prop | Type | Default | What it does |
|---|---|---|---|
| `value` | string | | The current name. |
| `onSave` | function | | Called with the trimmed new name, only when it changed and isn't empty. |
| `limit` | number | `60` | The field's `maxLength`. |
| `label` | string | | The field's `aria-label`; the tooltip reads "Rename — {label}". |
| `className` | string | | Layout only. |

## Variants
One look. It takes the type of whatever it sits in (a `30-M` page title, a `14-M` toolbar name).

## States
| State | What changes |
|---|---|
| Default | The name, truncated to its width. |
| Hover | `--ui--surface-dash-inline-name-hover` → `surface-2` behind it; the 16px pencil (`--ui--text-dash-inline-name-icon` → `type-3`) fades in. |
| Phones | The pencil always shows. |
| Editing | The shared `Field` `size="inline"`: the name's own text size, 8px padding, outline edge and focus halo; the text is selected. |

## Spacing and layout
`-mx-2 px-2` (shifted 8px left so the text doesn't move when the field opens), `rounded-lg`, 8px between name and pencil.

## Accessibility
A `<button>` named by its text, with a "Rename — {label}" tooltip. Enter or blur saves, Esc cancels.

## Usage
- **Do:** pass the same `label` you'd give the field ("Form name").
- **Don't:** wrap it in another truncating element; it truncates itself so the field's focus ring isn't clipped.

## Tokens
`--ui--surface-dash-inline-name-hover`, `--ui--text-dash-inline-name-icon`, plus the `Field` tokens.

## Known gaps
The text state is a plain `<button>`: no Foundations `Button` takes its surrounding type size, so it stays its own component.
