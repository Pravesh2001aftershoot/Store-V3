# GalleryOffer

A one-line dashed button that nudges the visitor toward buying the whole gallery in High res, with its sale price.

| | |
|---|---|
| Source | `src/gallery/components/BuyDownloads.jsx` (`export function GalleryOffer`) |
| Used in | [SizePrompt](./SizePrompt.md) (size step with one paid file; High res step with several) and `DownloadPane` `PickStep` (under the order summary or allowance card) |
| Built on | A native `<button>`, Phosphor `Sparkle`, `money()` from `src/lib/utils.js` |

## Anatomy

1. **Container**: a full-width button with a dashed border.
2. **Sparkle icon**: 16px, left.
3. **Offer**: "Whole gallery in {version}: {$price}" in `type-0`.
4. **Full price** (optional): struck through in `type-3`.
5. **Count**: " · all {N photos}" in `type-2`.

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `quote` | object from `useDownloads().quote(...)`, or `null` | | Reads `gallery` (sale price), `galleryWas` (full price), `whole` and `label`. Renders nothing when there's no `gallery` price or the order is already the whole gallery (`whole`). |
| `galleryCount` | number | | Photos in the gallery, for "all N photos". |
| `onPick` | `() => void` | | Click. SizePrompt calls `onBuyGallery('file:{version}')`, which closes it and opens the Download pane on Whole gallery in that version. The Download pane ticks Whole gallery and switches Web size to the original. |

## Variants

One variant.

| Variant | Background | Text / icon | Border | Shadow | Use for |
|---|---|---|---|---|---|
| Default | transparent | Offer `type-0` (#181818); rest `type-2` (#71717a); icon `type-2` | 1px dashed `border` (#e4e4e7) | none | The whole-gallery upsell under a size or order card |

## Sizes

Fixed size; one row.

| Scale | Prop value | Height | Padding (x / y) | Gap | Type token | Icon | Radius |
|---|---|---|---|---|---|---|---|
| M (only) | — | 40px on one line (18px line + 20px padding + 2px border); grows when the text wraps | 14px / 10px (`px-3.5 py-2.5`) | 10px (`gap-2.5`) | `12-R-P` (12/18, 400) | 16px | `rounded-xl` (12px) |

## States

| State | Trigger | Background | Text / icon | Border / ring | Other |
|---|---|---|---|---|---|
| Default | | transparent | As in Variants | 1px dashed `border` | |
| Hover | Pointer over | `surface-2` (#f6f6f6) | | | |
| Focus-visible | Keyboard | | | 2px `ring` (#181818), no outline | |
| Discounted | `quote.galleryWas` set | | Full price after the offer, struck through (`<s>`), `type-3` (#919191), 4px left margin (`ml-1`) | | |
| Hidden | No `quote`, no `quote.gallery`, or `quote.whole` | | | | Renders nothing |
| Pressed / disabled / loading / error | | | | | None |

Callers also hide it when the photo or gallery is already owned, when `onBuyGallery` isn't passed (SizePrompt), and when Whole gallery is already ticked (Download pane).

## Spacing and layout

- `mt-3` (12px) above, built in. The Download pane wraps it in `-mt-3` to cancel that inside its spaced column.
- `flex w-full items-center gap-2.5 rounded-xl border border-dashed border-border px-3.5 py-2.5 text-left`.
- Icon `shrink-0`. Text `min-w-0 flex-1`, wraps when long.

## Responsive behaviour

| Width | Behaviour |
|---|---|
| Phone (< 640) | Full width of the sheet or pane; the text wraps to two lines when needed. It's an inline upsell row, not a primary action, so it doesn't move to the bottom bar. |
| Tablet (640–1023) | Same, inside the 400px dialog or 440px pane. |
| Desktop (≥ 1024) | Same. |

## Motion

| What moves | Property | Duration | Easing | Trigger |
|---|---|---|---|---|
| Container | background, ring (`transition`) | Tailwind default (150ms) | CSS default | Hover, focus |

## Accessibility

- A native `<button>`; its name is the whole visible text ("Whole gallery in original resolution: $119 $149 · all 240 photos").
- The struck full price uses `<s>`; there's no hidden "was" text, so the two prices are read back to back.
- The icon is decorative and has no label.
- `outline-none` with a `focus-visible` 2px `ring`.
- No `type="button"`. It isn't inside a form today.

## Content

- "Whole gallery in {label in lower case}: {$gallery}", then the struck "{$galleryWas}" when discounted, then " · all {N} photo(s)".
- Example: "Whole gallery in 3,600px long edge: $119 ~~$149~~ · all 240 photos".

## Usage

- **Do:** place it right under the size cards or the order summary, so it reads as an alternative to the current choice.
- **Do:** pass the same `quote` the order summary uses, so the version matches the one picked.
- **Don't:** show it next to a whole-gallery order; the component already hides itself when `quote.whole` is true.
- **Don't:** use it as the screen's primary action. It's a secondary nudge.

## Known gaps

- Its 12px top margin is built in, so the Download pane has to cancel it with `-mt-3`.
- The struck price has no accessible "was" label.
- No `type="button"`.
