# Step rail

The icon-only step switcher docked on the left edge of a dashboard workspace: Back, the steps as tabs, and a button pinned to the bottom.

| | |
|---|---|
| Source | `src/photographer-dashboard/components/StepRail.jsx` (default export) |
| Used in | The gallery editor (`gallery/GalleryTab.jsx`: Photos, Design, Settings, Share, Analytics; Take the tour as `footer`) |
| Built on | `IconButton` (`clear`, `lg`, as a router `Link`), `Tooltip`, framer-motion |

## Anatomy
1. Rail (`nav`). 2. Back (optional). 3. Divider. 4. Steps. 5. Sliding pill behind the current step. 6. Footer (optional), pinned to the bottom.

## API
| Prop | Type | Default | What it does |
|---|---|---|---|
| `steps` | array | | `{ id, label, icon, hint? }`. Each links to `${base}/${id}` and carries `data-tour="step-<id>"`. |
| `step` | string | | The current step's id. |
| `base` | string | | The path the step ids are added to. |
| `back` | object | | `{ to, label, title, detail }`: the Back link, its name, and its tooltip. Leave out for none. |
| `footer` | node | | Pinned 12px from the bottom (the gallery's `TourButton`). |
| `label` | string | `Steps` | The `nav`'s `aria-label`. |
| `layoutId` | string | `step-rail` | Names the sliding pill. |
| `top` | number | `useTopOffset()` | Sticky offset: 56px on phones (under the top bar), 0 from 640px. |
| `className` | string | | Layout only. |

## Variants
Every button is `IconButton` `clear` `lg`: 40px round, 20px icon, `type-1`, hover `surface-2` + `type-0`. The current step: a round `--ui--surface-dash-step-rail-pill` (`primary`) pill with a filled icon in `--ui--text-dash-step-rail-pill` (`primary-foreground`). Back is never current.

## States
| State | What changes |
|---|---|
| Current | Pill, `weight="fill"` icon, `aria-current="page"`. |
| Hover / focus | `IconButton` `clear` states; the `Tooltip` opens to the right with the step's `label` over its `hint` (not on phones). |

## Spacing and layout
`sticky`, `z-30`, full screen height under `top`. 64px wide (`md:w-16`), 56px on phones (`w-14`). `--ui--surface-dash-step-rail` (`surface-1`) with a `--stroke` right edge in `--ui--border-dash-step-rail` (`edge-4`). Back 12px from the top, then a 32px × 1px divider (`--ui--border-dash-step-rail-divider`) with 8px above and below, then the steps 8px apart. No numbers or ticks: the steps are tabs, not progress.

## Motion
| What moves | Property | Duration | Easing | Trigger |
|---|---|---|---|---|
| Pill | position (`layoutId`) | 0.35s | `[0.22, 1, 0.36, 1]` | `step` changes |

## Accessibility
A `nav` named by `label`. Each step is a link named by its `label`, with its `hint` as the description (from the tooltip); the current one has `aria-current="page"`.

## Content
Gallery: Back "All galleries"; Photos "Add and arrange", Design "Cover, grid, headings, footer", Settings "Access, engagement, privacy", Share "Send to your client", Analytics "Visitors, downloads, revenue".

## Tokens
`--ui--surface-dash-step-rail`, `--ui--border-dash-step-rail`, `--ui--border-dash-step-rail-divider`, `--ui--surface-dash-step-rail-pill`, `--ui--text-dash-step-rail-pill`, plus the `IconButton` `clear` tokens.

## Known gaps
None.
