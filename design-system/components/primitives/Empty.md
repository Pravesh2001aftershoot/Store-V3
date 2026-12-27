# Empty state

The dashed box a dashboard list or page shows when it has nothing in it, or when a search or filter matches nothing.

| | |
|---|---|
| Source | `src/photographer-dashboard/components/ui.jsx` (`Empty`) |
| Used in | Galleries, Albums, Aftershoot albums, Contacts, Leads, Lead forms, Emails, Campaigns, Templates, Brand kits, Order (not found), gallery Photos, Analytics, Share, Design's first-photos screen, campaign channels |
| Built on | Phosphor icon, `Button` (passed in) |

## Anatomy
1. Dashed box. 2. Icon disc (optional). 3. Title. 4. Line (optional). 5. Action (optional).

## API
| Prop | Type | Default | What it does |
|---|---|---|---|
| `icon` | Phosphor icon component | | Shown at 24px in a 48px disc. Leave out for no disc. |
| `title` | string | | The headline. |
| `children` | node | | One line under the title. |
| `action` | node | | A `Button size="md"`: primary to create the first item, `outline` to clear a search or filter. |

## Variants
| Part | Look |
|---|---|
| Box | `rounded-2xl`, dashed `--stroke` edge in `--ui--border-dash-empty` → `edge-4`, no fill |
| Icon disc | 48px circle, `--ui--surface-dash-empty-icon` → `surface-2`, icon `--ui--text-dash-empty-icon` → `type-1` |
| Title | `16-M`, `--ui--text-dash-empty-title` → `type-0` |
| Line | `14-R-P`, max 380px, `--ui--text-dash-empty-body` → `type-2` |

## Spacing and layout
Centred column, `px-6 py-14` (24 / 56px). Title 16px under the disc, line 4px under the title, action 20px under the line.

## Responsive behaviour
| Width | Behaviour |
|---|---|
| Phone (< 640) | The action is full width and 40px tall. A page whose empty action is its primary action leaves it out (`action={!phone && …}`) and shows it in `BottomCTA`. |
| Tablet / desktop | The action at its own width. |

## Content
Titles say what's missing ("No albums yet", "No galleries match “mill”"); the line says what to do next.

## Usage
- **Do:** use a primary action for "make the first one", outline for "clear the search".
- **Don't:** add a second action; link to it from the line instead.

## Tokens
`--ui--border-dash-empty`, `--ui--surface-dash-empty-icon`, `--ui--text-dash-empty-icon`, `--ui--text-dash-empty-title`, `--ui--text-dash-empty-body`.

## Known gaps
None.
