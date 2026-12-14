# Alert

An inline banner that tells the buyer something about what's on screen: neutral notes, information, success, warnings and errors.

| | |
|---|---|
| Source | `src/components/ui/Alert.jsx` (`export function Alert`, `ALERT_TONES`, `ALERT_SIZES`) |
| Used in | QuickBuy: the file note on the Details step (neutral with `DownloadSimple`, or success "You already own…"), and the print-quality note on the Crop step (success / neutral / warning, with a Reset action). |
| Built on | Phosphor icons, `cn()` |

## Anatomy

1. **Box**: a filled, rounded row.
2. **Icon**: the tone's default icon, or `icon`.
3. **Title** (optional): one medium-weight line.
4. **Message**: `children`; at 80% opacity when there's a title.
5. **Action** (optional): usually a ghost `Button` (Reset), pulled into the box's corner.

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `tone` | `neutral` · `info` · `success` · `warning` · `error` | `neutral` | Colours and default icon. |
| `size` | `sm` · `md` | `md` | See Sizes. |
| `title` | node | | Bold first line. |
| `icon` | Phosphor component · `false` | tone default | Swap or drop the icon. |
| `action` | node | | Right-hand action. |
| `children` | node | | The message. |
| `className` | string | | Layout only. |

## Variants

| Variant | Background | Text / icon | Border | Shadow | Default icon | Use for |
|---|---|---|---|---|---|---|
| Neutral | `surface-2` (#f6f6f6) | `type-1` (#474747) | none | none | `Info` | Plain notes ("Nothing to ship or crop…") |
| Info | `info-bg` (blue-50) | `type-info` (blue-600) | none | none | `Info` | Information |
| Success | `success-bg` (green-50) | `type-success` (green-700) | none | none | `CheckCircle` | "You already own this photo", good print quality |
| Warning | `warning-bg` (amber-50) | `type-warning` (amber-700) | none | none | `Warning` | Low print quality |
| Error | `destructive-bg` (red-50) | `type-error` (red-600) | none | none | `WarningCircle` | Failures |

## Sizes

| Scale | Prop value | Height | Padding (x / y) | Gap | Type token | Icon | Radius |
|---|---|---|---|---|---|---|---|
| S | `sm` | content | 10px | 8px | `12-R`, title `12-M` | 14px | 8px (`rounded-lg`) |
| M | `md` (default) | content | 12px | 10px | `13-R`, title `13-M` | 16px | 12px (`rounded-xl`) |

### Tokens (L1)

`--ui--surface-alert-{tone}` and `--ui--text-alert-{tone}` in `src/index.css`; the icon follows the text. Storybook: Foundations/Alert › Tokens (L1).

## States

Not interactive. The action keeps its own states.

## Spacing and layout

- `flex items-start`; the icon is nudged down (2px at M, 1px at S) to sit on the first line.
- The action wrapper has `-my-1 -mr-1.5` so a ghost button lines up with the box edge.

## Responsive behaviour

| Width | Behaviour |
|---|---|
| Phone (< 640) | Full width of its container; text wraps. |
| Tablet / desktop | Same. |

## Motion

None.

## Accessibility

- `role="alert"` for warning and error (announced straight away); `role="status"` for the rest.
- Icons are decorative; the text carries the message.

## Content

One or two short sentences. Titles are 1–3 words ("Great quality", "Low quality").

## Usage

- **Do:** put it next to what it's about (under the crop, under the file details).
- **Don't:** use it for transient feedback after an action; use the toaster.

## Known gaps

- No dismiss button.
