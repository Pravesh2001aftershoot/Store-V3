# Carousel

Slides shown one at a time, with dots and ← / → under them. For a short set of cards to browse (the dashboard's feature cards), not for a gallery of photos.

| | |
|---|---|
| Source | `src/components/ui/Carousel.jsx` (`export function Carousel`) |
| Story | Foundations/Carousel (Playground, Manual, Product page preview, Tokens) |
| Used in | Dashboard: the feature tour's intro modal (`src/photographer-dashboard/components/FeatureTour.jsx`). Store: the product page's preview (`src/pages/Product.jsx`, `interval={0}`: in a room, up close, the photo) |
| Built on | `IconButton`, framer-motion |

## Anatomy

1. **Slides**: every slide sits in one grid cell, so the carousel is as tall as its tallest slide and never jumps. Only the current slide is visible and focusable (`inert` on the rest).
2. **Controls** (`controls`, on by default; hidden with one slide): the dots on the left, then ← and → (`IconButton` `ghost` `sm`, "Previous slide" / "Next slide"), 12px under the slides.
3. **Dots**: 6px round, the current one a 20px pill, each in a 24px-tall hit area.

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `items` | node[] | | One slide each. |
| `label` | string | | The carousel's name (`aria-label`). |
| `interval` | ms | `5000` | Time on each slide. `0` turns autoplay off. |
| `index`, `onIndexChange` | number, fn | | Control it from outside; otherwise it keeps its own. |
| `controls` | bool | `true` | Dots and arrows. |
| `className` | string | | Layout only. |

### Tokens (L1)

| Token | Points at |
|---|---|
| `--ui--surface-carousel-dot` | `surface-3` |
| `--ui--surface-carousel-dot-hover` | `edge-3` |
| `--ui--surface-carousel-dot-active` | `primary` |
| `--ui--border-carousel-dot-focus` | `edge-focus` |

Storybook: Foundations/Carousel › Tokens (L1).

## States

| State | What happens |
|---|---|
| Turning | The new slide fades in and slides 24px from the side it comes from over 0.4s (app curve); the dot widens over 0.3s. Wraps at both ends. The slides are clipped at the carousel's sides (`overflow-x-clip`), so the ones waiting 24px off never widen the page at the screen edge. |
| Autoplay | Turns every `interval` ms. Paused while the pointer is over it or focus is inside it, and off with reduced motion. |
| Dot hover | `surface-carousel-dot-hover`. |
| Dot focus | 2px `edge-focus` outline, 2px offset. |

## Interaction

Click a dot, ← or →; ArrowLeft / ArrowRight while focus is inside; or swipe more than 40px sideways on the slides.

## Accessibility

`role="region"` with `aria-roledescription="carousel"` and `label`; each slide is a `group` with `aria-roledescription="slide"` and "N of M"; the current dot has `aria-current`. Hidden slides are `aria-hidden` and `inert`.
