# Switch

An on/off toggle: a 40 × 24px track with a knob that slides right when on.

| | |
|---|---|
| Source | `src/components/ui/atoms.jsx` (`export function Switch`), re-exported from `src/components/ui/index.jsx` |
| Used in | Client side: `CoverEditor` ("Flip sides", "Show logo", "Show print store link"), `FooterEditor` (every `Toggle` row: "Show logo", "Quick links", "Photographer credit", "Back to top", "Show socials"), `SectionEditor` ("Different layout for each set", "Match the cover’s title"), and inside the editor `TextField` when it has `onToggle`. Dashboard: `SettingsStep`, `PortfolioEditor`, `CustomProductEditor`, `GridEditor`, `WebsiteEditor`, `PackageEditor`, `StorePageScreen`, `AlbumsPage`, `StoreTab`, `ProductEditor` |
| Built on | A `<button role="switch">`, framer-motion for the knob |
| Story | Foundations/Switch: On, Off, Disabled, In a toggle row, Tokens (L1) |

## Anatomy

1. **Track**: a `rounded-full` 40 × 24px button.
2. **Knob**: a 20px white circle with a small shadow, 2px from the top and left edges.

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `checked` | boolean | | On or off. |
| `onChange` | `(next: boolean) => void` | | Called with `!checked` on click. |
| `label` | string | | The `aria-label`. There's no visible label; the row around it shows one. |
| `disabled` | boolean | | Blocks clicks; track and knob take their solid `-disabled` tokens. |
| `className` | string | | Layout only (margin). |

## Variants

| Variant | Background | Text / icon | Border | Shadow | Use for |
|---|---|---|---|---|---|
| Off | `surface-switch` → `control-off` (#d4d4d8) | Knob `surface-switch-thumb` → `static-white` | none | Knob `0 1px 2px rgba(0,0,0,.2)` | |
| On | `surface-switch-checked` → `primary` (#181818) | Knob white | none | Same | |

### Tokens (L1)

`--ui--surface-switch` (track off) → `control-off`, `--ui--surface-switch-checked` (track on) → `primary`, `--ui--surface-switch-thumb-checked` (knob while on) → `static-white`, `--ui--surface-switch-thumb` (knob) → `static-white`, `--ui--border-switch-focus` (keyboard outline) → `edge-focus`; disabled: `--ui--surface-switch-disabled` → `surface-3`, `--ui--surface-switch-checked-disabled` → `edge-3`, `--ui--surface-switch-thumb-disabled` and `-thumb-checked-disabled` → `static-white`, in `src/index.css`. Storybook: Foundations/Switch › Tokens (L1).

### Dark theme

Mapped to the dark theme: inside `data-theme="dark"` its tokens resolve against the dark L1 values (DesignSystem.md › L1 · Dark). The knob while on reads its own token, `--ui--surface-switch-thumb-checked` (→ `static-white`, so light is unchanged). In dark the on track is `primary` (`grey-50`), so the dark mapping points the on knob at `primary-foreground` (`grey-900`); off, the track is `control-off` (`grey-700`) with a white knob. Disabled in dark, the off knob greys to `type-3` and the on knob stays `primary-foreground`. Storybook: every story has the **Theme** control.

## Sizes

One size.

| Scale | Prop value | Height | Padding (x / y) | Gap | Type token | Icon | Radius |
|---|---|---|---|---|---|---|---|
| S | — | 24px (`h-6`), width 40px (`w-10`) | Knob inset 2px (`top-0.5 left-0.5`) | — | — | Knob 20px (`h-5 w-5`) | `rounded-full` |

## States

| State | Trigger | Background | Knob | Border / ring | Other |
|---|---|---|---|---|---|
| Off | `checked` false | `control-off` (#d4d4d8) | x 0 | none | `aria-checked="false"` |
| On | `checked` true | `primary` | x 16px | none | `aria-checked="true"` |
| Hover | Pointer over | No change | | | |
| Focus-visible | Keyboard | | | 2px `border-switch-focus` (`edge-focus`) outline, 2px offset, the same as `IconButton` | |
| Pressed | | No change | | | |
| Disabled | `disabled` | Track off `surface-3`, on `edge-3`; knob `static-white` | | | `cursor-not-allowed`, no clicks |
| Loading, error, empty | | | | | Not handled |

## Spacing and layout

- `relative h-6 w-10 shrink-0 rounded-full`, so it never squeezes in a row.
- Callers put it at the right end of a `flex items-center justify-between gap-3` row, with a `Label` (and optional `12-R type-2` hint) on the left.

## Responsive behaviour

| Width | Behaviour |
|---|---|
| Phone (< 640) | Same size. A toggle, so CLAUDE.md rule 1 exempts it from full width. The 24px height is under the 32px tap-target guideline. |
| Tablet (640–1023) | Same. |
| Desktop (≥ 1024) | Same. |

## Motion

| What moves | Property | Duration | Easing | Trigger |
|---|---|---|---|---|
| Knob | `x` 0 ↔ 16px | 0.25s | `[0.22, 1, 0.36, 1]` | `checked` change (`initial={false}`, so no motion on mount) |
| Track | background colour | 150ms | CSS default (`transition-colors`) | `checked` change |

## Accessibility

- `<button role="switch" aria-checked aria-label={label}>`. Enter and Space toggle it.
- `disabled` uses the native attribute, so it leaves the tab order.
- Always pass `label`; there's no visible text inside.

## Content

The `label` reads as the thing being shown or turned on: "Show logo", "Flip sides", "Show print store link", "Different layout for each set". `TextField` builds "Show {label in lower case}", for example "Show subtitle".

## Usage

- **Do:** use it for settings that take effect at once (the preview updates live).
- **Do:** pair it with a visible label in the same row.
- **Don't:** use it to submit or confirm anything.

## Known gaps

- No hover style of its own.
- 24px tall, under the 32px tap-target guideline.
- The track colour uses the CSS default curve while the knob uses the app curve.
