# Button

The pill-shaped action button used across the store, gallery, portfolio, website and the photographer dashboard. Its dimensions follow the Confluence spec "Button: Specifications, States, and Change Log" and the Figma "Button - Suggested" set: sizes, padding, icon sizes, gap and type. Its colours and states are our own for now: a near-black primary (`#181818`, not Blue 600), the original hover fills, a 0.98 press, 40% opacity when disabled and the near-black focus ring. The shape is a pill by default; `corner` switches to the spec's 4px radius (`rounded`) or square corners (`sharp`).

| | |
|---|---|
| Source | `src/components/ui/Button.jsx` (`Button`, `buttonVariants`, `BUTTON_VARIANTS`, `BUTTON_SIZES`), re-exported from `src/components/ui/index.jsx` |
| Shares | `src/components/ui/interactions.jsx` (icon interaction library, `IconSlot`, `renderIcon`) with `IconButton`; `src/components/ui/icons.js` (`PREFERRED_ICONS` for the icon swap) |
| Used in | About 100 places: `Home`, `Product`, `Cart`, `Checkout`, `Payment`, `Builder`, `CartDrawer`, `OrderSummary`, `QuickBuy`, `SizePrompt`, `DownloadPane`, `FacePane`, `SignIn`, `EditorPane`, `Cover`, `Composed`, `Footer`, portfolio `Hero` / `Contact` / `PortfolioHeader`, `WebsitePage`, `Menu`, and the dashboard's gallery, store, albums, contacts and account screens |
| Built on | `class-variance-authority` (`cva`), `forwardRef`, Phosphor icons, `Spinner`, `CountBadge`, framer-motion (the count pop), merged with `cn()` |
| Story | Foundations/Button: Playground, Variants, Sizes, Corners, Interactions, States, Negative, Loading and done, Both slots, Slots only (text off), Long label, Full width, Phone. Controls: **Icon position** (`none` / `left` / `right` / `both`), **Right icon** (shown at `both`), **Count** and **Count max**, **Show text**, then, once the icon is on, **icon**: any of the ~1,500 Phosphor icons (`ALL_ICONS` / `ICON_NAMES` in `icons.js`, the preferred ones first), starting at Plus. Every story uses that icon; with the icon off, each story shows its own sample icon. |

## Anatomy

1. **Container**: an inline-flex box with the `corner` style (pill by default), content centred, 4px gap (`gap-1`), `max-w-full`.
2. **Left slot** (optional): an icon (`iconPosition` `left` or `both`), swappable (`icon`, Plus by default). Its box, size and colour come from the button.
3. **Label**: the `children`, one line, truncated with an ellipsis (`min-w-0 truncate`). `showText={false}` turns it off, leaving only the left and right slots.
4. **Right slot** (optional): an icon (`iconPosition` `right`, or `both` with `iconRight`), or a number badge (`count`, a `CountBadge`). The badge takes the right icon's place. Left and right slots can both be on: icon + icon, or icon + count.
5. **Status icon** (optional, `status`): a spinner or a check takes the left icon's place (on the left when the icon is off; on the right only when a right icon is the sole icon). A count stays put.

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `variant` | `default` · `secondary` · `outline` · `ghost` · `negative` · `negative-secondary` · `negative-outline` · `light` · `glass` · `link` | `default` | Colour treatment, see Variants. |
| `size` | `xs` · `sm` · `md` · `lg` · `xl` · `2xl` | `md` | Height, padding, type token and icon size, see Sizes. |
| `corner` | `pill` · `rounded` · `sharp` | `pill` | Corner style, see Corners. |
| `iconPosition` | `none` · `left` · `right` · `both` | `left` when `icon` is passed, otherwise `none` | Turns the icon on, on the left, the right or both sides, or off. Figma's Icon = Text only / Left / Right. At `both`, `icon` is the left one and `iconRight` the right one. |
| `icon` | any Phosphor icon: a component (`Plus`) or an element (`<Check weight="bold" />`) | `Plus` once a position is on | The icon swap. Size and colour always come from the button: the size binds the box (12 / 16 / 20px) and the icon uses the text colour (`currentColor`), whatever `size` or `color` the element was given. `weight` is kept. |
| `iconRight` | any Phosphor icon | `ArrowRight` | The right slot's icon at `iconPosition="both"`. Sized and coloured like `icon`. Ignored when `count` is set. |
| `count` | number | | A `CountBadge` in the right slot, after the label, in place of a right icon. `0` still shows; leave it `undefined` (or `false`) to hide it. Size follows the button (16px tall `xs`–`xl`, 18px at `2xl`); tone follows the variant: `inverse` on `default` (the opposite of `primary`, so it flips with the theme), `light` on `negative` and `glass`, `dark` on the rest. The badge is `aria-hidden`, so put the number in the button's name (`aria-label="Cart, 3 items"`). |
| `countMax` | number | `99` | Above it the badge reads "99+". The store's cart button passes `999`. |
| `showText` | boolean | `true` | `false` hides the label and leaves only the left and right slots: icon + icon (`iconPosition="both"`), icon + count, or one icon. If no slot is on, the left icon comes on (Plus unless `icon` says otherwise). Padding is the `both` padding on each side (see Sizes). A string `children` becomes the `aria-label` unless one is passed; pass `aria-label` yourself when `children` isn't a string. Status icons still swap in. |
| `interaction` | `none` · `slide` · `nudge` · `lift` · `pop` · `rotate` · `wiggle` | `none` | The icons' hover motion from the interaction library. `none` turns it off. Works on every variant, `link` included. |
| `status` | `loading` · `done` | | `loading`: a spinner replaces the icon, `aria-busy`, clicks and key presses do nothing, the variant keeps its colours. `done`: a check replaces the icon. The caller changes the label ("Connecting…", "Downloaded"). |
| `active` | boolean | `false` | Holds the variant's pressed look (`--ui--{surface|text}-{variant}-active`; a `ghost` fills `surface-2` with `type-0` text) while true: a toolbar toggle that's on, or a trigger whose `Popover` is open (the gallery `NavBar`'s Layout, People, Hidden, Favourites and Download). Sets no ARIA: pass `aria-pressed` or `aria-expanded`. Storybook: Foundations/Button › Active. |
| `underline` | `hover` · `always` | `hover` | `link` only. `hover` underlines on hover; `always` keeps the underline at rest, for a link that has to read as one without hovering: the gallery names in the dashboard's Galleries table. Ignored by other variants. Storybook: Foundations/Button › Link underline. |
| `as` | element or component | `'button'` | `as={Link}` or `as="a"` renders a link with the same styling. Links get `aria-disabled` instead of `disabled`. |
| `disabled` | boolean | | Disabled colours per variant, no pointer events. |
| `className` | string | | Merged last with `cn()`. Layout only (`w-full`, `max-sm:w-full`, `flex-1`, margins). |
| `ref`, `...props` | | | Forwarded (`onClick`, `type`, `to`, `href`, `aria-*`). |

Icon sizes are not a prop: the size binds them (`[&_svg]:size-*`), including any icon left inside `children`.

## Variants

Spec names in brackets. Every colour comes from the L1 button tokens (below); the values are ours, not the spec's state colours (see the intro).

| Variant | Default | Hover / pressed | Use for |
|---|---|---|---|
| `default` (Primary) | #181818 fill, #fafafa text, flat (no shadow) | #303030 (grey-800) | The one main action on a screen: Add to cart, Checkout, Download, Done |
| `secondary` (Secondary) | #f6f6f6 fill, #181818 text | #e4e4e7 (grey-150) | Quiet filled actions: Show more, Next step, Move to |
| `outline` (Tertiary) | white fill, 0.5px (`--stroke`) #e4e4e7 border, #181818 text | #f6f6f6 | Secondary actions next to a primary: View cart, Sign out, Export CSV |
| `ghost` (Clear) | transparent, #474747 text | #f6f6f6 fill, #181818 text | Tertiary actions: Cancel, Reset, Back, Remove |
| `negative` (Negative) | #dc2626 fill, #fafafa text (`type-inverse`) | #ef4444 | The destructive action that confirms: Delete in a confirm dialog, Discard changes |
| `negative-secondary` (Negative secondary) | #fef2f2 fill (`destructive-bg`), #dc2626 text (`type-error`) | #fee2e2 (`destructive-bg-hover`) | A quieter destructive action that opens the confirm: Delete gallery in a settings pane, Remove from cart |
| `negative-outline` (Negative tertiary) | white fill (`surface-1`), 0.5px (`--stroke`) #dc2626 border (`edge-error`), #dc2626 text | #fef2f2 (`destructive-bg`) | A destructive action that isn't the confirm: Delete gallery (Gallery info pane, Gallery settings), Delete spread (album designer), Remove on a Cart page line |
| `light` (ours) | white fill, #181818 text | `grey-0-90` (white at 90%) | Buttons on a photo or a dark surface; the composed cover's Edit cover and Print store |
| `glass` (ours) | white at 10% with `backdrop-blur-md`, 0.5px (`--stroke`) white-at-35% border, white text | white at 20% | Buttons over a full photo, where a solid pill would cover too much of it: the photo cover's Edit cover and Print store |
| `link` (Text / hyperlink) | no fill, no height or padding, #181818 text (underlined at rest with `underline="always"`) | underline, 4px offset | Inline actions: Select all, Clear selection, Learn more |

Every variant: pressed keeps the hover colour and scales to 0.98; keyboard focus draws a 2px outline in the variant's focus border token (#181818); disabled uses the shared disabled transparents: text and icons `type-disabled` (`type-disabled-inverse` on dark fills), dark fills `surface-disabled-inverse`, light fills `surface-disabled`, borders `edge-disabled`, with no pointer events.

### Tokens (L1)

Each variant reads its own L1 tokens in `src/index.css`, named by the spec's variant: `--ui--{surface|text|border}-{variant}[-{state}]`.

| Code variant | Token variant | States |
|---|---|---|
| `default` | `primary` | default, `-hover`, `-active`, `-focus`, `-disabled` for each of `surface`, `text` and `border` |
| `secondary` | `secondary` | same |
| `outline` | `tertiary` | same; the only variant whose `border` tokens are a visible edge, 0.5px (`--stroke`) |
| `ghost` | `clear` | same |
| `negative` | `negative` | same |
| `negative-secondary` | `negative-secondary` | same |
| `negative-outline` | `negative-tertiary` | same; a visible red edge, 0.5px (`--stroke`) |
| `light` | `light` | same |
| `glass` | `glass` | same; its border tokens are a visible edge too (`static-white-35`) |
| `link` | `link` | same |

- Surface tokens point at L1 surface tokens (for example `--ui--surface-primary: var(--primary)`, `--ui--surface-secondary-hover: var(--surface-3)`): `surface-1` / `-2` / `-3`, `primary` / `primary-hover`, `destructive` / `destructive-hover`, `destructive-bg` / `destructive-bg-hover` (negative secondary; negative tertiary's hover), `static-white` / `static-white-90` for light, and `surface-disabled` / `surface-disabled-inverse` for disabled. No Button token points at an L0 primitive.
- Text tokens point at the L1 type tokens: `type-0` for secondary, tertiary, light, link and clear's hover/active (`--ui--text-secondary: var(--type-0)`), `type-1` for clear's default and focus, `type-inverse` for primary and negative, `type-error` for negative secondary and negative tertiary, and `type-disabled` / `type-disabled-inverse` for every `-disabled` text. The tokens are declared on `:root`, `[data-surface-area]` and `[data-theme]`, so they resolve again inside a scope that re-points `type-*` (a Dark gallery area or footer) and inside the dark theme.
- Border tokens point at the L1 edge tokens: `edge-4` for tertiary default, hover and active (`--ui--border-tertiary: var(--edge-4)`), `edge-error` for negative tertiary default, hover and active, `edge-focus` for every `-focus`, `edge-disabled` for tertiary and negative tertiary disabled. Other borders are `transparent`.
- `-active` (pressed) equals `-hover`; `-focus` equals the default, and `--ui--border-{variant}-focus` is the focus outline colour (`edge-focus`, grey-900).
- `-disabled` uses the disabled tokens: text and icons `type-disabled` (`type-disabled-inverse` on dark fills), dark fills `surface-disabled-inverse`, light fills `surface-disabled`, borders `edge-disabled`.
- Borders of variants without an edge are `transparent`.
- Storybook: Foundations/Button › Tokens (L1) shows every token with a live swatch; with Theme set to dark it shows the dark targets.

### Dark theme

Button is mapped to the dark theme: inside `data-theme="dark"` its tokens resolve against the dark L1 values (DesignSystem.md › L1 · Dark). These tokens point at a different L1 token in dark (the dark mapping block in `src/index.css`), still never at L0:

| Token | Light → | Dark → |
|---|---|---|
| `--ui--surface-primary-disabled` / `--ui--text-primary-disabled` | `surface-disabled-inverse` / `type-disabled-inverse` | `surface-disabled` / `type-disabled` |
| `--ui--text-negative` (+ `-hover`, `-active`, `-focus`) | `type-inverse` | `on-color` |
| `--ui--surface-negative-disabled` / `--ui--text-negative-disabled` | `surface-disabled-inverse` / `type-disabled-inverse` | `surface-disabled` / `type-disabled` |
| `--ui--text-light` (+ `-hover`, `-active`, `-focus`) | `type-0` | `static-black` |

So in dark: primary is a `grey-50` pill with `grey-900` text (hover `grey-200`), secondary `grey-850` (hover `grey-800`), tertiary `grey-900` with a `grey-800` edge, clear's hover `grey-850`, negative stays `red-600` with light text, negative secondary `red-950` with `red-400` text, focus outlines `grey-50`. Disabled buttons use `grey-0-10` fills and `grey-0-35` text. The `count` badge follows too (CountBadge is mapped): on primary it's a `grey-900` badge with `grey-50` text, on secondary, tertiary and clear a `grey-50` one with `grey-900` text, on negative and glass white.

Storybook: every Button story has a **Theme** control (light / dark), and Foundations/Button › Light and dark theme shows every variant, enabled and disabled, side by side.

**Overrides.** A caller that sets a colour through `className` (a `bg-`, text-colour or `border-` colour class, in any state) takes that property over in every state: Button drops its token classes for it (`variantClasses()` in `Button.jsx`). The cover's on-photo outline button and the dashboard's red-text Delete buttons rely on this. Prefer a variant over an override.

## Sizes

From the Figma set. Padding is tighter on the icon's side.

| Scale | Prop | Height | Type | Icon | Padding: text only | With left icon | With right icon or count | With both slots |
|---|---|---|---|---|---|---|---|---|
| XS | `xs` | 24px | `11-M` (11/12) | 12px | 8 / 8 | 6 / 8 | 8 / 6 | 6 / 6 |
| S | `sm` | 28px | `12-M` (12/16) | 16px | 12 / 12 | 8 / 12 | 12 / 8 | 8 / 8 |
| M | `md` (default) | 32px | `12-M` (12/16) | 16px | 12 / 12 | 8 / 12 | 12 / 8 | 8 / 8 |
| L | `lg` | 36px | `14-M` (14/20) | 16px | 16 / 16 | 12 / 16 | 16 / 12 | 12 / 12 |
| XL | `xl` | 40px | `14-M` (14/20) | 16px | 20 / 20 | 16 / 20 | 20 / 16 | 16 / 16 |
| 2XL (ours) | `2xl` | 48px | `16-M` (16/20) | 20px | 24 / 24 | 16 / 24 | 24 / 16 | 16 / 16 |

The count badge is 16px tall (`CountBadge` `sm`) from XS to XL and 18px (`md`) at 2XL.

With the text off (`showText={false}`), every slot combination uses the "With both slots" padding on each side (6 / 6 at XS, 8 / 8 at S–M, 12 / 12 at L, 16 / 16 at XL and 2XL), with the 4px gap between the two slots.

`2xl` isn't in the spec. It's the 48px touch size our phone CTAs, panes, sign-in and checkout use. There are no icon-only sizes: use `IconButton`.

## Corners

`corner` sets the shape. The radius doesn't change anything else (height, padding, states, focus ring, which follows the shape).

| Corner | XS 24 | S 28 | M 32 | L 36 | XL 40 | 2XL 48 | Notes |
|---|---|---|---|---|---|---|---|
| `pill` (default) | full | full | full | full | full | full | `rounded-full`. What every screen uses today. |
| `rounded` | 4px | 4px | 4px | 4px | 4px | 6px | The spec's Corner Radius (Figma: 4px at every size, XS–XL). 2XL isn't in the spec; 6px keeps it in proportion, as 4px reads almost square at 48px. The same rule (4px, 6px from 44px) applies to every control's `corner`, from `src/components/ui/corners.js`. |
| `sharp` | 0 | 0 | 0 | 0 | 0 | 0 | `rounded-none`: square corners. |

Existing screens kept their heights: what was `sm` (32) is now `md`, `md` (40) is `xl`, `lg` (48) is `2xl`. The cover's saved `ctaSize` (`md` / `lg`) maps through `CTA_BUTTON_SIZE` in `src/gallery/templates/cover/config.js`.

## Interactions

From the library in `src/components/ui/interactions.jsx` (shared with `IconButton`). Each one plays on hover and keyboard focus (`group-hover`, `group-focus-visible`), 300ms on the app curve `[0.22, 1, 0.36, 1]`. Disabled buttons don't play them (no pointer events), and `prefers-reduced-motion` turns them all off.

| Name | Motion | Suits |
|---|---|---|
| `none` | Off | Anything |
| `slide` | The icon slides out (right icon to the right, left icon to the left) while a copy slides in behind it, inside an `overflow-hidden` box | Arrows: Continue, Checkout, View work, Shop all |
| `nudge` | Moves 2px towards its side | External link, caret, chevrons |
| `lift` | Rises 2px | Upload, send, download |
| `pop` | Grows to 115% | Heart, sparkle, check |
| `rotate` | Turns 90° | Plus, settings, reset |
| `wiggle` | A 0.5s shake (`animate-wiggle`, keyframes in `src/index.css`), once per hover | Bell, trash |

`SUGGESTED_INTERACTION` in `icons.js` pairs each preferred icon with its interaction.

## States

| State | Trigger | What changes |
|---|---|---|
| Default | | As in Variants. |
| Hover | Pointer over | Fill (and `ghost` text) per Variants, plus the icon interaction. |
| Focus-visible | Keyboard focus | A 2px outline in `--ui--border-{variant}-focus` (#181818) with a 2px offset. Surface and text use the `-focus` tokens (the default colours). No change for mouse clicks. |
| Pressed | `:active` | The `-active` tokens (the hover colours) and a 0.98 scale (off with reduced motion). |
| Disabled | `disabled` (`aria-disabled` on links) | The `-disabled` tokens (shared disabled greys: `grey-500-40` text, `grey-600-40` / `grey-200-20` fills), no pointer events. |
| Loading | `status="loading"` | Spinner (`Spinner tone="current"`, 12px at XS, 16px from S up) in the icon's place, `aria-busy`, no clicks. Colours unchanged. |
| Done | `status="done"` | A check in the icon's place. |

## Spacing and layout

- Inline by default (`inline-flex`, `max-w-full`). Add `w-full` for full width: height, states and spacing don't change, content stays centred.
- 4px between each slot (icon or count) and the label.
- Labels never wrap. A label longer than the space truncates with an ellipsis.
- `select-none`, so a double click doesn't select the label.

## Responsive behaviour

| Width | Behaviour |
|---|---|
| Phone (< 640) | Primary and secondary buttons go full width (`max-sm:w-full`), and stacked pairs put the primary on top (`max-sm:flex-col-reverse`), per CLAUDE.md. A screen's primary action sits in a bottom fixed bar, usually at `2xl`. The caller adds these classes. |
| Tablet / desktop | Auto width, laid out by the caller. |

## Motion

| What moves | Property | Duration | Easing | Trigger |
|---|---|---|---|---|
| Container | background, text colour | 300ms | `[0.22, 1, 0.36, 1]` | Hover, press, focus |
| Container | scale to 0.98 | 300ms | `[0.22, 1, 0.36, 1]` | Press |
| Icon | per interaction | 300ms (wiggle 500ms) | `[0.22, 1, 0.36, 1]` | Hover, keyboard focus |
| Count badge | scale 0.6 → 1 (framer-motion) | 300ms | `[0.22, 1, 0.36, 1]` | `count` changes (not on first render; off with reduced motion) |

## Accessibility

- `title` shows as a `Tooltip` above the button (not the browser's own). A disabled button shows none.
- Native `<button>` by default, so Enter and Space work. Pass `type="button"` inside forms unless it submits.
- Icons are `aria-hidden`; the label carries the name. With `showText={false}` the string label moves to `aria-label`, so the name stays.
- Focus edge uses `focus-visible`, so it shows for the keyboard and not for clicks.
- Loading sets `aria-busy`; the spinner has `role="status"`.
- With `as={Link}` or `as="a"`, it's a link: use it for navigation, not actions.

## Content

- Short, verb first, sentence case: "Add to cart", "Upload photos", "Save changes".
- 1–3 words; 24 characters at most, including on full-width buttons.
- One line. Longer text truncates.
- An icon only when it reinforces the action, on the left by default. Arrows go on the right.

## Usage

- **Do:** use one `default` button per area; pair it with `outline` or `ghost`.
- **Do:** use the negative variants for destructive actions instead of colouring an outline or ghost red with `className`: `negative` for the confirming action, `negative-secondary` or `negative-outline` for the action that opens the confirm.
- **Do:** use `2xl` for phone CTAs and full-width actions in panes and checkout; `xl` in footers and page headers; `md` inside cards and dense rows; `xs` / `sm` in tight toolbars.
- **Do:** pass the icon through `icon` (+ `iconPosition="right"` for arrows, external links and carets), not as children, so the padding adjusts. For a left icon and a right one (an arrow or caret), use `iconPosition="both"` with `icon` and `iconRight`; for a left icon and a number, use `icon` with `count`. Don't put a second icon or a `CountBadge` in `children`.
- **Don't:** set heights, type, colours or radius with `className`. Add a variant or size instead.
- **Don't:** use `Button` for a single icon on its own. Use `IconButton`. `showText={false}` is for two-slot buttons that lose their label (icon + caret, icon + count), or a button that hides its label at some widths and keeps the same component: the store header's cart button (`CartButton` in `src/components/Layout.jsx`) passes `showText={!phone}`.
- **Don't:** use `light` on light surfaces; it disappears.

## Known gaps

- A few callers still restyle with `className` (`Cover` secondary CTA on photos, `Builder` photo-preview Select, `h-13` / `h-14` checkout CTAs, `max-sm:h-10` / `max-sm:h-12` dashboard buttons). They should move to variants (an on-photo outline) or sizes.
- No inverse variants for dark surfaces beyond `light` and `glass`.
- **Don't:** use `glass` on a plain light surface; white text on it can't be read.
