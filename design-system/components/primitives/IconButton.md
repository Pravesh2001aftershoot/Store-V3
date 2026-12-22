# IconButton

A round, icon-only button for close, back, edit, more and tile actions.

| | |
|---|---|
| Source | `src/components/ui/IconButton.jsx` (`IconButton`, `ICON_BUTTON_VARIANTS`, `ICON_BUTTON_SIZES`), re-exported from `src/components/ui/index.jsx`. Shares the interaction library in `src/components/ui/interactions.jsx` with `Button`. |
| Used in | `muted`: close / back in `CartDrawer`, `QuickBuy`, `FacePane`, `DownloadPane`, `SizePrompt`, `EditorPane`, the `Builder` close and the store `Layout` menu button (`lg`). `ghost`: back buttons in those panes, the NavBar account button and, on tablet, its Layout, People and Download (`lg`, with `active` while open), the `Popover` ✕ (`sm`), `CoverEditor` (step back, focal point, remove upload), `FooterEditor` remove profile, `QuickBuy` quantity steppers. `outline`: the collection heading pencil (`SectionHeader`); with `pressed`, the dashboard catalog's Quick buy toggle (`StoreTab`, `sm`). `photo`: tile actions in `Photo`, the ✕ on each selected-photo thumb in the `Builder` bottom bar (`xs`), and Edit cover on a composed `Cover` on phones. `glass`: Edit cover on a photo `Cover` on phones. `outline` `lg` with `as="a"`: the footer's social links (`Footer`). `dark`: the `Lightbox` header buttons and arrows, and the `SelectionBar` cancel. `clear`: the photographer dashboard's toolbars and panels (`sm` 32px with 16px icons, `md` for the `Modal` ✕, `lg` 40px with 20px icons). In the dashboard, row ⋯ menu triggers are `ghost` `sm`, the photo tile's ⋮ is `dark` `sm`, and collection options are `muted` `lg`. |
| Built on | `forwardRef`, `cn()`, `IconSlot` |
| Story | Foundations/IconButton: Playground, Variants, Negative, Sizes, On a thumbnail (XS), Corners, Disabled, Interactions, Pressed, Active, Tokens. The `icon` control swaps to any Phosphor icon (preferred first, then A–Z) in every story; with `None`, each story shows its own sample icon (X in the Playground). Size and colour stay the button's. |

## Anatomy

1. **Container**: a grid that centres its child, round by default (`corner`).
2. **Icon**: a Phosphor icon passed as `icon` (swappable) or as `children`. The size binds it (14 / 16 / 16 / 20px), so callers don't pass an icon size.

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `variant` | `muted` · `ghost` · `clear` · `outline` · `photo` · `glass` · `dark` · `negative` · `negative-secondary` · `negative-outline` | `muted` | Colour treatment. |
| `size` | `xs` · `sm` · `md` · `lg` | `md` | 24, 32, 36 or 40px square; binds the icon to 14, 16, 16 or 20px. `xs` is only a corner badge on a small thumbnail. |
| `corner` | `pill` · `rounded` · `sharp` | `pill` | Round, the spec's 4px radius, or square corners. Match it to the `Button`s beside it. |
| `icon` | any Phosphor icon: component (`X`) or element (`<Heart weight="fill" />`) | | The icon, swappable. Takes the place of `children`. Size comes from the button size and colour from the variant, whatever the element was given. |
| `interaction` | `none` · `slide` · `nudge` · `lift` · `pop` · `rotate` · `wiggle` | `none` | The icon's hover and keyboard-focus motion, from the same library as `Button` (see Button.md › Interactions). `none` turns it off. |
| `as` | element or component | `'button'` | `as="a"` renders a link (footer social links). `type="button"` is set only on buttons. |
| `active` | boolean | `false` | Holds the variant's own pressed look (`--ui--{surface|text}-icon-{variant}-active`; `ghost` fills `surface-2`) with no ARIA: a trigger whose popover is open (the gallery `NavBar` account menu and, on tablet, its Layout, People and Download). Pass `aria-expanded`. Use `pressed` for an on/off toggle instead. |
| `pressed` | boolean | | Makes it a toggle: sets `aria-pressed`, and when `true` fills it `primary` (`bg-primary text-primary-foreground`, no border or shadow) whatever the variant. Leave unset for a plain button. |
| `label` | string | | Sets `aria-label` and shows as the button's `Tooltip`. Use it or pass `aria-label` yourself (that shows too): the button has no visible text, so one is **required**. `title` gives the tooltip shorter words than the name; `tooltip` is its side (`top`, default) or `false` for none. |
| `aria-label` | string | | Names the button when `label` isn't used. |
| `className` | string | | Merged last (positioning). |
| `...props` | | | `onClick`, `disabled`, `title`, `href`, `target`. |

## Variants

Every colour comes from the L1 icon button tokens (below).

| Variant | Background | Icon | Border / shadow | Hover / pressed | Use for |
|---|---|---|---|---|---|
| `muted` | #f6f6f6 | #181818 | none | #e4e4e7 | Close and back in pane and dialog headers |
| `ghost` | transparent | #71717a | none | bg #f6f6f6, icon #181818 | Toolbars, nav rows, sheet close |
| `clear` | transparent | #474747 (`type-1`) | none | bg #f6f6f6 (`surface-2`), icon #181818 (`type-0`) | Photographer dashboard: toolbars, panel headers, list rows (`size="sm"` 32px or `"lg"` 40px) |
| `outline` | white | #474747 | 0.5px (`--stroke`) #e4e4e7, `0 1px 2px rgba(0,0,0,.06)` | bg #f6f6f6, icon #181818 | On a light surface that needs an edge (heading pencil, footer social links) |
| `photo` | `grey-0-90` (white at 90%) + `backdrop-blur` | #181818 | none | white | Over a photo (tile favourite, download, hide); the composed cover's Edit cover on phones |
| `glass` | white at 10% + `backdrop-blur-md` | white | 0.5px white at 35% | white at 20% | Over a full photo: the photo cover's Edit cover on phones. Uses Button's `--ui--*-glass` tokens |
| `dark` | transparent | white at 80% | none | bg white at 10%, icon white | On a dark surface (lightbox header and arrows, selection bar cancel) |
| `negative` | #dc2626 (`destructive`) | #fafafa (`type-inverse`) | none | #ef4444 (`destructive-hover`) | The icon-only delete that confirms. Same colours as the `negative` Button |
| `negative-secondary` | #fef2f2 (`destructive-bg`) | #dc2626 (`type-error`) | none | #fee2e2 (`destructive-bg-hover`) | A quieter icon-only delete that opens a confirm. Same as the `negative-secondary` Button |
| `negative-outline` (tertiary) | white (`surface-1`) | #dc2626 (`type-error`) | 0.5px (`--stroke`) #dc2626 (`edge-error`), no shadow | bg #fef2f2 (`destructive-bg`) | A row's or card's delete beside outline controls. Same as the `negative-outline` Button |
| `pressed` (toggle on, any variant) | #181818 | #fafafa | none | same | Quick buy on a catalog's product |

Every variant: pressed (`:active`) keeps the hover colour; keyboard focus draws a 2px outline in the focus border token (#181818); disabled uses the shared disabled transparents: text and icons `grey-500-40` (`grey-0-40` on dark fills), dark fills `grey-600-40`, light fills and borders `grey-200-20`.

### Tokens (L1)

`--ui--{surface|text|border}-icon-{variant}[-{hover|active|focus|disabled}]` in `src/index.css`, for `muted`, `ghost`, `clear`, `outline`, `photo`, `dark`, `negative`, `negative-secondary`, `negative-tertiary` (the `negative-outline` variant) and `pressed`: 150 tokens, every one pointing at an L1 semantic token, the same ones the Button tokens use (for example `--ui--surface-icon-muted: var(--surface-2)`, `--ui--surface-icon-muted-hover: var(--surface-3)`). `muted` matches the `secondary` Button, `clear` the `clear` Button, and the three negative ones the Button's `negative`, `negative-secondary` and `negative-tertiary` (same L1 targets). Fills: `surface-1` / `-2` / `-3`, `static-white` / `-90` / `-10` (photo and dark), `primary` (pressed), `destructive` / `destructive-hover` and `destructive-bg` / `destructive-bg-hover` (negative). Icons: `type-0` / `-1` / `-2`, `static-white` / `-80` (dark), `type-inverse` (pressed and `negative`), `type-error` (negative secondary and tertiary). Borders: `edge-4` (outline), `edge-error` (negative tertiary), `edge-focus` for every focus outline. Same rules as Button: `-active` = `-hover`, `-focus` = default plus the outline, `-disabled` = `surface-disabled` / `type-disabled` on light fills and `surface-disabled-inverse` / `type-disabled-inverse` on dark ones, `edge-disabled` for the outline and negative tertiary borders. Storybook: Foundations/IconButton › Tokens (L1).

**Overrides.** A caller that sets a colour through `className` takes that property over in every state (`withoutOverridden()` in `src/components/ui/colourOverride.js`, shared with Button): the order screen keeps its ⋯ grey while the menu is open, and a few pane headers set the icon colour.

### Dark theme

Mapped to the dark theme: inside `data-theme="dark"` its tokens resolve against the dark L1 values (DesignSystem.md › L1 · Dark). In dark, `muted` is `surface-2` (`grey-850`), `ghost` / `clear` hover `surface-2`, `outline` `surface-1` with an `edge-4` (`grey-800`) edge, `pressed` a light `primary` (`grey-50`) with dark icons. Dark-only choices (component → L1): `photo` icons `static-black` (it sits on `static-white` in any theme); `dark` disabled icons `static-white-35`; `negative` icons `on-color`; `negative` and `pressed` disabled `surface-disabled` / `type-disabled`. Storybook: every story has the **Theme** control.

## Sizes

| Scale | Prop value | Size | Icon | Radius |
|---|---|---|---|---|
| XS | `xs` | 24 × 24px (`h-6 w-6`) | 14px | round (`pill`), 4px (`rounded`) or 0 (`sharp`). Only as a corner badge on a small thumbnail (the Builder's selected-photo ✕, `photo`): it's under the 40px phone tap size |
| S | `sm` | 32 × 32px (`h-8 w-8`) | 16px | round (`pill`), 4px (`rounded`) or 0 (`sharp`) |
| M | `md` (default) | 36 × 36px (`h-9 w-9`) | 16px | round (`pill`), 4px (`rounded`) or 0 (`sharp`) |
| L | `lg` | 40 × 40px (`h-10 w-10`) | 20px | round (`pill`), 4px (`rounded`) or 0 (`sharp`) |

## States

| State | Trigger | What changes |
|---|---|---|
| Default | | As in Variants. |
| Hover | Pointer over | Background (and icon for `ghost` / `outline`) per Variants. |
| Menu open | `aria-expanded="true"` (it is a `Menu`'s `trigger`) | Keeps the variant's `-active` colours while the menu is open. |
| Focus-visible | Keyboard | A 2px outline in `--ui--border-icon-{variant}-focus` (#181818) with a 2px offset, like `Button`. Plays the icon interaction. |
| Pressed / toggled | `pressed` | `true`: filled `primary`, white icon (callers usually swap to a filled icon too). `false`: the variant's look. Passing `aria-pressed` yourself sets only the attribute, with no built-in look (the favourite heart). |
| Disabled | `disabled` | The `-disabled` tokens (shared disabled greys: `grey-500-40` text, `grey-600-40` / `grey-200-20` fills), no pointer events. |

## Spacing and layout

`grid place-items-center`, `shrink-0` so it never squeezes in a flex row. Position it with `className` (for example `absolute right-2 top-2` on a tile).

## Responsive behaviour

Same at every width. Icon buttons are exempt from the phone full-width rule (CLAUDE.md rule 1).

## Motion

| What moves | Property | Duration | Easing | Trigger |
|---|---|---|---|---|
| Container | background, border, icon colour | 300ms | `[0.22, 1, 0.36, 1]` | Hover, press, focus |
| Icon | per `interaction` | 300ms (wiggle 500ms) | `[0.22, 1, 0.36, 1]` | Hover, keyboard focus; off with reduced motion |

## Accessibility

- Native `<button type="button">`; Enter and Space work.
- Always name it (`label` or `aria-label`); the name shows as a `Tooltip` on hover and keyboard focus.
- Use `aria-pressed` for toggles (favourite, hide).

## Content

No visible text. Labels are verbs: "Close", "Back", "Edit the Golden Hour heading", "Hide photo".

## Usage

- **Do:** pass the icon through `icon`, and pick an `interaction` only where motion helps (Pop on a heart, Rotate on a plus).
- **Do:** use `muted` `md` for pane close/back, `photo` `sm` on tiles, `glass` over a full cover photo, `ghost` in toolbars, `clear` (`sm` / `lg`) in the dashboard, `dark` `lg` on the lightbox and selection bar.
- **Don't:** use it for an action that needs a word to be understood; use `Button` with an icon and label instead.

## Known gaps

- Most callers still pass the icon as `children`; it's sized by the button either way, but `icon` is the swappable form to use for new code.
- Round buttons that aren't this pattern stay hand-written: the Builder's `bg-white/10` and white-shadow arrows and `bg-black/35` tile button, the `ProjectCard` and `PackageCard` arrow discs.
