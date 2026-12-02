# Radio

The 20px ring with a 10px dot used in radio cards.

| | |
|---|---|
| Source | `src/components/ui/atoms.jsx` (`export function Radio`) |
| Used in | Storybook only so far. Hand-written in `SizePrompt` size cards (and a 16px version in the `DownloadPane` High res list). |
| Built on | framer-motion |

## Anatomy

1. **Ring**: 20 × 20px circle, 1px border.
2. **Dot**: a 10px `type-0` circle, shown when checked.

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `checked` | boolean | | Picked or not. |
| `className` | string | | Merged last. |

Visual only (`aria-hidden`); the card carries `role="radio"` and `aria-checked`, inside a `role="radiogroup"`.

## Variants

One.

## Sizes

One size: 20px. The DownloadPane High res list draws a 16px ring with an 8px dot by hand; there is no `sm` size yet.

## States

| State | Ring | Dot |
|---|---|---|
| Off | `type-3` (#919191) | none |
| On | `type-0` (#181818) | 10px `type-0` |
| Disabled | The card fades to 50% | |

A picked card also turns `border-type-0 bg-surface-2`.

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

- No 16px size for the DownloadPane list.
- Radio cards have no arrow-key navigation.
