# Spinner

A small ring that spins while something loads.

| | |
|---|---|
| Source | `src/components/ui/atoms.jsx` (`export function Spinner`) |
| Used in | Under `GalleryGrid` (`md`, "Loading more photos"). The cover upload box uses Phosphor's `CircleNotch` with `animate-spin` instead. |
| Built on | Tailwind `animate-spin` |

## Anatomy

A circle with a 2px border: `type-3/30` all round and `type-2` on top, rotating.

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `size` | `xs` · `sm` · `md` · `lg` | `md` | 12, 16, 20 or 24px. `xs` is for the XS Button. |
| `tone` | `default` · `current` | `default` | `default`: `type-3/30` ring with a `type-2` arc. `current`: follows the text colour (`current/30` ring, `current` arc), used inside `Button`'s loading state. |
| `label` | string | `'Loading'` | Accessible name. |
| `className` | string | | Merged last. |

## Variants

One.

## Sizes

| Scale | Prop value | Size |
|---|---|---|
| S | `sm` | 16px (`h-4 w-4`) |
| M | `md` (default) | 20px (`h-5 w-5`) |
| L | `lg` | 24px (`h-6 w-6`) |

### Tokens (L1)

Colours come from its own L1 tokens in `src/index.css`, each pointing at a semantic token: `--ui--border-spinner-track` (`edge-3` at 30%), `--ui--border-spinner-arc` (`edge-2`). The `current` tone follows the text colour. Storybook: Foundations/Spinner › Tokens (L1).

## States

Always spinning while shown. Remove it when loading ends.

## Spacing and layout

Inline-block. Centre it in its own row (`flex justify-center py-8`) under a list.

## Responsive behaviour

Same at every width.

## Motion

| What moves | Property | Duration | Easing | Trigger |
|---|---|---|---|---|
| Ring | rotate 360° | 1s, infinite | linear (Tailwind `animate-spin`) | While shown |

## Accessibility

`role="status"` with `aria-label`. Pass a specific label ("Loading more photos").

## Content

None visible.

## Usage

- **Do:** use for waits under a few seconds where there's nothing to show yet.
- **Don't:** use inside a button in place of its label; keep the label and add the spinner beside it.

## Known gaps

- Doesn't respect `prefers-reduced-motion`.
- The cover upload box uses a different spinner (`CircleNotch`).
