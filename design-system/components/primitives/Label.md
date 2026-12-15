# Label

The label line above an editor control, with an optional ⓘ that explains the control and an optional value on the right.

| | |
|---|---|
| Source | `src/components/ui/Section.jsx` (`export function Label`), re-exported from `src/components/ui/index.jsx` |
| Used in | Inside `Segmented` (whenever it has a `label`). Directly in `CoverEditor` ("Flip sides", "Show logo", "Print store link"), `FooterEditor` (its `Toggle` rows) and `SectionEditor` ("Font family", "Weight"). The dashboard gets it through `Segmented`. |
| Built on | Phosphor `Info` |
| Story | Foundations/Label |

## Anatomy

1. **Row**: a flex row, label on the left, aside on the right.
2. **Text**: the label, `13-M` `type-0`.
3. **Info icon** (optional, `info`): a 16px `Info` in `type-2`, 6px after the text.
4. **Aside** (optional, `aside`): a `12-R` `type-2` value on the right, in `tabular-nums`.

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `children` | node | | The label text. |
| `info` | string | | Adds the ⓘ. The text becomes its `Tooltip` and `aria-label`. |
| `aside` | node | | A value on the right, such as a count. No caller uses it today. |
| `className` | string | | Layout only, e.g. `mb-0` where nothing sits under it (the story centres it in a card this way). |

## Variants

| Variant | Background | Text / icon | Border | Shadow | Use for |
|---|---|---|---|---|---|
| Plain | none | `--ui--text-label` (`type-0`) | none | none | Most controls |
| With info | none | Text `--ui--text-label`, icon `--ui--text-label-info` (`type-2`) | none | none | `SectionEditor` controls: "Text alignment", "Space around", "Text size" |
| With aside | none | Aside `--ui--text-label-aside` (`type-2`) | none | none | Not used on screens yet |

## Sizes

One size.

| Scale | Prop value | Height | Padding (x / y) | Gap | Type token | Icon | Radius |
|---|---|---|---|---|---|---|---|
| M | — | 20px (line height) | 0; 8px below (`mb-2`) | 6px text → icon (`gap-1.5`); 12px text → aside (`gap-3`) | `13-M` (13/20, 500); aside `12-R` (12/16, 400) | 16px | — |

### Tokens (L1)

| Part | Token → semantic |
|---|---|
| Text | `--ui--text-label` → `type-0` |
| Info icon | `--ui--text-label-info` → `type-2` |
| Aside | `--ui--text-label-aside` → `type-2` |

For a label tied to a text input, use `Field`'s own `label` (a real `<label>`), with `labelAside` for a switch.

## States

The ⓘ is focusable (`tabIndex=0`, 2px `--ui--text-label-info` ring on keyboard focus) and shows its `Tooltip` on hover or focus. Nothing else is interactive.

## Spacing and layout

- `mb-2 flex items-center justify-between gap-3`. The text block is `flex items-center gap-1.5`.
- Callers that put a hint under it pull the hint up with `-mt-1.5` (6px) so the pair reads as one block: `<Label>` then `<p className="-mt-1.5 text-12-r text-type-2">`.

## Responsive behaviour

| Width | Behaviour |
|---|---|
| Phone (< 640) | Same. |
| Tablet (640–1023) | Same. |
| Desktop (≥ 1024) | Same. |

## Motion

None.

## Accessibility

- Renders a `<div>` and `<p>`, not a `<label>`, so it isn't tied to a control. `Segmented` uses the same text as its `radiogroup`'s `aria-label`; toggle rows pass it again as the `Switch` `label`.
- The ⓘ is `<span role="img">` with `aria-label` and `title` set to the `info` text.

## Content

Short noun phrases, sentence case: "Flip sides", "Show logo", "Print store link", "Font family", "Weight". Info texts are one plain sentence, for example "Room above and below the heading" or "Set by the cover while Match the cover’s title is on".

## Usage

- **Do:** use `info` for a short explanation that would crowd the panel as a visible hint.
- **Don't:** put essential guidance in `info`; touch users may never see it.

## Known gaps

- Not a real `<label>`; screen readers get the name only where the caller repeats it as an `aria-label`.
- The ⓘ tooltip doesn't show on phones, so the explanation isn't reachable there.
- `aside` is unused.
- The "label + `-mt-1.5` hint" pattern is repeated by hand in three editors instead of being a prop.
