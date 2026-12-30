# FaceStack

A row of up to three overlapping face avatars that shows who a search is for, or which faces a visitor can search by.

| | |
|---|---|
| Source | `src/gallery/components/FacePane.jsx` (`export function FaceStack`) |
| Used in | The [SearchBox](SearchBox.md) field's "Find people" button (its end, inside a ghost `Button size="md"`), at `xs` (the `NavBar` Search view header shows one removable face `Chip` per person instead); the Builder's face filter chip |
| Built on | [AvatarStack](../primitives/Avatar.md), `personById` from `src/gallery/data/faces.js`, `cn()` |

## Anatomy

1. **Row**: an inline flex span with negative spacing.
2. **Avatars**: up to `max` face `Avatar`s from `AvatarStack`, each with a `--ui--border-avatar-ring` ring so the overlap reads.

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `ids` | string[] | | Person ids, in order. Unknown ids are dropped. |
| `size` | `'xs'` · `'sm'` (as Avatar) | `'xs'` | `xs` 24px (headers, chips), `sm` 32px (larger rows; not used in the gallery today). |
| `max` | number | `3` | How many avatars show. The rest are left out, with no "+N". |

## Variants

| Variant | Background | Text / icon | Border | Shadow | Use for |
|---|---|---|---|---|---|
| Default | Avatar `surface-2` (#f6f6f6) while loading | — | 2px `surface-0` (#fafafa) ring per avatar | none | The search field's Find people button |

## Sizes

`xs` (24px) in the search field's Find people button and the Builder chip; `sm` (32px) is available for larger rows.

| Scale | Prop value | Height | Padding (x / y) | Gap | Type token | Icon | Radius |
|---|---|---|---|---|---|---|---|
| XS | `h-6 w-6` (default) | 24px | 0 | -8px overlap (`-space-x-2`) | — | — | full |
| S | — | — | — | — | — | — | — |
| M | — | — | — | — | — | — | — |
| L | — | — | — | — | — | — | — |

## States

| State | Trigger | What changes |
|---|---|---|
| Default | | Up to three avatars, the first on the left, each overlapping the one before by 8px. |
| Empty | `ids` empty or unknown | Renders an empty span. |
| Hover / focus / selected / disabled / loading / error | | None. It isn't interactive. |

## Spacing and layout

- `flex shrink-0 -space-x-2`.
- Each avatar: the `size` classes plus `ring-2 ring-surface-0`.

## Responsive behaviour

| Width | Behaviour |
|---|---|
| Phone (< 640) | Same size, at the end of the field in the search sheet. It sits in a compact button inside a text field, so the CLAUDE.md full-width rule doesn't apply. |
| Tablet (640–1023) | Same. |
| Desktop (≥ 1024) | Same as tablet. |

## Motion

None.

## Accessibility

- Avatars are `alt=""`. The button round it carries the meaning (`aria-label` "Find people").

## Content

None.

## Usage

- **Do:** put it next to text that says how many people are chosen.
- **Do:** match the ring colour to the surface behind it (`surface-0` on the page).
- **Don't:** rely on it alone to show more than three people; there's no "+N".

## Known gaps

- `ring-surface-0` is fixed, so it only looks right on a `surface-0` background.
- No overflow indicator past `max`.
- `max` has no other callers.
