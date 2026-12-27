# Sticky bar

Keeps a row (a page's tabs, the Settings step's header) pinned to the top while the dashboard page scrolls.

| | |
|---|---|
| Source | `src/photographer-dashboard/components/ui.jsx` (`StickyBar`) |
| Used in | Account tabs, Orders tabs, the gallery Settings step's header (Dismiss / Save) |
| Built on | `useTopOffset` (`src/photographer-dashboard/lib/hooks.js`) |

## Anatomy
1. Band (full width, blurred). 2. The row passed as `children`.

## API
| Prop | Type | Default | What it does |
|---|---|---|---|
| `children` | node | | The row to pin. |
| `className` | string | | Layout only: margins and vertical padding (`mt-4 pt-2`). |

## Variants
One look: `--ui--surface-dash-sticky-bar` → `surface-0-90` with `backdrop-blur-md`. No border: a tab row keeps only its own underline.

## Spacing and layout
`sticky`, `z-30`. Bleeds into the page's side padding (`-mx-4`, `-mx-8` from 768px) and puts the same padding back inside (`px-4`, `px-8`), so the band is full width and the row doesn't shift.

## Responsive behaviour
| Width | Behaviour |
|---|---|
| Phone (< 640) | Pins 56px down, under the phone top bar (`PHONE_BAR_H`). |
| Tablet / desktop | Pins at the very top (the sidebar is on the left). |

## Usage
- **Do:** use it inside a page with the standard 16 / 32px side padding.
- **Don't:** put it inside a card or a narrower column; the negative margins assume the page gutter.

## Tokens
`--ui--surface-dash-sticky-bar` → `surface-0-90`.

## Known gaps
The bleed assumes 16px / 32px page gutters; the Settings step overrides it with `md:-mx-6 md:px-6` for its 24px gutter.
