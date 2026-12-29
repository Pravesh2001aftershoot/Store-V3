# Alert

An inline banner that tells the buyer something about what's on screen: neutral notes, information, success, warnings and errors.

| | |
|---|---|
| Source | `src/components/ui/Alert.jsx` (`export function Alert`, `ALERT_TONES`, `ALERT_SIZES`) |
| Used in | QuickBuy: the file note on the Details step (neutral with `DownloadSimple`, or success "You already own…"), and the print-quality note on the Crop step (success / neutral / warning, with a Reset action). |
| Built on | Phosphor icons, `Button`, `IconButton`, `cn()` |

## Anatomy

1. **Box**: a filled, rounded row.
2. **Icon**: the tone's default icon, or `icon`, centred on the first line (the title's when there is one, else the message's).
3. **Title** (optional, the header): one medium-weight line above the message.
4. **Message**: `children`, regular weight in the tone's full text colour (`--ui--text-alert-{tone}`); under a title it differs only by weight, no opacity, so content inside it keeps its own colours.
5. **CTA** (optional, `cta`): a ghost `Button` with that text. `action` takes any node in its place (Reset with its icon).
6. **Icon CTA** (optional, `iconCta`): a ghost `IconButton` at the end, ✕ by default.
The CTA and icon CTA sit side by side (4px apart), pulled into the box's corner.

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `tone` | `neutral` · `info` · `success` · `warning` · `error` | `neutral` | Colours and default icon. |
| `size` | `sm` · `md` | `md` | See Sizes. |
| `title` | node | | The header: a bold line above the message. Off when not given. |
| `icon` | Phosphor component · `false` | tone default | Swap or drop the leading icon. |
| `cta` | string | | The CTA's text: a ghost `Button` on the right. Off when not given. |
| `onCta` | `() => void` | | Runs when the CTA is clicked. |
| `iconCta` | `true` · Phosphor component | | An icon CTA at the end: `true` for ✕, or a Phosphor component to swap it. Off when not given. |
| `iconCtaLabel` | string | `"Dismiss"` | The icon CTA's name, and its tooltip. |
| `onIconCta` | `() => void` | | Runs when the icon CTA is clicked (hide the alert here to dismiss it). |
| `action` | node | | Any node in place of `cta` (QuickBuy's Reset with its icon). |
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
| S | `sm` | content | 10px | 8px | `12-R`, title `12-M` | 14px; CTA `Button` `sm` (28px), icon CTA `IconButton` `sm` (32px) | 8px (`rounded-lg`) |
| M | `md` (default) | content | 12px | 10px | `13-R`, title `13-M` | 16px; CTA `Button` `md` (32px), icon CTA `IconButton` `sm` (32px) | 12px (`rounded-xl`) |

### Tokens (L1)

`--ui--surface-alert-{tone}` and `--ui--text-alert-{tone}` in `src/index.css`; the icon follows the text. Storybook: Foundations/Alert › Tokens (L1).

## States

The box isn't interactive. The CTA and icon CTA keep their own `Button` / `IconButton` ghost states; the icon CTA shows its name as a `Tooltip`.

## Spacing and layout

- `flex items-start`. The icon sits in a box one line tall (`h-[1lh]`, `flex items-center`) that takes the first line's type, so it's centred on that line whether or not there's a title.
- The actions wrapper is `flex items-center gap-1`, pulled in with `-my-1.5 -mr-1.5` (M) or `-my-2 -mr-1` (S), so the buttons line up with the box edge and don't make the box taller than its first line.

## Responsive behaviour

| Width | Behaviour |
|---|---|
| Phone (< 640) | Full width of its container; text wraps. |
| Tablet / desktop | Same. |

## Motion

None.

## Accessibility

- `role="alert"` for warning and error (announced straight away); `role="status"` for the rest.
- The leading icon is decorative (`aria-hidden`); the text carries the message.
- The icon CTA is named by `iconCtaLabel` ("Dismiss" by default).

## Content

One or two short sentences. Titles are 1–3 words ("Great quality", "Low quality").

## Usage

- **Do:** put it next to what it's about (under the crop, under the file details).
- **Don't:** use it for transient feedback after an action; use the toaster.

## Known gaps

- `iconCta` only calls `onIconCta`; the caller hides the alert. There's no built-in dismissed state or exit animation.
