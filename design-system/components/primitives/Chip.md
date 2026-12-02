# Chip

A pill you pick from a row of options: categories and filters.

| | |
|---|---|
| Source | `src/components/ui/atoms.jsx` (`export const Chip`) |
| Used in | Storybook only so far. Hand-written as the QuickBuy category chips (M) and the cover photo picker's collection filters (S). |
| Built on | `forwardRef`, `cn()` |

## Anatomy

1. **Container**: a `rounded-full` inline-flex button.
2. **Label**: `children`, optionally with a leading icon (6px gap).

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `selected` | boolean | `false` | The chosen chip. Sets `aria-pressed`. |
| `size` | `sm` · `md` | `md` | Height, padding and type token. |
| `...props` | | | `onClick`, `disabled`. Renders `type="button"`. |

## Variants

| State | Background | Text |
|---|---|---|
| Unselected | `surface-2` (#f6f6f6) | `type-1` (#474747), `type-0` on hover |
| Selected | `primary` (#181818) | `primary-foreground` (#fafafa) |

## Sizes

| Scale | Prop value | Height | Padding x | Type token | Use |
|---|---|---|---|---|---|
| S | `sm` | 32px (`h-8`) | 12px (`px-3`) | `12-M` | Filters in panes |
| M | `md` (default) | 36px (`h-9`) | 14px (`px-3.5`) | `13-M` | Category rows |

## States

| State | Trigger | What changes |
|---|---|---|
| Hover | Pointer over (unselected) | Text `type-0`. |
| Focus-visible | Keyboard | 2px `ring` with a 2px offset. |
| Selected | `selected` | `primary` fill, light text. |
| Disabled | `disabled` | 40% opacity, no pointer events. |

## Spacing and layout

Rows use a 6px gap (`gap-1.5`) and scroll sideways (`no-scrollbar overflow-x-auto`). Chips are `shrink-0`.

## Responsive behaviour

Same at every width. Chips are exempt from the phone full-width rule.

## Motion

Colours change over 150ms (CSS default `transition`).

## Accessibility

- `aria-pressed` reflects `selected`. Wrap the row in `role="group"` with an `aria-label` (or a tablist when the chips switch a panel, as QuickBuy does).

## Content

One or two words: "Prints", "Golden Hour".

## Usage

- **Do:** use for picking one option from a scrolling row.
- **Don't:** use for non-interactive labels (use `Tag` or `Badge`).

## Known gaps

- The cover picker's chips used `type-0` + white text when chosen and hovered to `#ececec`; the shared chip uses the `primary` tokens and a text-colour hover, matching QuickBuy.
- Screens still hand-write their chips.
