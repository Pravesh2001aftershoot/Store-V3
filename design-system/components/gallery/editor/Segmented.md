# Segmented

A labelled single choice for editor settings: the Foundations `Tabs variant="fill" size="sm"` as a radiogroup, with a `Label` above it and the chosen option's hint below. The track, thumb, sizes, states and tokens are the Tabs fill variant's (see [Tabs](../../primitives/Tabs.md)).

| | |
|---|---|
| Source | `src/gallery/templates/cover/controls.jsx` (`export function Segmented`) |
| Used in | Client side: `CoverEditor` (13), `SectionEditor` (6), `FooterEditor` (1). Dashboard also imports it: `SettingsStep`, `GridEditor`, `WebsiteEditor`, `ShareStep`, `AlbumDesigner`, `PreviewFrame` (device toggle with icons), `EditorScreen`, `CatalogsPage`, `StoreTab`, `StorePageScreen`, `PackageEditor` |
| Built on | `Tabs` (`variant="fill"`, `size="sm"`, `role="radiogroup"`), `Label` |

## Anatomy

1. **Label** (optional): a `Label`, with an optional ⓘ.
2. **Track**: a `rounded-full` `surface-2` grid, one equal column per option.
3. **Option**: a 32px pill button showing the label (or an icon).
4. **Selected pill**: a `surface-1` pill with a soft shadow behind the chosen option; it slides between options.
5. **Hint** (optional): the chosen option's `hint` in `12-R` `type-3` under the track.

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `label` | string | | Renders a `Label` above and names the `radiogroup`. |
| `info` | string | | Passed to `Label` as its ⓘ text. |
| `options` | `[{ id, label, icon?, hint? }]` | | The choices. `icon` (a Phosphor component) replaces the text with a 16px icon and moves `label` to `aria-label`. `hint` becomes the option's `title` and, when chosen, the line under the track. |
| `value` | any | | The chosen `id`. |
| `onChange` | `(id) => void` | | Called with the clicked option's `id`. |

## Variants

| Variant | Background | Text / icon | Border | Shadow | Use for |
|---|---|---|---|---|---|
| Text | Track `surface-2` (#f6f6f6); selected pill `surface-1` (#ffffff) | `type-2` (#71717a); selected `type-0` (#181818) | none | Selected pill `0 1px 2px rgba(0,0,0,.08)` | Every editor setting |
| Icon | Same | 16px icon, same colours | none | Same | Dashboard `PreviewFrame` device toggle |
| With hint | Same | Hint `type-3` (#919191) | none | Same | Cover margins (shows "16px" … "120px"), cover photo Shape ("Follows the photo — this one is landscape") |

## Sizes

One size.

| Scale | Prop value | Height | Padding (x / y) | Gap | Type token | Icon | Radius |
|---|---|---|---|---|---|---|---|
| S | — (fixed `Tabs size="sm"`) | Option 32px (`h-8`); track 40px (4px padding top and bottom) | Track 4px (`p-1`); option 8px x (`px-2`) | 4px between options (`gap-1`) | `12-M` (12/16, 500) | 16px | `rounded-full` |

Columns follow the option count (`repeat(n, minmax(0, 1fr))`), so every option has the same width.

## States

| State | Trigger | Background | Text / icon | Border / ring | Other |
|---|---|---|---|---|---|
| Default | | Transparent on the `surface-2` track | `type-2` | none | |
| Hover | Pointer over | | `type-0` | none | `transition` (CSS default 150ms) |
| Selected | `value === o.id` | `surface-1` pill, `0 1px 2px rgba(0,0,0,.08)` | `type-0` | none | `aria-checked="true"`; the chosen option's `hint` shows below |
| Focus-visible | Keyboard | | | 2px inset `edge-focus` ring (`--ui--border-tab-fill-focus`) | |
| Disabled | | | | | Not exposed on `Segmented` (the underlying `Tabs` items take `disabled`). Callers wrap it: `CoverEditor` button Arrangement / Size and `FooterEditor` "Display as" go to 50% with `pointer-events-none`; `SectionEditor` locked controls go to 45% (`Locked`). |
| Long label | Label wider than the column | | Truncates with an ellipsis (`truncate`) | | |
| Loading, error, empty | | | | | Not handled |

## Spacing and layout

- `Label` (8px below it), then the track, then the hint 6px below (`mt-1.5`).
- Track and options: the `Tabs` fill variant (`grid gap-1 p-1`, `rounded-full`, `--ui--surface-tab-fill-track`; options `h-8 px-2`, thumb `--ui--surface-tab-fill-thumb`).

## Responsive behaviour

| Width | Behaviour |
|---|---|
| Phone (< 640) | Same; the track fills the sheet. The widest use (five margin presets) gives each option about 64px in a 350px body. |
| Tablet (640–1023) | Same. |
| Desktop (≥ 1024) | Same. |

It's an inline choice row, not a dropdown, so CLAUDE.md rule 3 doesn't apply. Its options are toggles, which rule 1 exempts from full width.

## Motion

| What moves | Property | Duration | Easing / spring | Trigger |
|---|---|---|---|---|
| Selected pill | position and size (the `Tabs` thumb, `layoutId="tabs-{useId}"`) | 0.35s | `[0.22, 1, 0.36, 1]` | Value change |
| Option text | colour | 150ms | CSS default | Hover, selection |

## Accessibility

- Track: `role="radiogroup"` with `aria-label={label}`. Options: `role="radio"` with `aria-checked`.
- Icon options are `iconOnly` tabs: `aria-label` and `title` from `label`. Options with a `hint` get it as `title`.
- No roving tab index and no arrow-key handling: each option is a separate Tab stop, and Enter / Space choose it (native button).
- Without a `label`, the `radiogroup` has no accessible name (cover Logo "Show / Hide" and the Photo source "From gallery / Upload").

## Content

Short option labels, one or two words: "Small · Medium · Large", "Narrow · Medium · Wide", "Left · Center · Right", "Top bar · In text", "Show · Hide", "Side by side · Stacked", "Regular · Large", "None · S · M · L · XL", "None · Light · Medium · Strong", "Auto · Portrait · Square · Landscape", "From gallery · Upload", "Icons · Names", "Title left · Title right", "Compact · Regular · Airy".

## Usage

- **Do:** use it for 2–5 mutually exclusive options that fit on one line.
- **Do:** add a `hint` to options whose label hides a value (margins show "16px").
- **Don't:** use it for long labels or more than five options; they truncate. Use a `Select` instead.
- **Don't:** leave out `label` without giving the group a name some other way.

## Known gaps

- No disabled state; each caller fakes it with its own opacity (50% or 45%) and `pointer-events-none`, which doesn't stop keyboard use.
- No arrow-key navigation, which `role="radio"` implies.
- Unlabelled uses leave the `radiogroup` nameless.
- `WIDTH` options carry a `px` value (520 / 720 / 960) that isn't shown, unlike the margin presets.
- DesignSystem.md's Backlog lists the segmented controls still drawn by hand (NavBar, OptionGroup, the Builder, DownloadPane) that should move onto `Tabs variant="fill"`.
