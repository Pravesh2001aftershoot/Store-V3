# Tooltip

A short dark label for a control, shown on mouse hover or keyboard focus: a title and an optional second line. It replaces the browser's own `title` tooltip and the dashboard's old rail `Tip`.

| | |
|---|---|
| Source | `src/components/ui/Tooltip.jsx` (`export function Tooltip`, `TOOLTIP_SIDES`) |
| Story | Foundations/Tooltip |
| Built in | `IconButton` (its `label` / `aria-label`, or `title`), `Button`, `Tab` / `Tabs` (an item's `hint`, or an icon-only item's `label`), `Chip`, `Menu` items (`title`), `Swatches` (`shape="circle"`), `Label` (the ⓘ `info` icon) |
| Used directly in | Dashboard: the sidebar (collapsed), the gallery step rail, the gallery / portfolio / website parts rails, `StorageCard` (compact), the quick buy toggle and its "—" hints (`StoreTab`), drag handles, `InlineName`, `VariantPrices`, `OptionFields`, `CatalogsPage`, `ShareStep`, `SettingsStep`, `PackageEditor`, `ProductEditor`, `CustomProductEditor`, `WebsiteEditor`, `PortfolioEditor`, `ContactsPage`, `PhotosStep`. Client: `NavBar` (People, Hidden, Favourites, Download, Shop prints, Change people, layout options, portfolio link), `Photo` (select check), `PhotographerLink`, `WorkGrid` (grid / list view). |
| Built on | framer-motion (`AnimatePresence`), `createPortal` |

## Anatomy

1. **Probe**: a hidden `span` the Tooltip renders where it's placed. Its parent element is the trigger, so the trigger needs no wrapper and no `group` / `relative` classes.
2. **Bubble**: rendered into `document.body` (`position: fixed`, `z-[1000]`), so no `overflow: hidden` clips it. `rounded-lg`, 10px × 6px padding, max width 240px, shadow `0 4px 12px rgba(0,0,0,.16)`.
3. **Title**: `12-SB`.
4. **Detail** (optional): `12-R`, dimmer, under the title.

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `title` | node | | The label. Nothing shows without it. |
| `detail` | node | | A second line (a count, a hint). |
| `side` | `top` · `bottom` · `left` · `right` | `top` | Which side it opens on. |
| `delay` | ms | `400` | Wait on mouse hover before it opens. |
| `disabled` | bool | `false` | Turns it off. |
| `open` | bool | `false` | Keeps it shown. Stories and docs only. |
| `className` | string | | Layout only. |

On components:
- `IconButton`: shows `title ?? label ?? aria-label`. `tooltip`: the side (`top` default), or `false` for none.
- `Button`, `Tab`, `Chip`: `title` shows as a Tooltip on top, not the browser's own.

## Variants

| Variant | Background | Text | Use for |
|---|---|---|---|
| Title | `primary` | `type-inverse`, `12-SB` | An icon button's name ("Download", "Expand sidebar") |
| Title + detail | Same | Detail `type-inverse-muted` (white at 60%), `12-R` | Rails: "Galleries" / "3"; "Cover" / "Template: Full bleed" |

## Sizes

One size. Titles wrap at 240px.

### Tokens (L1)

`--ui--surface-tooltip` (`primary`), `--ui--text-tooltip-title` (`type-inverse`), `--ui--text-tooltip-detail` (`type-inverse-muted`). Storybook: Foundations/Tooltip › Tokens (L1).

### Dark theme

Mapped to the dark theme: inside `data-theme="dark"` its tokens resolve against the dark L1 values (DesignSystem.md › L1 · Dark). The tooltip turns light (`primary`, `grey-50`) with dark text (`type-inverse`); the detail line reads `type-inverse-muted`, dark at 60%. No dark-only choices. Storybook: every story has the **Theme** control.

## States

| State | Trigger | What changes |
|---|---|---|
| Closed | Default | Nothing rendered. |
| Opening (mouse) | Pointer rests on the trigger for 400ms | Fades in over 200ms, moving 4px towards `side`'s direction, app curve. |
| Opening (warm) | Within 600ms of another tooltip closing | Opens at once, so moving along a row of icons reads each one. |
| Opening (keyboard) | Tab focus (`:focus-visible`) | Opens at once. |
| Closing | Pointer leaves, a press, blur, `Esc`, scroll or resize | Fades out over 120ms. |
| Disabled trigger | The control is disabled | No tooltip: disabled buttons take no pointer events. To explain why it's disabled, wrap the button in a `span`, put the Tooltip in the span and pass `tooltip={false}` to the button (the quick buy toggle in `StoreTab`). |

## Placement

8px from the trigger, centred on it. If the chosen side doesn't fit in the window it flips to the opposite side, then stays at least 8px inside the window edge while the trigger is in view; with the trigger out of view it stays with the trigger. A pinned (`open`) tooltip measures again on scroll, resize and any layout change (a `ResizeObserver` on the page and the trigger), so on a docs page each one stays by its own trigger; a hover or focus tooltip closes on scroll and resize instead.

## Responsive

Never on touch (only `pointerType === 'mouse'` opens it) or under 640px. The control's own name and visible label have to make sense without it.

## Accessibility

- The bubble is `aria-hidden`; the trigger carries the meaning.
- If the trigger has no name (no `aria-label`, `aria-labelledby` or text), a string `title` becomes its `aria-label`.
- A string `detail` becomes the trigger's `aria-description`, unless it already has one.
- The ⓘ in `Label` is focusable (`tabIndex=0`) so keyboard users can read it.

## Do and don't

- Do give every icon-only control a name; the tooltip shows it.
- Do put the Tooltip inside the control as its last child.
- Don't use a tooltip for information people need on a phone. Put it in the page.
- Don't use a tooltip to reveal text cut off by `truncate`: those cells keep the browser's `title` (contact emails, recipient lists, variant names, Builder item names).

## Gaps

- No arrow pointing at the trigger.
- The ⓘ info in `Label` and dashboard `SettingsStep` is only reachable with a mouse or keyboard, not on a phone.
