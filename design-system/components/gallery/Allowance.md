# Allowance

A grey card that tells a gallery visitor how many of the photographer's free downloads they have left, with a bar and a short note.

| | |
|---|---|
| Source | `src/gallery/components/DownloadPane.jsx` (`export function Allowance`) |
| Used in | `DownloadPane` pick step (with a download limit, while no High res order is quoted), `SizePrompt` ("Download photo", above Size, with a per-photo `note`; hidden while High res is picked with High res for sale) |
| Built on | framer-motion (`motion.div` for the bar width) |

## Anatomy

1. **Card**: a `surface-2` rounded box.
2. **Count line**: "N of M downloads left" on the left.
3. **Used count** (optional): "N used" on the right.
4. **Bar**: a 6px track with a dark fill for what's left.
5. **Note**: one or two lines under the bar.

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `limit` | number | | The photographer's per-visitor limit (`dl.rules.limit`). |
| `used` | number | | Downloads used so far (`dl.used`). Shown on the right when above 0 and some are left. |
| `left` | number | | Downloads left (`dl.left`). Sets the bar width (`left / limit`) and the copy. |
| `photographer` | string | | Named in the note once none are left. |
| `note` | string | | Replaces the default note. `SizePrompt` passes "This photo uses 1 download, leaving N." or "You’ve downloaded this photo before, so it’s free." |

## Variants

| Variant | Background | Text / icon | Border | Shadow | Use for |
|---|---|---|---|---|---|
| Some left | `surface-2` (#f6f6f6); bar track `surface-1` (#ffffff), fill `type-0` (#181818) | Count `type-0`, used `type-3` (#919191), note `type-2` (#71717a) | none | none | The usual state |
| None left (`left === 0`) | Same; the fill has 0 width | Count reads "You’ve used all M downloads"; no used count | none | none | Visitor is out of free downloads |

## Sizes

Fixed size, one row.

| Scale | Prop value | Height | Padding (x / y) | Gap | Type token | Icon | Radius |
|---|---|---|---|---|---|---|---|
| M | — (fixed) | Auto, about 88px with a one-line note | 16px / 16px (`p-4`) | 12px between count and used | Count `14-SB` (14/20, 600); used `12-R` (12/16, 400); note `12-R-P` (12/18, 400) | — | 12px (`rounded-xl`); bar `rounded-full` |

## States

| State | Trigger | What changes |
|---|---|---|
| Default | `left > 0`, `used === 0` | Count line only on the top row; bar full. |
| Some used | `left > 0`, `used > 0` | "N used" appears on the right; bar shrinks to `left / limit`. |
| None left | `left === 0` | Count reads "You’ve used all M downloads", used count hidden, bar empty, note names the photographer. |
| Hover / focus / pressed / selected / disabled | | None. The card isn't interactive. |
| Loading / error / empty | | None. |

## Spacing and layout

- Card: `rounded-xl bg-surface-2 p-4`, full width of its parent.
- Top row: `flex items-baseline justify-between gap-3`; the used count is `shrink-0`.
- Bar: 12px below (`mt-3`), 6px tall (`h-1.5`), `overflow-hidden rounded-full bg-surface-1`; the fill is `h-full rounded-full bg-type-0`.
- Note: 8px below the bar (`mt-2`).
- Numbers use `tabular-nums` and `toLocaleString()`.

## Responsive behaviour

| Width | Behaviour |
|---|---|
| Phone (< 640) | Same card, full width of the pane or sheet. No buttons, so the CLAUDE.md phone rules don't apply. |
| Tablet (640–1023) | Same. |
| Desktop (≥ 1024) | Same. |

## Motion

| What moves | Property | Duration | Easing / spring | Trigger |
|---|---|---|---|---|
| Bar fill | width to `left / limit × 100%` | 0.5s | `[0.22, 1, 0.36, 1]` | `left` changes. `initial={false}`, so it doesn't animate on first render. |

## Accessibility

- Plain `<div>` and `<p>` elements. The bar is `aria-hidden`; the count line carries the same information as text.
- No live region: a change in the count isn't announced.

## Content

- Count: "{left} of {limit} downloads left" / "You’ve used all {limit} downloads".
- Used: "{used} used".
- Default note: "Each photo counts once. Downloading it again is free." / at zero: "You can still download photos you’ve downloaded before. Ask {photographer} if you need more."
- `SizePrompt` notes: "This photo uses 1 download, leaving {n}." / "You’ve downloaded this photo before, so it’s free."

## Usage

- **Do:** show it only when the photographer set a limit (`rules.limit != null`).
- **Do:** pass a `note` that says what the current action costs when the card sits beside a single download.
- **Don't:** show it next to a High res order; paid files don't use the allowance. Use `OrderSummary` there.

## Known gaps

- No warning colour or tone as the allowance runs low or hits zero; only the copy changes.
- "1 of 1 downloads left" isn't singular ("downloads" is fixed).
- The bar isn't exposed to assistive tech as a meter (`role="meter"` / `progressbar`).
- Lives in `DownloadPane.jsx` but is shared with `SizePrompt`; it could move to its own file.
