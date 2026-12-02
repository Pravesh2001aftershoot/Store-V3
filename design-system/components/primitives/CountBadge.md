# CountBadge

A number pinned to an icon's corner: downloads left, favourites, hidden photos.

| | |
|---|---|
| Source | `src/components/ui/atoms.jsx` (`export function CountBadge`) |
| Used in | Storybook only so far. Hand-written as `LeftBadge` (S, on download buttons) and the phone dock counts in `NavBar` (M). |
| Built on | `cn()` |

## Anatomy

A `rounded-full` pill that grows with the number, centred text, `tabular-nums`.

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `count` | number | | The number. |
| `max` | number | `999` | Above it, shows "999+". |
| `size` | `sm` · `md` | `sm` | 16 or 18px tall. |
| `tone` | `dark` · `light` | `dark` | `light` for a dark background. |
| `className` | string | | Positioning, for example `absolute -right-1 -top-1`. |

## Variants

| Tone | Background | Text | Use for |
|---|---|---|---|
| `dark` | `type-0` (#181818) | `surface-0` (#fafafa) | Light surfaces |
| `light` | white | `type-0` | The lightbox's dark header |

## Sizes

| Scale | Prop value | Height / min width | Padding x | Type |
|---|---|---|---|---|
| S | `sm` (default) | 16px (`h-4 min-w-4`) | 4px | `11-SB` |
| M | `md` | 18px | 4px | `10-SB` |

## States

| State | What shows |
|---|---|
| Zero | "0" (callers hide it when zero isn't meaningful). |
| Over the cap | "999+". |

## Spacing and layout

Absolutely positioned by the caller: `-right-1 -top-1` on a button, `-right-2.5 -top-1.5` on a dock icon.

## Responsive behaviour

Same at every width.

## Motion

None.

## Accessibility

Decorative next to a label that already has the number ("Favourites, 3"). Put the count in the button's `aria-label`.

## Content

Digits only.

## Usage

- **Do:** use `sm` on 32–40px buttons and `md` on dock icons.
- **Don't:** use it for words; use `Tag` or `Badge`.

## Known gaps

- The phone dock wrote its badge as a raw `text-[10px] font-semibold leading-[18px]`; the shared `md` uses the `10-SB` token, which has the same size and weight.
- `LeftBadge` and the dock still hand-write theirs.
