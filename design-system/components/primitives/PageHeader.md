# Page header

The title block at the top of a dashboard page: the page title, and its actions on the right.

| | |
|---|---|
| Source | `src/photographer-dashboard/components/ui.jsx` (`PageHeader`) |
| Used in | Galleries, Store, Orders, Contacts, Leads, Lead forms, Form builder, Emails, Campaigns, Templates, Albums, Brand kits, Account, the gallery workspace's Settings step |
| Built on | `PHONE_STACK` (`src/components/ui/BottomCTA.jsx`) |

## Anatomy
1. Row. 2. Title (`h1`). 3. Actions (optional).

## API
| Prop | Type | Default | What it does |
|---|---|---|---|
| `title` | string \| node | | The page title. A string truncates; a node (an `InlineName`) truncates itself. |
| `actions` | node | | Buttons on the right. Pass the page's primary action only when `!phone`: on phones it goes in `BottomCTA`. |
| `className` | string | | Layout only (margins, `sm:items-center`). |

## Variants
One look. Title `30-M` (`24-M` on phones) in `--ui--text-dash-page-title` → `type-0`. No eyebrow or description: a page that needs a line under the title adds its own `14-R type-2` paragraph after the header.

## Sizes
Actions use `Button size="xl"` (40px) on list pages; the Settings step uses `md`.

## States
None of its own. A plain-text title longer than the row truncates with an ellipsis.

## Spacing and layout
From 640px: one row, `items-end`, `justify-between`, 16px gap; actions `shrink-0`, 8px apart, wrapping. Below 640px: a column, 16px gap, actions under the title.

## Responsive behaviour
| Width | Behaviour |
|---|---|
| Phone (< 640) | Title `24-M`. Actions stack full width, 48px each, primary on top (`PHONE_STACK`: `max-sm:flex-col-reverse`, so write them secondary first). The primary action is normally moved to `BottomCTA`. |
| Tablet / desktop | Title `30-M`, actions on the right. |

## Accessibility
The title is the page's `h1`.

## Usage
- **Do:** write actions secondary first, primary last.
- **Do:** pass the primary action as `actions={!phone && …}` and give it to `BottomCTA` too.
- **Don't:** restyle the title with `className`; it's for layout.

## Tokens
`--ui--text-dash-page-title` → `type-0`.

## Known gaps
None.
