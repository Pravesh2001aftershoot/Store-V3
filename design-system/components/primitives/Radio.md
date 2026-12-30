# Radio

The ring and dot used in radio cards and radio rows ([ChoiceCard](ChoiceCard.md) draws it): 20px with a 10px dot, or 16px with an 8px dot.

| | |
|---|---|
| Source | `src/components/ui/atoms.jsx` (`export function Radio`) |
| Used in | Inside `ChoiceCard` radios: `SizePrompt` size cards (`md`), Payment, and the dashboard Settings step's `Radios` (`plain`, `md`). |
| Built on | framer-motion |

## Anatomy

1. **Ring**: 20 × 20px circle, 0.5px (`--stroke`) border.
2. **Dot**: a 10px `type-0` circle, shown when checked.

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `checked` | boolean | | Picked or not. |
| `size` | `sm` · `md` | `md` | 16px ring with an 8px dot, or 20px with a 10px dot. |
| `className` | string | | Merged last. |

Visual only (`aria-hidden`); the card carries `role="radio"` and `aria-checked`, inside a `role="radiogroup"`.

## Variants

One.

## Sizes

| Scale | Prop value | Ring | Dot | Use |
|---|---|---|---|---|
| S | `sm` | 16px (`h-4 w-4`) | 8px | Compact rows (`ChoiceCard size="sm"`) |
| M | `md` (default) | 20px (`h-5 w-5`) | 10px | Cards (SizePrompt) |

### Tokens (L1)

`--ui--border-radio[-checked]` and `--ui--surface-radio-dot` in `src/index.css`, each pointing at a semantic token: ring `edge-3`, `edge-0` when checked; dot `primary`. With `disabled`: ring `edge-4` (`--ui--border-radio-disabled`), checked ring and dot `edge-3` (`--ui--border-radio-checked-disabled`, `--ui--surface-radio-dot-disabled`). Visual only, like `Checkbox`. Storybook: Foundations/Radio › Tokens (L1).

## States

| State | Ring | Dot |
|---|---|---|
| Off | `type-3` (#919191) | none |
| On | `type-0` (#181818) | `type-0` (10px, or 8px at `sm`) |
| Disabled | `disabled` (a disabled `ChoiceCard` passes it): ring `edge-4`; checked ring and dot `edge-3` | |

A picked card also turns `border-edge-0 bg-surface-2`.

## Spacing and layout

Sits at the end of a card with a 12px gap.

## Responsive behaviour

Same at every width.

## Motion

| What moves | Property | Duration | Easing | Trigger |
|---|---|---|---|---|
| Dot | scale 0 → 1 (and back) | 0.2s | `[0.22, 1, 0.36, 1]` | Picking |

## Accessibility

The card needs `role="radio"` / `aria-checked` and the group `role="radiogroup"` with a label. Arrow-key movement isn't built into the cards.

## Content

None of its own.

## Usage

- **Do:** use inside a full-width card with the label and a hint.
- **Don't:** use for more than about 5 options; use `Select`.

## Known gaps

- Every radio is a Tab stop; `ChoiceGroup` adds arrow keys but no roving `tabIndex`.
