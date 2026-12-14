# CountBadge

A number pinned to an icon's corner: downloads left, favourites, hidden photos.

| | |
|---|---|
| Source | `src/components/ui/atoms.jsx` (`export function CountBadge`) |
| Used in | `LeftBadge` (S, on download buttons; `light` in the lightbox) and the phone dock counts in `NavBar` (M, `max={99}`). |
| Built on | `cn()` |

## Anatomy

A pill (by default, see `corner`) that grows with the number, centred text, `tabular-nums`.

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `count` | number | | The number. |
| `max` | number | `999` | Above it, shows "999+". |
| `size` | `sm` · `md` | `sm` | 16 or 18px tall. |
| `tone` | `dark` · `light` | `dark` | `light` for a dark background. |
| `corner` | `pill` · `rounded` · `sharp` | `pill` | Corner style, the same as `Button`: `rounded-full`, 4px (`rounded-[4px]`) or square (`rounded-none`). |
| `className` | string | | Positioning, for example `absolute -right-1 -top-1`. |

## Variants

| Tone | Background | Text | Use for |
|---|---|---|---|
| `dark` | `primary` (#181818) | `primary-foreground` (#fafafa) | Light surfaces |
| `light` | `static-white` (#ffffff) | `static-black` (#181818) | The lightbox's dark header |

## Sizes

| Scale | Prop value | Height / min width | Padding x | Type |
|---|---|---|---|---|
| S | `sm` (default) | 16px (`h-4 min-w-4`) | 4px | `11-SB` |
| M | `md` | 18px | 4px | `10-SB` |

### Tokens (L1)

`--ui--{surface|text}-count-badge-{tone}` in `src/index.css`, each pointing at a semantic token. No states and no border. `dark`: `primary` / `type-inverse`. `light` (on dark buttons, so it stays white in any theme): `static-white` / `static-black`. Storybook: Foundations/CountBadge › Tokens (L1).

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

`aria-hidden`: decorative next to a label that already has the number ("Favourites, 3"). Put the count in the button's `aria-label`.

## Content

Digits only.

## Usage

- **Do:** use `sm` on 32–40px buttons and `md` on dock icons.
- **Don't:** use it for words; use `Tag` or `Badge`.

## Known gaps

- The dark tone's text is `surface-0` (#fafafa), not pure white.
