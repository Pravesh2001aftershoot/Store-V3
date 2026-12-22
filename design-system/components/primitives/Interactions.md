# Interactions

The one library of motion presets that components pick from by name: icon interactions (hover motion) and reveals (entrance motion). New motion for any component is added here first, then used.

| | |
|---|---|
| Source | `src/components/ui/interactions.jsx` (`INTERACTIONS`, `INTERACTION_NAMES`, `IconSlot`, `REVEALS`, `REVEAL_NAMES`, `RevealMedia`, `APP_EASE`) |
| Story | Foundations/Interactions: Playground, Grid reveals, Fade up (sections), Icon interactions, Phone. Control: **effect** (any `REVEALS` key). Each grid has a **Replay** button. |
| Used in | Icon interactions: `Button`, `IconButton` (`interaction` prop). Reveals: `Reveal` (`effect` prop), the gallery grid (`Photo`, from the grid's Reveal setting) |
| Built on | Tailwind transforms (icon interactions), framer-motion variants, `useScroll` and `useReducedMotion` (reveals) |

## Icon interactions

The motion an icon makes while its button is hovered or keyboard-focused. Full spec: Button.md › Interactions.

| Name | Label | What it does |
|---|---|---|
| `none` | None | Off |
| `slide` | Slide through | The icon slides out and a copy slides in behind it |
| `nudge` | Nudge | 2px towards its side |
| `lift` | Lift | Rises 2px |
| `pop` | Pop | Grows to 115% |
| `rotate` | Rotate | Turns 90° |
| `wiggle` | Wiggle | A short shake (`--animate-wiggle`) |

## Reveals

How content arrives the first time it scrolls into view. Each preset has a `box` part (played on the `Reveal` wrapper) and, for some, a `media` part (played by a `RevealMedia` round the picture inside, which inherits the wrapper's `hidden` → `show`). All run on the app curve `[0.22, 1, 0.36, 1]`, once per mount.

| Name | Label (Grid editor) | Wrapper (`box`) | Picture (`media`) | Duration | Stagger |
|---|---|---|---|---|---|
| `none` | None | — | — | — | — |
| `fade` | Fade up | `opacity` 0 → 1, `y` 28px (Reveal's `y`) → 0 | — | 900ms | 60ms |
| `blur` | Basic - Blur | `opacity` 0 → 1, `filter` `blur(16px)` → `blur(0px)` | — | 900ms | 60ms |
| `color` | Basic - Color | `opacity` 0.3 → 1, `filter` `grayscale(1)` → `grayscale(0)` | — | 1400ms | 60ms |
| `pop` | Pop | `opacity` 0 → 1, `scale` 0.85 → 1 | — | 700ms | 60ms |
| `align` | Align | `opacity` 0 → 1, `y` 64px → 0 | — | 1000ms | 120ms |
| `zoom` | Zoom | `opacity` 0 → 1 | `scale` 1.3 → 1 | 1200ms | 60ms |
| `parallax` | Parallax | `opacity` 0 → 1 | scaled 116%, `y` −8% → 8% tied to scroll (`useScroll`, offset `start end` → `end start`) | 900ms | 60ms |
| `unveil` | Unveil | `clip-path` `inset(100% 0 0 0)` → `inset(0)` (wipes open from the bottom) | `scale` 1.2 → 1 | 1100ms | 80ms |

- **Stagger** is the delay between neighbours in a row: a caller gives item `n` of a row `delay = n × stagger`. The gallery grid passes each tile its column (masonry) or its place in the row (justified rows).
- The wrapper must clip (`overflow-hidden`) for `zoom`, `parallax` and `unveil`, so the picture never shows outside its frame.
- `fade` is the website and portfolio section entrance; the gallery grid doesn't offer it.

## API

| Export | What it is |
|---|---|
| `REVEALS` | `{ [name]: { label, duration, stagger, box?: { hidden, show }, media?: { hidden, show }, scroll? } }` |
| `REVEAL_NAMES` | `Object.keys(REVEALS)` |
| `RevealMedia` | `{ effect, className, children }`: the picture layer. Plays `media`, or the scroll drift for `parallax`; a plain `<div>` otherwise |
| `APP_EASE` | `[0.22, 1, 0.36, 1]` |
| `INTERACTIONS`, `INTERACTION_NAMES`, `IconSlot`, `renderIcon` | The icon interactions (Button.md › Interactions) |

## Accessibility

- Under `prefers-reduced-motion` every reveal is off: `Reveal` renders its element with no animation and `RevealMedia` a plain wrapper, so content is simply there. Icon interactions turn off with `motion-reduce:`.
- Content is in the DOM from the start, so screen readers and find-in-page see it before it is revealed.

## Usage

- **Do:** pick motion from this library by name (`effect="blur"`, `interaction="pop"`) instead of writing a one-off animation.
- **Do:** add a new preset here, with its row above and in the Foundations/Interactions story, before using it on a screen.
- **Don't:** reveal content that must be visible right away (prices, form errors, checkout steps).
