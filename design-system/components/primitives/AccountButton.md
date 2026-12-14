# AccountButton

The signed-in person's row that opens their account menu: avatar, name and a caret. A Foundations component, used as a `Menu` trigger.

| | |
|---|---|
| Source | `src/components/ui/AccountButton.jsx` (`export const AccountButton`, forwards its ref), re-exported from `src/components/ui/index.jsx` |
| Used in | Dashboard: the sidebar's account row (`AccountMenu` in `src/photographer-dashboard/PhotographerDashboard.jsx`), full in the sidebar and `compact` on the icon rail. Storybook: Primitives/Dashboard menu |
| Built on | Foundations `Avatar` (`sm`, `dark`) and `Tooltip`, Phosphor `CaretDown`, `cn()` |

## Anatomy

1. **Button**: full width, `rounded-lg`.
2. **Avatar**: `Avatar` `sm` `dark` (initials, or `src`).
3. **Name** (full only): `13-M`, truncated.
4. **Caret** (full only): 16px `CaretDown`, turned over (180°) while the menu is open.
5. **Tooltip** (compact only): on the right, the name over "Account"; hidden while the menu is open.

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `name` | string | | The person's name: shown in full, the tooltip and the compact button's name. |
| `initials` | string | | The avatar's initials. |
| `src` | string | | An avatar photo instead of initials. |
| `compact` | boolean | `false` | Avatar only, for an icon rail. Names the button "{name}, account" and adds the tooltip. |
| `open` | boolean | `false` | The menu is open: holds the filled look and turns the caret. |
| `current` | boolean | `false` | You're on the account pages: holds the filled look. |
| `className` | string | | Layout only. |
| `...props` | | | Passed to the `<button>`: `onClick`, `aria-haspopup`, `aria-expanded`. |

## Variants

| Variant | Padding | Shows |
|---|---|---|
| Full | 8px (`p-2`) | Avatar, name, caret |
| Compact | 4px (`p-1`) | Avatar; name in the tooltip |

## States

| State | Trigger | Fill |
|---|---|---|
| Default | | `--ui--surface-account-button` (transparent) |
| Hover | Pointer over | `--ui--surface-account-button-hover` → `surface-2-60` |
| Open / current | `open` or `current` | `--ui--surface-account-button-active` → `surface-2` (#f6f6f6) |
| Focus-visible | Keyboard | 2px outline, 2px offset, `--ui--border-account-button-focus` → `edge-focus` |

## Tokens

Its own component tokens in `src/index.css`, each pointing at an L1 semantic token:

| Token | → L1 |
|---|---|
| `--ui--surface-account-button` | `transparent` |
| `--ui--surface-account-button-hover` | `surface-2-60` |
| `--ui--surface-account-button-active` | `surface-2` |
| `--ui--text-account-button` | `type-0` |
| `--ui--text-account-button-caret` | `type-3` |
| `--ui--border-account-button-focus` | `edge-focus` |

## Motion

Fill 300ms and caret turn 300ms, both on the app curve `[0.22, 1, 0.36, 1]`.

## Accessibility

- A real `<button>`. As a `Menu` trigger, pass `aria-haspopup="menu"` and `aria-expanded`.
- Full: its name is the visible name. Compact: `aria-label` "{name}, account".

## Do and don't

- **Do:** use it for the person's own account row; open a `Menu` from it.
- **Don't:** use it for other people (a contact or a client row); that's a list row, not a menu trigger.
