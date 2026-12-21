# Progress

A thin determinate progress bar (`Progress`), and a row of step bars with labels (`StepProgress`) for multi-step flows.

| | |
|---|---|
| Source | `src/components/ui/Progress.jsx` (`export function Progress`, `export function StepProgress`, `PROGRESS_SIZES`) |
| Used in | `StepProgress`: QuickBuy header (Product → {the product's options, e.g. "Size & frame"} → Crop → Added to cart; files: Product → Details → Added to cart). |
| Built on | framer-motion (width animation), `cn()` |

## Anatomy

`Progress`:
1. **Track**: a full-width `rounded-full` bar in `--ui--surface-progress-track`.
2. **Fill**: a `rounded-full` bar in `--ui--surface-progress-fill`, `value / max` wide.

`StepProgress`:
1. **Row**: a grid with one equal column per step, 6px gap.
2. **Step bar**: a `Progress` per step, full when the step is at or before `current`.
3. **Label** (optional): the step name under its bar.

## API

`Progress`:

| Prop | Type | Default | What it does |
|---|---|---|---|
| `value` | number | | Progress so far. |
| `max` | number | `100` | The value that fills the bar. |
| `size` | `sm` · `md` · `lg` | `md` | Bar thickness. |
| `label` | string | | `aria-label` of the `progressbar`. |
| `animate` | boolean | `true` | Animate the fill on change. |
| `className` | string | | Layout only. |

`StepProgress`:

| Prop | Type | Default | What it does |
|---|---|---|---|
| `steps` | string[] | | Step labels, in order. |
| `current` | number | | Index of the current step. |
| `size` | `sm` · `md` · `lg` | `md` | Bar thickness. |
| `labels` | boolean | `true` | Show the labels under the bars. |
| `className` | string | | Layout only. |

## Variants

| Variant | Background | Text / icon | Border | Shadow | Use for |
|---|---|---|---|---|---|
| Bar | Track `surface-2` (#f6f6f6), fill `primary` (#181818) | — | none | none | Uploads, single progress |
| Steps | Same per step | Current label `type-0` (#181818), others `type-3` (#919191) | none | none | Multi-step panels (QuickBuy) |

## Sizes

| Scale | Prop value | Height | Padding (x / y) | Gap | Type token | Icon | Radius |
|---|---|---|---|---|---|---|---|
| S | `sm` | 2px (`h-0.5`) | — | Steps 6px | Labels `11-M` | — | full |
| M | `md` (default) | 4px (`h-1`) | — | Steps 6px | Labels `11-M` | — | full |
| L | `lg` | 6px (`h-1.5`) | — | Steps 6px | Labels `11-M` | — | full |

### Tokens (L1)

`--ui--surface-progress-track` (`surface-2`), `--ui--surface-progress-fill` (`primary`), `--ui--text-progress-label` (`type-3`), `--ui--text-progress-label-current` (`type-0`) in `src/index.css`. Storybook: Foundations/Progress › Tokens (L1).

## States

| State | Trigger | What changes |
|---|---|---|
| Empty | `value` 0 | Track only. |
| In progress | `0 < value < max` | Fill grows to `value / max`. |
| Complete | `value >= max` | Full fill. Values are clamped to 0–100%. |
| Current step | `StepProgress` `current` | Its label turns `type-0`; every bar up to it is full. |

Not interactive: no hover, focus or disabled states.

## Spacing and layout

- Labels sit 6px under the bars (`mt-1.5`) and truncate.
- `StepProgress` columns are `repeat(n, minmax(0, 1fr))`, so steps share the width evenly.

## Responsive behaviour

| Width | Behaviour |
|---|---|
| Phone (< 640) | Same. Labels hide on screens under 480px tall (phone landscape), leaving the bars. |
| Tablet (640–1023) | Same. |
| Desktop (≥ 1024) | Same. |

## Motion

| What moves | Property | Duration | Easing / spring | Trigger |
|---|---|---|---|---|
| Fill | width | 0.45s | `[0.22, 1, 0.36, 1]` | `value` / `current` change (none on first render) |

## Accessibility

- `Progress` is `role="progressbar"` with `aria-valuemin`, `aria-valuemax`, `aria-valuenow` and `aria-label`.
- `StepProgress` is a `role="group"` named "Step {n} of {total}: {label}"; its bars and labels are `aria-hidden`.

## Content

Step labels are 1–3 words and at most 14 characters, so they fit an 83px column at 390px without truncating: "Product", "Size & frame", "Crop", "Added to cart". Longer labels truncate with an ellipsis.

## Usage

- **Do:** use `StepProgress` for 3–5 step flows inside a panel.
- **Don't:** use it for indeterminate loading; use `Spinner`.

## Known gaps

- No indeterminate state and no tones (success, error).
