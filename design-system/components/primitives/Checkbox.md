# Checkbox

The 20px tick box used in checkbox rows.

| | |
|---|---|
| Source | `src/components/ui/atoms.jsx` (`export function Checkbox`) |
| Used in | Storybook only so far. Hand-written in `DownloadPane` source rows and `SizePrompt` ("Remember my choice", personal use). |
| Built on | framer-motion, Phosphor `Check` |

## Anatomy

1. **Box**: 20 × 20px, `rounded-sm` (8px), 1px border.
2. **Tick**: a 12px bold `Check`, shown when checked.

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `checked` | boolean | | Ticked or not. |
| `className` | string | | Merged last (for example `mt-0.5` to line up with a two-line label). |

It is visual only (`aria-hidden`). The row or card around it carries `role="checkbox"`, `aria-checked` and the click.

## Variants

One.

## Sizes

One size: 20px. No size variants.

## States

| State | Background | Border | Tick |
|---|---|---|---|
| Off | `surface-1` (#ffffff) | `type-3` (#919191) | none |
| On | `type-0` (#181818) | `type-0` | `surface-1` (#ffffff), 12px bold |
| Disabled | The row fades to 40% | | |
| Focus | The row shows the 2px focus ring | | |

## Spacing and layout

Sits at the start (SizePrompt) or end (DownloadPane) of a row with a 12px gap.

## Responsive behaviour

Same at every width.

## Motion

| What moves | Property | Duration | Easing | Trigger |
|---|---|---|---|---|
| Tick | scale 0 → 1 (and back) | 0.2s | `[0.22, 1, 0.36, 1]` | Checking or unchecking |
| Box | colours | 150ms | CSS default | Checking or unchecking |

## Accessibility

The surrounding element needs `role="checkbox"` and `aria-checked`, and a visible label.

## Content

None of its own.

## Usage

- **Do:** use inside a full-width tappable row, so the label is part of the hit area.
- **Don't:** use it alone as a control; it isn't focusable.

## Known gaps

- `Payment` uses a native `<input type="checkbox">` with a different look.
