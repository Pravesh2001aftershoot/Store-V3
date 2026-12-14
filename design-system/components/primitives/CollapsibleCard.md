# CollapsibleCard

A bordered card with a header that collapses and expands its content.

| | |
|---|---|
| Source | `src/components/ui/index.jsx` (`export function CollapsibleCard`) |
| Used in | The dashboard's order screen side cards (`OrderScreen.jsx`): Digital delivery, Order summary, Customer, Tracking. `OrderConfirmation` (flush): Price summary |
| Built on | framer-motion (`AnimatePresence`, `motion.div`), Phosphor `CaretDown`, `useState`, `useId`, `cn()` |

## Anatomy

1. **Card**: `<section>`, `rounded-2xl` with a 0.5px (`--stroke`) `edge-4` border, `surface-1`.
2. **Header button** (inside an `<h2>`): full width, 20px × 16px padding. Title `16-M type-0` (truncates), an optional `aside` `12-R type-3`, and a 16px `CaretDown` in `type-2` on the right.
3. **Body**: 20px side padding, 16px bottom padding.
4. **Footer** (optional): actions above a `border-t`, 20px × 16px padding.

Body and footer sit in one clipping wrapper that animates its height.

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `title` | node | | The header text. |
| `aside` | node | | A quiet note before the caret ("2 parcels"). |
| `footer` | node | | Actions under the body, above a 0.5px hairline. Hidden while collapsed. |
| `defaultOpen` | boolean | `true` | Open on first render. |
| `flush` | boolean | `false` | No border, fill or side padding: a collapsible section inside another card. |
| `className` | string | | Merged on the card (layout only). |
| `children` | node | | The body. |

## Variants

| Variant | Look | Use for |
|---|---|---|
| Card (default) | `rounded-2xl border surface-1`, 20px side padding | Side cards on the dashboard's order screen |
| Flush (`flush`) | No border or fill, 0 side padding; the header keeps 16px vertical padding | "Price summary" in `OrderConfirmation`'s receipt card |

### Tokens (L1)

Colours come from its own L1 tokens in `src/index.css`, each pointing at a semantic token: `--ui--surface-card` (`surface-1`), `--ui--border-card` (`edge-4`), `--ui--border-card-focus` (`edge-focus`), `--ui--text-card-title` (`type-0`), `--ui--text-card-aside` (`type-3`), `--ui--text-card-caret` (`type-2`). Storybook: Foundations/CollapsibleCard › Tokens (L1).

## States

- **Open**: the caret points up (rotated 180°).
- **Closed**: only the header shows; the card is 56px tall.
- **Focus**: a 2px `ring` on the header button.

## Motion

Height and opacity animate `0 ↔ auto` over 0.3s on the app curve `[0.22, 1, 0.36, 1]`; the caret turns over 0.3s. Nothing animates on first render.

## Accessibility

The header is a `<button>` inside an `<h2>`, with `aria-expanded` and `aria-controls` pointing at the body. Enter and Space toggle it.

## Responsive behaviour

The same at every width; it fills its container.

## Usage

Use it for a group of details beside main content that the reader may want to fold away. For a list of questions use `Accordion`.
