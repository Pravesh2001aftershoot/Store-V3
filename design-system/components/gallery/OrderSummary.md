# OrderSummary (gallery)

The price card for a High res order inside the gallery: what's being bought, what's already yours, and when the whole-gallery price takes over.

This is the gallery's `OrderSummary`, exported from `BuyDownloads.jsx`. It is a different component from the store's checkout `OrderSummary` in `src/components/OrderSummary.jsx`; see [the store OrderSummary](../store/OrderSummary.md).

| | |
|---|---|
| Source | `src/gallery/components/BuyDownloads.jsx` (`export function OrderSummary`) |
| Used in | [SizePrompt](./SizePrompt.md) (size step, one paid file, when the photo must be bought) and `DownloadPane` `PickStep` (whenever there's a High res quote; it replaces the `Allowance` card) |
| Built on | Plain markup; `money()` from `src/lib/utils.js`. No primitives, no motion |

## Anatomy

1. **Card**: a `surface-2` box with rounded corners.
2. **Title**: what's being bought, top left.
3. **Total**: the price, top right, with the full whole-gallery price struck through when discounted.
4. **Detail lines**: up to four short lines under the title (count × price, the whole-gallery saving, already-yours, and the file note).

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `quote` | object from `useDownloads().quote(photos, everything, sizeId)`, or `null` | | `{ count, owned, each, perPhoto, whole, total, saves, gallery, galleryWas, label, note, … }`. `null` renders nothing. |
| `galleryCount` | number | | Photos in the whole gallery, for "All N photos for $X". |
| `compact` | boolean | `false` | Drops the last line (the file note and "Pay at checkout…"). No caller passes it today. |

## Variants

The card has one look. The title and lines follow the quote:

| Variant | Condition | Title | Total | Lines |
|---|---|---|---|---|
| Per photo | `count > 0`, `!whole` | "{N photos} · {label}" | `money(total)` | "{N photos} × {$each}"; "{N} photos are already yours, so they’re free." when `owned > 0`; note line |
| Whole gallery | `whole` (the gallery price is lower than buying each) | "Whole gallery · {label}" | `money(total)` + struck `galleryWas` when set | "All {N photos} for {$gallery}, instead of {$perPhoto} for {count} at {$each} each. You save {$saves}."; note line |
| Already yours | `count === 0` | "Already yours" | "Free" | Note line only |

## Sizes

Fixed size; one row. Full width of its container.

| Scale | Prop value | Height | Padding | Gap | Type token | Radius |
|---|---|---|---|---|---|---|
| M (only) | — | Content height (about 96px with two detail lines: 32px padding + 20px title + 6px + 2 × 18px + 2px) | 16px (`p-4`) | 12px between title and total (`gap-3`); 6px to the lines (`mt-1.5`); 2px between lines (`space-y-0.5`) | Title `14-SB` (14/20, 600); total `16-SB` (16/20, 600); lines `12-R-P` (12/18, 400) | `rounded-xl` (12px) |

## States

| State | Trigger | What changes |
|---|---|---|
| Default | A quote with photos to buy | As in Variants. |
| Discounted | `whole` and `galleryWas` set | The full gallery price follows the total, struck through (`<s>`), `12-R` (12/16, 400) `type-3` (#919191), 6px left margin (`ml-1.5`). |
| Owned (partly) | `owned > 0` and not whole | Adds the already-yours line. |
| Owned (all) | `count === 0` | "Already yours" and "Free". |
| Compact | `compact` | Last line removed. |
| Empty | `quote` is `null` (High res not sold) | Renders nothing. |
| Hover / focus / disabled | | None. The card isn't interactive. |
| Loading / error | | None. |

## Spacing and layout

- Card: `rounded-xl bg-surface-2 p-4` (`surface-2` #f6f6f6).
- Top row: `flex items-baseline justify-between gap-3`. Title `14-SB` `type-0` (#181818). Total `16-SB tabular-nums` `type-0`, `shrink-0`.
- Lines: `mt-1.5 space-y-0.5`, `12-R-P` `type-2` (#71717a). The count and whole-gallery lines are `tabular-nums`.
- In SizePrompt it sits 12px under the size cards (`mt-3` wrapper). In the Download pane it sits in the pick step's column in place of the `Allowance` card.

## Responsive behaviour

| Width | Behaviour |
|---|---|
| Phone (< 640) | Full width of the sheet or pane. Long titles wrap; the total stays on the right (`shrink-0`). No buttons, so the phone button rules don't apply. |
| Tablet (640–1023) | Same, in the 400px dialog or 440px pane. |
| Desktop (≥ 1024) | Same. |

## Motion

None. The total is plain text, not `AnimatedNumber`, so price changes swap at once.

## Accessibility

- A plain `<div>` of `<p>`s; read in order: title, total, lines.
- The struck price uses `<s>`, which most screen readers don't announce as "was". There's no visually hidden "was" text.
- `tabular-nums` keeps figures aligned as they change.

## Content

| Where | Copy |
|---|---|
| Title | "{N} photo(s) · {label}", "Whole gallery · {label}", "Already yours" |
| Total | "{$total}", "Free" |
| Count line | "{N} photo(s) × {$each}" |
| Whole line | "All {N} photos for {$gallery}, instead of {$perPhoto} for {count} at {$each} each. You save {$saves}." |
| Owned line | "1 photo is already yours, so it’s free." / "{N} photos are already yours, so they’re free." |
| Note line | "{label}, {note in lower case}. Pay at checkout, then download here any time." (for example "Original resolution, no watermark. Pay at checkout, then download here any time.") |

Numbers use `toLocaleString()` and `money()` (whole dollars drop the decimals).

## Usage

- **Do:** pass the quote straight from `dl.quote(...)`; the card decides the title and lines.
- **Do:** pair it with [GalleryOffer](./GalleryOffer.md) under it when the whole gallery has a price.
- **Don't:** use it in the store cart or checkout. That's the store's `OrderSummary` (`src/components/OrderSummary.jsx`).
- **Don't:** add a button inside it. The action lives in the surrounding footer.

## Known gaps

- Same name as the store's `OrderSummary` (`src/components/OrderSummary.jsx`), which is a different component. Imports must come from the right file.
- `compact` is never passed, so the last line always shows.
- "Already yours" still shows "Pay at checkout, then download here any time.", which doesn't fit when nothing is due.
- The note line calls `quote.note.toLowerCase()`; `quote.note` comes from `versions.find(...)?.note` and can be `undefined`, which would throw.
- The total doesn't animate, unlike other gallery and store prices (`AnimatedNumber`).
- The struck price has no accessible "was" label.
