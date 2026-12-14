# PromoField

The discount code field: enter a code, or see and remove the one applied.

| | |
|---|---|
| Source | `src/components/OrderSummary.jsx` (`export function PromoField`) |
| Used in | `Cart` page summary card, above `Totals`. 1 use. |
| Built on | `useStore()` (`promo`, `dispatch`), `PROMOS` from `src/state/store.jsx`, Foundations `Field` (`md`), `Button` (`secondary`, `corner="rounded"`) and `IconButton` (`ghost` `sm`), Phosphor `Tag` and `X` |

## Anatomy

**Entry (no code applied)**

1. **Form**.
2. **Input**: "Discount code".
3. **Apply button**.
4. **Error line** (after a bad code).

**Applied**

1. **Chip row**: `surface-2` box.
2. **Tag icon** + "{CODE} · N% off".
3. **Remove button** (✕).

## API

No props. It reads `promo` (the applied code or `null`) and calls `dispatch({ type: 'promo', value })` with a code or `null`. Valid codes come from `PROMOS` (`{ LEXIE10: 0.1 }`).

## Variants

| Variant | Background | Text / icon | Border | Shadow | Use for |
|---|---|---|---|---|---|
| Entry | `Field` `outline` tokens; Apply `surface-2` (#f6f6f6) | `Field` tokens | `Field` tokens | none | No code applied |
| Applied | `surface-2` | `type-0` label (`font-medium`), ✕ `IconButton` `ghost` | none | none | A valid code is applied |

## Sizes

Fixed size. One row.

| Scale | Prop value | Height | Padding (x / y) | Gap | Type token | Icon | Radius |
|---|---|---|---|---|---|---|---|
| M | — | Entry 40px (`Field` `md`, `xl` Button); applied 32px (the `IconButton`) | Field 12px; Apply 20px (`px-5`); applied 12 / 8px (`px-3 py-2`) | 8px (`gap-2`) between field and Apply | `14-R` | 16px | Field and Apply 4px; applied `rounded-lg` |

Apply uses `corner="rounded"` so it matches the field's 4px corners. The ✕ is a 32px `IconButton`.

## States

| State | Trigger | Background | Text / icon | Border / ring | Other |
|---|---|---|---|---|---|
| Default | | `Field` | Placeholder `type-3` | `Field` edge | Typed text is upper-cased as you type |
| Focus | Input focused | — | — | `Field` focus border | |
| Hover: Apply | | `surface-3` (#e4e4e7, from `Button` `secondary`) | | | |
| Pressed: Apply | | | | | Scales to 0.98 (from `Button`) |
| Error | Submit with a code not in `PROMOS` (including empty) | — | "That code isn’t valid" as the `Field` error under it | `Field` error edge | The message clears as soon as you type again |
| Applied | Valid code submitted | `surface-2` chip replaces the form | | | Input value is kept in state but the form is gone |
| Hover: ✕ | | `IconButton` `ghost` hover | | — | |
| Removed | ✕ | Form returns | | | Previous input text returns too |
| Disabled, loading, selected, empty | | | | | Not handled. Apply is never disabled. |

## Spacing and layout

- Entry: `flex gap-2`; the input is `flex-1`, the button keeps its width.
- Applied: `flex items-center justify-between`.
- On the Cart page the card spaces it 20px (`space-y-5`) from the title and `Totals`.

## Responsive behaviour

| Width | Behaviour |
|---|---|
| All | Same layout at every width. On phones, input and Apply stay side by side: CLAUDE.md rule 1 exempts "a button attached to a text field". |

## Motion

| What moves | Property | Duration | Easing / spring | Trigger |
|---|---|---|---|---|
| Apply | colour, shadow, scale | 300ms | CSS default (from `Button`) | Hover, press |
| ✕ | fill, colour | 300ms | Button curve | Hover |

The swap between entry and applied is instant.

## Accessibility

- A real `<form>`: Enter in the input submits. Apply is `type="submit"`.
- The field has `aria-label="Discount code"`.
- The error is the `Field` error, tied to the input the way `Field` ties it.
- ✕ is an `IconButton` named "Remove code" (32px hit area, tooltip).

## Content

- Placeholder: "Discount code".
- Button: "Apply".
- Error: "That code isn’t valid".
- Applied: "{CODE} · {N}% off", for example "LEXIE10 · 10% off".
- Codes are trimmed and upper-cased before checking, so "lexie10 " works.

## Usage

- **Do:** keep it above `Totals` so the discount row appears right under it.
- **Don't:** use it outside the store provider; it needs `useStore()`.

## Known gaps

- No label on the input; no `aria-invalid` or live region for the error.
- The input is `14-R`, so iOS Safari zooms on focus (other phone inputs use 16px for this reason).
- The error doesn't turn the input border `destructive`, unlike `Field` and `TextField`.
- The ✕ target is 14px, under the 32px minimum in DesignSystem.md.
- The input doesn't use the `Field` primitive.
