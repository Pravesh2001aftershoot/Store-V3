# Chip

A pill you pick from a row of options: categories and filters.

| | |
|---|---|
| Source | `src/components/ui/atoms.jsx` (`export const Chip`) |
| Used in | The cover photo picker's collection filters (S, `aria-pressed`). Dashboard (the dashboard's own Chip was merged into it): the variant size picker with a `count` (pricing), download size chips in Settings. |
| Built on | `forwardRef`, `cn()` |

## Anatomy

1. **Container**: an inline-flex button, `rounded-full` by default (`corner`).
2. **Label**: `children`, optionally with a leading icon (6px gap).
3. **Count** (optional): `count` after the label, `tabular-nums`, 6px gap.

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `selected` | boolean | `false` | The chosen chip. Sets `aria-pressed`. |
| `size` | `sm` · `md` | `md` | Height, padding and type token. |
| `corner` | `pill` · `rounded` · `sharp` | `pill` | Corner style, the same as `Button`: `rounded-full`, 4px (`rounded-[4px]`) or square (`rounded-none`). |
| `count` | number | | A number after the label (filter totals): `type-3`, `type-inverse-muted` (white at 60%) when selected. |
| `icon` | Phosphor component or element | | An icon in the chip: 14px at `sm`, 16px at `md`, in the text colour. The side with the icon loses 2px of padding (`sm` 10px, `md` 12px). |
| `iconPosition` | `left` · `right` | `left` | `left`: before the label. `right`: after the label and `count` (a ✕ on an active filter). |
| `...props` | | | `onClick`, `disabled`. Renders `type="button"`. |

## Variants

| State | Background | Text |
|---|---|---|
| Unselected | `--ui--surface-chip` (#f6f6f6) | `--ui--text-chip` (#474747), `--ui--text-chip-hover` (#181818) on hover |
| Selected | `--ui--surface-chip-selected` (#181818) | `--ui--text-chip-selected` (#fafafa) |

### Tokens (L1)

`--ui--{surface|text|border}-{chip|chip-selected}[-{hover|active|focus|disabled}]` in `src/index.css`: 30 tokens, each pointing at a semantic token (the same ones the Button tokens use). `chip`: `surface-2` fill in every state (`surface-disabled` when disabled), text `type-1`, `type-0` on hover and pressed, `type-disabled` when disabled. `chip-selected`: `primary` fill (`surface-disabled-inverse` when disabled), text `type-inverse` (`type-disabled-inverse`). Borders are transparent; `-focus` adds the `edge-focus` ring. The count: `--ui--text-chip-count` → `type-3`, `--ui--text-chip-selected-count` → `static-white-60`. Storybook: Foundations/Chip › Tokens (L1).

### Dark theme

Mapped to the dark theme: inside `data-theme="dark"` its tokens resolve against the dark L1 values (DesignSystem.md › L1 · Dark). In dark, `chip` is `surface-2` (`grey-850`) with `type-1` text and `chip-selected` a light `primary` pill (`grey-50`) with dark text; the selected count reads `type-inverse-muted` (dark at 60%). Dark-only choice: selected disabled uses `surface-disabled` / `type-disabled`. Storybook: every story has the **Theme** control.

## Sizes

| Scale | Prop value | Height | Padding x | Type token | Use |
|---|---|---|---|---|---|
| S | `sm` | 32px (`h-8`) | 12px (`px-3`) | `12-M` | Filters in panes |
| M | `md` (default) | 36px (`h-9`) | 14px (`px-3.5`) | `13-M` | Category rows |

## States

| State | Trigger | What changes |
|---|---|---|
| Hover | Pointer over (unselected) | Text `--ui--text-chip-hover` (#181818). |
| Focus-visible | Keyboard | 2px ring in the `--ui--border-*-focus` token (#181818) with a 2px offset (`ring-(color:--ui--border-chip-focus)`); the offset gap is `--ui--ring-chip-offset` → `surface-1`. |
| Selected | `selected` | The `chip-selected` tokens: #181818 fill, #fafafa text. |
| Disabled | `disabled` | The `-disabled` tokens (`type-disabled` / `surface-disabled`, or the `-inverse` pair when selected), no pointer events. |

## Spacing and layout

Rows use a 6px gap (`gap-1.5`) and scroll sideways (`no-scrollbar overflow-x-auto`). Chips are `shrink-0`.

## Responsive behaviour

Same at every width. Chips are exempt from the phone full-width rule.

## Motion

Colours change over 150ms (CSS default `transition`).

## Accessibility

- `title` shows as a `Tooltip` above the chip.
- `aria-pressed` reflects `selected`. Wrap the row in `role="group"` with an `aria-label` (or a tablist when the chips switch a panel).

## Content

One or two words: "Prints", "Golden Hour".

## Usage

- **Do:** use for picking one option from a scrolling row.
- **Don't:** use for non-interactive labels (use `Tag` or `Badge`).

## Known gaps

None.
