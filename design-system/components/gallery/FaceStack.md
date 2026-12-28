# FaceStack

A row of up to three overlapping face avatars that shows who a search is for, or which faces a visitor can search by.

| | |
|---|---|
| Source | `src/gallery/components/FacePane.jsx` (`export function FaceStack`) |
| Used in | `NavBar` Search view header (the bucket header that replaces the tab row: "‹ All photos", the stack, "N people", Change, Clear), at `xs`; the [SearchPill](SearchPill.md), at `sm`; the Builder's face filter chip |
| Built on | [AvatarStack](../primitives/Avatar.md), `personById` from `src/gallery/data/faces.js`, `cn()` |

## Anatomy

1. **Row**: an inline flex span with negative spacing.
2. **Avatars**: up to `max` face `Avatar`s from `AvatarStack`, each with a `--ui--border-avatar-ring` ring so the overlap reads.

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `ids` | string[] | | Person ids, in order. Unknown ids are dropped. |
| `size` | `'xs'` · `'sm'` (as Avatar) | `'xs'` | `xs` 24px (headers, chips), `sm` 32px (the Search gallery pill). |
| `max` | number | `3` | How many avatars show. The rest are left out, with no "+N". |

## Variants

| Variant | Background | Text / icon | Border | Shadow | Use for |
|---|---|---|---|---|---|
| Default | Avatar `surface-2` (#f6f6f6) while loading | — | 2px `surface-0` (#fafafa) ring per avatar | none | Search view header |

## Sizes

`xs` (24px) in the Search view header and the Builder chip; `sm` (32px) in the Search gallery pill.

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
| Phone (< 640) | Same size. In the Search view header (people only) the stack and count show and the "N people" label is hidden (`hidden sm:inline`). Not a button, so the CLAUDE.md phone rules don't apply. |
| Tablet (640–1023) | Stack plus the label. |
| Desktop (≥ 1024) | Same as tablet. |

## Motion

None.

## Accessibility

- Avatars are `alt=""`. The header text next to it ("1 person", "N people", "N people together") carries the meaning; with two or more, its `title` is the match hint.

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
