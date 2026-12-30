# Checkbox

The 20px tick box used in checkbox rows.

| | |
|---|---|
| Source | `src/components/ui/atoms.jsx` (`export function Checkbox`) |
| Used in | Visual box: `DownloadPane` source rows, `SizePrompt` check rows ("Remember my choice", personal use), the dashboard's contact and order pickers. Full control (`onChange`, merged from the dashboard's own Checkbox): gallery Settings options, Share's Include and QR options, the website gallery picker, product Watermark. |
| Built on | framer-motion, Phosphor `Check` and `Minus` |

## Anatomy

1. **Box**: 20 × 20px, `rounded-sm`, 0.5px (`--stroke`) border.
2. **Tick**: a 12px bold `Check`, shown when checked (scales in).
3. **Label** (with `onChange`): `children`, `14-R`, 8px from the box.

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `checked` | boolean | | Ticked or not. |
| `indeterminate` | boolean | `false` | Some but not all of a group are ticked ("Select all" over a partly picked list). A 12px bold dash in the checked colours; `aria-checked="mixed"`. Clicking it calls `onChange(true)`. Wins over `checked`. |
| `onChange` | `(checked) => void` | | Makes it a complete control: a `role="checkbox"` button (box plus label) that calls `onChange(!checked)` on click. |
| `children` | node | | The label (with `onChange`). |
| `disabled` | boolean | | Solid `-disabled` colours (box and, with `onChange`, label); with `onChange`, no clicks. The visual-only box takes it too. |
| `className` | string | | Layout only (for example `mt-0.5` to line up with a two-line label). |

Without `onChange` it is visual only (`aria-hidden`): the row or card around it carries `role="checkbox"`, `aria-checked` and the click.

## Variants

One.

## Sizes

One size: 20px. No size variants.

### Tokens (L1)

`--ui--{surface|text|border}-checkbox[-{part}][-{state}]` in `src/index.css`, each pointing at a semantic token: off `surface-1` fill and `edge-3` border (`border-checkbox-hover` → `edge-1` when the control is hovered); checked `primary` fill, `edge-0` border and a `type-inverse` tick; with `onChange`, the label `text-checkbox-label` → `type-1` (`-label-checked` → `type-0`) and the keyboard ring `border-checkbox-focus` → `edge-focus`, with its 2px offset gap `ring-checkbox-offset` → `surface-1`. Disabled: off border `border-checkbox-disabled` → `edge-4`; checked fill and border `surface-` / `border-checkbox-checked-disabled` → `edge-3` (tick unchanged); label `text-checkbox-label-disabled` → `type-3`. The visual-only box has no hover or focus of its own: its row shows those. Storybook: Foundations/Checkbox › Tokens (L1).

## States

| State | Background | Border | Tick |
|---|---|---|---|
| Off | `surface-1` (#ffffff) | `edge-3` (#a1a1aa) | none |
| Hover (with `onChange`) | | `edge-1` (#474747) | |
| On | `primary` (#181818) | `edge-0` | `type-inverse` (#fafafa), 12px bold; the label turns `type-0` |
| Indeterminate | `primary` (#181818) | `edge-0` | A dash (`Minus`) in `type-inverse`, 12px bold; the label turns `type-0` |
| Disabled | Off: `edge-4` border. Checked: `edge-3` fill and border. Label `type-3`. No fade | | |
| Focus | The row shows the 2px focus ring; with `onChange`, a 2px `edge-focus` ring with a 2px offset round the box | | |

## Spacing and layout

Sits at the start (SizePrompt) or end (DownloadPane) of a row with a 12px gap.

## Responsive behaviour

Same at every width.

## Motion

| What moves | Property | Duration | Easing | Trigger |
|---|---|---|---|---|
| Tick or dash | scale 0 → 1 (and back) | 0.2s | `[0.22, 1, 0.36, 1]` | Checking, unchecking, or switching between tick and dash |
| Box | colours | 150ms | CSS default | Checking or unchecking |

## Accessibility

With `onChange` it is a `role="checkbox"` button with `aria-checked`, named by its label. Without, the surrounding element needs `role="checkbox"` and `aria-checked`, and a visible label.

## Content

None of its own.

## Usage

- **Do:** pass `onChange` and a label for a plain labelled checkbox (settings, forms).
- **Do:** use the visual box inside a full-width tappable row or card when the row has more than a label (a hint, a thumbnail).
- **Don't:** use the visual box alone as a control; it isn't focusable.

## Known gaps

- `Payment` uses a native `<input type="checkbox">` with a different look.
