# Wordmark

The photographer's logo image, linked to the store home.

| | |
|---|---|
| Source | `src/components/Layout.jsx` (`export function Wordmark`) |
| Used in | `Layout` header, `Layout` footer (`inverted`), `CheckoutShell` header. 3 uses. |
| Built on | react-router `Link`, `gallery.logo` and `gallery.studio` from `src/data/gallery.js`, `cn()` |

Not the same component as the gallery footer's `Wordmark` (`src/gallery/templates/footer/Footer.jsx`, a local function that draws the studio name as SVG text). The two share a name only.

## Anatomy

1. **Link**: a flex container (`flex shrink-0 items-center`) pointing at `/store`.
2. **Logo image**: `gallery.logo` (`/aftershoot-logo.png`), auto width.

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `inverted` | boolean | `false` | Turns the logo white with `brightness-0 invert`, for dark surfaces. |
| `className` | string | | Merged onto the link with `cn()`, for spacing (the footer passes `mb-6`). |

## Variants

| Variant | Background | Text / icon | Border | Shadow | Use for |
|---|---|---|---|---|---|
| Default | none (sits on the surface) | Logo in its own colours | none | none | Light headers: store header on `surface-0` (#fafafa), checkout header on `surface-1` (#ffffff) |
| `inverted` (1 use) | none | Logo forced to white (`brightness-0 invert`) | none | none | The store footer on `type-0` (#181818) |

## Sizes

| Scale | Prop value | Height | Padding (x / y) | Gap | Type token | Icon | Radius |
|---|---|---|---|---|---|---|---|
| S | — (below 768px) | 28px (`h-7`) | 0 | — | — | — | — |
| M | — (from `md`, 768px) | 32px (`md:h-8`) | 0 | — | — | — | — |

Width follows the image's aspect ratio (`w-auto`). There is no size prop; the height steps up at `md` on its own.

## States

| State | Trigger | Background | Text / icon | Border / ring | Other |
|---|---|---|---|---|---|
| Default | | — | — | — | `select-none`, not draggable |
| Hover | | — | — | — | No hover change. |
| Focus-visible | Keyboard focus | — | — | Browser default outline | No custom ring. |
| Pressed, selected, disabled, loading, error, empty | | — | — | — | Not handled. |

## Spacing and layout

- `shrink-0`, so the logo never squashes in a tight header.
- No padding of its own. The header gives it its row; in the store header it sits 32px (`gap-8`) before the nav.

## Responsive behaviour

| Width | Behaviour |
|---|---|
| Phone (< 640) | 28px tall. |
| Tablet (640–1023) | 28px below 768px, 32px from 768px. |
| Desktop (≥ 1024) | 32px tall. |

## Motion

None. The store header it sits in slides away on scroll (see `Layout`).

## Accessibility

- Rendered as a link with `aria-label="{studio} home"` ("Aftershoot home"). The `aria-label` takes over from the image's `alt` (`{studio}`), so the link is announced as "Aftershoot home".
- The image is `draggable={false}` so a drag doesn't pull the logo out.

## Content

No visible text. Accessible name "{studio} home".

## Usage

- **Do:** use `inverted` on `type-0` or photo backgrounds.
- **Do:** pass spacing through `className`.
- **Don't:** use it where leaving the page loses work: it always links to `/store`, including from checkout.
- **Don't:** confuse it with the gallery footer's SVG `Wordmark`.

## Known gaps

- Two different components are both called `Wordmark` (this one and the gallery footer's). DesignSystem.md's "Wordmark" pattern describes the footer one.
- `inverted` uses a CSS filter, so a logo with colour turns flat white; there's no slot for a separate light logo.
- No hover or focus-visible styling.
- The logo always links to `/store`, even inside `CheckoutShell`, with no warning.
