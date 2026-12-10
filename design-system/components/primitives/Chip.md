# Chip

A pill you pick from a row of options: categories and filters.

| | |
|---|---|
| Source | `src/components/ui/atoms.jsx` (`export const Chip`) |
| Used in | QuickBuy category chips (M, inside a `role="tablist"` with `role="tab"` and `aria-selected`) and the cover photo picker's collection filters (S, `aria-pressed`). |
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
| Unselected | `--ui--surface-chip` (#f6f6f6) | `--ui--text-chip` (#474747), `--ui--text-chip-hover` (#181818) on hover |
| Selected | `--ui--surface-chip-selected` (#181818) | `--ui--text-chip-selected` (#fafafa) |

### Tokens (L1)

`--ui--{surface|text|border}-{chip|chip-selected}[-{hover|active|focus|disabled}]` in `src/index.css`: 30 tokens, each pointing at an L0 primitive (`chip`: surface grey-75, text grey-700 → grey-900 on hover; `chip-selected`: surface grey-900, text grey-50). Same rules as Button: `-active` = `-hover`, `-focus` = default with `--ui--border-{chip|chip-selected}-focus` (grey-900) as the focus ring colour, `-disabled` = the shared disabled transparents: text and icons `grey-500-40` (`grey-0-40` on dark fills), dark fills `grey-600-40`, light fills and borders `grey-200-20`, borders `transparent`. A caller's `className` colour takes that property over (`colourOverride.js`). Storybook: Foundations/Chip › Tokens (L1).

## Sizes

| Scale | Prop value | Height | Padding x | Type token | Use |
|---|---|---|---|---|---|
| S | `sm` | 32px (`h-8`) | 12px (`px-3`) | `12-M` | Filters in panes |
| M | `md` (default) | 36px (`h-9`) | 14px (`px-3.5`) | `13-M` | Category rows |

## States

| State | Trigger | What changes |
|---|---|---|
| Hover | Pointer over (unselected) | Text `--ui--text-chip-hover` (#181818). |
| Focus-visible | Keyboard | 2px ring in the `--ui--border-*-focus` token (#181818) with a 2px offset (`ring-(color:--ui--border-chip-focus)`). |
| Selected | `selected` | The `chip-selected` tokens: #181818 fill, #fafafa text. |
| Disabled | `disabled` | The `-disabled` tokens (shared disabled greys: `grey-500-40` text, `grey-600-40` / `grey-200-20` fills), no pointer events. |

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

- QuickBuy passes `aria-pressed={undefined}` to drop the pressed state, because its chips are tabs.
