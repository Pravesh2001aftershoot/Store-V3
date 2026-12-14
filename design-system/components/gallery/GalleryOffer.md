# GalleryOffer

A card that nudges the visitor toward buying the whole gallery in High res, with its sale price. A Foundations `ChoiceCard` with `control="action"`.

| | |
|---|---|
| Source | `src/gallery/components/BuyDownloads.jsx` (`export function GalleryOffer`) |
| Used in | [SizePrompt](./SizePrompt.md) (size step with one paid file; High res step with several) and `DownloadPane` `PickStep` (under the order summary or allowance card) |
| Built on | [ChoiceCard](../primitives/ChoiceCard.md) (`control="action" size="sm" icon={Sparkle}`), `money()` from `src/lib/utils.js` |

## Anatomy

1. **Container**: a full-width `ChoiceCard` (bordered card).
2. **Sparkle icon**: 16px, left.
3. **Title**: "Whole gallery in {version}: {$price}", then the full price struck through when discounted.
4. **Description**: "All {N photos}".
5. **›**: the action card's 16px `CaretRight` on the right.

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `quote` | object from `useDownloads().quote(...)`, or `null` | | Reads `gallery` (sale price), `galleryWas` (full price), `whole` and `label`. Renders nothing when there's no `gallery` price or the order is already the whole gallery (`whole`). |
| `galleryCount` | number | | Photos in the gallery, for "All N photos". |
| `onPick` | `() => void` | | Click. SizePrompt calls `onBuyGallery('file:{version}')`, which closes it and opens the Download pane on Whole gallery in that version. The Download pane ticks Whole gallery and switches Web size to the original. |

## Variants

One variant: the `ChoiceCard` `card` look.

| Variant | Background | Text / icon | Border | Shadow | Use for |
|---|---|---|---|---|---|
| Default | `surface-1`; hover `surface-2` | Title `13-M type-0`; description `12-R type-2`; icon `type-0`; › `type-2` | 0.5px `edge-4`; hover `edge-3` | none | The whole-gallery upsell under a size or order card |

## Sizes

Fixed: `ChoiceCard` `sm` (12px / 8px padding, 12px gap, 16px icon, `rounded-xl`). About 52px tall; grows when the title wraps.

## States

| State | Trigger | Background | Text / icon | Border / ring | Other |
|---|---|---|---|---|---|
| Default | | `surface-1` | As in Variants | `edge-4` | |
| Hover | Pointer over | `surface-2` | › `type-0`, 2px right | `edge-3` | |
| Focus-visible | Keyboard | | | 2px `edge-focus` ring | |
| Discounted | `quote.galleryWas` set | | Full price after the offer, struck through (`<s>`), `12-R type-3`, 4px left margin | | |
| Hidden | No `quote`, no `quote.gallery`, or `quote.whole` | | | | Renders nothing |

Callers also hide it when the photo or gallery is already owned, when `onBuyGallery` isn't passed (SizePrompt), and when Whole gallery is already ticked (Download pane).

## Spacing and layout

- `mt-3` (12px) above (layout `className`). The Download pane wraps it in `-mt-3` to cancel that inside its spaced column.

## Responsive behaviour

| Width | Behaviour |
|---|---|
| Phone (< 640) | Full width of the sheet or pane; the title wraps when needed. It's an inline upsell card, not a primary action, so it doesn't move to the bottom bar. |
| Tablet / desktop | Same, inside the 400px dialog or 440px pane. |

## Motion

| What moves | Property | Duration | Easing | Trigger |
|---|---|---|---|---|
| Card | background, border (`transition`) | 150ms | CSS default | Hover, focus |
| › | `translateX 0 → 2px` | 150ms | CSS default | Hover |

## Accessibility

- A native button (`type="button"`); its name is the visible text ("Whole gallery in original resolution: $119 $149 All 240 photos").
- The struck full price uses `<s>`; there's no hidden "was" text, so the two prices are read back to back.
- The icon and › are decorative.

## Content

- Title "Whole gallery in {label in lower case}: {$gallery}", then the struck "{$galleryWas}" when discounted; description "All {N} photo(s)".

## Usage

- **Do:** place it right under the size cards or the order summary, so it reads as an alternative to the current choice.
- **Do:** pass the same `quote` the order summary uses, so the version matches the one picked.
- **Don't:** show it next to a whole-gallery order; the component already hides itself when `quote.whole` is true.
- **Don't:** use it as the screen's primary action. It's a secondary nudge.

## Known gaps

- Its 12px top margin is built in, so the Download pane has to cancel it with `-mt-3`.
- The struck price has no accessible "was" label.
