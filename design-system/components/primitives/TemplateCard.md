# TemplateCard

A template you pick from a list of live previews: the preview in a 12px frame, a ✓ badge while it's picked, and the name under it. The gallery editors' Templates tabs.

| | |
|---|---|
| Source | `src/components/ui/TemplateCard.jsx` (`export function TemplateCard`), re-exported from `src/components/ui/index.jsx` |
| Used in | Client: `CoverEditor` Templates (2 across, `FullBleedThumb` / `ComposedThumb`), `FooterEditor` Templates (one per row, a real `Footer` in a `FitThumb`), `SectionEditor` Templates (one per row, a `SectionHeader` in a 3:1 `FitThumb`) |
| Built on | Phosphor `Check`, `cn()` |

## Anatomy

1. **Wrapper**: a `relative` box (`group` for hover).
2. **Button**: laid over the whole card (`absolute inset-0 z-1`), not wrapped round it, so a preview with its own links (a real footer) stays valid HTML. A click anywhere on the card picks it.
3. **Frame**: `rounded-xl`, 2px padding, a ring round the preview.
4. **Preview** (`children`): any node, usually a `FitThumb` with the real section in it.
5. **✓ badge** (picked): a 20px `primary` circle with a 12px bold `Check` in `primary-foreground`, a 2px `surface-1` ring and a shadow, 8px in from the frame's top right.
6. **Name**: `13-M type-0`, 8px under the frame.

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `name` | string | | The template's name, shown under the preview. |
| `selected` | boolean | `false` | The picked look and `aria-pressed`. |
| `onClick` | `() => void` | | Picks it. |
| `label` | string | `"{name} template"` | The button's `aria-label`. |
| `children` | node | | The preview. |
| `className` | string | | Layout only (on the wrapper). |

## Variants

One. Lay several out in a grid (`grid-cols-2 gap-3`, cover) or a stack (`space-y-4`, footer and headings).

## Sizes

As wide as its column. Frame radius 12px, 2px padding; badge 20px; name line 20px, 8px above.

## States

| State | Trigger | Ring | Other |
|---|---|---|---|
| Default | | 1px `border` | |
| Hover | Pointer over the card | 1px `edge-3` | |
| Focus-visible | Keyboard | 2px `edge-focus` ring with a 2px offset, round the whole card | |
| Selected | `selected` | 2px `edge-0` | ✓ badge; `aria-pressed="true"` |

## Motion

Ring colour and width: Tailwind default `transition` (150ms).

## Accessibility

- A native `<button type="button">` with `aria-pressed` and `aria-label="{name} template"`.
- The badge is `aria-hidden`; the picked state is read from `aria-pressed`.
- Links inside the preview sit under the button, so they can't be clicked or tabbed to from the card.

## Responsive behaviour

The same at every width; the editors decide the columns (the cover editor keeps 2 across in its phone sheet).

## Usage

- **Do:** render the real section in the preview, at desktop size, scaled down (`FitThumb`).
- **Don't:** use it for a plain choice without a preview (use `ChoiceCard`).

## Tokens

Its own component tokens in `src/index.css`, each pointing at an L1 semantic token:

| Token | → L1 | Used for |
|---|---|---|
| `--ui--border-template-card` | `border` | The 1px frame ring |
| `--ui--border-template-card-hover` | `edge-3` | The frame ring on hover |
| `--ui--border-template-card-selected` | `edge-0` | The 2px frame ring while picked |
| `--ui--border-template-card-focus` | `edge-focus` | The keyboard focus ring |
| `--ui--ring-template-card-offset` | `surface-1` | The 2px gap inside the focus ring |
| `--ui--surface-template-card-check` / `--ui--text-template-card-check` | `primary` / `primary-foreground` | The ✓ badge |
| `--ui--border-template-card-check` | `surface-1` | The badge's 2px edge |
| `--ui--text-template-card-name` | `type-0` | The name |

## Known gaps

- Arrow keys don't move between cards; each is its own Tab stop.
