# Parts rail

The icon rail on the right edge of a docked dashboard editor: one icon per part of what's being edited, the open one highlighted.

| | |
|---|---|
| Source | `src/photographer-dashboard/components/PartsRail.jsx` (default export) |
| Used in | Gallery Design (`DesignPartsRail` in `gallery/GalleryTab.jsx`), Website, Brand kit, Template editor, Campaign editor |
| Built on | `IconButton` (`clear`, `lg`), `Tooltip`, framer-motion |

## Anatomy
1. Rail (`nav`). 2. Group (`ul`). 3. Part (`IconButton`). 4. Sliding pill behind the open part. 5. Divider between groups. 6. Markers (`dot`, `muted`).

## API
| Prop | Type | Default | What it does |
|---|---|---|---|
| `label` | string | | The `nav`'s `aria-label`. |
| `groups` | array of arrays | | Parts: `{ id, title, icon, detail?, dot?, muted? }`. A hairline between groups. |
| `part` | string | | The open part's id. |
| `onPick` | function | | Called with a part's id (when `linkTo` isn't given). |
| `linkTo` | function | | `part → path`: each part is a router `Link` that replaces the history entry. |
| `tours` | array | | A `data-tour` name per group index (`[null, 'design-looks']`). |
| `layoutId` | string | `parts-rail` | Names the sliding pill; give each rail its own. |
| `className` | string | | Layout only (`h-full` in a sticky wrapper). |

## Variants
Parts are `IconButton` `clear` `lg`: 40px round, 20px icon, `type-1` (hover `surface-2` fill, `type-0`). The open part: `--ui--surface-dash-parts-rail-pill` → `surface-2` pill and a filled icon in `type-0`.

## States
| State | What changes |
|---|---|
| Open | Pill behind it, `weight="fill"` icon, `aria-current="true"`. |
| `dot` | An 8px `--ui--surface-dash-parts-rail-dot` (`success`) dot top right, ringed 2px in `--ui--ring-dash-parts-rail-dot` (`surface-1`). |
| `muted` | Icon at 40% (when not open) and a 6px `--ui--surface-dash-parts-rail-muted-dot` (`warning`) dot. |
| Hover / focus | `IconButton` `clear` states; the `Tooltip` opens to the left with `title` and `detail`. |

## Spacing and layout
64px wide (`w-16`), `--ui--surface-dash-parts-rail` → `surface-1`, a `--stroke` left edge in `--ui--border-dash-parts-rail` (`edge-4`). 12px top and bottom padding, 8px between parts; the divider is 32px × 1px (`--ui--border-dash-parts-rail-divider`) with 8px each side.

## Motion
| What moves | Property | Duration | Easing | Trigger |
|---|---|---|---|---|
| Pill | position (`layoutId`) | 0.3s | `[0.22, 1, 0.36, 1]` | `part` changes |

## Accessibility
A `nav` named by `label`; each part is named by its `title` (and `detail` as its description, from the tooltip).

## Tokens
`--ui--surface-dash-parts-rail`, `--ui--border-dash-parts-rail`, `--ui--border-dash-parts-rail-divider`, `--ui--surface-dash-parts-rail-pill`, `--ui--surface-dash-parts-rail-dot`, `--ui--ring-dash-parts-rail-dot`, `--ui--surface-dash-parts-rail-muted-dot`, plus the `IconButton` `clear` tokens.

## Known gaps
None.
