# Store V3: Design System

This doc describes the tokens, primitives and conventions the UI is built with. The code is the source of truth:

| What | Where |
|---|---|
| Colour, radius and animation tokens | `src/index.css` (CSS variables plus `@theme inline`) |
| Type tokens | `src/tokens/typography.js` |
| Tailwind wiring | `tailwind.config.js` (loaded with `@config` in `src/index.css`) |
| Class merging | `src/lib/utils.js` (`cn()`) |
| Primitives | `src/components/ui/index.jsx` |
| Per-component specs | `design-system/components/` (see Component specs below) |
| Live components | Storybook: `/storybook/` on the deployed site (built by `npm run build`), or `npm run storybook` → http://localhost:6006 locally (`src/stories/`) |

## Principles

- **The photos carry the colour.** The UI is monochrome: neutral surfaces, near-black text and near-black primary actions. Colour appears only for meaning, such as success, destructive actions, a favourited heart or a frame swatch.
- **Use a token, not a value.** Pick type, colour and radius from the tokens. Don't use one-off pixel values or hex colours.
- **Motion should be quiet.** Use one shared easing curve, reveal content once, and animate prices instead of swapping them abruptly.
- **Design for touch first.** Tap targets should be at least 32px and usually 40px. Every gallery layout works on mobile.
- **Light by default, with a dark theme for the client side.** The dark theme is a second set of L1 values (L1 · Dark below) that applies inside any element with `data-theme="dark"`. Every client-side foundation component in `src/components/ui/` is mapped to it, and the gallery, Quick Buy, store and portfolio components follow through their L1 classes. The photographer dashboard's own components (`-dash-` tokens) aren't mapped. Nothing in the app sets `data-theme` yet: it's tried out in Storybook (the Theme control). The gallery's and footer's Dark backgrounds still re-map tokens locally (see Footer backgrounds below).

## Colour

Colours are CSS variables on `:root` in `src/index.css`, in two layers (L1 has a light set on `:root` and a dark set on `[data-theme='dark']`):

- **L0 · Primitives**: the raw palette: 25 greys and 20 colour scales. Not Tailwind classes. Components never use them directly.
- **L1 · Semantic tokens**: what components use, as Tailwind colours (`bg-surface-1`, `text-type-2`, `border-border`). Each one points at an L0 primitive (`--surface-0: var(--grey-50)`), or at another L1 token where two names mean the same colour (`--primary-foreground: var(--type-inverse)`, `--on-color: var(--type-inverse)`, and the Button text tokens), so changing the palette or adding a theme means re-pointing L1, not touching components.

Storybook: Foundations/Colours › L1 · Semantic and L0 · Primitives.

### L0 · Primitives

**Greys** (25 steps). 100, 150, 250, 400, 550, 650, 750, 825 and 1000 are Tailwind Zinc (a slight blue-violet tint); the rest are neutral.

| Step | Hex | Step | Hex | Step | Hex |
|---|---|---|---|---|---|
| `grey-0` | `#ffffff` | `grey-350` | `#ababab` | `grey-750` | `#3f3f46` |
| `grey-50` | `#fafafa` | `grey-400` | `#a1a1aa` | `grey-800` | `#303030` |
| `grey-75` | `#f6f6f6` | `grey-450` | `#919191` | `grey-825` | `#27272a` |
| `grey-100` | `#f4f4f5` | `grey-500` | `#777777` | `grey-850` | `#242424` |
| `grey-150` | `#e4e4e7` | `grey-550` | `#71717a` | `grey-875` | `#1c1c1c` |
| `grey-200` | `#e2e2e2` | `grey-600` | `#5e5e5e` | `grey-900` | `#181818` |
| `grey-250` | `#d4d4d8` | `grey-650` | `#52525b` | `grey-925` | `#171717` |
| `grey-300` | `#c6c6c6` | `grey-700` | `#474747` | `grey-950` | `#111111` |
| | | | | `grey-1000` | `#09090b` |

**Colour scales** (the shadcn / Tailwind palette, v3 hex): 20 scales × 11 steps (50, 100–900, 950), named `--{scale}-{step}`: `slate`, `gray`, `stone`, `red`, `orange`, `amber`, `yellow`, `lime`, `green`, `emerald`, `teal`, `cyan`, `sky`, `blue`, `indigo`, `violet`, `purple`, `fuchsia`, `pink`, `rose`. Zinc and Neutral aren't separate scales: they're merged into the greys above. Slate, Gray and Stone are tinted greys for special cases; the UI's greys are `grey-*`. Every value is in `src/index.css` and on Storybook's L0 · Primitives page. In use by L1 today: `red-500`, `red-600`, `green-50`, `green-700`, `blue-600`.

**Transparents** (Figma "Transparents"): a base colour at a fixed opacity, named `--{colour}-{step}-{alpha}`, each `color-mix(in srgb, var(--{base}) {alpha}%, transparent)` so it follows its base. `no-fill` (white at 0%); **grey-950** (dark overlays) at 3, 5, 10, 20, 35, 40, 60, 70, 85; **grey-0** (white on dark, frosted white) at 10, 20, 35, 40, 60, 80, 90, 95; `grey-50-90`; `grey-75-60`; `grey-950-90`, `grey-900-90` / `-95`, `grey-850-60` (the dark theme's frosted bars); `grey-200-5` / `-10` / `-20`; `grey-500-40`; `grey-600-12` / `-40`; `red-500-12` / `-40`; `green-700-12` / `-40`; `blue-600-12` / `-40`; `blue-700-40`; `yellow-600-12` / `-40`; `violet-500-12` / `-40`. Every transparent colour in the UI comes from these through L1 (below); opacity modifiers on colours (`bg-scrim/40`) aren't used. The exceptions: the dashboard's faded meta text (`type-3/40`–`/70`) and error tints (`destructive/5`, `/30`, `/90`), the cover overlay (its strength is the photographer's setting, mixed from `scrim`), `currentColor` opacity, and shadows.

### L1 · Surfaces

| Token | → L0 | Value | Use |
|---|---|---|---|
| `surface-0` | `grey-50` | `#fafafa` | Page background (`background`) |
| `surface-1` | `grey-0` | `#ffffff` | Cards, inputs, popovers, sheets (`card`) |
| `surface-2` | `grey-75` | `#f6f6f6` | Hover fills, secondary buttons, chips, muted areas (`muted`) |
| `surface-3` | `grey-150` | `#e4e4e7` | Hover on `surface-2` fills: secondary button, `muted` icon button, editor pills, chips, the crop stage |
| `surface-disabled` | `grey-200-20` | grey-200 at 20% | Disabled light fills: secondary, tertiary and light buttons |
| `surface-disabled-inverse` | `grey-600-40` | grey-600 at 40% | Disabled dark and coloured fills: primary and negative buttons |

### L1 · Type

| Token | → L0 | Value | Use |
|---|---|---|---|
| `type-0` | `grey-900` | `#181818` | Headings, primary text, active states (`foreground`) |
| `type-1` | `grey-700` | `#474747` | Secondary text, labels, ghost buttons |
| `type-2` | `grey-550` | `#71717a` | Supporting text and descriptions (`muted-foreground`) |
| `type-3` | `grey-450` | `#919191` | Hints, placeholders, meta text, footnotes |
| `type-success` | `green-700` | `#15803d` | Success text and icons: "Saved", savings, "Yours" |
| `type-error` | `red-600` | `#dc2626` | Error messages, danger labels, destructive action text |
| `type-warning` | `amber-700` | `#b45309` | Needs-attention text: Pending, near a character limit |
| `type-info` | `blue-600` | `#2563eb` | Informational text: Shipped |
| `type-error-on-dark` | `red-300` | `#fca5a5` | Error and danger text on dark surfaces, where `type-error` is too dark to read: the Remove action on the dashboard's dark photo selection bar |
| `type-inverse` | `grey-50` | `#fafafa` | Text and icons on dark and coloured fills: the primary and negative buttons (`primary-foreground`, `on-color`). Not the same as `static-white` (`grey-0`), which stays pure white on photos |
| `type-disabled` | `grey-500-40` | grey-500 at 40% | Disabled text and icons on light fills |
| `type-disabled-inverse` | `grey-0-40` | white at 40% | Disabled text and icons on dark or coloured fills |
| `type-inverse-muted` | `grey-0-60` | white at 60% | Quieter text on a `primary` fill: the selected Chip's count, the Tooltip's detail line |

Status colours split by role: `type-success` / `type-error` / `type-warning` / `type-info` are for **text and icons**; `success` / `destructive` / `warning` / `info` are **accents, fills and borders** (and `destructive` is also the favourite heart, which isn't an error); the `-bg` tokens are the pale fills behind status text.

**Edge** (borders, dividers, rings and outlines). Like `type-*`, `edge-0` is the strongest and higher numbers are subtler. Use them as `border-edge-4`, `ring-edge-focus`, `outline-edge-0`. `border`, `input` and `ring` (above and below) are aliases: `border` and `input` → `edge-4`, `ring` → `edge-focus`.

| Token | → L0 | Value | Use |
|---|---|---|---|
| `edge-0` | `grey-900` | `#181818` | Selected, checked and active edges |
| `edge-1` | `grey-700` | `#474747` | Hovered strong edge (checkbox hover) |
| `edge-2` | `grey-550` | `#71717a` | Spinner arc, changed price input |
| `edge-3` | `grey-450` | `#919191` | Strong edge: checkbox and radio off, select hover |
| `edge-4` | `grey-150` | `#e4e4e7` | **Default**: dividers, cards, inputs, the tertiary button |
| `edge-5` | `grey-75` | `#f6f6f6` | Faint: ring tracks |
| `edge-disabled` | `grey-200-20` | grey-200 at 20% | Disabled outlined controls (tertiary button, outline icon button) |
| `edge-focus` | `grey-900` | `#181818` | Keyboard focus outlines and rings (every Button variant's `-focus` border) |
| `edge-error` | `red-600` | `#dc2626` | Field errors, destructive edges |
| `edge-success` | `green-700` | `#15803d` | Success edges (not used yet) |
| `edge-warning` | `amber-700` | `#b45309` | Needs-attention edges (not used yet) |
| `edge-accent` | `blue-600` | `#2563eb` | Accent edges (not used yet; the UI is monochrome) |

Edges on photos and dark panels keep using `static-white-*` and `scrim-*`. Every component `--ui--border-*` / `--ui--ring-*` token points at an `edge-*` (or `focus-halo`) token, and screens use `border-edge-*` / `ring-edge-*` / `outline-edge-*` classes for strong edges (selected cards, swatches, focus rings), never `border-type-*`. The Dark footer re-points `edge-0`–`edge-4` and `edge-focus` with its `type-*` and `border` overrides (`DARK_TOKENS` in `Footer.jsx`).

### L1 · Brand, states, lines and controls

| Token | → L0 | Value | Use |
|---|---|---|---|
| `primary` / `primary-foreground` | `grey-900` / `type-inverse` → `grey-50` | `#181818` / `#fafafa` | Primary buttons, dark badges, selected pills |
| `primary-hover` | `grey-800` | `#303030` | Dark hover fills: primary button, the store cart button, the gallery Shop button |
| `destructive` | `red-600` | `#dc2626` | Remove actions, errors, the favourite heart, the `negative` button |
| `destructive-hover` | `red-500` | `#ef4444` | `negative` button hover |
| `destructive-bg` | `red-50` | `#fef2f2` | Danger tag fill, `negative-secondary` button fill, `negative-outline` button hover |
| `destructive-bg-hover` | `red-100` | `#fee2e2` | `negative-secondary` Button and IconButton hover |
| `success` / `success-bg` | `green-700` / `green-50` | `#15803d` / `#f0fdf4` | Savings, "Great quality", confirmations |
| `warning` / `warning-bg` | `amber-700` / `amber-50` | `#b45309` / `#fffbeb` | Needs attention: status dots (hidden website section, album spread with comments) and, as `-bg`, the fill behind `type-warning` text |
| `info` / `info-bg` | `blue-600` / `blue-50` | `#2563eb` / `#eff6ff` | Lab fulfilment dot on the dashboard's catalog list; the info tag |
| `border` | `edge-4` → `grey-150` | `#e4e4e7` | Dividers and card borders. The default border colour for every element. |
| `input` | `edge-4` → `grey-150` | `#e4e4e7` | Input borders |
| `ring` | `edge-focus` → `grey-900` | `#181818` | Focus rings |
| `control-off` | `grey-250` | `#d4d4d8` | Switch track, off |
| `on-color` | `type-inverse` → `grey-50` | `#fafafa` | Text and icons on coloured fills (the `negative` button) |
| `static-white` / `static-black` | `grey-0` / `grey-900` | `#ffffff` / `#181818` | Colours that stay the same in any theme, on photos and dark surfaces: the `light` button, the `dark` icon button, the `light` count badge |
| `scrim` | `grey-950` | `#111111` | Base of every dark overlay; use a step below rather than an opacity |
| `scrim-{3…85}` | `grey-950-{3, 5, 10, 20, 35, 40, 60, 70, 85}` | `#111111` at that % | Dark overlays: the `BottomSheet` backdrop (`scrim-40`) and the `Dialog` backdrop (`scrim-35`), photo washes and gradients (`scrim-35`, `scrim-70`), tile hover (`scrim-20`, `scrim-35`), image edges (`scrim-5`, `scrim-10`) |
| `static-white-{10…95}` | `grey-0-{10, 20, 35, 40, 60, 80, 90, 95}` | white at that % | On photos and dark panels: hover tints (`-10`, `-20`), hairlines (`-20`, `-35`), secondary text (`-60`, `-80`), frosted white (`-90`, `-95`) |
| `surface-0-90` / `surface-1-90` / `surface-1-95` | `grey-50-90` / `grey-0-90` / `grey-0-95` | 90–95% | Frosted bars, sticky headers, badges on photos |
| `surface-2-60` | `grey-75-60` | `#f6f6f6` at 60% | Faded grey hover |
| `focus-halo` / `focus-halo-strong` | `grey-950-5` / `grey-950-10` | | The 4px halo around a focused field; the inline-rename ring |
| `media-backdrop` | `grey-950` | `#111111` | Behind a live camera feed (the face scan circle) |

Aliases (shadcn names): `background` = `surface-0`, `foreground` = `type-0`, `card` = `surface-1`, `muted` = `surface-2`, `muted-foreground` = `type-2`.

### L1 · Dark

The dark theme: the same L1 names, re-pointed at other L0 primitives, on `[data-theme='dark']` in `src/index.css` (after the light blocks, so it wins at equal specificity; it also sets `color-scheme: dark`). Only L1 → L0 there. Tailwind's colours are `@theme inline`, so every token class inside the element (`bg-surface-1`, `text-type-2`, `border-border`) turns dark with it. L1 aliases of other L1 tokens (`border`, `input`, `ring`, `primary-foreground`, `background`, `foreground`, `card`, `muted`, `muted-foreground`) are declared again there so they resolve against the dark values. `static-*`, `scrim-*`, `static-white-*` and `media-backdrop` stay the same in any theme and aren't re-pointed.

| Token | Light → L0 | Dark → L0 |
|---|---|---|
| `surface-0` / `-1` / `-2` / `-3` | `grey-50` / `grey-0` / `grey-75` / `grey-150` | `grey-950` / `grey-900` / `grey-850` / `grey-800` |
| `surface-disabled` / `-inverse` | `grey-200-20` / `grey-600-40` | `grey-0-10` / `grey-0-20` |
| `surface-0-90` / `surface-1-90` / `-95` / `surface-2-60` | `grey-50-90` / `grey-0-90` / `grey-0-95` / `grey-75-60` | `grey-950-90` / `grey-900-90` / `grey-900-95` / `grey-850-60` |
| `type-0` / `-1` / `-2` / `-3` | `grey-900` / `grey-700` / `grey-550` / `grey-450` | `grey-50` / `grey-200` / `grey-400` / `grey-500` |
| `type-success` / `-error` / `-warning` / `-info` | `green-700` / `red-600` / `amber-700` / `blue-600` | `green-400` / `red-400` / `amber-400` / `blue-400` |
| `type-inverse` | `grey-50` | `grey-900` (primary is light in dark) |
| `type-inverse-muted` | `grey-0-60` | `grey-950-60` |
| `type-disabled` / `-inverse` | `grey-500-40` / `grey-0-40` | `grey-0-35` / `grey-950-40` |
| `primary` / `primary-hover` | `grey-900` / `grey-800` | `grey-50` / `grey-200` |
| `destructive` / `-hover` | `red-600` / `red-500` | `red-600` / `red-500` (kept: white on red-600 passes AA) |
| `destructive-bg` / `-bg-hover` | `red-50` / `red-100` | `red-950` / `red-900` |
| `success` / `warning` / `info` | `green-700` / `amber-700` / `blue-600` | `green-400` / `amber-400` / `blue-400` |
| `success-bg` / `warning-bg` / `info-bg` | `green-50` / `amber-50` / `blue-50` | `green-950` / `amber-950` / `blue-950` |
| `on-color` | → `type-inverse` | `grey-50` (stays light on coloured fills) |
| `focus-halo` / `-strong` | `grey-950-5` / `grey-950-10` | `grey-0-10` / `grey-0-20` |
| `control-off` | `grey-250` | `grey-700` |
| `edge-0` / `-1` / `-2` / `-3` / `-4` / `-5` | `grey-900` / `grey-700` / `grey-550` / `grey-450` / `grey-150` / `grey-75` | `grey-50` / `grey-200` / `grey-400` / `grey-500` / `grey-800` / `grey-850` |
| `edge-disabled` / `edge-focus` | `grey-200-20` / `grey-900` | `grey-0-10` / `grey-50` |
| `edge-error` / `-success` / `-warning` / `-accent` | `red-600` / `green-700` / `amber-700` / `blue-600` | `red-400` / `green-400` / `amber-400` / `blue-400` |

**Mapping a component to dark.** A component token is a CSS variable too, and a CSS variable resolves where it's declared: tokens declared only on `:root` keep their light values inside a dark element. So a component follows the dark theme only once it's mapped:

1. Its token block's selector lists `[data-theme]` as well (`:root, [data-surface-area], [data-theme]`), so its tokens resolve again inside the theme scope, against the dark L1 values. Most tokens need nothing more: they point at the same L1 names.
2. Where dark needs a different L1 token, add it to the dark mapping block (`[data-theme='dark']`, after L1 · Dark in `src/index.css`), still component → L1, never L0.
3. Check every variant and state with Storybook's **Theme** control. Every story has it (`.storybook/preview.jsx` and `.storybook/theme.jsx`); dashboard stories hide it with `HIDE_THEME`.

**Mapped:** every client-side foundation component in `src/components/ui/`: Button and CountBadge in their own blocks, the rest (IconButton, Chip, Badge, Checkbox, Switch, Radio, Field, Select, BottomSheet, Menu, Tabs, Slider, Progress, Stepper, ChoiceCard, Swatches, Section, Label, Avatar, Toast, Dialog, Tooltip, Coachmark, Carousel, Alert, ChangeTable, PromoBanner, Accordion, CollapsibleCard, Eyebrow, Spinner, BottomCTA, AccountButton, PhotoTile, TemplateCard) in one shared block. The client-side composites (gallery, Quick Buy, store, portfolio, the editor controls) have no tokens of their own: they're built from these and from L1 classes, so they follow without a mapping. **Not mapped:** the photographer dashboard's `-dash-` tokens (the dashboard has no dark theme). The L1 edges and aliases stay in the dashboard's block; the dark ones are declared in L1 · Dark.

**The dark mapping.** Where dark needs a different L1 token than light (component → L1 only):

| Component | Token | Light → | Dark → | Why |
|---|---|---|---|---|
| Button | `surface-` / `text-primary-disabled`, `surface-` / `text-negative-disabled` | `surface-disabled-inverse` / `type-disabled-inverse` | `surface-disabled` / `type-disabled` | Primary is a light fill in dark; a faded light fill with dark text reads as broken |
| Button | `text-negative` (+ hover, active, focus) | `type-inverse` | `on-color` | Text on red stays light |
| Button | `text-light` (+ hover, active, focus) | `type-0` | `static-black` | Sits on `static-white` in any theme |
| IconButton | `text-icon-photo` (+ hover, active, focus) | `type-0` | `static-black` | Sits on `static-white` in any theme |
| IconButton | `text-icon-dark-disabled` | `type-disabled-inverse` | `static-white-35` | On dark panels in any theme; `type-disabled-inverse` turns dark |
| IconButton | `text-icon-negative` (+ hover, active, focus) | `type-inverse` | `on-color` | Text on red stays light |
| IconButton | `surface-` / `text-icon-negative-disabled`, `-icon-pressed-disabled` | `surface-disabled-inverse` / `type-disabled-inverse` | `surface-disabled` / `type-disabled` | As Button |
| Chip | `surface-` / `text-chip-selected-disabled` | `surface-disabled-inverse` / `type-disabled-inverse` | `surface-disabled` / `type-disabled` | As Button |
| Badge | `border-badge-overlay` | `edge-4` | `scrim-10` | A static white badge on photos; `edge-4` turns dark grey |
| Switch | `surface-switch-thumb-checked` | `static-white` | `primary-foreground` | The on track is light (`primary`), so the knob turns dark |
| Switch | `surface-switch-thumb-disabled` / `-thumb-checked-disabled` | `static-white` / `static-white` | `type-3` / `primary-foreground` | A white knob reads as live on a dark track, so the disabled off knob greys |
| Slider | `surface-slider-thumb-disabled` | `static-white` | `type-2` | As Switch: the disabled thumb greys |
| Tabs | `surface-tab-fill-thumb` | `surface-1` | `surface-3` | The thumb sits above the track; `surface-1` is darker than `surface-2` in dark |
| Swatches | `border-swatch` / `-hover` | `scrim-10` / `scrim-20` | `static-white-20` / `static-white-35` | Black tints vanish on a dark page |
| Toast | `surface-toast` | `static-black` | `surface-3` | Lifts the pill off the near-black page |
| PromoBanner | `surface-promo-dark` / `text-promo-dark` | `primary` / `primary-foreground` | `surface-3` / `type-0` | Stays a dark banner (`primary` turns light), raised off the page |

Everything else needs no dark-only choice: it points at L1 names that now hold dark values. `primary` fills (selected chip, pressed icon button, checked checkbox, dark tag and avatar, tooltip, template card ✓) turn light with dark text. `static-*` parts (the light button, photo icon button, Badge default, CountBadge light, PhotoTile ✓, Toast text) and `scrim-*` overlays stay as they are.

### Component colour map (L1)

Every base and state colour of the foundation components is a component token (`--ui--*`) that points at an L1 semantic token, never straight at L0. That includes the gap a focus ring leaves (`ring-offset`): each component sets it with its own `--ui--ring-{component}-offset` token (→ `surface-1`) instead of Tailwind's built-in white (Chip, Checkbox, ChoiceCard, Swatches, PhotoTile, TemplateCard); none use raw white, black, hex or Tailwind palette classes (shadows are the one exception: they're elevation, not colour). Storybook: Foundations/Colours › Component colour map shows the same map with live swatches.

**Recoloured areas (`data-surface-area`).** The component tokens, edges and aliases are declared on `:root` and again on `[data-surface-area]` (`src/index.css`). An element with that attribute re-points L1 tokens in its inline style and the components inside it resolve against those values, so a Button, Tab or Chip recolours with the area. Used by the client gallery's nav-and-grid area for the gallery background (`areaStyle` in `src/gallery/lib/background.js`: White `--surface-0 → surface-1`; Grey `--surface-0 → surface-2`, `--surface-2 → surface-3`; Dark `DARK_TOKENS`, which also flips `--primary`, `--primary-hover` and `--type-inverse` so the primary button reads light-on-dark) and by the footer's Dark background. A composed cover that follows the gallery background takes the same inline tokens for its own colours but not the attribute: its buttons already switch to the `light` variant on dark.

| Component | Variant / state | Base | Hover |
|---|---|---|---|
| `Button` | every variant | its own L1 button tokens: `--ui--{surface|text|border}-{variant}[-{hover|active|focus|disabled}]`, variants `primary` (`default`), `secondary`, `tertiary` (`outline`), `clear` (`ghost`), `negative`, `negative-secondary`, `negative-tertiary` (`negative-outline`), `light`, `glass`, `link`. See the Button tokens table below and Button.md › Tokens | `-hover` / `-active` |
| | all | focus outline `--ui--border-{variant}-focus`; pressed 0.98 scale; disabled `-disabled` tokens (shared disabled greys) | |
| `IconButton` | every variant and `pressed` | its own L1 tokens: `--ui--{surface|text|border}-icon-{variant}[-{hover|active|focus|disabled}]` for `muted`, `ghost`, `clear`, `outline`, `photo`, `dark`, `negative`, `negative-secondary`, `negative-tertiary` (`negative-outline`), `pressed`. Sizes `xs` 24px (14px icon; only a corner badge on a small thumbnail), `sm` 32px, `md` 36px, `lg` 40px. See the IconButton tokens table below and IconButton.md › Tokens. While the menu it opens is open (`aria-expanded`), it keeps its `-active` colours | `-hover` / `-active` |
| `Chip` | default / selected / count | its own L1 tokens: `--ui--{surface|text|border}-{chip|chip-selected}[-{state}]`: surface grey-75, text grey-700 / surface grey-900, text grey-50; count `--ui--text-chip-count` / `--ui--text-chip-selected-count`. See Chip.md › Tokens | text grey-900 (`-hover`) |
| `Tabs` | default / selected | `--ui--text-tab` / `--ui--text-tab-selected`, underline `--ui--surface-tab-indicator`, count `--ui--text-tab-count` | `--ui--text-tab-hover` |
| | `fill` variant | track `--ui--surface-tab-fill-track`, thumb `--ui--surface-tab-fill-thumb`, inset focus ring `--ui--border-tab-fill-focus`; label uses the tab text tokens | `--ui--text-tab-hover` |
| `Slider` | default / disabled | fill `--ui--surface-slider-fill` (`-disabled`), track `--ui--surface-slider-track` (`-disabled`), thumb `--ui--surface-slider-thumb` + `--ui--border-slider-thumb` (both `-disabled`), focus ring `--ui--border-slider-focus`, label `--ui--text-slider-label`, value `--ui--text-slider-value` (both `-disabled`) | thumb edge `--ui--border-slider-thumb-hover` |
| `Progress` / `StepProgress` | default | track `--ui--surface-progress-track`, fill `--ui--surface-progress-fill`, step labels `--ui--text-progress-label` / `-label-current` | |
| `Stepper` | default / disabled | `--ui--surface-stepper`, `--ui--border-stepper` (focus `-focus`, disabled `-disabled`), value `--ui--text-stepper` (`-disabled`); − / + use the `icon-ghost` tokens | box edge `--ui--border-stepper-hover` |
| `Alert` | `neutral` · `info` · `success` · `warning` · `error` | `--ui--surface-alert-{tone}` + `--ui--text-alert-{tone}` (icon follows the text) | |
| `ChangeTable` | default | header pill `--ui--surface-change-table-head` + `--ui--text-change-table-head`, row label `--ui--text-change-table-label`, sub-label `--ui--text-change-table-sub`, before `--ui--text-change-table-before`, after `--ui--text-change-table-after`, row divider `--ui--border-change-table-row` | |
| `PromoBanner` | `dark` · `light` · `accent` | `--ui--surface-promo-{tone}` + `--ui--text-promo-{tone}` (details `--ui--text-promo-{tone}-muted`), coupon chip `--ui--surface-promo-{tone}-code` + `--ui--border-promo-{tone}-code`, `--ui--border-promo-light` | |
| `ChoiceCard` | default / selected / focus / disabled | `--ui--surface-choice` (`-selected`), `--ui--border-choice` (`-selected`, `-focus`, `-disabled`, `-selected-disabled`), disabled text `--ui--text-choice-disabled`, title `--ui--text-choice-title` (`plain` variant `-title-plain`, `titleTone="soft"` `-title-soft`), description `--ui--text-choice-description`, price `--ui--text-choice-aside`, thumbnail fill `--ui--surface-choice-thumb`; the dot is a `Radio` | `--ui--surface-choice-hover`, `--ui--border-choice-hover` |
| `Swatches` | default / selected / focus | ring `--ui--border-swatch` (`-selected`, `-focus`), label `--ui--text-swatch` (`-selected`); the fill is the option's own `bg` / `className` | `--ui--border-swatch-hover` |
| `Section` / `Label` | default | title `--ui--text-section-title`, hint `--ui--text-section-hint`, hairline `--ui--border-section`; label `--ui--text-label`, info `--ui--text-label-info`, aside `--ui--text-label-aside` | |
| `Avatar` / `AvatarStack` | `muted` · `dark` | `--ui--surface-avatar` + `--ui--text-avatar` / `--ui--surface-avatar-dark` + `--ui--text-avatar-dark`; overlap ring `--ui--border-avatar-ring` | |
| `Toast` / `ToastStack` | default | `--ui--surface-toast` + `--ui--text-toast` | action `--ui--surface-toast-action-hover` |
| `Dialog` | card / sheet / panel | `--ui--surface-dialog`, backdrop `--ui--surface-dialog-backdrop`, title `--ui--text-dialog-title`, description `--ui--text-dialog-description`, panel header divider `--ui--border-dialog-header`, phone handle `--ui--surface-dialog-handle`, header icon `--ui--surface-dialog-icon` + `--ui--text-dialog-icon` | ✕ and ← are `IconButton`s |
| `Tooltip` | default | `--ui--surface-tooltip` + `--ui--text-tooltip-title` | detail line `--ui--text-tooltip-detail` |
| `Coachmark` | default | card `--ui--surface-coachmark` + `--ui--border-coachmark`, count `--ui--text-coachmark-count`, title `--ui--text-coachmark-title`, body `--ui--text-coachmark-body` | dim `--ui--surface-coachmark-scrim`, ring round the target `--ui--border-coachmark-spotlight` |
| `Carousel` | dots | `--ui--surface-carousel-dot`, hover `--ui--surface-carousel-dot-hover`, current `--ui--surface-carousel-dot-active`, focus `--ui--border-carousel-dot-focus` | ← / → are `IconButton`s |
| `Badge` | `muted` · `neutral` · `dark` · `success` · `warn` · `danger` · `info` · `overlay`; `size` `xs` · `sm` · `md` · `lg` | `--ui--surface-badge-{tone}` + `--ui--text-badge-{tone}`; `neutral` and `overlay` ring `--ui--border-badge-{tone}` | |
| `CountBadge` | `dark` · `inverse` · `light` | `--ui--surface-count-badge-{tone}` + `--ui--text-count-badge-{tone}` | Mapped to the dark theme |
| `Checkbox` | off / on / label | `--ui--surface-checkbox` + `--ui--border-checkbox` (hover `--ui--border-checkbox-hover`) / `--ui--surface-checkbox-checked` + `--ui--border-checkbox-checked`, tick `--ui--text-checkbox-checked`; disabled `--ui--border-checkbox-disabled` / `--ui--surface-checkbox-checked-disabled` + `--ui--border-checkbox-checked-disabled`; label `--ui--text-checkbox-label` / `-label-checked` / `-label-disabled`, focus ring `--ui--border-checkbox-focus` | box edge: `--ui--border-checkbox-hover` |
| `Radio` | off / on / disabled | `--ui--border-radio` / `--ui--border-radio-checked` + dot `--ui--surface-radio-dot`; disabled `--ui--border-radio-disabled` / `--ui--border-radio-checked-disabled` + `--ui--surface-radio-dot-disabled` | |
| `Switch` | off / on / disabled | track `--ui--surface-switch` / `--ui--surface-switch-checked` (each with `-disabled`), knob `--ui--surface-switch-thumb` (`-checked` while on; each with `-disabled`), focus `--ui--border-switch-focus` | |
| `Field` | outline / muted / subtle | `--ui--surface-field` (`-muted`, `-subtle`), `--ui--border-field` (`-muted`), icon `--ui--text-field-icon`, text `--ui--text-field`, placeholder `--ui--text-field-placeholder`, label `--ui--text-field-label`, hint `--ui--text-field-hint` | |
| | focus / error / disabled | `--ui--border-field-focus` + ring `--ui--ring-field-focus` / `--ui--border-field-error` + message `--ui--text-field-error` / `--ui--surface-field-disabled` + `--ui--text-field-disabled` | |
| | `limit` counter | `--ui--text-field-hint`; from 90% `--ui--text-field-count-near`; at the limit `--ui--text-field-error` | |
| `Select` | trigger / option / selected | `--ui--surface-select` (`-muted`, `-subtle` per variant), `--ui--border-select` (`-muted`), `--ui--text-select`, placeholder `--ui--text-select-placeholder`, caret `--ui--text-select-caret` / `--ui--text-select-option` / `--ui--text-select-option-selected` / `--ui--text-select-option-disabled`; action row (`action` prop) `--ui--surface-select-action`, `--ui--text-select-action`, divider `--ui--border-select-divider` | trigger: `--ui--border-select-hover`; option: `--ui--surface-select-option-hover` |
| | sheet (`BottomSheet`) | `--ui--surface-sheet`, backdrop `--ui--surface-sheet-backdrop`, handle `--ui--surface-sheet-handle`, title `--ui--text-sheet-title`, ✕ is an `IconButton` (`ghost`, `sm`) | ✕: the `icon-ghost` tokens |
| `Menu` | popover / item / active item | `--ui--surface-menu` + `--ui--border-menu`, divider `--ui--surface-menu-divider` / `--ui--text-menu-item` (danger `--ui--text-menu-item-danger`), icon `--ui--text-menu-icon`, hint `--ui--text-menu-hint`, disabled item `--ui--text-menu-item-disabled` / icon `--ui--text-menu-icon-active` | item: `--ui--surface-menu-item-hover` (`-focus` for keyboard) |
| `Accordion` | default | dividers `--ui--border-accordion`, question `--ui--text-accordion-question`, answer `--ui--text-accordion-answer`, toggle `--ui--surface-accordion-toggle` | |
| `CollapsibleCard` | default | `--ui--surface-card`, `--ui--border-card`, title `--ui--text-card-title`, aside `--ui--text-card-aside`, caret `--ui--text-card-caret`, focus ring `--ui--border-card-focus` | |
| `Eyebrow` | default | `--ui--text-eyebrow` | |
| `Eyebrow` | `tone="subtle"` | `--ui--text-eyebrow-subtle` | |
| `Spinner` | `default` / `current` | track `--ui--border-spinner-track`, arc `--ui--border-spinner-arc` / `currentColor` | |
| `BottomCTA` | default | `--ui--surface-bottom-cta` (→ `surface-1-95`, with `backdrop-blur-md`), top hairline `--ui--border-bottom-cta` (→ `edge-4`) | |

Don't hard-code greys or add one-off shades: use an L1 token, and if none fits, add an L1 token that points at an L0 grey. Hover fills use `surface-3` (on `surface-2`) and `primary-hover` (on `primary`).


### Button tokens (L1)

The shared `Button` (both sides) has its own L1 tokens, one per variant, role and state: `--ui--{surface|text|border}-{variant}[-{state}]`. Surface tokens point at L1 surface tokens: `surface-1` / `-2` / `-3` (secondary, tertiary, clear), `primary` / `primary-hover`, `destructive` / `destructive-hover`, `destructive-bg` / `destructive-bg-hover` (negative secondary and tertiary), `static-white` / `static-white-90` (light), and `surface-disabled` / `surface-disabled-inverse`; `clear` and `link` are otherwise `transparent`. Border tokens point at the L1 edge tokens: `edge-4` (tertiary), `edge-error` (negative tertiary), `edge-focus` (every `-focus`), `edge-disabled` (tertiary and negative tertiary disabled); the rest are `transparent`. Text tokens point at the L1 type tokens: `type-0` (secondary, tertiary, light, link, and clear on hover), `type-1` (clear's default), `type-inverse` (primary and negative), `type-error` (negative secondary and tertiary), `type-disabled` and `type-disabled-inverse` (every `-disabled` text). They're declared on `:root`, `[data-surface-area]` and `[data-theme]`, so they resolve again inside a gallery area or footer that re-points L1, and inside the dark theme. Storybook: Foundations/Button › Tokens (L1), with the Theme control.

| Token variant (code) | surface: default / hover = active / disabled | text: default / hover | border: default / hover |
|---|---|---|---|
| `primary` (`default`) | primary / primary-hover / surface-disabled-inverse | type-inverse | transparent |
| `secondary` | surface-2 / surface-3 / surface-disabled | type-0 | transparent |
| `tertiary` (`outline`) | surface-1 / surface-2 / surface-disabled | type-0 | edge-4 |
| `clear` (`ghost`) | transparent / surface-2 / transparent | type-1 / type-0 | transparent |
| `negative` | destructive / destructive-hover / surface-disabled-inverse | type-inverse | transparent |
| `negative-secondary` | destructive-bg / destructive-bg-hover / surface-disabled | type-error | transparent |
| `negative-tertiary` (`negative-outline`) | surface-1 / destructive-bg / surface-disabled | type-error | edge-error (disabled edge-disabled) |
| `light` | static-white / static-white-90 / surface-disabled | type-0 | transparent |
| `glass` | static-white-10 / static-white-20 / static-white-10 | static-white (disabled static-white-35) | static-white-35 (focus static-white) |
| `link` | transparent | type-0 | transparent |

States: `-active` (pressed) equals `-hover`; `-focus` equals the default, and `--ui--border-{variant}-focus` is the focus outline (`edge-focus`, grey-900) for every variant; `-disabled` uses the shared disabled transparents: text and icons `type-disabled` (`type-disabled-inverse` on dark fills), dark fills `surface-disabled-inverse`, light fills `surface-disabled`, borders `edge-disabled`. 150 tokens in all (10 variants × 3 roles × 5 states). `glass` is also IconButton's `glass` variant, which reads the same tokens.

**Dark mapping.** Button is mapped to the dark theme (L1 · Dark). Every token keeps its L1 target except these, which dark points elsewhere:

| Token | Light → L1 | Dark → L1 | Why |
|---|---|---|---|
| `surface-primary-disabled` / `text-primary-disabled` | `surface-disabled-inverse` / `type-disabled-inverse` | `surface-disabled` / `type-disabled` | Primary is a light fill in dark; a faded light fill with dark text reads as broken |
| `text-negative` (default, hover, active, focus) | `type-inverse` | `on-color` | `type-inverse` is dark in dark; text on red stays light |
| `surface-negative-disabled` / `text-negative-disabled` | `surface-disabled-inverse` / `type-disabled-inverse` | `surface-disabled` / `type-disabled` | Same disabled pair as the other variants on a dark page |
| `text-light` (default, hover, active, focus) | `type-0` | `static-black` | The light button sits on `static-white` in any theme; `type-0` is light in dark |

In dark, primary is a light pill (`grey-50`) with dark text, secondary `surface-2` (`grey-850`), tertiary `surface-1` with an `edge-4` (`grey-800`) edge, focus outlines `edge-focus` (`grey-50`). `glass` and `light` are unchanged.

### IconButton tokens (L1)

The shared `IconButton` has its own L1 tokens, built like Button's: `--ui--{surface|text|border}-icon-{variant}[-{state}]`, 150 in all (10 × 3 roles × 5 states). Storybook: Foundations/IconButton › Tokens (L1).

| Token variant | surface: default / hover = active / disabled | text (icon): default / hover / disabled | border |
|---|---|---|---|
| `icon-muted` (= secondary Button) | `surface-2` (grey-75) / `surface-3` (grey-150) / `surface-disabled` | `type-0` (grey-900) / `type-0` / `type-disabled` | transparent |
| `icon-ghost` | transparent / `surface-2` / transparent | `type-2` (grey-550) / `type-0` / `type-disabled` | transparent |
| `icon-clear` (= clear Button, dashboard) | transparent / `surface-2` / transparent | `type-1` (grey-700) / `type-0` / `type-disabled` | transparent |
| `icon-outline` | `surface-1` (grey-0) / `surface-2` / `surface-disabled` | `type-1` / `type-0` / `type-disabled` | `edge-4` (grey-150); disabled `edge-disabled` |
| `icon-photo` | `static-white-90` / `static-white` / `surface-disabled` | `type-0` / `type-0` / `type-disabled` | transparent |
| `icon-dark` | transparent / `static-white-10` / transparent | `static-white-80` / `static-white` / `type-disabled-inverse` | transparent |
| `icon-negative` (= negative Button) | `destructive` (red-600) / `destructive-hover` (red-500) / `surface-disabled-inverse` | `type-inverse` / `type-inverse` / `type-disabled-inverse` | transparent |
| `icon-negative-secondary` (= negative secondary Button) | `destructive-bg` (red-50) / `destructive-bg-hover` (red-100) / `surface-disabled` | `type-error` (red-600) / `type-error` / `type-disabled` | transparent |
| `icon-negative-tertiary` (`negative-outline`, = negative tertiary Button) | `surface-1` / `destructive-bg` / `surface-disabled` | `type-error` / `type-error` / `type-disabled` | `edge-error` (red-600); disabled `edge-disabled` |
| `icon-pressed` (toggle on) | `primary` (grey-900) / `primary` / `surface-disabled-inverse` | `type-inverse` (grey-50) / `type-inverse` / `type-disabled-inverse` | transparent |

Every token points at an L1 semantic token, the same ones the Button tokens use; none point at L0. `-focus` equals the default, with `--ui--border-icon-{variant}-focus` → `edge-focus` (grey-900) as the focus outline.

### Chip tokens (L1)

The shared `Chip` (both sides) has its own L1 tokens: `--ui--{surface|text|border}-{chip|chip-selected}[-{state}]`, 30, plus 2 for the optional `count`, each pointing at a semantic token (the same ones the Button tokens use).

| Token variant | surface: default / hover = active / disabled | text: default / hover / disabled | border |
|---|---|---|---|
| `chip` | `surface-2` (grey-75) / `surface-2` / `surface-disabled` | `type-1` (grey-700) / `type-0` (grey-900) / `type-disabled` | transparent |
| `chip-selected` | `primary` (grey-900) / `primary` / `surface-disabled-inverse` | `type-inverse` (grey-50) / `type-inverse` / `type-disabled-inverse` | transparent |

`-focus` equals the default, with `--ui--border-*-focus` → `edge-focus` as the focus ring. The count after the label: `--ui--text-chip-count` → `type-3`, `--ui--text-chip-selected-count` → `type-inverse-muted` (white at 60%; dark at 60% in the dark theme). Storybook: Foundations/Chip › Tokens (L1).

### Tabs tokens (L1)

The shared `Tab` / `Tabs` paint only text and the underline, so they have text tokens per state and two parts: `--ui--text-{tab|tab-selected}[-{state}]` plus `--ui--text-tab-count` and `--ui--surface-tab-indicator`, 12 in all.

| Token | default | hover = active | focus | disabled |
|---|---|---|---|---|
| `text-tab` | `type-2` (grey-550) | `type-0` (grey-900) | `type-0` + underline | `type-disabled` |
| `text-tab-selected` | `type-0` | `type-0` | `type-0` + underline | `type-disabled` |
| `text-tab-count` | `type-3` (grey-450) | | | |
| `surface-tab-indicator` (2px underline) | `edge-0` (grey-900) | | | |

The `fill` variant reads the same text tokens and adds three parts: `--ui--surface-tab-fill-track` → `surface-2` (the grey track), `--ui--surface-tab-fill-thumb` → `surface-1` (the white thumb behind the chosen tab; `surface-3` in the dark theme), `--ui--border-tab-fill-focus` → `edge-focus` (a 2px inset focus ring in place of the underline). Storybook: Foundations/Tabs › Tokens (L1).

### Slider, Progress, Stepper, Alert and ChangeTable tokens (L1)

| Component | Tokens → semantic token |
|---|---|
| `Slider` | `surface-slider-fill` → `primary`, `surface-slider-fill-disabled` → `control-off`, `surface-slider-track` → `edge-4`, `surface-slider-track-disabled` → `edge-5`, `surface-slider-thumb` / `-thumb-disabled` → `static-white` (disabled `type-2` in dark), `border-slider-thumb` → `control-off`, `border-slider-thumb-hover` → `edge-3`, `border-slider-thumb-disabled` → `edge-4`, `border-slider-focus` → `edge-focus`, `text-slider-label` → `type-0`, `text-slider-label-disabled` → `type-2`, `text-slider-value` → `type-2`, `text-slider-value-disabled` → `type-3` |
| `Progress` | `surface-progress-track` → `surface-2`, `surface-progress-fill` → `primary`, `text-progress-label` → `type-3`, `text-progress-label-current` → `type-0` |
| `Stepper` | `surface-stepper` → `surface-1`, `border-stepper` → `edge-4`, `border-stepper-hover` → `edge-3`, `border-stepper-focus` → `edge-focus`, `border-stepper-disabled` → `edge-5`, `text-stepper` → `type-0`, `text-stepper-disabled` → `type-3` |
| `Alert` | neutral `surface-2` / `type-1`, info `info-bg` / `type-info`, success `success-bg` / `type-success`, warning `warning-bg` / `type-warning`, error `destructive-bg` / `type-error` (`--ui--surface-alert-{tone}` / `--ui--text-alert-{tone}`) |
| `ChangeTable` | `surface-change-table-head` → `surface-2`, `text-change-table-head` → `type-2`, `text-change-table-label` → `type-0`, `text-change-table-sub` → `type-3`, `text-change-table-before` → `type-2`, `text-change-table-after` → `type-0`, `border-change-table-row` → `edge-4` |

Storybook: Foundations/Slider, Progress, Stepper, Alert and ChangeTable › Tokens (L1).

### ChoiceCard, Swatches, Section, Avatar, Toast, Tooltip, Coachmark, Carousel, Dialog, AccountButton, TemplateCard and PhotoTile tokens (L1)

| Component | Tokens (`--ui--` omitted) → semantic token |
|---|---|
| `ChoiceCard` | `surface-choice` → `surface-1`, `surface-choice-hover` / `-selected` → `surface-2`, `border-choice` → `edge-4`, `border-choice-hover` → `edge-3`, `border-choice-selected` → `edge-0`, `border-choice-focus` → `edge-focus`, `text-choice-title` → `type-0`, `text-choice-title-plain` → `type-1`, `text-choice-title-soft` → `type-1`, `text-choice-description` → `type-2`, `text-choice-aside` → `type-0`, `surface-choice-thumb` → `surface-3` (the thumbnail's fill while it loads), `border-choice-disabled` → `edge-5`, `border-choice-selected-disabled` → `edge-3`, `text-choice-disabled` → `type-3` (title, description, aside, icon, caret) |
| `Swatches` | `border-swatch` → `scrim-10`, `border-swatch-hover` → `scrim-20` (dark theme: `static-white-20` / `-35`), `border-swatch-selected` → `edge-0`, `border-swatch-focus` → `edge-focus`, `text-swatch` → `type-2`, `text-swatch-selected` → `type-0` |
| `AccountButton` | `surface-account-button` → transparent, `surface-account-button-hover` → `surface-2-60`, `surface-account-button-active` (open or current) → `surface-2`, `text-account-button` → `type-0`, `text-account-button-caret` → `type-3`, `border-account-button-focus` → `edge-focus` |
| `TemplateCard` | `border-template-card` → `border`, `-hover` → `edge-3`, `-selected` → `edge-0`, `-focus` → `edge-focus`, `ring-template-card-offset` → `surface-1`; ✓ badge `surface-template-card-check` → `primary`, `text-template-card-check` → `primary-foreground`, `border-template-card-check` → `surface-1`; name `text-template-card-name` → `type-0` |
| `PhotoTile` | `surface-photo-tile` → `surface-2`, `-hover` → `surface-3`, `text-photo-tile` → `type-1`, `border-photo-tile-selected` → `edge-0`, `border-photo-tile-focus` → `edge-focus`, `ring-photo-tile-offset` → `surface-1`; ✓ badge `surface-photo-tile-check` → `static-white`, `text-photo-tile-check` → `static-black`; number badge `surface-photo-tile-badge` → `scrim-60`, `text-photo-tile-badge` → `static-white` |
| `Section` / `Label` | `text-section-title` → `type-2`, `text-section-hint` → `type-3`, `border-section` → `edge-4`, `text-label` → `type-0`, `text-label-info` / `text-label-aside` → `type-2` |
| `Avatar` | `surface-avatar` → `surface-2`, `text-avatar` → `type-1`, `surface-avatar-dark` → `primary`, `text-avatar-dark` → `type-inverse`, `border-avatar-ring` → `surface-1` |
| `Toast` | `surface-toast` → `static-black` (dark theme: `surface-3`), `text-toast` → `static-white`, `surface-toast-action-hover` → `static-white-10` |
| `Tooltip` | `surface-tooltip` → `primary`, `text-tooltip-title` → `type-inverse`, `text-tooltip-detail` → `type-inverse-muted` |
| `Coachmark` | `surface-coachmark-scrim` → `scrim-40`, `border-coachmark-spotlight` → `surface-1`, `surface-coachmark` → `surface-1`, `border-coachmark` → `edge-4`, `text-coachmark-count` → `type-3`, `text-coachmark-title` → `type-0`, `text-coachmark-body` → `type-2` |
| `Carousel` | `surface-carousel-dot` → `surface-3`, `surface-carousel-dot-hover` → `edge-3`, `surface-carousel-dot-active` → `primary`, `border-carousel-dot-focus` → `edge-focus` |
| `Dialog` | `surface-dialog` → `surface-1`, `surface-dialog-backdrop` → `scrim-35`, `surface-dialog-handle` → `surface-3`, `border-dialog-header` → `edge-4`, `text-dialog-title` → `type-0`, `text-dialog-description` → `type-2`, `surface-dialog-icon` → `surface-2`, `text-dialog-icon` → `type-0` |

Storybook: Foundations/ChoiceCard, Swatches, Section, Label, Avatar, Toast, Tooltip, Coachmark, Carousel and Dialog › Tokens (L1).

### PromoBanner tokens (L1)

| Tone | Tokens → semantic token |
|---|---|
| `dark` | `surface-promo-dark` → `primary`, `text-promo-dark` → `primary-foreground` (dark theme: `surface-3` / `type-0`), `text-promo-dark-muted` → `static-white-80`, `surface-promo-dark-code` → `static-white-10`, `border-promo-dark-code` → `static-white-35` |
| `light` | `surface-promo-light` → `surface-2`, `text-promo-light` → `type-0`, `text-promo-light-muted` → `type-2`, `border-promo-light` → `edge-4`, `surface-promo-light-code` → `surface-1`, `border-promo-light-code` → `edge-3` |
| `accent` | `surface-promo-accent` → `info-bg`, `text-promo-accent` → `type-info`, `surface-promo-accent-code` → `surface-1`, `border-promo-accent-code` → `edge-accent` |

Storybook: Foundations/PromoBanner › Tokens (L1).

### Badge and CountBadge tokens (L1)

These don't take input, so they have no states: `--ui--{surface|text|border}-{component}-{tone}`, with a border token only for a tone that draws an edge. Each points at a semantic token.

| Component · tone | surface | text | border |
|---|---|---|---|
| `Badge` `muted` (facts, dashboard rows) | `surface-2` | `type-2` | |
| `Badge` `neutral` (default) | `surface-1` | `type-1` | `edge-4` (0.5px ring) |
| `Badge` `dark` | `primary` | `type-inverse` | |
| `Badge` `success` | `success-bg` | `type-success` | |
| `Badge` `warn` | `warning-bg` | `type-warning` | |
| `Badge` `danger` | `destructive-bg` | `type-error` | |
| `Badge` `info` | `info-bg` | `type-info` | |
| `Badge` `overlay` (on photos) | `static-white-90` + blur | `static-black` | `edge-4` (0.5px ring) |
| `CountBadge` `dark` (contrasts with the page) | `primary` | `type-inverse` | |
| `CountBadge` `inverse` (on a `primary` fill: the primary Button) | `primary-foreground` | `primary` | |
| `CountBadge` `light` (on photos, red and see-through fills) | `static-white` | `static-black` | |

`Badge` `overlay` and `CountBadge` `light` sit on photos and coloured or see-through fills, so they use the `static-*` tokens, which stay the same in any theme. `CountBadge` `inverse` is the badge on the primary Button: it's the opposite of `primary`, so in dark (a `grey-50` primary) it turns `grey-900` with `grey-50` text. CountBadge is mapped to the dark theme: inside `data-theme="dark"` `dark` becomes a `grey-50` badge with `grey-900` text and `inverse` a `grey-900` one with `grey-50` text. Storybook: Foundations/Badge and Foundations/CountBadge › Tokens (L1).


### Form and list control tokens (L1)

`Checkbox`, `Radio`, `Field`, `Select`, `BottomSheet` and `Menu` are built from parts, so their tokens are named `--ui--{surface|text|border|ring}-{component}[-{part}][-{state}]`, with a state only where the control has one. Each points at a semantic token, the same ones the Button tokens use: 56 in all.

| Component | Part | Tokens (`--ui--` omitted) → semantic |
|---|---|---|
| `Checkbox` | off | `surface-checkbox` → `surface-1`, `border-checkbox` → `edge-3`, `border-checkbox-hover` (full control, row hovered) → `edge-1`, `border-checkbox-focus` (keyboard ring) → `edge-focus` |
| | checked | `surface-checkbox-checked` → `primary`, `border-checkbox-checked` → `edge-0`, `text-checkbox-checked` (tick) → `type-inverse` |
| | disabled | `border-checkbox-disabled` → `edge-4`, `surface-checkbox-checked-disabled` / `border-checkbox-checked-disabled` → `edge-3` (tick unchanged) |
| | label (with `onChange`) | `text-checkbox-label` → `type-1`, `text-checkbox-label-checked` → `type-0`, `text-checkbox-label-disabled` → `type-3` |
| `Radio` | ring | `border-radio` → `edge-3`, `border-radio-checked` → `edge-0`, `border-radio-disabled` → `edge-4`, `border-radio-checked-disabled` → `edge-3` |
| `Switch` | track, knob, focus | `surface-switch` → `control-off`, `surface-switch-checked` → `primary`, `surface-switch-thumb` → `static-white`, `surface-switch-thumb-checked` → `static-white` (the knob while on; `primary-foreground` in the dark theme), `border-switch-focus` → `edge-focus`; disabled `surface-switch-disabled` → `surface-3`, `surface-switch-checked-disabled` → `edge-3`, `surface-switch-thumb-disabled` / `-thumb-checked-disabled` → `static-white` (dark: `type-3` / `primary-foreground`) |
| | dot | `surface-radio-dot` → `primary`, `surface-radio-dot-disabled` → `edge-3` |
| `Field` | input | `surface-field` → `surface-1`, `surface-field-muted` → `surface-2`, `surface-field-subtle` → `surface-0`, `border-field` → `edge-4`, `border-field-muted` → transparent, `text-field-icon` → `type-3`, `text-field` → `type-0`, `text-field-placeholder` → `type-3` |
| | focus | `border-field-focus` → `edge-focus`, `ring-field-focus` (4px halo) → `focus-halo` |
| | error | `border-field-error` → `edge-error`, `text-field-error` → `type-error` |
| | disabled | `surface-field-disabled` → `surface-2`, `text-field-disabled` → `type-2` |
| | label, hint | `text-field-label` → `type-1`, `text-field-hint` → `type-3` |
| | `limit` counter | `n/limit` in `text-field-hint`; from 90% `text-field-count-near` → `type-warning`; at the limit `text-field-error` |
| `Select` | trigger | `surface-select` (outline) → `surface-1`, `surface-select-muted` → `surface-2`, `surface-select-subtle` → `surface-0`; `border-select` → `edge-4`, `border-select-muted` → transparent, `border-select-hover` → `edge-3`, `border-select-focus` (keyboard) → `edge-focus`; `text-select` → `type-0`, `text-select-placeholder` → `type-3`, `text-select-caret` → `type-2` |
| | option (phone sheet) | `surface-select-option` → transparent, `-hover` / `-active` / `-focus` → `surface-2`; `text-select-option` → `type-1`, `text-select-option-selected` → `type-0`, `text-select-option-disabled` → `type-3` |
| `BottomSheet` | sheet | `surface-sheet` → `surface-1`, `surface-sheet-backdrop` → `scrim-40`, `surface-sheet-handle` → `surface-3`, `text-sheet-title` → `type-0`; the ✕ is an `IconButton` `ghost` `sm` |
| `Menu` | popover | `surface-menu` → `surface-1`, `border-menu` → `edge-4`, `surface-menu-divider` (0.5px, `null` item) → `edge-4` |
| | item | `surface-menu-item` → transparent, `-hover` / `-active` / `-focus` → `surface-2`; `text-menu-item` → `type-0`, `text-menu-item-danger` (label and icon of a `danger` item) → `type-error`, `text-menu-hint` → `type-2`. A disabled item's label, icon and hint all take `text-menu-item-disabled` → `type-3` (no fade) |
| | item icon | `text-menu-icon` → `type-1`, `text-menu-icon-active` (e.g. a favourited heart) → `type-error` |

Storybook: each component's › Tokens (L1) story (BottomSheet's are on Select).

### Foundation component tokens (L1)

The other shared components in `src/components/ui/` (both sides) read their own L1 tokens too, named `--ui--{surface|text|border|ring}-{component}[-{part}][-{state}]`, each pointing at a semantic token: 13 tokens (Accordion, CollapsibleCard, Eyebrow, Spinner). With this, no component token in `src/index.css` points at an L0 primitive. The photographer dashboard's own components (`src/photographer-dashboard/components/`) have a separate `--ui--*-dash-*` set (77 tokens, also on semantic tokens), listed in the dashboard's DesignSystem.md › Colour tokens (L1). Storybook: each component's › Tokens (L1) story.

| Component | Tokens (`--ui--` omitted) → semantic |
|---|---|
| `Accordion` | `border-accordion` → `edge-4`, `text-accordion-question` → `type-0`, `text-accordion-answer` → `type-2`, `surface-accordion-toggle` → `surface-2` |
| `CollapsibleCard` | `surface-card` → `surface-1`, `border-card` → `edge-4`, `border-card-focus` → `edge-focus`, `text-card-title` → `type-0`, `text-card-aside` → `type-3`, `text-card-caret` → `type-2` |
| `Eyebrow` | `text-eyebrow` → `type-2`, `text-eyebrow-subtle` → `type-3` |
| `Spinner` | `border-spinner-track` → `edge-4`, `border-spinner-arc` → `edge-2` |

### Client-side colour map (L1)

Every interface colour on the client side (gallery, portfolio, print store, website) is an L1 token: no raw `white`, `black`, hex or Tailwind palette classes. Three things stay outside the token system on purpose: shadows (elevation), the photographer's cover backdrop presets (`SURFACES` in `gallery/templates/cover/config.js`: Paper, Linen, White, Ink, which are content), and the `ProductMockup` / `ProductScene` illustration (frame, mat, wood and wall colours of the depicted product, and the cut-edge shadows over a lab photo).

**Patterns**

| Where | Token |
|---|---|
| Text, icons, borders and rings on a photo or a dark panel | `static-white`, with opacity for secondary text (`/80`, `/70`, `/60`) and hairlines (`/30`, `/15`, `/10`) |
| White controls on a photo or dark panel: Lightbox "Buy a print" pill, Builder carousel arrows and counter, thumbnail number badges, the composed cover's buttons, switch knob, carousel dots, CountBadge `light` (on photos, `negative` and `glass` buttons) | bg `static-white` (`/90` hover), text `static-black` |
| Overlays and darkening on photos: tile hover, cover overlay, photo gradients, Builder selection rings, modal backdrops | `scrim` with opacity (`/15`–`/90`); inline gradients use `color-mix(in srgb, var(--scrim) N%, transparent)` |
| Large dark panels, dark in any theme: store footer (wordmark, tagline and studio · photographer credit, then two link columns: **Shop**, one link per category to `/shop/{id}`, and **Gallery**, one link "{client} gallery" back to the gallery the client came from; headings `text-12-sb` uppercase `static-white-40`, links `text-14-r` `static-white-80` → `static-white` on hover; one column on phones, `2fr 1fr 1fr` from `md`; its oversized studio name, `static-white-10` at 18vw / 15vw, is hidden for now: `SHOW_FOOTER_WORDMARK` in `src/components/Layout.jsx`) and announcement bar, Lightbox, toasts, home packages band, full-bleed cover, Builder banner and toast | bg `static-black`, text `static-white` (`/N` for secondary) |
| Dark backdrops behind photos while they load: sign-in photo panel, cover preview and thumbnails, website hero | bg `static-black` |
| Small dark controls and active indicators: cart button, quick-add disc, step numbers and step pill, progress bars, switch on, selected view pill, Builder selected frame, check badges | bg `primary`, text `primary-foreground` (hover `primary-hover`) |
| Underlines under the current nav item or column | `type-0`, like `Tabs` |
| Grey hover on a `surface-2` card, image placeholder (`CroppedImage`) | `surface-3` |
| Live camera feed backdrop (face scan) | `media-backdrop` |
| Focus halos on fields and search | `ring-focus-halo` |
| Status text, fills and dots | `type-success` / `type-error` / `type-warning`, `success-bg` / `warning-bg`, `warning`, `destructive` (favourite heart) |

**By component**

| Component | Tokens |
|---|---|
| `NavBar` (gallery) | bar `surface-0`, popovers the `Popover` / `Menu` tokens (`--ui--surface-menu`, `--ui--border-menu`), Shop `Button` `primary` → `primary-hover`, nav buttons ghost `Button` / `IconButton` with `active` (`surface-2`) when open, count badges `primary` + `primary-foreground`, favourite heart `destructive`, sheet backdrop `scrim-40` |
| `Photo` (tile) | placeholder `surface-2`, hover overlay `scrim-20`–`/30`, bottom gradient `from-scrim-35`, select check `static-white` border, selected `primary` + `primary-foreground`, action buttons `IconButton photo` |
| `Lightbox` | panel `static-black`, icons `static-white-60` → `static-white`, "Buy a print" `static-white` + `static-black`, focus ring `static-white` |
| `SelectionBar` | tray `surface-1` + `border`, film strip empty box `border`, labels `type-0` / `type-2` |
| `Toaster` | the Foundations `ToastStack` (`Toast` tokens: pill `static-black` + `static-white`, action `static-white-10`) |
| `Cover` / `Composed` | full-bleed: `static-black` behind the photo, overlay `scrim` gradient, text `static-white` (`/75`, `/80`), outline CTA `static-white-35` border; composed: buttons `static-white-90` + `static-black`, hairlines `scrim-20` or `static-white-35`; Binder and Collage print mats `static-white`; Margin's rules, Title card's inset rule and Binder's rings are `currentColor` (the backdrop's ink) at 25–60% |
| `QuickBuy` | pane `surface-1`, category tabs the `Tabs` underline tokens on a `border` hairline, crop stage `surface-3`, crop pills `static-white-90`, quality notices `success-bg` + `type-success` / `warning-bg` + `type-warning`, progress `primary`, backdrop `scrim-35` |
| `FacePane` | camera `media-backdrop`, scan sweep `via-static-white-35`, rings `type-0` / `type-3`, match badge `success`, check badge `primary` + `primary-foreground`, backdrop `scrim-35` |
| `DownloadPane` | pane `surface-1`, rows `surface-2`, allowance bar `primary` on `surface-1`, done circle `success` + `static-white`, PIN error `destructive` border + `type-error`, backdrop `scrim-35` |
| `SetLock` | card `surface-1` with `border`, cover `surface-2` under a `scrim-20` wash, lock circle `scrim-60` with a `static-white` icon, name `type-0`, line `type-2`, wrong-password line `type-error`; the button and field use their own `Button` / `Field` tokens |
| `SignIn` | photo panel `static-black` with `from-scrim-70` gradient and `static-white` text, form `surface-1`, fields the `Field` tokens (`xl`), role cards the `ChoiceCard` tokens, errors `type-error` |
| Store `Layout` | header `surface-0` + `border`, announcement bar and footer `static-black` + `static-white` (`/40`–`/90`), cart button `Button` `default` (`primary` → `primary-hover`) with `icon={Handbag}` and `count` (a `CountBadge` `inverse` in the right slot, capped at 999+); on phones `showText={!phone}` (`useIsPhone`) drops the "Cart" label, leaving the bag and the count with even 16px padding, named "Open cart, N items" |
| `ProductCard` / `PackageCard` | image ring `scrim-10`, quick-add `primary`; package card light `surface-1` + `border`, dark `primary` with `static-white/[0.06]` fills and `static-white` text, badge `static-white` + `static-black` or `primary` + `primary-foreground` (the cards' badges are hidden for now: `SHOW_BADGE` in `ProductCard.jsx`, `SHOW_BADGES` in `PackageCard.jsx`) |
| `CropEditor` / `CroppedImage` | grid lines and handles `static-white` (`/60`), placeholder `surface-3` |
| `Builder` | steps: line `border` → `primary`, pill `primary`; item pills (`SlotPill`, several items; on phones only the current item shows, as a full-width card under an "Item N of M" label, and the bottom bar's primary button reads "Next: {item}"): 12px corners, the current one outlined 2px in `edge-0` drawn inside its edge so the scrolling row never clips its corners; photo picker selected frame `primary`, unselected check `scrim-20` + `static-white-80` ring; carousel `static-white` arrows; banner `static-black` + `static-white`; notices use `ToastStack` (top); the Crop step has no print-quality note; bottom bar: summary `14-M`, then the total with the amount in `16-SB` `type-0` (a package's compare-at value struck through in `type-3` before it) and its label ("total", "package price", "From") in `12-R` `type-2`, then any selection warning in `12-R` `type-warning`. The top bar shows no price. Crop step: from `lg` (1024px) the controls panel is a 340px left column and the crop window, carousel and filmstrip fill the right (filmstrip thumbs are 64px tall with square corners, the current one ringed in `edge-0`). Bottom bar on the Photos step (≥768px): selected photos are 56px square-cornered thumbs, 8px apart, each opening the lightbox on click and carrying an always-visible `IconButton` `photo` `xs` (24px) ✕ 4px in from the top-right corner; below `lg` the crop comes first and the controls stack under it |
| `Checkout` | step numbers and the chosen payment check `primary` + `primary-foreground`, cards `surface-1` + `border` |
| `Home` | packages band `static-black` + `static-white-80`, hero cards `surface-1-90`–`/90`, round arrow `primary` |
| `ProjectCard` / `WebsitePage` | photo gradient `from-scrim-40` or `/70`, carousel dots `static-white` / `/40`, arrow disc `static-white` + `static-black`; website hero `static-black` with `static-white` text, contact form: the `LeadForm` (Field, Select, Button tokens) |

## Typography

The font is **Geist Variable** (100–900), bundled from `@fontsource-variable/geist`, with stylistic sets `ss01` and `cv11` on and antialiasing turned on.

**Exception: collection heading titles.** The photographer can set gallery collection headings in Sans (Geist), Serif (Fraunces Variable), Classic (Cormorant Garamond Variable) or Mono (Geist Mono Variable), at Light 300, Regular 400 or Bold 600, as typed or uppercase. These titles don't use type tokens: `SectionHeader.jsx` sets family, weight, case, tracking (`-0.035em` for bold Geist, `-0.02em` for lighter Geist, `-0.04em` mono, `-0.01em` serifs, `+0.04em` uppercase) and line height (`1.04` for the serifs, `0.98` otherwise) inline. Sizes are `clamp()`ed container units: Small `24–44px`, Medium `34–76px`, Large `42–120px`. Their label and note still use tokens (`12-SB` uppercase `type-2`, `16-R-P` `type-1`). Everything else stays in Geist.

### Naming

Tokens are named `<size>-<weight>`. The weight letters are **R** (Regular, 400), **M** (Medium, 500) and **SB** (Semi Bold, 600). A trailing **-P** marks a paragraph variant with a looser line height for multi-line text.

Each token becomes a single Tailwind class that sets the font size, line height, weight and letter spacing together. For example, `48-SB` becomes `text-48-sb`.

```jsx
<h1 className="text-48-sb">            ✅
<p className="text-12-sb uppercase">   ✅  subheadings need `uppercase`
<h1 className="text-48-sb font-medium leading-tight">   ❌  overrides the token
<p className="text-[15px]">            ❌  raw sizes aren't allowed
```

### Scale

Sizes and line heights are in pixels. "Proposed" tokens were added in code to fill gaps and are not yet in the Figma design system.

| Category | Token | Size / line height | Notes |
|---|---|---|---|
| Display | `96-SB` | 96 / 92, -4% tracking | Proposed. Portfolio hero only. |
| | `72-SB` | 72 / 72, -3% tracking | Proposed. Marketing heroes; portfolio hero (md) and gallery page title (md). |
| | `60-SB` | 60 / 64, -3% tracking | Proposed. Portfolio contact heading (md). |
| Header | `48-SB` | 48 / 52 | Page titles (desktop) |
| | `36-SB` | 36 / 40 | Page titles (mobile), section heads |
| | `30-M` | 30 / 32 | Section heads |
| | `24-M` | 24 / 28 | Proposed. Card titles, large prices. |
| | `20-M` | 20 / 24 | |
| | `16-SB` | 16 / 20 | Panel titles, summary heads |
| | `14-SB` | 14 / 20 | |
| | `13-SB` | 13 / 16 | |
| Body | `16-R` | 16 / 20 | Lead line under a hero (single line or short) |
| | `14-R` | 14 / 20 | Default body text |
| | `13-R` | 13 / 16 | |
| | `12-R` | 12 / 16 | Meta text and captions (the most used token) |
| | `11-R` | 11 / 16 | |
| Paragraph | `16-R-P` | 16 / 24 | Proposed. Multi-line copy. |
| | `14-R-P` | 14 / 22 | Proposed. FAQ answers, descriptions. |
| | `13-R-P` | 13 / 20 | Proposed |
| | `12-R-P` | 12 / 18 | Proposed |
| Label | `16-M` | 16 / 20 | Proposed. Large buttons, product card names. |
| | `14-M` | 14 / 20 | Buttons (`lg`, `xl`), links |
| | `13-M` | 13 / 20 | Field labels, option labels |
| | `12-M` | 12 / 16 | |
| | `11-M` | 11 / 12 | Badges |
| | `10-M` | 10 / 12 | |
| Subheading | `12-SB` | 12 / 16, +0.5% tracking | Uppercase. Eyebrows. |
| | `11-SB` | 11 / 12, +0.5% tracking | Uppercase |
| | `10-SB` | 10 / 12, +0.5% tracking | Uppercase |

### Rules

- Use a **paragraph (-P) token** for any text that wraps onto more than one line. The body tokens have line heights tuned for a single line, so wrapped text looks cramped.
- **No 18px body size.** `18-R` has been removed from the scale. Lead lines under a hero use `16-R` (or `16-R-P` when they wrap). Don't add it back or use `text-[18px]`.
- **Subheading tokens must be uppercase.** Tailwind can't set text-transform in a font-size token, so always add `uppercase` or use `<Eyebrow>`.
- **Responsive type** steps between tokens, for example `text-36-sb md:text-48-sb`.
- **Numbers** that change, such as prices and counts, use `tabular-nums`.

### Adding a token

1. Add it to `typography` in `src/tokens/typography.js` using `t(category, size, weight, lineHeight, tracking%, extra)`. Mark it `proposed` unless it already exists in Figma.
2. Nothing else needs changing. Tailwind and `cn()` both read the generated `fontSize` and `fontSizeKeys`.

**Why `cn()` matters.** The tokens are registered with tailwind-merge in `src/lib/utils.js`. Without that registration, tailwind-merge reads `text-14-r` as a text colour and drops it when it's combined with a class like `text-type-2`. Always combine classes with `cn()`.

## Stroke

Every edge in the library components is **0.5px**, from one token: `--stroke: 0.5px` in `src/index.css` (written `border-(length:--stroke)`, `border-t-(length:--stroke)`, `divide-y-(length:--stroke)`, `ring-(length:--stroke)` or `h-(--stroke)` for a divider). That covers `Button` and `IconButton` `outline`, `Field`, `Select`, `Badge` `neutral` and `overlay`, `Checkbox`, `Radio`, `Menu` (popover, header and `null` dividers), `Accordion`, `CollapsibleCard`, and the dashboard's `BottomCTA`, `Empty`, `SaveBar`, `PreviewFrame` and `StorageCard`. On standard (1x) screens browsers draw it as 1px; on retina screens it's a single device pixel. Focus outlines (2px) and focus halos (4px) keep their width, as do the Spinner arc and the storage meter. Screens' own cards, tables and dividers still use 1px `border`. Use the token for any new library component; don't write `border` (1px) in one.

## Radius

The base radius is `--radius: 0.75rem` (12px).

| Class | Value | Use |
|---|---|---|
| `rounded-full` | pill | The default `corner` of Button, IconButton, Select, Stepper, Chip, Badge and CountBadge; every control on the photographer dashboard (its `CornerProvider`); swatches, tabs |
| `rounded-[4px]` | 4px | `corner="rounded"` on any control under 44px (the Button spec's Corner Radius) |
| `rounded-[6px]` | 6px | `corner="rounded"` on controls 44px and taller: Button `2xl`, Select `lg`, and `Field` (its default on the client side) |
| `rounded-2xl` | 16px | Large cards, sheets, image containers; a multiline `Field` whose corner is `pill` |
| `rounded-xl` | 12px | Cards, notices, option cards |
| `rounded-lg` | 12px (`--radius`) | List rows, hand-built inputs not yet on `Field` |
| `rounded-md` / `rounded-sm` | 10px / 8px | Small inner elements |

**The `corner` prop.** Every control takes the same `corner`: `pill`, `rounded` or `sharp`, from one map in `src/components/ui/corners.js` (`CORNERS`, `CORNER_NAMES`, `cornerClass(corner, large)`). `rounded` is 4px, or 6px when the control is 44px or taller, so the corner keeps its proportion. It covers `Button`, `IconButton`, `Field` (default `rounded`), `Select`, `Stepper`, `Chip`, `Tabs` / `Tab`, `Badge`, `CountBadge`, and the dashboard's `PriceInput`. Match it to the controls beside it. Set it with the prop, never with a `rounded-*` class. A `pill` `Field` with `multiline` (a textarea) takes 16px (`rounded-2xl`) instead.

**An area's corner (`CornerProvider`).** `corners.js` also exports `CornerProvider` and `useCorner(corner, fallback)`. A control with no `corner` prop takes the nearest provider's value, then its own default. The photographer dashboard (`/dashboard/*`, sign-in, sign-up, forgot password, welcome) is wrapped in `<CornerProvider value="pill">` in `src/App.jsx`, so every dashboard control is a pill. The client side sets no provider, so its controls keep their own defaults (`Field` rounded, the rest pill). An explicit `corner` prop always wins.

Product mockups use tiny literal radii such as `rounded-[2px]` to imitate physical objects. This is intentional.

## Spacing and layout

- Spacing uses the standard Tailwind 4px scale.
- **Page widths.** Store pages use `max-w-[1600px]`; the gallery and the portfolio use `max-w-[1800px]`. All are centred with `mx-auto`.
- **Gutters.** Page gutters are `px-4` on mobile and `md:px-8` (gallery, portfolio) or `md:px-6` (Builder) on larger screens.
- **Sticky bars** are `h-16`, solid `bg-surface-0`, with a bottom border (the store header shows its border only once scrolled). The Builder's header, toolbar and bottom bar are the exception: still frosted (`bg-surface-0-90` / `surface-1-90` + `backdrop-blur-xl`). The portfolio header is the exception: it is solid `bg-surface-0`, and the portfolio's work toolbar sticks directly beneath it at `top-16`.
- **Anchor offsets.** Sections that are anchor targets under a sticky header use `scroll-mt-16` (portfolio `#about`, `#work`, `#contact`).
- **Breakpoints.** Tailwind defaults are used: `sm` 640, `md` 768, `lg` 1024. The gallery's JavaScript layout uses three tiers through `useBreakpoint()`:
  - mobile: below 640
  - tablet: 640 to 1023
  - desktop: 1024 and up

- **Phone tap areas (store).** On the client store screens (`/store`, `/shop`, `/product`, `/packages`, the Builder, cart, cart drawer, checkout, payment and Quick buy), every control gives at least a 40px tap area below 640px. The shared components keep their defaults (the dashboard is unchanged); the store screens ask for the bigger size on phones with `useIsPhone()` (`src/components/ui/Popover.jsx`, exported from `src/components/ui`):

  | Control | Tablet and desktop | Phone (< 640) |
  |---|---|---|
  | `Button` actions (Cart page line Edit / Duplicate / Remove, Select all, Clear, Reset, Remove photo, Switch, Edit crops, Fill demo details, Full store, See all) | `sm` / `md` (28 / 32) | `xl` (40) |
  | Cart drawer Edit / Remove (`IconButton` `ghost`, beside the quantity stepper) | `md` (36) | `lg` (40) |
  | `IconButton` (Remove code, Builder photo Preview) | `sm` (32) | `lg` (40) |
  | `Dialog` ← and ✕ (cart drawer, Quick buy) | 36 | 40 (`touch`) |
  | `Stepper` (Quick buy quantity; `sm` (38) for cart and drawer line quantity) | `md` (42; 32px buttons) | `xl` (48; 40px buttons and value) |
  | `Slider` (crop zoom) | `md` | `xl` (40px row and ± buttons) |
  | `Tabs variant="fill"` (Builder steps, orientation, product view switch) | `md` (36) | `lg` (40) |
  | `OptionGroup` dropdowns (`Select`) | `sm` in `compact` panels | `md` (40px) |
  | Text links (breadcrumbs, Wordmark, footer lists, phone menu "Back to gallery", "Continue shopping", Payment "Change", checkout steps) | their text height | `min-h-10` (40px tall, `inline-flex items-center`); one-word breadcrumbs and steps ("Prints", "Packages", "Cart") also `min-w-10` |
| `Tabs` underline (Builder collections) | `md` | `lg` (tabs at least 40px wide, so "All" is a 40 × 48px target) |

  Links inside a sentence (`PhotographerLink` in a credit line) are the one exception, as WCAG 2.5.8 allows.

### Gallery grid tokens (`src/gallery/lib/settings.js`)

| Spacing | Gap (mobile / tablet / desktop) | Page margin (mobile / tablet / desktop) |
|---|---|---|
| `airy` | 16 / 32 / 48 | 16 / 32 / 48 |
| `thin` (default) | 4 / 4 / 4 | 4 / 16 / 16 |
| `none` | 0 | 0 |

| Size | Photos per row (mobile / tablet / desktop) |
|---|---|
| `small` | 2 / 3 / 4 |
| `medium` (default) | 2 / 3 / 3 |
| `large` | 1 / 2 / 2 |

| Corners | Tile |
|---|---|
| `edgy` (default) | Square corners |
| `rounded` | `rounded-lg` (12px) on the tile; the image clips to it |

Hover effect (`hover`, on by default): the tile image zooms to 1.02 and a `scrim-35 → transparent` bottom gradient fades in. Off, neither happens; the action buttons still fade in.

Reveal (`reveal`, `none` by default): how each tile arrives as it first scrolls into view, from the interaction library's reveals ([Interactions.md](design-system/components/primitives/Interactions.md) › Reveals), on the app curve, tiles in a row stepping in one stagger apart.

| Reveal | Label | Motion |
|---|---|---|
| `none` | None | No entrance |
| `blur` | Basic - Blur | Fades in out of a 16px blur, 900ms |
| `color` | Basic - Color | Opacity 0.3 → 1 and greyscale → colour, 1400ms |
| `pop` | Pop | Fades in, scale 0.85 → 1, 700ms |
| `align` | Align | Fades in, rises 64px, 120ms between tiles in a row, 1000ms |
| `zoom` | Zoom | Tile fades in while the image settles 130% → 100%, 1200ms |
| `parallax` | Parallax | Fades in; the image (116%) drifts −8% → 8% inside the tile with scroll |
| `unveil` | Unveil | Tile wipes open from the bottom (`clip-path`) while the image settles 120% → 100%, 1100ms |

Off under reduced motion.

### Portfolio grids (`src/portfolio/`)

| Grid | Columns (mobile / tablet / desktop) | Gap |
|---|---|---|
| Work cards (`WorkGrid`) | 1 below 480px, 2 from 480px, 3 from `lg`, 4 from `2xl` | `gap-x-4 gap-y-8`, `lg:gap-x-6 lg:gap-y-10` |
| Gallery photos (`ProjectPage`, masonry) | 2 / 3 / 3 | 4px, 8px from `md` |
| "More <genre>" cards | 2, 4 from `lg` | `gap-x-4 gap-y-8`, `lg:gap-x-6` |

Portfolio cards and photos are square-cornered: work is shown edge to edge, like the gallery grid. The portrait (`rounded-lg`) and list-row thumbnails (`rounded-md`) are the only rounded images.

### Store home (`src/pages/Home.jsx`)

| Part | Spec |
|---|---|
| Page width | Each section's content is `max-w-[1360px]`, centred, with 16px gutters (`px-4`) and 32px from `md` (`md:px-8`). The photo marquee runs edge to edge. |
| Section head | `Eyebrow` (`12-SB` uppercase `type-2`), `36-SB` heading (`48-SB` from `md`). Shop by category and Packages put their button ("Shop all", "All packages") under the heading on phones, full width (`max-sm:w-full`), and to the right of it from `md`. |
| Hero | Headline `48-SB` → `60-SB` from `sm` → `72-SB` from `lg`; paragraph `16-R type-2`, max 460px; buttons `2xl`, full width below `sm`. Text and image stack side by side from `lg`. |
| Shop by category | 1 column on phones and tablets, 2 from `lg` (`lg:grid-cols-2`), 16px gap. Card image 4:3, 5:4 from `lg`. Name `20-M` (`24-M` from `md`), blurb `13-R type-2`, corner pill `12-R`. |
| Bestsellers | `ProductCard`s 72vw wide on phones, 340px from `sm`. A drag row with "Drag to explore →" (`13-R type-3`) from `md` with a fine pointer; a snap-scrolling swipe row otherwise. |
| Packages | Dark `type-0` block, `rounded-[28px]`, inset 8px from the screen edge (16px from `md`). `PackageCard dark`: 1 column on phones, 2 from `md`, 3 from `lg` (`lg:grid-cols-3`), 16px gap. |

### Website (`src/website/WebsitePage.jsx`)

| Part | Spec |
|---|---|
| Header | Sticky, 64px, solid `surface-1` with a `border-b` (no transparency or blur). Site title `16-SB`, section links as `ghost` `lg` `Button`s (hover `surface-2`) from `md`, Enquire `md` button. |
| Page width | `max-w-[1400px]`, 16px gutters, 32px from `md`. Sections `py-20`, `md:py-28`; Portfolio and FAQ sit on `surface-1` with a `border-t` to alternate with `surface-0`. |
| Section head | `12-SB` uppercase `type-3` eyebrow, `36-SB` heading (`48-SB` from `md`), `16-R-P type-2` intro. Pricing's head is centred (max 640px). |
| Hero | Full-bleed: `min(86svh, 860px)` tall (at least 480px), photo with a `scrim-70 → transparent` bottom gradient, white `48-SB` / `72-SB` headline, `static-white-80` subline, `light` button. Split: 6 / 6 columns from `lg`, photo `rounded-lg` 4:3 (4:5 from `lg`), `48-SB` → `60-SB` → `72-SB` headline. |
| About | Portrait `rounded-lg` 4:5 in 5 columns, text in 7 from `lg`; facts in 3 columns from `sm` above a `border-t`, availability with an 8px `success` dot. |
| Portfolio cards | `ProjectCard`, 2 columns (3 from `lg`), `gap-x-3 gap-y-8` (`gap-x-4` from `md`). |
| Pricing cards | `rounded-2xl`, 24px padding (32px from `md`): bordered `surface-1`, or `primary` with `static-white-20` "Most popular" pill for the featured one. Name `16-SB`, price `48-SB` with the unit `14-R`, inclusions `14-R` with 16px bold checks above a hairline. 1 card: 420px; 2: two columns up to 860px; 3: three from `lg`; 4: two from `md`, four from `xl`. Full-width `2xl` button (`light` on the featured card, `outline` otherwise). |
| FAQ | 4 / 8 columns from `lg`: heading left, the shared `Accordion` right. |
| Contact | 5 / 7 columns from `lg`; detail rows with 20px `type-2` icons over hairlines; the picked `LeadForm` (Primitives/Lead form) in a bordered `rounded-2xl surface-1` card (20px, 32px from `md`): half-width fields pair up from `sm`, the `xl` submit is full width on phones, and its own thank-you state. Without a form, a `2xl` email `Button` under the details. |

## Iconography

- Icons come from **Phosphor** (`@phosphor-icons/react`).
- **Sizes: 12, 16, 20 or 24px only**, on both sides. No other size (no 14, 18, 22, 32 …): round to the nearest allowed size, up on a tie. 12 for tiny inline marks (bold checks, carets in small text), 16 in dense controls and inline with text, 20 in nav and toolbar buttons, 24 for the largest icons (empty states, success marks, scan prompts). Container sizes (a 40px icon circle, a 36px `IconButton`) aren't icon sizes. Inside `Button` and `IconButton` the size binds the icon (Button: 12px at `xs`, 16px `sm`–`xl`, 20px at `2xl`; IconButton: 16 / 16 / 20px), so don't pass a size there.
- Weight is `regular` by default. Use `fill` for an active state, such as a favourited heart, and `bold` for small arrows and plus/minus.
- Icon-only buttons must have a name (`label` or `aria-label`); `IconButton` shows it as its `Tooltip`.

## Elevation and effects

- Shadows are kept to a minimum. Separation comes from borders and surface changes.
- The primary button is flat: no drop shadow and no inset highlight.
- Overlays such as sticky bars and photo-tile actions use translucent surfaces with backdrop blur, for example `bg-surface-1-90 backdrop-blur`.
- `.wall` is a soft radial gradient used as the backdrop for product mockups.
- `.no-scrollbar` hides scrollbars on rows that scroll sideways, such as tabs and carousels.
- `.range` styles the shared `Slider`'s native range input from the slider tokens. Its filled portion is driven by `--p`; `--range-track` and `--range-thumb` set the track thickness and thumb size per `size`. Hover darkens the thumb edge, pressing scales it to 1.1 with a `grabbing` cursor, keyboard focus rings it in `edge-focus`, and disabled greys the fill.

## Motion

- **Easing.** One curve is shared everywhere: `[0.22, 1, 0.36, 1]` (ease-out-quint style).
- **Durations.**
  - 0.3s for buttons and hover changes
  - 0.35s for number changes
  - 0.4–0.45s for accordions and step pills
  - 0.9s for reveals
- **Patterns.**
  - Content fades and slides up once as it enters the viewport (`Reveal`).
  - Big headings reveal word by word (`SplitText`).
  - Prices roll to their new value (`AnimatedNumber`).
  - Shared elements, such as the active step pill, move between positions with `layoutId`.
- **Press feedback.** Buttons darken (per variant) and scale down slightly when pressed (`active:scale-[0.98]`, off with reduced motion).
- **Icon interactions.** `Button` and `IconButton` icons can move on hover and keyboard focus, from one library (`src/components/ui/interactions.jsx`): `slide`, `nudge`, `lift`, `pop`, `rotate`, `wiggle`, or `none`. 300ms on the app curve; off with reduced motion.

## Components

### Component specs (`design-system/components/`)

Each client-side component has its own spec. A spec covers anatomy, API, variants, sizes (on an XS / S / M / L scale), every state with its colour and spacing changes, layout, responsive behaviour, motion, accessibility, copy and known gaps. New specs start from [`_TEMPLATE.md`](design-system/components/_TEMPLATE.md). When a component changes, update its spec in the same change as the code, and its story if it has one. The tables below this list are the short summary.

**Storybook.** Every Vercel deploy serves the live components at `/storybook/` (production and each preview deploy). Locally, `npm run storybook` opens them at http://localhost:6006. It loads the same `index.css`, type tokens and Geist font as the app. Foundations has pages for Colours, Typography, Radius, Elevation, Motion and Iconography, the Interactions page (the one catalogue of motion presets: every grid reveal with a Replay button, and the icon interactions), followed by the atomic components: Button, IconButton, Badge, CountBadge, Chip, Tabs (underline and fill), Slider, Progress, Stepper, Alert, ChangeTable, PromoBanner, Toast, Field, Select, BottomSheet, Menu, Checkbox, Radio, ChoiceCard, Switch, Swatches, Section, Label, Avatar, Accordion, CollapsibleCard, Eyebrow and Spinner. Primitives holds the rest of `src/components/ui`: Reveal, SplitText and AnimatedNumber. Each component's Docs page shows its stories with controls, then its spec from this folder. The toolbar switches between the Phone 390, Tablet 820 and Desktop 1440 viewports and the `surface-0-90/2` and `type-0` backgrounds. Every component in the specs list has stories.

| Area | Specs |
|---|---|
| Primitives (`src/components/ui/`) | [Button](design-system/components/primitives/Button.md) · [AccountButton](design-system/components/primitives/AccountButton.md) · [Badge](design-system/components/primitives/Badge.md) · [Eyebrow](design-system/components/primitives/Eyebrow.md) · [Reveal](design-system/components/primitives/Reveal.md) · [Interactions](design-system/components/primitives/Interactions.md) · [SplitText](design-system/components/primitives/SplitText.md) · [AnimatedNumber](design-system/components/primitives/AnimatedNumber.md) · [Accordion](design-system/components/primitives/Accordion.md) · [CollapsibleCard](design-system/components/primitives/CollapsibleCard.md) · [Field](design-system/components/primitives/Field.md) · [Select](design-system/components/primitives/Select.md) · [Menu](design-system/components/primitives/Menu.md) · [Popover](design-system/components/primitives/Popover.md) · [TemplateCard](design-system/components/primitives/TemplateCard.md) · [PhotoTile](design-system/components/primitives/PhotoTile.md) · [ChoiceCard](design-system/components/primitives/ChoiceCard.md) · [Section](design-system/components/primitives/Section.md) · [Label](design-system/components/primitives/Label.md) · [Swatches](design-system/components/primitives/Swatches.md) · [Avatar](design-system/components/primitives/Avatar.md) · [Toast](design-system/components/primitives/Toast.md) · [Tooltip](design-system/components/primitives/Tooltip.md) · [Coachmark](design-system/components/primitives/Coachmark.md) · [Carousel](design-system/components/primitives/Carousel.md) · [Dialog](design-system/components/primitives/Dialog.md) · [BottomSheet](design-system/components/primitives/BottomSheet.md) · atoms: [IconButton](design-system/components/primitives/IconButton.md) · [Tabs](design-system/components/primitives/Tabs.md) · [Slider](design-system/components/primitives/Slider.md) · [Progress](design-system/components/primitives/Progress.md) · [Stepper](design-system/components/primitives/Stepper.md) · [Alert](design-system/components/primitives/Alert.md) · [ChangeTable](design-system/components/primitives/ChangeTable.md) · [PromoBanner](design-system/components/primitives/PromoBanner.md) · [Chip](design-system/components/primitives/Chip.md) · [CountBadge](design-system/components/primitives/CountBadge.md) · [Checkbox](design-system/components/primitives/Checkbox.md) · [Radio](design-system/components/primitives/Radio.md) · [Spinner](design-system/components/primitives/Spinner.md) |
| Store (`src/components/`) | [Layout](design-system/components/store/Layout.md) · [Wordmark](design-system/components/store/Wordmark.md) · [CartDrawer](design-system/components/store/CartDrawer.md) · [LineThumb](design-system/components/store/LineThumb.md) · [PartSummary](design-system/components/store/PartSummary.md) · [PhotoStrip](design-system/components/store/PhotoStrip.md) · [CheckoutShell](design-system/components/store/CheckoutShell.md) · [OrderSummary](design-system/components/store/OrderSummary.md) · [OrderConfirmation](design-system/components/store/OrderConfirmation.md) · [PromoField](design-system/components/store/PromoField.md) · [Totals](design-system/components/store/Totals.md) · [CropEditor](design-system/components/store/CropEditor.md) · [CroppedImage](design-system/components/store/CroppedImage.md) · [OptionGroup](design-system/components/store/OptionGroup.md) · [VariantPrices](design-system/components/store/VariantPrices.md) (dashboard) · [PackageCard](design-system/components/store/PackageCard.md) · [PackageCollage](design-system/components/store/PackageCollage.md) · [ProductCard](design-system/components/store/ProductCard.md) · [ProductMockup](design-system/components/store/ProductMockup.md) · [ProductScene](design-system/components/store/ProductScene.md) · [ProductImage](design-system/components/store/ProductImage.md) · [PhotographerLink](design-system/components/store/PhotographerLink.md) |
| Gallery (`src/gallery/components/`) | [NavBar](design-system/components/gallery/NavBar.md) · [GalleryGrid](design-system/components/gallery/GalleryGrid.md) · [Photo](design-system/components/gallery/Photo.md) · [LeftBadge](design-system/components/gallery/LeftBadge.md) · [Lightbox](design-system/components/gallery/Lightbox.md) · [SelectionBar](design-system/components/gallery/SelectionBar.md) · [Toaster](design-system/components/gallery/Toaster.md) · [ScreenshotGuard](design-system/components/gallery/ScreenshotGuard.md) · [SignIn](design-system/components/gallery/SignIn.md) · [QuickBuy](design-system/components/gallery/QuickBuy.md) · [SizePrompt](design-system/components/gallery/SizePrompt.md) · [DownloadPane](design-system/components/gallery/DownloadPane.md) · [Allowance](design-system/components/gallery/Allowance.md) · [SetLock](design-system/components/gallery/SetLock.md) · [FacePane](design-system/components/gallery/FacePane.md) · [FaceStack](design-system/components/gallery/FaceStack.md) · [ScanStep](design-system/components/gallery/ScanStep.md) |
| Gallery editors (`src/gallery/templates/`) | [EditorPane](design-system/components/gallery/editor/EditorPane.md) · [FitThumb](design-system/components/gallery/editor/FitThumb.md) · [CoverEditor](design-system/components/gallery/editor/CoverEditor.md) · [FooterEditor](design-system/components/gallery/editor/FooterEditor.md) · [SectionEditor](design-system/components/gallery/editor/SectionEditor.md) · controls: [Segmented](design-system/components/gallery/editor/Segmented.md) · [PositionGrid](design-system/components/gallery/editor/PositionGrid.md) · [TextField](design-system/components/gallery/editor/TextField.md) · [FocalPoint](design-system/components/gallery/editor/FocalPoint.md) (Section, Label and Swatches are in Primitives) |
| Gallery templates (`src/gallery/templates/`) | [Cover](design-system/components/gallery/templates/Cover.md) · [Composed](design-system/components/gallery/templates/Composed.md) · [CoverSection](design-system/components/gallery/templates/CoverSection.md) · [Footer](design-system/components/gallery/templates/Footer.md) · [FooterSection](design-system/components/gallery/templates/FooterSection.md) · [SectionHeader](design-system/components/gallery/templates/SectionHeader.md) |
| Portfolio (`src/portfolio/components/`) | [Hero](design-system/components/portfolio/Hero.md) · [PortfolioHeader](design-system/components/portfolio/PortfolioHeader.md) · [ProjectCard](design-system/components/portfolio/ProjectCard.md) · [ProjectRow](design-system/components/portfolio/ProjectRow.md) · [WorkGrid](design-system/components/portfolio/WorkGrid.md) · [Contact](design-system/components/portfolio/Contact.md) |

### Primitives (`src/components/ui/index.jsx`)

| Component | API | Notes |
|---|---|---|
| `Button` (`Button.jsx`) | `variant`: `default` (Primary) · `secondary` · `outline` (Tertiary) · `ghost` (Clear) · `negative` · `negative-secondary` · `negative-outline` (Negative tertiary) · `light` · `glass` (see-through white over a photo) · `link` (Text)<br>`size`: `xs` (24) · `sm` (28) · `md` (32, default) · `lg` (36) · `xl` (40) · `2xl` (48, ours)<br>`iconPosition`: `none` · `left` · `right` · `both`, `icon` (any Phosphor icon, Plus by default once on; size and colour from the button), `iconRight` (the right icon at `both`, ArrowRight by default), `count` (a `CountBadge` in the right slot, `light` on `default` / `negative` / `glass`, `dark` otherwise; capped by `countMax`, 99; pops `scale 0.6 → 1` over 0.3s when it changes), `interaction`: `none` · `slide` · `nudge` · `lift` · `pop` · `rotate` · `wiggle`, `status`: `loading` · `done`, `corner`: `pill` · `rounded` (4px; 6px at `2xl`) · `sharp`, `active` (holds the pressed look: a toolbar toggle that's on, a trigger whose popover is open; no ARIA), `underline` (`link` only: `hover`, default, or `always`, underlined at rest), `showText` (default `true`; `false` hides the label and leaves only the left and right slots, even `both` padding, the string label as `aria-label`; the left icon comes on if no slot is), `as` | Pill by default, aligned to the Confluence Button spec and Figma (primary stays `#181818`). Size binds height, type, padding (tighter on each filled slot's side) and icon size (12 / 16 / 20px). Labels truncate. Focus: 2px `ring` outline, 2px offset. Spec: [Button.md](design-system/components/primitives/Button.md). Story: Foundations/Button |
| `Badge` | `tone`: `muted` · `neutral` (default) · `dark` · `success` · `warn` · `danger` · `info` · `overlay`, `size`: `xs` (16) · `sm` (18, default) · `md` (20) · `lg` (30), `corner`: `pill` (default) · `rounded` (4px) · `sharp`, `icon` (12px bold, 14px at `lg`), `iconPosition`: `left` (default) · `right` | The one non-interactive label. `xs` and `md` are compact, `11-SB tabular-nums`: prices and statuses next to a title ("Free", "$15", "Pending", "Shipped") and the dashboard's rows and tiles (`muted` "Hidden", `neutral` "Draft" on grey). `sm` and `lg` are the store sizes, `11-M` / `13-M`, carrying the 0.5px stroke in every tone so swapping tones never changes the height ("Save 20%", "Qty 2"; `overlay` on photos). The side with an icon takes 8px padding |
| `Eyebrow` | `children` | Uppercase `12-SB` `type-2` label (flex, 8px gap for an optional icon child), placed above section titles |
| `Reveal` | `effect` (`fade` default · `blur` · `color` · `pop` · `align` · `zoom` · `parallax` · `unveil` · `none`), `delay`, `y` (`fade` only), `as` | Plays a reveal from the interaction library once when it enters the viewport; off under reduced motion. `RevealMedia` round a picture inside plays the picture's part (`zoom`, `unveil`, `parallax`). Spec: [Interactions.md](design-system/components/primitives/Interactions.md). Story: Foundations/Interactions, Primitives/Reveal › Effects |
| `SplitText` | `text`, `as`, `delay` | Masked word-by-word heading reveal |
| `AnimatedNumber` | `value`, `format` | Rolling number, used with `money()` for prices |
| `Accordion` | `items: [{q, a}]`, `defaultOpen`, `expanded` (every item open), `topRule` (`false` drops the line above the first item) | FAQ list with a plus/minus toggle |
| `CollapsibleCard` | `title`, `aside`, `footer`, `defaultOpen` (true), `flush` (false) | Bordered `rounded-2xl` card whose header (title `16-M`, caret) collapses the body and footer (order screen side cards). `flush` drops the border, fill and side padding for a section inside another card (the order confirmation's Price summary) |
| `Field` (`Field.jsx`) | `label` (optional; else `aria-label`), `size`: `sm` (36, `13-R`) · `md` (40, `14-R`) · `lg` (44, default) · `xl` (48, `16-R` below 768px so iOS doesn't zoom, `14-R` above: gallery sign-in, the set name sheet) · `inline`, `variant`: `outline` (default) · `muted` (`surface-2`, no edge) · `subtle` (`surface-0`), `corner`: `rounded` (4px; 6px at `lg`, default) · `pill` · `sharp`, `icon` (leading, 16px), `onClear` (✕ while filled), `trailing` (a 32px control), `suffix`, `align`, `error` (string, or `true` for the edge only), `hint`, `limit` (sets `maxLength` and shows an `n/limit` counter at the end of the hint row: amber from 90%, `type-error` at the limit), `multiline` (a textarea, `rows` 2 by default), `labelAside` (a slot at the end of the label row, e.g. a `Switch`), `chips` (removable `Chip`s before the input, in their own sideways-scrolling row that stays put: new chips join on the right and typing doesn't move it; an 8px fade on each edge with chips cut off; with nothing typed the input folds away (12px for the caret while focused) so the chips run up to `trailing`, 8px from it; once typing, the input keeps 64px), `id`, plus any input props; forwards its ref | Every text input on both sides: forms, searches (`md` `pill` with `MagnifyingGlass` and `onClear`), dashboard settings and editor inputs (the editors' `TextField` is `Field size="md"` with `limit` and a `labelAside` switch). Focus: `edge-focus` edge and a 4px `focus-halo` ring. Spec: [Field.md](design-system/components/primitives/Field.md) |
| `Select` (`Select.jsx`) | `value`, `onChange`, `options: [{value, label, disabled?}]`, `label` (aria-label and sheet title), `placeholder`, `size`: `sm` (36, `13-R`, 12px caret) · `md` (40, `14-R`, default) · `lg` (44, `14-R`), `corner`: `pill` (default) · `rounded` (4px; 6px at `lg`) · `sharp`, `variant`: `outline` (white, default) · `muted` (`surface-2`, no edge) · `subtle` (`surface-0`), `className` (layout only) | A `Popover` list of options (at most 288px tall, then it scrolls; 60vh in the sheet) under the trigger on tablet and desktop (never the native `<select>` menu), a `BottomSheet` of 48px options on phones (< 768). Hover darkens the edge (`edge-3`), keyboard focus turns it `edge-focus`. As wide as its wrapper (`className="w-full"` etc.). Client sort controls use the defaults; the dashboard uses `sm` `rounded` `subtle` in rows, `lg` `rounded` in forms and `sm` `pill` `muted` in editor side panels |
| `Menu` (`Menu.jsx`) | `label`, `title`, `items: [{id?, label, icon?, hint?, active?, danger?, disabled?, title?, onSelect}]` (`null` = divider), `trigger` (`({ open, toggle }) => node`, replaces the Button), `header`, `side`: `bottom` · `top`, `align`: `start` · `end`, `variant` / `size` (Button's), `open` (hold it open from outside, e.g. a guided tour; leave it out normally), `disabled`, `onOpenChange` | A Button with a caret (or your own trigger, e.g. a row's ⋯ `IconButton`) that opens a list of actions: a `rounded-xl` popover (220–320px, 264px with a `header`, up to 420px tall, 40px rows) on tablet and desktop, rendered in a portal fixed to the trigger so a card's `overflow-hidden` can't clip it; a `BottomSheet` with 48px rows on phones (< 640). `danger` items are `type-error`. Both sides use it (the dashboard's own Menu was merged in). Built on `Popover`. Use it for action lists; `Select` is for picking a value |
| `Popover` (`Popover.jsx`) | `label`, `trigger` (`({ open, toggle, id }) => node`, required), `children` (or `({ close, sheet }) => node`), `heading` (title + ✕), `width` (px), `padded` (16px; else 4px), `side`: `bottom` · `top`, `align`: `start` · `end`, `role`: `dialog` · `menu`, `open` (controlled: hold it open or shut from outside; leave it out and the trigger toggles it), `disabled`, `onOpenChange` | A panel anchored to its trigger on tablet and desktop (portalled, fixed, follows on scroll; outside click and Esc close it; 0.15s fade and scale), a `BottomSheet` on phones (< 640). For a small panel of controls (the gallery's Grid layout); `Menu` is built on it. Spec: [Popover.md](design-system/components/primitives/Popover.md). Story: Foundations/Popover |
| `BottomCTA` (`BottomCTA.jsx`, story *Foundations/BottomCTA*) | `children` (the actions), `className` (layout only), `portal` (default off) | Phones only (< 640px; renders nothing from 640px up). A bar fixed to the bottom (`z-40`, 16px sides, 12px top, `max(12px, safe-area)` bottom) that slides up on mount (`y 100% → 0`, 0.45s, app curve). Actions use `PHONE_STACK` (also exported): stacked, each full width and 48px, primary on top (write it last). Leaves a spacer its height in the flow, and sets `--bottom-cta-h` on `<html>` to its height while showing so other fixed bottom UI can sit above it. `portal` renders bar and spacer into `<body>` (for pages whose wrappers animate a transform, which would trap a fixed bar; the spacer then lands after the page). Used by the dashboard pages, the gallery `SampleBanner` and the store's phone screens (Product, Package, Cart, Checkout, Payment, `OrderConfirmation`, all with `portal`). |
| `AccountButton` (`AccountButton.jsx`) | `name`, `initials`, `src`, `compact`, `open`, `current`, plus button props (`onClick`, `aria-haspopup`, `aria-expanded`) | The signed-in person's row that opens their account `Menu`: an `Avatar` `sm` `dark`, the name `13-M` and a 16px caret that turns over while open; `compact` shows the avatar only with a right-hand `Tooltip`. Fill transparent → `surface-2-60` on hover → `surface-2` while open or on the account pages, from its own `--ui--*-account-button` tokens. The dashboard sidebar's account row. Spec: [AccountButton.md](design-system/components/primitives/AccountButton.md). Story: Foundations/AccountButton |
| `TemplateCard` (`TemplateCard.jsx`) | `name`, `selected`, `onClick`, `label` (default "{name} template"), `children` (the preview) | A template picked from live previews: the preview in a `rounded-xl` frame (2px padding; 1px `border` ring, `edge-3` on hover, 2px `edge-0` picked) with a 20px `primary` ✓ badge top right while picked, and the name `13-M type-0` 8px under it. Its button is laid over the card, so a preview with its own links stays valid. The cover (2 across), footer and heading editors' Templates tabs. Spec: [TemplateCard.md](design-system/components/primitives/TemplateCard.md). Story: Foundations/TemplateCard |
| `PhotoTile` (`PhotoTile.jsx`) | `src`, `label`, `selected`, `onClick`, `badge`, `focus`, `children` (a text tile without `src`), `className` (layout, or another size) | One photo picked from a grid: square and full width of its column or container (`w-full`; a size in `className` such as `h-14 w-20` replaces it), `rounded-lg`, `surface-2`, `object-cover`; hover `brightness-110` (text tile: `surface-3`); picked: 2px `edge-0` ring with a 2px offset and a 20px white ✓ top right; `badge` shows in a `scrim-60` circle while not picked. The cover editor's photo picker and uploaded photo, the footer editor's card photo. Spec: [PhotoTile.md](design-system/components/primitives/PhotoTile.md). Story: Foundations/PhotoTile |
| `IconButton` (`IconButton.jsx`) | `variant`: `muted` · `ghost` · `clear` · `outline` · `photo` · `glass` · `dark` · `negative` · `negative-secondary` · `negative-outline` (the same three destructive levels as Button)<br>`size`: `sm` (32) · `md` (36) · `lg` (40)<br>`icon` (swappable), `label` (its name, shown as its `Tooltip`; so is `aria-label`), `title` (shorter tooltip words), `tooltip`: side (`top`) or `false`, `interaction` (Button's library), `corner`: `pill` · `rounded` (4px) · `sharp`, `pressed`: boolean (toggle; on = filled `primary`), `active` (the variant's own pressed look, no ARIA: a trigger whose popover is open), `as` | Round icon-only button; needs `label` or `aria-label`. The size binds the icon (16 / 16 / 20px). With `aria-expanded` (a Menu trigger) it keeps its pressed colours while the menu is open. Story: Foundations/IconButton › Interactions, Pressed |
| `Tabs` / `Tab` (`atoms.jsx`) | `Tabs`: `items: [{id, label, count?, icon?, iconOnly?, hint?, disabled?}]`, `value`, `onChange`, `variant`: `underline` (default) · `fill`, `size`: `sm` · `md` · `lg`, `corner` (fill): `pill` (default) · `rounded` · `sharp`, `role`: `tablist` (default) · `radiogroup`<br>`Tab`: `selected`, `group` (shared `layoutId`), `variant`, `size`, `corner`, `icon`, `iconOnly`, `count` | `underline`: text tabs with a sliding 2px `type-0` line; rows 40px (`sm`, `13-M`) / 48px (`md`, `14-R`). `fill`: equal-width options on a `surface-2` track (4px padding, 4px gap) with a white thumb that slides to the chosen one; options 32px (`sm`, `12-M`) / 36px (`md`, `13-M`) / 40px (`lg`, `14-M`, the store's phone size; `lg` underline rows are 48px like `md`, and each underline tab is at least 40px wide). `Tab` on its own for a `<nav>` with `aria-current`. The editor `Segmented` is `Tabs variant="fill" size="sm" role="radiogroup"` with a label and hint |
| `Slider` (`Slider.jsx`) | `label`, `value`, `onChange`, `min` (0), `max` (100), `step` (1), `format`, `showValue` (true), `size`: `sm` (16px thumb) · `md` (18px, default) · `lg` (22px thumb, 6px track) · `xl` (24px thumb, 6px track, a 40px tall hit area and 40px − / +: the store's phone size), `disabled`, `startIcon` / `endIcon` + `startLabel` / `endLabel`, `nudge` (10 steps) | Range input with a `13-M` label and a `12-R tabular-nums` value above it. The optional icons are ghost `sm` IconButtons (`lg` at `xl`) that move the value by `nudge` (QuickBuy zoom). At `xl` the input is 40px tall (`.range-touch` in `src/index.css` draws the track on the track pseudo-elements), so a tap anywhere on the row moves the thumb. Disabled fades to 60%. Spec: [Slider.md](design-system/components/primitives/Slider.md) |
| `Progress` / `StepProgress` (`Progress.jsx`) | `Progress`: `value`, `max` (100), `size`: `sm` (2px) · `md` (4px) · `lg` (6px), `label`, `animate`<br>`StepProgress`: `steps`, `current`, `size`, `labels` (true) | A `rounded-full` bar; the fill animates its width (0.45s, app curve). `StepProgress` is a row of bars, one per step, filled up to `current`, with `11-M` labels (`type-0` current, `type-3` others) that hide below 480px tall (QuickBuy header). Spec: [Progress.md](design-system/components/primitives/Progress.md) |
| `Stepper` (`Stepper.jsx`) | `value`, `onChange`, `min` (1), `max` (99), `step` (1), `size`: `sm` (38) · `md` (42, default) · `lg` (46) · `xl` (48: 40px − / + and a 40px tall value, the store's phone size), `corner`: `pill` (default) · `rounded` · `sharp`, `label` ("Quantity"), `decreaseLabel` / `increaseLabel` ("Fewer" / "More"), `disabled` | Bordered number input: ghost − / + IconButtons around a typeable value (`inputMode="numeric"`, commits on blur or Enter, ↑ / ↓ step). − / + disable at the limits (QuickBuy quantity). Spec: [Stepper.md](design-system/components/primitives/Stepper.md) |
| `PromoBanner` (`PromoBanner.jsx`) | `type`: `strip` (default) · `card` · `hero` · `popup`, `tone`: `dark` (default) · `light` · `accent`, `headline` (required), `body`, `cta` + `ctaProps` (spread on the `Button`: `as`, `to`, `onClick`), `code` + `discount` (the coupon chip), `onDismiss` (adds ✕) | A campaign's message. `strip`: one centred row, min 44px (details from 768px). `card`: `rounded-2xl`, text left, chip and CTA right (stacked on phones, CTA on top, full width). `hero`: 30-M (48-SB from 640px) headline centred, 48–64px padding. `popup`: a 400px `rounded-2xl` card, headline 24-M, full-width CTA, in a transparent `Dialog`. The CTA is a `Button` (`light` on dark, `default` otherwise, `xl`; `md` in a strip). The chip is a dashed pill (`--stroke`) with the code in mono; clicking copies it. Used by the client gallery and store (via `CampaignBanner`) and the dashboard's campaign cards. Spec: [PromoBanner.md](design-system/components/primitives/PromoBanner.md) |
| `Alert` (`Alert.jsx`) | `tone`: `neutral` (default) · `info` · `success` · `warning` · `error`, `size`: `sm` (12px type, 10px padding, `rounded-lg`) · `md` (13px, 12px padding, `rounded-xl`, default), `title` (the header), `icon` (Phosphor component to swap the tone's icon, or `false`), `cta` + `onCta`, `iconCta` (`true` for ✕ or a Phosphor component) + `iconCtaLabel` (default "Dismiss") + `onIconCta`, `action` (any node in place of `cta`), `children` | Inline banner with the tone's icon (`Info`, `Info`, `CheckCircle`, `Warning`, `WarningCircle`), centred on the first line (the icon sits in a one-line box, `h-[1lh]`, in that line's type), an optional `13-M` title over the message (regular weight, same `--ui--text-alert-{tone}` colour at full strength, no opacity), and optional actions on the right, each off until given: `cta`, a ghost `Button` (`md`; `sm` in a small alert), then `iconCta`, a ghost `IconButton` `sm` (32px) named by `iconCtaLabel`. The actions are pulled in (`-my-1.5`, `-my-2` in `sm`) so they don't make the banner taller than its first line. QuickBuy's print-quality note with Reset (`action`), and the file note. Spec: [Alert.md](design-system/components/primitives/Alert.md) |
| `ChangeTable` (`ChangeTable.jsx`) | `rows` (`[{ key, label, sub?, before, after }]`), `columns` (default `['Setting', 'Before', 'After']`), `maxHeight` (px, default 320), `caption` (screen readers) | A Setting · Before · After `<table>` for review-before-saving dialogs. The header row is one `surface-2` pill (`12-M type-2`) that stays put (`sticky top-0`) while the body scrolls; rows 12px top and bottom, 16px at the outer edges, an `edge-4` line between rows; label `13-M type-0` (36% wide) with an optional `12-R type-3` sub-label 2px under it, before `13-R type-2`, after `13-M type-0`, both wrapping anywhere so full links fit; empty values read "—". Dashboard › Gallery settings' Review access changes dialog. Spec: [ChangeTable.md](design-system/components/primitives/ChangeTable.md) |
| `ChoiceCard` / `ChoiceGroup` (`ChoiceCard.jsx`) | `ChoiceCard`: `control`: `radio` (default) · `checkbox` · `action`, `selected`, `onClick`, `title`, `description`, `icon`, `media`, `aside` (e.g. a price), `trailing` (action cards: `caret` (default) · `icon` (a muted 32px `IconButton`, `trailingIcon`, default `ArrowRight`) · `text` (an outline `sm` `Button`, `trailingText`, default "Select") · any node; drawn as part of the card unless `onTrailingClick` is set, which makes the icon or text CTA its own button (`trailingLabel` names an icon CTA, default "Open")), `indicator`: `end` (default) · `start` · `none`, `layout`: `row` (default) · `tile`, `center`, `variant`: `card` (default) · `row` · `plain`, `size`: `sm` · `md` (default) · `lg`, `titleSize`: `sm` (`13-M`) · `md` (`14-M`) · `lg` (`16-SB`), overriding only the title's type (default: follows `size`), `titleTone`: `default` · `soft` (`type-1`, Quick buy's product names), `thumbnail` (an image URL, off by default), `disabled`. `ChoiceGroup`: `label` (aria-label), `className` / `style` (the grid) | A choice card. `radio`: one choice from a short list, `role="radio"` inside the group's `role="radiogroup"`; ←/→/↑/↓ move and pick. `checkbox`: `role="checkbox"` with the `Checkbox` box, toggles on its own (DownloadPane sources, SizePrompt checks). `action`: a plain button with a › that nudges on hover (SignIn's role picker, Quick buy's products and store link). Selected: `edge-0` border on `surface-2`. Tiles stack a 20px icon over the title. `thumbnail` puts a photo on the left in place of the icon: a `rounded-lg` `object-cover` square, 32 / 40 / 48px for `sm` / `md` / `lg` (48px on a tile), on `--ui--surface-choice-thumb` while it loads; `media` still wins over it. `row` drops the edge and fills `surface-2` on hover and while selected (a list in a pane); `plain` drops the border and fill (a radio row). Spec: [ChoiceCard.md](design-system/components/primitives/ChoiceCard.md). Story: Foundations/ChoiceCard |
| `Section` / `Label` (`Section.jsx`) | `Section`: `title`, `hint`, `children`. `Label`: `children`, `info`, `aside`, `className` (layout only, e.g. `mb-0` where nothing sits under it) | Editor and settings grouping: `Section` is an `11-SB` uppercase `type-2` title with an optional `12-R type-3` hint, hairlines between sections; `Label` is the `13-M` field label with an optional info line and an end slot. Specs: [Section.md](design-system/components/primitives/Section.md), [Label.md](design-system/components/primitives/Label.md). Stories: Foundations/Section, Foundations/Label |
| `Swatches` (`Swatches.jsx`) | `options: [{id, label, bg?, className?}]`, `value`, `onChange`, `shape`: `tile` (default) · `circle`, `size`: `sm` · `md` (default), `columns` (4), `label` | A colour picker built on `ChoiceGroup`: tiles `h-9` / `h-10` with the name under them, or circles 32 / 40px. Selected: a 2px `edge-0` ring with a 2px gap. Spec: [Swatches.md](design-system/components/primitives/Swatches.md). Story: Foundations/Swatches |
| `Avatar` / `AvatarStack` (`Avatar.jsx`) | `Avatar`: `face` (a person id: cropped from their best photo), `src`, `initials`, `name` (initials are worked out from it), `size`: `xs` (24) · `sm` (32) · `md` (36) · `lg` (48) · `xl` (56) · `2xl` (96) · `3xl` (128) · `fill`, `tone`: `muted` (default) · `dark`, `ring`, `label`. `AvatarStack`: `items`, `max` (3), `size` (`xs`). `initialsOf(name)` | One avatar for both sides: a face crop (gallery Find people, sign-in), a photo, or initials (dashboard account menu, contacts, analytics). The stack overlaps them with a `surface-1` ring and a `+N`. Spec: [Avatar.md](design-system/components/primitives/Avatar.md). Story: Foundations/Avatar |
| `Toast` / `ToastStack` (`Toast.jsx`) | `Toast`: `message`, `icon`, `action: {label, onClick}`. `ToastStack`: `toasts: [{id, message, icon?, action?}]`, `placement`: `bottom` (default) · `top`, `className` (offset, z-index) | A dark `static-black` pill, `13-M` `static-white`, an optional 16px icon and a text action. The stack centres them and animates each in and out (fade and 8px slide, app curve). The gallery `Toaster` and the Builder's notices use it. Spec: [Toast.md](design-system/components/primitives/Toast.md). Story: Foundations/Toast |
| `Tooltip` (`Tooltip.jsx`) | `title`, `detail`, `side`: `top` (default) · `bottom` · `left` · `right`, `delay` (400ms), `disabled`, `open` (stories only) | A dark `primary` label (`12-SB` `type-inverse`, optional `12-R` detail line), `rounded-lg`, max 240px. Put it inside its control as the last child; it renders into `document.body`, flips side when there's no room and stays 8px inside the window while its trigger is in view. A pinned (`open`) tooltip follows its trigger on scroll, resize and layout changes; a hover or focus one closes on scroll. Mouse hover after 400ms (at once for 600ms after another closes), keyboard focus at once; never on touch or under 640px. `IconButton`, `Button`, `Tab` / `Tabs` (`hint`), `Chip`, `Menu` items, circle `Swatches` and `Label`'s ⓘ show it by themselves. Spec: [Tooltip.md](design-system/components/primitives/Tooltip.md). Story: Foundations/Tooltip |
| `Coachmark` (`Coachmark.jsx`) | `open`, `target` (element or CSS selector, e.g. `[data-tour="publish"]`), `title`, `children` (body), `step`, `total`, `side`: `bottom` (default) · `top` · `left` · `right`, `onNext`, `onBack`, `onSkip`, `nextLabel` (`Next`; "Done" on the last step), `skipLabel` (`Skip tour`), `interactive` (the target takes clicks) | One guided-tour step, portalled at `z-[90]`. The page dims (`scrim-40`) except the target, cut out 6px larger with a 2px `rounded-xl` ring that glides between targets (0.35s, app curve); the dim blocks clicks, and with `interactive` four blockers frame the spotlight instead, so only the target can be clicked. A 320px `rounded-2xl` card 12px from the target (flips side, else sits at the bottom, 12px inside the window): count "2 of 7" `12-M`, title `16-M`, body `14-R-P`, then Skip tour (`ghost` `sm`, not on the last step) · Back (`outline` `sm`, from step 2) · Next (primary `sm`). Focus on Next; Esc skips. No target in the page: full dim, card centred. Phones: card docked 12px from the bottom (top when the target is low), Next / Back stacked full width (`PHONE_STACK`), Skip is a ✕ `IconButton`. Spec: [Coachmark.md](design-system/components/primitives/Coachmark.md). Story: Foundations/Coachmark |
| `Carousel` (`Carousel.jsx`) | `items` (one node per slide), `label`, `interval` (5000ms; 0 = off), `index` / `onIndexChange`, `controls` (true) | Slides one at a time; all share one grid cell, so it's as tall as the tallest slide. The current one fades in and slides 24px from its side (0.4s, app curve); wraps at both ends. Under it: 6px dots (the current one a 20px `primary` pill, 24px hit areas) and ← / → `IconButton` `ghost` `sm`. Autoplay pauses on hover or focus and is off with reduced motion; arrow keys and a 40px swipe turn it. `region` / `carousel`, slides `group` / `slide` "N of M", hidden slides `inert`. Spec: [Carousel.md](design-system/components/primitives/Carousel.md). Story: Foundations/Carousel |
| `Dialog` / `DialogHeader` / `DialogBody` / `DialogFooter` / `DialogClose` (`Dialog.jsx`) | `open`, `onClose` (or `onOpenChange`), `variant`: `center` (default) · `panel`, `size`: `sm` · `md` · `lg`, `side`: `right` · `left` (panel), `title`, `description`, `onBack`, `header`, `footer`, `footerStart`, `label`, `initialFocus`, `touch` | Every modal surface, on Radix Dialog. `touch` (the store's cart drawer and Quick buy): on phones (< 640) the header's ← and ✕ are 40px `IconButton`s instead of 36px. `center`: a card 400 / 520 / 880px, `rounded-2xl`, title `20-M` (`16-SB` at `sm`), over everything (`z-70`); a bottom sheet with a drag handle on phones. `panel`: full height from the side, 440 / 460px inset 8px and `rounded-2xl` from 640px, the full screen on phones (`sm` is the 300px menu drawer), `z-50`, header divider. Three parts: `DialogHeader` (fixed: ←, `icon` in a 40px `surface-2` circle, title and `description` sub-text, an `actions` slot before ✕, `closable`), `DialogBody` (a slot for any content, the only part that scrolls; `padded`) and `DialogFooter` (fixed: `start` and `end` slots for checkboxes, icon buttons and text buttons; `stack` puts `start` on top and stacks the `end` buttons full width on phones; `stack={false}` keeps one row, with the `end` text buttons filling what `start` leaves). Items in `start` keep their full width even when pulled to the edge with a negative margin (`max-w-none`). Compose them as children, or pass `title` / `footer` (text CTAs, right) / `footerStart` (icon CTAs and a checkbox, left) and Dialog builds them. The story's Playground switches each footer part on and off (checkbox off by default). Backdrop `scrim-35` with a 2px blur. Spec: [Dialog.md](design-system/components/primitives/Dialog.md). Story: Foundations/Dialog |
| `Chip` (`atoms.jsx`) | `selected`, `size`: `sm` (32, `12-M`) · `md` (36, `13-M`), `count`, `corner`: `pill` (default) · `rounded` (4px) · `sharp`, `icon` (14px at `sm`, 16px at `md`), `iconPosition`: `left` (default) · `right` (after the label and count) | Pill picked from a row; `primary` when selected. `count` adds a number after the label (`type-3`; `static-white-60` when selected): the dashboard's filter chips. The side with an icon loses 2px of padding |
| `CountBadge` (`atoms.jsx`) | `count`, `max` (999), `size`: `sm` (16) · `md` (18), `tone`: `dark` · `inverse` · `light` (`COUNT_BADGE_TONES`), `corner`: `pill` (default) · `rounded` (4px) · `sharp` | Number on an icon's corner |
| `Checkbox` / `Radio` (`atoms.jsx`) | `checked`; Checkbox `indeterminate` (a dash in the checked colours, `aria-checked="mixed"`; clicking calls `onChange(true)`), `onChange`, `disabled`, `children` (label); Radio `size`: `sm` (16) · `md` (20) | Without `onChange`: the 20px box / ring drawn inside a `role="checkbox"` / `role="radio"` row or card (visual only). With `onChange`: a complete `role="checkbox"` button, the box plus a `14-R` label (`type-1`, `type-0` when ticked); hovering darkens the box edge (`edge-1`), keyboard focus rings the box (dashboard settings and forms) |
| `Switch` (`atoms.jsx`) | `checked`, `onChange(next)`, `label` (aria-label), `disabled`, `className` (layout) | On/off toggle: 40 × 24px track (`control-off` off, `primary` on), 20px white knob that slides 16px (0.25s, app curve). Keyboard focus: 2px `edge-focus` outline. Disabled: track `surface-3` off / `edge-3` on, white knob (no fade). Put the visible label beside it. Spec: [Switch.md](design-system/components/primitives/Switch.md). Story: Foundations/Switch |
| `Spinner` (`atoms.jsx`) | `size`: `sm` (16) · `md` (20) · `lg` (24), `label` | Ring spinner with `role="status"` |

The screens use these atoms instead of writing the patterns by hand: pane close and back buttons, tile, lightbox and selection bar buttons, the heading pencil, collection, genre and editor tabs, QuickBuy category tabs, cover picker chips, the dock and download counts, DownloadPane and SizePrompt checkboxes and radios, and the grid's loading spinner. Use them for new UI too. Round buttons that aren't one of these patterns (`ProjectCard` and `PackageCard` discs) stay hand-written. The Builder's arrows, ✕ and photo Preview are `IconButton`s.

### Brand kit components (`src/components/BrandLogo.jsx`, `Watermark.jsx`)

- **`BrandLogo`** draws the studio's logo as the gallery's brand kit sets it. `tone` is what it sits on: `on-dark` (over a photo, or a dark footer) takes the kit's light logo or a `static-white` text logo, `on-light` its dark logo or a `type-0` text logo; a kit with only one image gets it recoloured (`brightness-0 invert` / `brightness-0`), and one with none falls back to the studio's logo. The height is `--logo-h` (the template's own: 28px / 32px from `@3xl` on the cover's top bar, 32 / 40px in text, `clamp(18px, 2.4cqw, 30px)` on composed covers, 24px in the footer) × the kit's size (Small 0.75, Medium 1, Large 1.4). A text logo is set at 80% of that height in Sans, Serif or Mono. Spec: `design-system/components/gallery/BrandLogo.md`.
- **`Watermark`** fills a `relative` photo with the kit's mark (`pointer-events-none`, clipped, a container for `cqw` sizing): text in `static-white` (with a 1px soft shadow) or `static-black`, or an image; nine positions with a 0–15% margin, or tiled (a rotated layer of up to 12 × 12 marks); size 5–80% of the photo's width, opacity 5–100%, rotation and flips. Spec: `design-system/components/gallery/Watermark.md`.
- The footer's small print gets the kit's **Terms & conditions** as a text button (the same underline-on-hover as the legal links) that opens a `Dialog` with the text.

### Composite components

| Component | Purpose |
|---|---|
| `OptionGroup` | Renders one product option as a header row (label, header "+$X", in / cm switch) over a full-width `Select` (`sm` when `compact` and not on a phone, else `md`), whatever the option's type: size, swatch, segmented, card and file versions all become rows of text (the label, then the note and, with prices, the price or add-on, joined with " · "). The list is at most 288px tall (`max-h-72`; 60vh in the phone sheet) and scrolls, so there is no "Show N more" fold. Colour circles and struck compare-at prices are no longer shown. `prices` (a product priced by variant, from `choicePrices`): size rows show that size's full price and card rows the choice's difference ("+$20", "−$10", "Incl."), and the header "+$X" is hidden. `showPrices={false}` hides every price; every store screen uses it. The product page shows one price for the whole combination above the options, with a `13-R type-3` line under it on printed products ("Starting price for one piece with the options below. The final cost is worked out at checkout, once you choose a delivery method."). A `size` option whose values have `w` / `h` puts an **in / cm** switch at the right of its header: `Tabs variant="fill" role="radiogroup"` (`aria-label` "Size unit"), 112px wide (`w-28`, so "in" and "cm" are never truncated), `sm` (32px options) on tablet and desktop, `md` (36px) on phones; the header row then centres its items. In cm the row titles read "20 × 25 cm" (`sizeLabel` in `src/lib/units.js`), and segmented and card rows with an inch measurement convert too ("1.9 cm Gallery", `measureLabel`). File versions don't get the switch. |
| `ProductMockup` | Product preview using the client's photos, crops and chosen variant: a lab's product photo when the product has one (`ProductScene`), otherwise drawn in CSS |
| `ProductScene` | A lab's product photo (WHCC) with the client's photo painted in: SVG that covers its box, the opening re-cut to the print's ratio inside the sample photo's margins (white mat) or the whole frame (no mat), a 3px `rgba(0,0,0,.16)` cut edge and a 4px top shadow (6px / 10px with no mat). Frame change cross-fades the shot (400ms); the opening moves with the app curve (600ms). Scenes and slot boxes live in `src/data/vendorScenes.js`; Framed Print uses WHCC Wooden Frames (Natural, Walnut, both side by side, corners, back) and WHCC's size pictures (the print held in a hand at 8 × 10, 11 × 14, 16 × 20, 20 × 30: the photo fills the sheet, a cut-out thumb sits over it, and a landscape print turns the shot 90°). On the Product page the hand slide carries a `Badge size="md"` at `bottom-4 left-4`: "{size} print, to scale" |
| `CroppedImage` | Renders a photo inside a frame using a stored crop. The output looks the same at any size. |
| `CropEditor` | Crop area with drag to pan and wheel or pinch to zoom. The area that will be trimmed is dimmed. |
| `ProductCard` / `PackageCard` | Catalogue tiles. A photographer's own product with images shows its first image (`ProductImage`, 4:5, `object-cover` on `surface-2`) in place of the mockup. Every `ProductCard` has a row under the text: 14px colour dots for the first swatch option (when there is one), then "N sizes" / "1 size" (`12-R type-3`). |
| `OrderSummary`, `SummaryLine`, `Totals`, `PromoField` | Checkout summary blocks. `SummaryLine` (one order line: thumb, title, price, part summaries; `size="sm"` 56px thumb, `"lg"` 64px) is shared with `OrderConfirmation`. `Totals order={snapshot}` shows a placed order instead of the live cart |
| `CartDrawer` | The cart in a Foundations `Dialog variant="panel"` (440px from the right; full screen on phones), header "Your cart (N)" |
| `CheckoutShell` | Minimal header and step indicator for checkout and payment. `summary={false}` drops the order summary column (the order confirmation) |
| Digital product mockup (`ProductMockup`, `product.digital`) | Files, not prints: on a 4:5 `surface-2` scene, up to three of the client's photos uncropped at their own aspect, as white cards (`rounded-[4px] bg-static-white p-[2.5%]`, deep soft shadow) fanned 7° and 14% apart (62% wide landscape, 44% portrait). A `rounded-full surface-1-90 backdrop-blur` `11-SB` uppercase pill at the bottom names the chosen file: "Original · JPG", "3,600px · JPG", "6,000px · JPG · Watermarked", or "Whole gallery · Original" / "Whole gallery · 3,600px" (the chosen resolution); it's a container query (`@container`, `@[180px]:block`), so cart thumbnails leave it out |
| Payment method (`Payment.jsx`) | Two `ChoiceCard`s (`size="lg"`) in a `ChoiceGroup`: 20px Phosphor icon (`Globe` / `HandCoins`, filled when selected), title, hint and the radio dot on the right; selected `edge-0` border on `surface-2`. No card form, wallet tabs or billing checkbox |
| Order confirmation (`OrderConfirmation`, `src/components/OrderConfirmation.jsx`; Payment's `DoneStep`) | After **Pay online** or **Place order**, inside `CheckoutShell step={3} summary={false}`. Desktop (≥ 1024): two columns `minmax(0,1fr) 440px`, 64px apart. Left: "Thank you for your order!" `36-SB` (`48-SB` from `md`), "We’ve emailed your receipt to {email}" `16-R type-1` (offline: "your order details"), a hairline, "Your details" `20-M` and a `<dl>` (label `14-M` in a 96px column, 128px from `sm`; value `14-R type-1`): Name, Email, Ship to, Delivery, Phone, Payment; then a `13-R` note on `surface-2` (`rounded-xl p-4`) and the actions under it. Right: a `rounded-2xl border surface-1` card, `p-5` (`md:p-8`): 56px `success` circle with a bold check, `24-M` "Order confirmed" (offline "Order placed"), `13-R type-2` "Paid $X" (offline "$X to pay your photographer"), `16-SB` "Order #{9 digits}" over the `14-R type-2` date, a hairline, "{n} items" and `SummaryLine size="lg"` rows (scroll past 360px), a flush `CollapsibleCard` "Price summary" (open) holding `Totals`, and the `12-R type-3` centred "Didn’t get the email? Check your spam or junk folder." Under 1024 it's one column: details, card, actions. Actions: `lg` **Continue to gallery** (primary, with arrow); after paying online for 1–10 photos (not the whole gallery) an outline **Continue to gallery** beside a primary **Download photo / N photos**. Phones stack them full width, primary on top |
| Gallery: `Cover`, `NavBar`, `GalleryGrid`, `Photo`, `Lightbox`, `Toaster` | See `src/gallery/` |
| `QuickBuy` (Buy panel, `src/gallery/components/`) | The Foundations `Dialog variant="panel" size="lg"` (460px from the right, inset 8px and `rounded-2xl` from 640px, full width on phones); its own `DialogHeader` (step title, ← on Options and Crop, the step bars under it). Product step: the photo row (`rounded-xl surface-2`, 56px thumb), "What would you like to make?" `13-M`, then the category tabs: the Foundations `Tabs` (underline, `size="sm"`: 40px row, `13-M`, 24px gaps, a 2px underline under the chosen one) on a 1px `border` hairline; the row bleeds to the panel edges (`-mx-5 px-5`) and scrolls sideways with no scrollbar. Product rows below (`PrintRow` / `FileRow`, `ChoiceCard control="action"` at its `md` size): `rounded-xl border px-3.5 py-3`, an 84px square `ProductMockup`, name `14-M` `type-1` (the `ChoiceCard`'s `md` title, `titleTone="soft"`) with a muted `Badge`, no tagline, "From $65" `16-SB` (owned files' "Yours…" `13-M success`), caret; hover border `type-3`. On the Product step the header carries a **Full store** outline `Button size="md"` (`Storefront` icon) before ✕. Below the products, after a divider: "Save with a package" `13-M` with a ghost `sm` "See all →", then up to 3 package rows built like the product rows (84px `PackageCollage counts={false}` thumbnail, name `16-SB` (`titleSize="lg"`, the same as the price) + success "Save N%" `Badge`, contents `12-R type-2`, price `16-SB` with the full value struck in `13-R type-3`) and the store card (`ChoiceCard control="action" size="lg"`, `Storefront` icon, title and description). |
| `SelectionBar` (`src/gallery/components/`) | Selection tray for multi-select: a white `rounded-2xl` `surface-1` card with a 1px `border` and a soft shadow (`0 20px 50px -15px rgba(0,0,0,.3)`), up to 1040px wide, 16px above the bottom (12px on phones, plus the safe area). Header row: "N selected" `16-M tabular-nums`, then `Button variant="link"` "Select all N" and "Clear selection" (phones: one link at the right, Clear selection, or Select all N when none are selected); on the right `IconButton variant="ghost" size="lg"` Hide, a hairline, Download, Share, an outline `Menu` "Add to" (Favourites, New set), a hairline and the ✕. Under it a film strip of the selected photos: 80px-tall square-cornered thumbs (96px on phones), 8px apart, scrolling sideways, each with a 32px `IconButton variant="photo"` ✕ on hover (always on touch). Empty: a dashed 80px box, "Tap photos to add them here". On phones the actions move to a top bar fixed over the nav's 64px name row (`surface-0`, `border-b`): ✕ and an outline `Button` "New set" on the left; Favourite (heart), Hide, a hairline, Download and Share on the right. |
| New set form | Desktop/tablet: a `rounded-2xl surface-1` panel with a `border` and a soft shadow, max 360px, floating above the bar. Title `14-SB`, "N photos · you can keep up to 2 sets" in `12-R type-2`, a 40px input (`h-12` and `16-R` in the phone `BottomSheet`, so iOS doesn't zoom), then Cancel (ghost) and "Create set" (primary) pills. The sheet drops Cancel and makes "Create set" full width. |
| Hide button (on a tile) | A 32px `surface-1-90` circle with `backdrop-blur`, top right, with a 16px eye-slash icon (an eye in the Hidden view, to unhide). Shown on hover or focus with the other tile actions; hidden on touch screens, where the lightbox carries it. In the lightbox header it's the same icon button as favourite, download and share. |
| Favourites / Hidden heading | Above the grid in those views: a `SectionHeader` titled "Favourites" or "Hidden" with the label "N photos", drawn with the shared heading style (`headings.styleFor`: the template, type, size and spacing the collection headings use, including Match cover). No note and no edit pencil. Not shown while the view is empty, nor in Search or a set. |
| Hidden nav button | A 40px pill: eye-slash icon (bold when the Hidden view is open), the count (no label at any width) in `tabular-nums`. `surface-2` while open. Sits between People and Favourites. |
| Select check (on a tile) | A 24px circle, top left, `border-2` white: `bg-scrim-20` with no visible tick when unselected, `primary` fill with a white tick when selected. Shown on hover or focus, always while selecting, never on touch screens before selecting, and not at all inside a set. A selected tile's image shrinks to 90% with `4px` corners, so the grey tile shows round it. While selecting, the favourite heart badge moves to the bottom left. |
| Set tab (nav) | After the collection tabs and a 16px hairline: a 16px stack icon, the name `14-R type-2` (truncated at 160px), no photo count; `type-0` on hover. An open set replaces the tab row with "‹ All photos" and a `13-R` "Delete set" pill; Favourites and Hidden with "‹ All photos" alone. Their name is in the heading above the grid, drawn like a collection heading. |
| `SearchBox` (Search, `src/gallery/components/`) | The Foundations `Popover` round a `Field type="search" corner="pill" variant="muted"` with `MagnifyingGlass`, a "Clear search" ✕ while anything is in it, with face search on a "Find people" button at its end (a ghost `Button md`, 4px side padding, holding `FaceStack size="xs"`: the chosen people, else the key faces; `active` while people are chosen; a ghost `IconButton sm` `UserFocus` when there are no faces), and the keywords as `chips` (`Chip size="sm" selected` with an `X` on the right, up to 160px, truncating; new ones join on the right, and the chip row scrolls sideways only when the visitor scrolls it); the placeholder names up to three things this gallery has (`suggestions(photos, 3)`), e.g. "Try “flowers”, “dance” or “cake”" (fallback "Try “flowers”, “novia” or “花嫁”"). Desktop: the field (`lg`, 44px) sits first in the nav's action group, 240px wide (280px from `xl`), and focusing it opens the pop-over. Tablet: a ghost `IconButton` `lg` magnifier opens it with the field (`xl`) at its top. Phones: Search in the dock opens it as a `BottomSheet` ("Search"). Pop-over: `padded` (16px), 440px, aligned to the field's right edge, `space-y-4`: once typed, "Looking for" `12-R type-3` + `Badge tone="muted" size="md"` per thing with "N photos" `12-R type-2` on the right (or a "Skipped …" `12-R type-3` line, or a `12-R type-2` no-match line); typed words that name an action add "Go to" (`Eyebrow`, 4px above full-width left-aligned ghost `Button lg` rows in a `-mx-2` list: Favourites `Heart`, Hidden photos `EyeSlash` with their counts `type-3`, Download photos `DownloadSimple`) and product words add "In the store" (same rows, `Storefront`, name then category `type-3`, up to three); then chip groups, each an `Eyebrow tone="subtle"` 10px above a `gap-2` row of `Chip size="md"`: "Recent" (empty field only, up to five with `ClockCounterClockwise`, a `link` `Button sm` "Clear" at the heading's right), "Suggested" (two tags from `galleryTags`, plus any the words ask for, selected when they do) and "Sets" (collections, then client sets with `Stack`; six while empty, the matching ones once typed). The phone sheet ends with a full-width primary `xl` "Show N photos" / "Done" / "Close". Spec: [SearchBox.md](design-system/components/gallery/SearchBox.md). Story: Gallery/SearchBox |
| `FacePane` (Find people, `src/gallery/components/`) | "Find people": the Foundations `Dialog variant="panel"` (440px from the right, inset 8px and `rounded-2xl` from 640px, full screen on phones, `scrim-35` backdrop with a 2px blur), with its own `DialogHeader`. Header: `16-SB` title, a `12-R type-2` subtitle on the first step ("Show only the photos of the people you choose"), a back arrow on later steps, and the `surface-2` close circle. Body: the "Show photos with" pill, then the face grid starting with Find me. Footer (first step only): "Clear" (ghost `md`) and the primary `xl` "Show N photos" button, disabled with "Choose people" / "No matching photos" / "No photos together"; words typed in the `SearchBox` narrow the count. In the gallery it opens from the search pop-over's "Find people" row. Also used by the Builder's Photos step: a ghost "People" `Button` (`UserFocus`) opens it, and the active filter shows as a selected `Chip` (`FaceStack` icon, "1 person" / "N people", count) plus a ghost `IconButton` ✕. |
| `DownloadPane` (Download, `src/gallery/components/`) | The Foundations `Dialog variant="panel"` (as `FacePane`), with its own `DialogHeader`. Header "Download" + `12-R type-2` "Choose what to download". The pick step runs top to bottom: Size (with Single photos), the allowance card, then the source rows. **Allowance card** (with a limit): `surface-2 rounded-xl p-4`, `14-SB` "N of M downloads left", `12-R type-3` "N used", a 6px `type-0` bar on `surface-1`, `12-R-P type-2` note. **Source rows**: a checkbox list (`role="checkbox"`), `rounded-xl px-2 py-2`, `surface-2` when ticked or hovered; 44px `rounded-lg` cover thumb, `14-M` name, `12-R type-2` count and `type-3` "· N downloaded before", a 20px `rounded-sm` checkbox (`type-3` border on `surface-1`; ticked: `type-0` fill with a 12px bold white check); group headings `11-SB uppercase type-2`; empty rows at 40%; `12-R type-3` notes under the list (overlap, hidden photos). **Size**: `Tabs variant="fill" size="sm"` as a radiogroup of the allowed sizes (labels only, no prices) with the picked size's resolution as a `12-R type-3` hint ("2,048px long edge. Good for phones, screens and sharing."), or one line when only one size is allowed. Under it, **Single photos** (`11-SB uppercase type-2`): a 3-option `Tabs` fill: Web size / High res / Ask every time, with a `12-R type-3` line saying what a one-photo download does. **Footer**: an optional `surface-2 rounded-lg` note with an info icon, then a `12-R type-2` summary and the primary `xl` button; on phones they stack and the button is full width. PIN, preparing and done steps are centred: a 56px `surface-2` icon circle (`success` with a white check when done), `20-M` title, `13-R type-2` line, and full-width `2xl` buttons. The PIN field is 56px tall, max 220px wide, `24-M` with `0.5em` tracking, `destructive` border on a wrong PIN. |
| `SizePrompt` ("Download photo" / "Download size", `src/gallery/components/`) | The Foundations `Dialog` (`size="sm"`): a 400px centred card at `z-[70]` (above the lightbox) on tablet and desktop, a bottom sheet with a handle on phones; title `16-SB`, the 36px muted ✕. Body: a 44px-high square-cornered thumb at the photo's own aspect ratio (width follows it, up to 88px for panoramas) and the `14-M` file name; `11-SB uppercase type-2` "Size"; one radio card per allowed size (Web size, High res), titled with the size and described by its resolution hint ("1,600px long edge. Good for phones, screens and sharing.", "Full resolution, as delivered. Best for printing."); no prices or tags. Cards are `ChoiceCard`s in a `ChoiceGroup` (title + hint, 20px radio on the right; selected: `edge-0` border on `surface-2`; arrow keys move between them); with a download limit, the DownloadPane `Allowance` card above "Size" (its note says what this photo costs); the DownloadPane checkbox style for "Remember my choice" with a `12-R type-2` line. With the photographer's Personal use only setting on and until agreed in the gallery, a second checkbox row below it, "I’ll use these photos for personal, non-commercial use only" (`14-M`, wraps to two lines) with "We’ll remember this for your next downloads.", then a `12-R type-2` line indented `pl-8` to the label, "Need them for commercial use? Contact {photographer}" (the link `type-0 underline underline-offset-2`). Footer right-aligned: ghost Cancel + primary Download (`xl`, disabled until the personal-use box is ticked); on phones they share the row (`flex-1`). **"Download size"** (from the toast's Change): no thumb row or allowance; a `13-R type-2` intro, the size cards plus an "Ask every time" card, then the same checkbox row for "Also download this photo again in {size}" with a 36px `rounded-md` thumb on the right (hidden while Ask every time is picked); primary "Save" / "Save and download". |
| Whole Gallery Download price (store) | On the Whole Gallery Download product page, while the chosen version is discounted, the headline price is followed by the full price struck through in `16-R type-3`. |
| `LeftBadge` (downloads left, `src/gallery/components/Photo.jsx`) | Only with a download limit. A 16px-tall pill (`min-w-4 px-1 rounded-full`, `text-11-sb tabular-nums`) on the top-right corner of a download button (`-right-1 -top-1`). `type-0` with white text on the tile's light button; white with `type-0` text (`dark`) on the lightbox's dark header. Shows the number left, `0` when none, `999+` above 999. |
| `SignIn` (sign-in screen, `src/gallery/components/`) | Full screen, `surface-1`. Tablet / desktop (`md:`+): the cover photo fills the left (sticky, `100dvh`, `scrim-70 → scrim-10` gradient, photographer `text-11-sb` uppercase, title `text-30-m`, date `text-13-r`, `p-10`) and the form column is 480px (540px from `lg`). Phone: the photo is 34vh (min 220px, title `text-24-m`, `p-5`) and the form sheet overlaps it by 16px with `rounded-t-2xl`. The form is centred, `max-w-[400px]`: a 48px `surface-2` icon circle, `text-24-m` heading, `text-14-r-p` `type-2` body, then the step. Role cards: `ChoiceCard control="action" size="lg"` (20px icon, `text-14-m` + `text-12-r` hint, ›) in a `role="list"`. Email and password: `Field size="xl"` (48px, `text-16-r` on phones so iOS doesn't zoom); the password field is centred and shakes on a wrong try. On a set link to a password-protected set the password step reads "Enter the password for {set}" with **Open set**. "Not a … ? Change" is a ghost `Button` `md`. Primary buttons `size="2xl"` full width. Footer line "Shared privately by {photographer}", `text-12-r` `type-3` |
| `SetLock` (`src/gallery/components/`) | A password-protected set (dashboard Settings → Sets → Set settings) in the client gallery: after the grid in the All view, in a `<section aria-label="Password-protected sets">` (`max-w-[1200px]`, `px-4 md:px-8`, a grid of 1 / 2 / 3 columns from `sm` / `lg`, 16px gaps). Card `rounded-2xl` bordered `surface-1`; a 3:2 cover (the set's first photo, `blur-xl`, scaled 110%, under `scrim-20`) with a 48px `scrim-60` circle and 24px `LockSimple`; below it, 16px padding, the name `text-16-m` and "{n} photos · Password protected" `text-13-r` `type-2`, and **Enter password** (`Button` `outline` `md` with the lock; full width under the text on phones). The unlock dialog is the Foundations `Dialog` `size="sm"` (a bottom sheet on phones): "Open {set}", a `Field` `lg` password, a `12-R type-error` line, Cancel (outline) and Open set, both `xl`. A wrong try shakes the field (x 0 → −10 → 10 → −6 → 6 → 0, 0.4s, app curve). Spec: [SetLock](design-system/components/gallery/SetLock.md) |
| `ScreenshotGuard` (`src/gallery/components/`) | Portalled full-screen shield, `z-[200]`, `bg-surface-0-90` + `backdrop-blur-2xl`, centred 48px `surface-1` icon circle (`ImageBroken`), `text-16-sb` title, `text-13-r` `type-2` line |
| Account menu (`NavBar`, `src/gallery/components/`) | A `Menu` (`align="end"`) from a ghost `lg` `IconButton` (`UserCircle`, `active` while open): a 264px popover, a `BottomSheet` on phones. `header`: a 36px `Avatar` with the email's first letter, email `text-14-m`, "Viewing as {role}" `text-12-r` `type-2`. One item: **Sign out** (`SignOut` icon) |
| Nav actions (`NavBar`) | `BarButton`: icon only at every width, never a visible label. A ghost `IconButton` `lg` (Download; Find people only when there's no word search, since otherwise its faces sit at the end of the search field), or with a count (Hidden, Favourites) a ghost `Button` `xl` with the icon and number. The label goes to `aria-label` and `title`. `active` while its view, pane or popover is open. Set tabs are `Tab`s with `icon={Stack}` and `count`. Shop is a primary `Button as={Link} size="xl"`, a 40px icon circle with no label at every width |
| Find me tile | The first cell of the face grid, a face-sized circle with a 2px dashed `edge-3` border on `surface-2` and a 28px scan-smiley icon in `type-1` (border `edge-0` and icon `type-0` on hover, scale 0.96 pressed), "Find me" `12-M type-0` under it. Opens the scan step. |
| Face avatar (`Avatar face`) | The Foundations `Avatar` with `face`: a circle cropped from the person's best photo, `surface-2` while loading. In the picker: 4 per row, `gap-x-3 gap-y-4`, a `ring-1 border` ring (`type-3` on hover) with a 2px offset, and "N photos" `12-R type-2 tabular-nums` below. Chosen: `ring-2 type-0` and a 24px `type-0` check badge, bottom right, with a `surface-1` ring; the count turns `type-0`. In the nav, `FaceStack` is an `AvatarStack` of up to three 24px (`xs`) avatars. |
| Face scan | A circle up to 300px wide on `media-backdrop` (#111), holding the mirrored camera (or the selfie), with a `type-0` guide ring 8px outside it (an SVG stroke of 0.8 in a 100-unit viewBox, about 2.5px at full size): dashed while waiting, a single spinning arc while scanning, when a soft white band also sweeps down and back. Camera and camera-slash icons (32px, `static-white-80`) stand in while it starts or is blocked. Below: a `16-SB` instruction over a `13-R type-2` hint, then full-width `2xl` primary and ghost buttons, and a `12-R-P type-3` privacy line. |
| Face match | The selfie (96px) overlapped by the matched face (128px), both with a 4px `surface-1` ring, and a 32px `success` check badge. "We found you in N photos" `20-M`, a `13-R type-2` line, then "Yes, show my photos" (primary `2xl`), "Add other people" (outline `2xl`) and "That's not me" (ghost). |
| Search view header | **With people:** after "‹ All photos" and a hairline, one face chip per person (`Chip size="sm"` with the 24px `Avatar` and an `X` on the right; the whole chip removes that person), no photo count, a ghost `md` "Add faces" `Button` with `Plus` (icon only on phones) that opens Find people, and a ghost `md` "Clear all" only with 2+ people. **Words alone:** "‹ All photos" only. The words never show here (they're chips in the search field); "‹ All photos" leaves and empties the search. |
| Phone dock (`NavBar`) | Phones only. A `rounded-full` pill floating 12px above the bottom (plus the safe area) and 12px from each side: `surface-1-95` with `backdrop-blur-xl`, a `border`, `p-1.5`, `gap-0.5` and a soft shadow (`0 20px 50px -15px rgba(0,0,0,.3)`). Actions in order: Search (magnifier, bold in the Search view), Favourites, Hidden, Layout, Select, sharing the width equally. Each is a 56px-tall `rounded-full` button: a 24px icon over an `11-M` label, `type-2`, and `surface-2` with `type-0` when its view or sheet is open. Favourites and Hidden carry a count badge on the icon: an 18px `type-0` pill with `surface-0` 10px semibold `tabular-nums` text. The favourites heart fills `destructive` once there's a favourite. |
| Phone top bar | The client name `16-SB` over the photographer link takes the free width; on the right, the 40px Download icon, Account and a 40px primary Shop circle with the bag icon (no label). Collection tabs sit on their own 44px row below. |
| `BottomSheet` (`src/components/ui/Select.jsx`) | Sits at `z-[80]`, above every `Dialog` (`z-70` centred, `z-50` panels), so a select inside a dialog opens on top. For a phone list of options; a form or flow uses `Dialog`. `container` (an element) shows it inside that element instead (absolute, `z-10`, max 85% of its height, no page scroll lock): its stories use a 390 × 560 phone frame, so its Docs page renders inline. |
| `EditorPane` (`src/gallery/templates/editor/`) | Shared shell for the cover, footer and collection heading editors. 400px left pane on tablet/desktop (`inset-y-2 left-2 rounded-2xl`), bottom sheet on phones (`58svh`, collapses to a `64px` bar). Header: `16-SB` title (no subtitle), close and Preview/Edit pills in `surface-2` (the close pill and Done are hidden when an inline pane has no `onClose`). Underlined tabs (`13-M`, `type-2`, chosen `type-0`, 40px tall, 24px apart, left-aligned) sitting on the header's bottom border, with a 2px `type-0` underline under the chosen tab, like the gallery's collection nav. Then a scrolling body, and a footer with "Reset all" (ghost) and "Done" (primary); on phones they stack full width, 48px each, with Done on top. |
| `CoverEditor` / `FooterEditor` / `SectionEditor` | All use `EditorPane`. Cover tabs: Templates, Layout, Text, Photo. Footer tabs: Templates, Content, Socials, Style (the cover and footer Templates tabs start straight with the cards, with no intro line). Heading tabs: Templates, Text. Template cards: the Foundations `TemplateCard` (a scaled live render inside a `rounded-xl` ring frame, a `primary` ✓ badge while picked, name `13-M` underneath, no description). Cover cards are a 2-column grid (`gap-3`) of 4:3 frames. Heading cards are one column, stacked 16px apart, each a full-width 3:1 frame (about 120px tall in the 400px pane) with the heading rendered at 1280px, centred on `bg-background` and shrunk to fit if taller. Footer cards are one column at their true height. The cover editor never shows a control the current cover ignores: it hides it rather than disabling it (the button arrangement/size, which greys out at 50% while both buttons are off, is the one disabled state). |
| Cover editor controls (`src/gallery/templates/cover/controls.jsx`) | The Foundations `Section`, `Label` and `Swatches`, plus `Segmented` (a `Label` over the Foundations `Tabs variant="fill" size="sm"` as a radiogroup, with the chosen option's hint under it), `PositionGrid` (3×3 grid over a 16:9 mini cover), the Foundations `Switch` and `TextField` (a wrapper over `Field size="md"` with `limit`, `multiline` and a `labelAside` `Switch`: the `n/limit` counter turns amber, then `destructive`; an `error` replaces the hint and turns the border `destructive`; with the switch off the field fades to 60% and is disabled). Shared by both editors |
| Cover photo picker (Photo tab, inside the "Change photo" `Dialog`) | A dashed upload box (`rounded-xl`, `border-dashed`), an uploaded-photo row (80×56 thumbnail, name, trash icon button), collection chips and a 3-column grid of square thumbnails (`rounded-lg`, 6px gap) with "Show more" (secondary) every 36 |
| Gallery footer (`src/gallery/templates/footer/Footer.jsx`) | Six templates (Simple, Statement, Let's talk, Photo card, Grid, Wordmark), all on `border-t border-border`. Taglines `20-M` (`24-M` wide; `24-M`/`30-M` in Let's talk), column labels `11-SB` uppercase `type-3`, links `14-R` (`13-M` in single-line rows) `type-1` → `type-0` on hover, small print `12-R type-3`. Terms of use and Privacy policy sit in every template's small print, after the credit: `12-R type-3`, 16px apart, `type-0` and underlined on hover (beside the credit with 24px from a 36rem footer width, stacked under it below that). "Powered by Aftershoot" follows the legal links in the same style (`12-R type-3`, `type-0` and underlined on hover) in every template, unless it's switched off in the dashboard. Calls to action and social icons are outline `Button`s (`icon` size for socials); "Get in touch" uses `Eyebrow`. Photos are `rounded-2xl`; the Photo card's keeps its own aspect ratio, at most 560px tall (a portrait one narrows and right-aligns in its column). Layouts use container queries, so they follow the footer's width, not the window's. |
| Collection heading (`src/gallery/templates/set-header/SectionHeader.jsx`) | Five templates (Classic, Centered, Split, Numbered, Inline). Label `12-SB` uppercase `type-2`, title `type-0` in the chosen typeface (see Typography), note `16-R-P type-1` (max 60ch, keeps line breaks), fine rules `1px border`. Numbered's chapter number is Geist Mono light `type-3`, `14–22px`; Fine rules come with the template (only Centered has them); there's no switch for them. Padding above and below: Compact `16–28px`, Regular `20–64px`, Airy `32–120px`. Side margin `clamp(12px, 3cqw, 48px)` on every template, so the text and rules sit in from the photo edges (about 42px at 1440, 12px on phones). Both paddings are on an inner box, so they are measured against the heading's own width. A container, so it scales with its own width. The edit pencil is a 36px `surface-1` circle with an `input` border, on the side away from the text. |
| Heading editor controls | Templates tab opens with an untitled `Section` holding the "Different layout for each set" toggle row (`14-M type-0` label, `Switch` on the right, no hint; collection picker under it while on); the template cards start 20px under it. Text tab sections, divided by `border-b`: hint + collection picker (picker only while "Different layout for each set" is on) + the "Match the cover’s title" toggle row with a `12-R type-2` hint under the label, "Use the cover title’s font, weight, size and alignment"; Position (Text alignment, Title side, Space around); Label; Title; Note. Each piece is its `TextField`, then a 2-column row (12px gap) of Font family and Weight dropdowns with `13-M` labels, then a Text size `Segmented` (Small · Medium · Large). Dropdowns and the collection picker use the client `Select` (native select on tablet/desktop, a bottom sheet on phones) styled as a 40px `rounded-full` `bg-surface-2` `14-M` field with no visible border. `Segmented` / `Label` take an optional `info`: a 14px Phosphor `Info` in `type-2` after the label, with the text as `title` and `aria-label`. Controls the cover decides sit at 45% opacity and ignore clicks. |
| Template thumbnail (`FitThumb`, `src/gallery/templates/editor/`) | Renders at 1280px and scales to the card, `rounded-[10px] surface-2`, `inert`. Used by footer and heading template cards. |
| Social profiles (`SocialProfiles`, `src/gallery/templates/footer/SocialProfiles.jsx`) | The one social-links editor, used by the footer's Socials tab and Brand kit › Social links. One row per profile: a Foundations `Field` (`md`, 40px) with the 16px platform logo, a ghost `sm` trash `IconButton` as `trailing` and the resolved link as its `12-R` hint; rows 10px apart. Empty: a dashed `rounded-xl` box "No profiles yet. Add one below." Unused platforms are `secondary md` `Button`s with a plus and the platform logo. An optional `before` slot above the rows takes an `Alert size="sm"` saying where the list comes from. Storybook: Gallery editor › SocialProfiles. |
| `PortfolioHeader` | Sticky portfolio bar: back link (label hidden below `sm`), photographer name, section anchor links (`md` and up) and a small "Enquire" `mailto:` button |
| `Hero` (portfolio) | Greeting (`text-48-sb md:text-72-sb xl:text-96-sb`), disciplines in `20-M type-2`, bio in `16-R-P` at every width, CTAs, a 4:5 portrait (4:3 on `sm`–`md`), and a facts strip of `11-SB` labels over `14-M` values. "Availability" has a `success` dot. |
| `ProjectCard` | Portfolio gallery card: 4:5 cover, title `16-M`, "Genre · Location" `13-R type-2`, photo count `13-R type-3 tabular-nums`. On hover: bottom gradient, scrub progress bars and a white arrow disc. |
| `ProjectRow` | List-view row: 56px (72px from `md`) square thumbnail, title, genre, location, photo count and an arrow. Below `md` it shows the thumbnail, the title over a `13-R type-2` "Genre · Location" line, and the short year (’24); genre, location and photo count get their own columns from `md`. |
| `WorkGrid` | "Selected work" section: genre tabs, search, sort select, grid/list toggle, year group headings (`24-M` + count + hairline rule) |
| `Contact` | Footer CTA on `surface-1` with a top border. With a form (default): 5 / 7 columns from `lg` (48px gap), `36-SB` / `48-SB` heading, key–value rows (Email first, `mailto:`) and an outline "Browse galleries" on the left, the `LeadForm` in a `rounded-2xl border surface-0` card (20px, 32px from `md`) on the right. Without: 8 / 4 columns, `36-SB` / `60-SB` heading, email and "Browse galleries" buttons (full width below `sm`), and key–value rows |
| `SampleBanner` (`src/gallery/components/SampleBanner.jsx`, story *Gallery/SampleBanner*) | Top of the sample gallery on the tour (PRD G47). A sticky dark bar (`sticky top-0 z-[45]`, `bg-primary`, `text-type-inverse`, plus the top safe-area inset), content in the page's `max-w-[1800px]` with 16px side padding (32px from 768px). Left: the title, "A sample gallery, as your clients see it" (with `kind`, a built-in genre sample's word: "A sample wedding gallery, …"), in `14-SB` on phones and `16-SB` from 640px; from 640px a second line under it (2px gap) in `13-R` `text-static-white-60`: "Like this look? Start your own gallery with its cover, grid and footer, then add your photos." Both lines truncate if space runs out. From 640px: 64px tall (12px top and bottom padding), and on the right one `Button` `light` `xl` **Use this as a template**, `iconPosition="both"` with `Sparkle` on the left and `ArrowRight` on the right, `interaction="nudge"` (the arrow nudges on hover). To draw the eye it pulses twice once, 1.2s after the page opens (scale `1 → 1.06 → 1 → 1.06 → 1` over 1.4s, app curve); no pulse with reduced motion. Phones: 48px tall, the title only; the action is the Foundations `BottomCTA` (portalled to `<body>`): primary **Use this as a template**, `2xl` full width, with the same `Sparkle` + `ArrowRight` and `nudge`. The bottom bar and the phone dock never show together: the bar shows on the cover and once the footer is on screen, and slides away while the dock is up in the grid or while multi-selecting. It writes its height to `--gallery-sticky-top` on `<html>`; the gallery `NavBar` sticks at `top: var(--gallery-sticky-top, 0px)`, and the phone dock and toasts sit above the bottom bar (`--bottom-cta-h`). |

### Common patterns

- **Segmented control.** `Tabs variant="fill"`: equal options on a `surface-2` track; the chosen one sits on a sliding `surface-1` thumb with a soft shadow. Used for the editor settings (`Segmented`), QuickBuy's and the Builder's crop orientation, DownloadPane's Size and Single photos and FacePane's "Show photos with".
- **Radio cards.** `ChoiceCard` in a `ChoiceGroup`: SizePrompt, Payment, and on the dashboard New gallery's "Start with", Copy or move, the album page sizes (tiles) and the settings radios (`plain`). Don't build a card with a `Radio` inside by hand.
- **Checkbox rows and action cards.** `ChoiceCard control="checkbox"` (usually `variant="row"`) for a list of things to tick with a thumbnail or second line (DownloadPane sources, SizePrompt's checks); `control="action"` for a card that opens the next step (SignIn roles, Quick buy products). Don't hand-build a `role="checkbox"` row or a bordered button card.
- **Filter chips.** 32px pills that scroll sideways: `surface-2` with `type-1` text, and `type-0` with white text when chosen. Used for collections in the cover photo picker.
- **Photo picker.** The Foundations `PhotoTile` in a grid (3 across in the cover editor, 4 in the footer's card photo). The chosen one gets `ring-2 ring-edge-0 ring-offset-2` and a white check badge in the top-right corner. Don't hand-build a photo or template picker: use `PhotoTile` and `TemplateCard`.
- **Upload drop zone.** A full-width dashed box with an icon, a `13-M` action and a `12-R type-3` "or drop an image here". The border turns `type-0` while a file is dragged over it, and the icon becomes a spinner while the file is read. Errors appear below in `12-R destructive`.
- **Selected state.**
  - Pills: `ring-2 ring-edge-0 ring-offset-2`.
  - Tabs and toggles: `bg-surface-2 text-type-0`, with `aria-pressed` or `aria-selected` set.
- **Lightbox film strip.** A horizontal row of thumbnails below the photo at every breakpoint (56px tall on mobile, 80px from `md`), with an 8px gap, centred when it fits and scrolling sideways otherwise. Inactive thumbnails sit at 50% opacity (80% on hover). The current one is fully opaque with `ring-2 ring-static-white ring-offset-2 ring-offset-edge-0`. Keep padding inside the scroll container so the ring isn't clipped.
- **Underline tabs.** Text tabs with a 2px `type-0` underline that slides between tabs (`layoutId`). Inactive `type-2`, active `type-0`, counts in `type-3 tabular-nums`. Used for gallery collections and portfolio genres.
- **Toolbar inputs (portfolio).** Search and sort are 36px (`h-9`) pills with an `input` border on `surface-1`; the border turns `type-0` on focus. The grid/list toggle is a segmented control with icon buttons.
- **Key–value details.** An `11-SB` uppercase `type-3` label over a `14-M` `type-0` value, laid out in a 2- or 4-column grid. Used in the portfolio hero facts and on the gallery page.
- **Tile hover actions.** Shown on hover or focus only. Hidden on touch devices (`[@media(hover:none)]:hidden`); the lightbox is the touch path to the same actions.
- **Quality tones.** `good` uses success colours, `ok` is neutral, and `low` uses amber. Low resolution is a warning and never blocks the order.
- **Prices.** Format with `money()`, which drops the decimals for whole dollars. Strike-through compare-at prices use `type-3`, and savings use `success`.
- **Empty states.** Title in `20-M` or `30-M`, a one-line `type-2` explanation, and one or two calls to action. The portfolio's no-results state is smaller (`16-M` title, `14-R` hint, one "Clear filters" `secondary` `Button`, full width on phones).
- **Footer backgrounds.** White (`surface-1`, default for every template), Page (`surface-0`), Grey (`surface-2`) and Dark. Dark re-points these L1 variables to other L0 greys on the footer element only: `surface-0-90` `grey-900`, `surface-2` `grey-800`, `type-0` `grey-50`, `type-1` `grey-150`, `type-2` `grey-450`, `type-3` `grey-550`, `border` `grey-800`, `input` `grey-700`, `primary` `grey-50` / `primary-foreground` `grey-900`, `ring` `grey-50`. Because Tailwind's colours are `@theme inline`, every token class inside the footer picks them up.
- **Wordmark.** The studio name as an SVG `<text>` with `textLength`, so it fills the width exactly at any size. Medium weight, `-3` letter spacing; `border` colour for a faint mark, `type-0` for a solid one.
- **Match the cover.** Collection headings follow the cover's title style by default (full-bleed: Geist bold, the cover's alignment; composed: Geist light uppercase, centred or to one side). Prefer this default so the cover and grid read as one piece; custom type is the exception.
- **Footer columns.** Up to three titled columns (Gallery, Contact, Follow), each an `11-SB` uppercase label over a list with a 10px gap. Empty columns are dropped. On phones, two sit side by side and Contact takes the full row below. Long emails can break after the `@`.
- **Hidden is reversible and quiet.** Hiding never deletes or asks for confirmation; it toasts where to find the photo. Use an eye-slash icon to hide and an eye to unhide.
- **Dark floating bar.** Bulk actions sit in a `type-0` pill at the bottom of the screen, the one place the gallery inverts to dark. Keep it to one row: labels drop to icons below `md`. Toasts move up (`bottom-24`) while it shows, so they never cover it. On phones they stay at `bottom-24` all the time, above the dock.
- **Phone dock.** On phones the gallery's actions sit at the bottom in a light pill, within thumb reach, and the top bar keeps only the names and Shop. The dock and the selection tray never show together: selecting swaps one for the other.
- **Toasts.**
  - Gallery: `notify(message)` from `gallery/lib/actions.js`.
  - Builder: `ToastStack placement="top"` for its notices.
  - Both render the Foundations `Toast`.
- **Tooltips.** Every tooltip on both sides is the Foundations `Tooltip`; don't use the browser's `title` on a control. Give an icon-only control a name and `IconButton` shows it; on `Button`, `Tab`, `Chip` and `Menu` items pass `title`; on anything else put `<Tooltip>` inside it. The browser's `title` stays only on text cut off by `truncate` (emails, recipients, variant and product names), to show it whole. Nothing a phone user needs goes in a tooltip.

## Accessibility checklist

- [ ] Icon-only controls have an `aria-label`.
- [ ] Store screens give every control a 40px tap area on phones (see Phone tap areas under Spacing and layout). Hover-only controls (the Builder's photo Preview) are always visible on touch screens (`pointer-coarse:`).
- [ ] Toggles expose state with `aria-pressed`, `aria-expanded` or `aria-selected`.
- [ ] Focus is visible: buttons use a 2px `ring` outline with a 2px offset (`focus-visible:outline-ring outline-offset-2`) and fields use `focus:ring-4 ring-scrim-5`.
- [ ] Dialogs and side panels use the Foundations `Dialog` (Radix: focus trap, Esc, scroll lock); phone option lists use `BottomSheet`. No hand-built backdrops.
- [ ] The lightbox supports the arrow keys and Esc.
- [ ] Portfolio genre tabs are in `<nav aria-label="Genres">` with `aria-current` on the active tab; the view toggle is `role="group" aria-label="View"` with `aria-pressed`; search and sort have accessible labels.
- [ ] Portfolio photos use `alt=""` because they are decorative alongside the gallery title. Give them real alt text once captions exist.
- [ ] Film strip thumbnails are buttons with `aria-label="View <name>"`; the current one has `aria-current`, and the strip is a `<nav aria-label="Film strip">`.
- [ ] Cover editor tabs use `role="tablist"` / `role="tab"` with `aria-selected`; segmented controls and the position grid are `radiogroup`s; photo thumbnails and template cards use `aria-pressed`, and thumbnails are labelled "Use <name> as cover". The upload box is a real button, so the file picker works from the keyboard as well as by drag and drop.
- [ ] Template cards (`TemplateCard`, every editor) are the template render plus a full-size overlay `<button>` (`aria-label="<name> template"`, `aria-pressed`), so a preview's own links aren't nested inside a button. Template renders are `inert`.
- [ ] Social icon links have `aria-label` and `title`; the social inputs in the editor have visually hidden labels, and each remove button is labelled "Remove <platform>".
- [ ] Each collection heading is an `<h2>` with the section's `id`. Heading template cards are buttons with `aria-label="<name> template"` and `aria-pressed`; their thumbnails are `inert`. Font family, weight and collection dropdowns are labelled selects (`aria-label`); greyed-out controls (while Match cover is on) carry `aria-disabled`.
- [ ] Hide buttons (tile and lightbox) are labelled "Hide photo" / "Unhide photo" with `aria-pressed`. The Hidden nav button is labelled "Show hidden photos" / "Show all photos" with `aria-pressed`.
- [ ] Multi-select: the selection tray is a `role="toolbar"` labelled "Selected photos", the count is `aria-live="polite"`, every icon action has an `aria-label` and a `title`, "Add to" is a `Menu` (`aria-haspopup`, `role="menu"`), and each strip thumb's ✕ is labelled "Remove <name> from the selection". While selecting, each tile's button is labelled "Select <name>" with `aria-pressed`; the tile's check is labelled "Select / Deselect <name>" and taken out of the tab order while selecting. Esc leaves selection and ⌘/Ctrl+A selects all. The phone dock is a `<nav aria-label="Gallery actions">`; Favourites and Hidden are labelled with their counts ("Favourites, 3") and use `aria-pressed`, People and Layout use `aria-expanded` and `aria-haspopup="dialog"`. The set name field has `aria-label="Set name"`. Long press is the only touch path into selection that doesn't need the dock's Select button, so tablets rely on it.
- [ ] Links and buttons inside the footer's preview stage are disabled while editing, so tapping them can't navigate away from the editor.
- [ ] Text contrast: `type-2` and `type-3` are for secondary text only. Don't use `type-3` for anything essential.

## Backlog

- Get the proposed type tokens (display, `24-M`, paragraph, `16-M`) reviewed and added to Figma.
- Decide where `data-theme="dark"` is set in the app (gallery, Quick Buy, print store) and by whom (the photographer's design settings, the client's system setting, or both).
- Dark theme review: the store wordmark reads dim on a dark page, and the editor's background swatches (footer White / Page / Grey / Dark, gallery background) are painted from L1 surfaces, so they flip inside `data-theme="dark"`. Both are photographer-facing or brand assets, untouched for now.
- Replace `window.confirm` for "Delete set" with a designed confirmation dialog.
- Decide whether the heading typefaces (Fraunces, Cormorant Garamond, Geist Mono) and their sizes should become tokens, or stay a photographer-only branding choice. All four load on every gallery page today.
- Replace the gallery and footer Dark backgrounds' `DARK_TOKENS` (`src/gallery/lib/background.js`, an inline style that points L1 straight at L0 greys) with `data-theme="dark"`, once the components inside them are mapped.
