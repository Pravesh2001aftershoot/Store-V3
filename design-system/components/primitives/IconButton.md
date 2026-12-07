# IconButton

A round, icon-only button for close, back, edit, more and tile actions.

| | |
|---|---|
| Source | `src/components/ui/atoms.jsx` (`export const IconButton`) |
| Used in | `muted`: close / back in `CartDrawer`, `QuickBuy`, `FacePane`, `DownloadPane`, `SizePrompt`, `EditorPane`, the `Builder` close and the store `Layout` menu button (`lg`). `ghost`: back buttons in those panes, the NavBar Grid layout close (`sm`) and account button (`lg`), `CoverEditor` (step back, focal point, remove upload), `FooterEditor` remove profile, `QuickBuy` quantity steppers. `outline`: the collection heading pencil (`SectionHeader`); with `pressed`, the dashboard catalog's Quick buy toggle (`StoreTab`, `sm`). `photo`: tile actions in `Photo`. `dark`: the `Lightbox` header buttons and arrows, and the `SelectionBar` cancel. |
| Built on | `forwardRef`, `cn()` |

## Anatomy

1. **Container**: a `rounded-full` grid that centres its child.
2. **Icon**: a Phosphor icon passed as `children`, 15–16px (18px for ⋯).

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `variant` | `muted` · `ghost` · `outline` · `photo` · `dark` | `muted` | Colour treatment. |
| `size` | `sm` · `md` · `lg` | `md` | 32, 36 or 40px square. |
| `pressed` | boolean | | Makes it a toggle: sets `aria-pressed`, and when `true` fills it `primary` (`bg-primary text-primary-foreground`, no border or shadow) whatever the variant. Leave unset for a plain button. |
| `aria-label` | string | | **Required.** The button has no visible text. |
| `className` | string | | Merged last (positioning). |
| `...props` | | | `onClick`, `disabled`, `title`, `aria-pressed`. Renders `type="button"`. |

## Variants

| Variant | Background | Icon | Border / shadow | Hover | Use for |
|---|---|---|---|---|---|
| `muted` | `surface-2` (#f6f6f6) | `type-0` (#181818) | none | bg `#ececec` (hard-coded) | Close and back in pane and dialog headers |
| `ghost` | transparent | `type-2` (#71717a) | none | bg `surface-2`, icon `type-0` | Toolbars, nav rows, sheet close |
| `outline` | `surface-1` (#ffffff) | `type-1` (#474747) | 1px `input` (#e4e4e7), `0 1px 2px rgba(0,0,0,.06)` | bg `surface-2`, icon `type-0` | On a light surface that needs an edge (heading pencil) |
| `photo` | `surface-1/90` + `backdrop-blur` | `type-0` | none | bg `surface-1` | Over a photo (tile favourite, download, hide) |
| `dark` | transparent | white at 80% | none | bg white at 10%, icon white | On a dark surface (lightbox header and arrows, selection bar cancel) |

## Sizes

| Scale | Prop value | Size | Icon | Radius |
|---|---|---|---|---|
| XS | — | — | — | — |
| S | `sm` | 32 × 32px (`h-8 w-8`) | 15–16px | pill |
| M | `md` (default) | 36 × 36px (`h-9 w-9`) | 16px | pill |
| L | `lg` | 40 × 40px (`h-10 w-10`) | 16–18px | pill |

## States

| State | Trigger | What changes |
|---|---|---|
| Default | | As in Variants. |
| Hover | Pointer over | Background (and icon for `ghost` / `outline`) per Variants. |
| Focus-visible | Keyboard | 2px `ring` (#181818) with a 2px offset. |
| Pressed / toggled | `pressed` | `true`: filled `primary`, white icon (callers usually swap to a filled icon too). `false`: the variant's look. Passing `aria-pressed` yourself sets only the attribute, with no built-in look (the favourite heart). |
| Disabled | `disabled` | 40% opacity, no pointer events. |

## Spacing and layout

`grid place-items-center`, `shrink-0` so it never squeezes in a flex row. Position it with `className` (for example `absolute right-2 top-2` on a tile).

## Responsive behaviour

Same at every width. Icon buttons are exempt from the phone full-width rule (CLAUDE.md rule 1).

## Motion

| What moves | Property | Duration | Easing | Trigger |
|---|---|---|---|---|
| Container | colours | 150ms | CSS default (`transition`) | Hover, focus |

## Accessibility

- Native `<button type="button">`; Enter and Space work.
- Always pass `aria-label`; add `title` where a tooltip helps.
- Use `aria-pressed` for toggles (favourite, hide).

## Content

No visible text. Labels are verbs: "Close", "Back", "Edit the Golden Hour heading", "Hide photo".

## Usage

- **Do:** use `muted` `md` for pane close/back, `photo` `sm` on tiles, `ghost` in toolbars, `dark` `lg` on the lightbox and selection bar.
- **Don't:** use it for an action that needs a word to be understood; use `Button` with an icon and label instead.

## Known gaps

- `muted` hovers to the hard-coded `#ececec` (a `surface-3` token candidate), as the screens it was taken from do.
- Round buttons that aren't this pattern stay hand-written: the Builder's `bg-white/10` and white-shadow arrows and `bg-black/35` tile button, the `ProjectCard` and `PackageCard` arrow discs.
