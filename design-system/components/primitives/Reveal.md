# Reveal

A wrapper that fades its content in and slides it up once, the first time it scrolls into view.

| | |
|---|---|
| Source | `src/components/ui/index.jsx` (`export function Reveal`) |
| Used in | 39 places: `WebsitePage` (27), portfolio `Hero` (4), portfolio `Contact` (2), `ProjectPage` (1), `Home` (3), `Packages` (1), `PackageDetail` (1) |
| Built on | framer-motion (`motion[as]`, `whileInView`) |

## Anatomy

1. **Wrapper**: a `motion` element (a `<div>` unless `as` says otherwise) that carries the animation and any classes the caller passes.
2. **Content**: the `children`, unchanged.

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `delay` | number (seconds) | `0` | Wait before the reveal starts. Callers use 0.05–0.45 to stagger a block (eyebrow 0, heading 0.05, intro 0.1, extras 0.15–0.2) and index-based delays for grids: `i * 0.06`, `i * 0.08`, `(i % 2) * 0.1`, `(i % 3) * 0.06`. |
| `y` | number (px) | `28` | How far below its final place the content starts. Callers pass `16` for hero sublines and buttons (7 uses) and `12` for the portfolio facts strip (1 use). |
| `as` | key of `motion` (`'div'`, `'section'`, `'li'`, …) | `'div'` | Element to render. No caller sets it. |
| `className` | string | | Passed straight to the wrapper (not merged with `cn()`; the wrapper has no classes of its own). Callers often put the layout on it: `grid`, `rounded-2xl border p-6`, `lg:col-span-8`. |
| `children` | node | | The content. |
| `...rest` | | | Passed to the motion element (`key`, `style`, event handlers, `aria-*`). Passing `initial`, `whileInView`, `viewport` or `transition` here overrides the built-in ones. |

## Variants

Not applicable. It has no visual style.

## Sizes

Not applicable. It takes the size of its content and the classes the caller gives it.

## States

| State | Trigger | What changes |
|---|---|---|
| Before view | Mounted, not yet in the viewport | `opacity: 0`, `translateY(y px)`. The content takes up its space but is invisible. |
| Revealed | Enters the viewport (see Motion) | Animates to `opacity: 1`, `y: 0` and stays there. |
| Scrolled away and back | | Nothing. `viewport.once` is `true`, so it reveals only once per mount. |
| Hover, focus, pressed, selected, disabled, loading, error, empty | | Not applicable. Any hover style comes from the caller's classes (for example `hover:bg-surface-2` on the `Home` "How it works" cards). |

## Spacing and layout

- Adds no spacing, width or positioning of its own.
- The 28px (or `y`) offset is a transform, so it doesn't push other content.

## Responsive behaviour

| Width | Behaviour |
|---|---|
| All widths | Same animation. The trigger line is 10% of the viewport height above the bottom edge, so it scales with the screen. |

## Motion

| What moves | Property | Duration | Easing | Trigger |
|---|---|---|---|---|
| Wrapper | `opacity` 0 → 1 | 900ms | app curve `[0.22, 1, 0.36, 1]` | Enters view (`whileInView`), after `delay` |
| Wrapper | `y` `28px` (or `y`) → 0 | 900ms | app curve | Same |

- Viewport options: `once: true`, `margin: '0px 0px -10% 0px'`. The bottom of the viewport is pulled in by 10%, so content starts to reveal once its top edge is 10% of the screen height above the bottom.
- Elements already in view on load reveal straight away, after their `delay`.

## Accessibility

- The content is in the DOM from the start, so screen readers and find-in-page see it before it is revealed.
- It does not respect `prefers-reduced-motion`; there is no `useReducedMotion` or `MotionConfig` on the client side.
- Keyboard focus can land on a link or button inside a Reveal before it has faded in (it is in the DOM at `opacity: 0`), though focusing usually scrolls it into view and triggers the reveal.

## Content

None. It wraps content without adding any.

## Usage

- **Do:** wrap each block of a section separately and step the `delay` (0, 0.05, 0.1…) so eyebrow, heading and body arrive in order.
- **Do:** use index-based delays with a modulo (`(i % 3) * 0.06`) in grids so long lists don't wait seconds for later items.
- **Do:** use a smaller `y` (12–16) for small items like sublines and buttons.
- **Don't:** use it on content that must be visible right away (prices, form errors, checkout steps, the gallery grid).
- **Don't:** put Tailwind `transition` classes that include `opacity` or `transform` on the same element. `Home.jsx` does this on the "How it works" cards (`transition duration-500`), which can fight framer-motion's inline styles.

## Known gaps

- No reduced-motion handling.
- `as` is never used. It only accepts keys that exist on `motion` (a string, not a component).
- An element that sits entirely in the bottom 10% of the viewport when the page can't scroll any further never meets the trigger line and stays invisible.
- `className` is not passed through `cn()`. Harmless today because the wrapper has no classes, but inconsistent with the other primitives.
