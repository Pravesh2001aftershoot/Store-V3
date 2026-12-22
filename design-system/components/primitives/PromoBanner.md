# PromoBanner

A campaign's message with an optional coupon code and a call to action, in four shapes: a strip, a card, a hero and a pop-up.

| | |
|---|---|
| Source | `src/components/ui/PromoBanner.jsx` (`export function PromoBanner`, `PROMO_TYPES`, `PROMO_TONES`); `src/components/CampaignBanner.jsx` wraps it for the client pages |
| Used in | The client gallery (strip above the cover, card between photos, pop-up on open), the print store (strip in the header, hero at the top of the store home and Shop all), the dashboard's Campaigns cards (a strip peek) |
| Built on | `Button`, `IconButton`, Phosphor icons, `cn()` |

## Anatomy

1. **Box**: filled, per tone.
2. **Headline**: the message.
3. **Details** (optional): a quieter line.
4. **Code chip** (optional): a dashed pill with the coupon code and what it gives ("30% off"). Click it to copy the code; the copy icon turns into a ✓ for 1.5s.
5. **CTA** (optional): a `Button` (`ctaProps` go to it: `as`, `to`, `onClick`).
6. **✕** (optional, `onDismiss`): a ghost `IconButton`.
Without a headline it renders nothing.

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `type` | `strip` · `card` · `hero` · `popup` | `strip` | The shape. |
| `tone` | `dark` · `light` · `accent` | `dark` | The colours. |
| `headline` | string | | Required to show anything. |
| `body` | string | | The quieter line. |
| `cta` | string | | The button's text. Off when empty. |
| `ctaProps` | object | | Spread on the `Button`. |
| `code`, `discount` | string | | The code chip; `discount` is hidden on phones. |
| `onDismiss` | `() => void` | | Adds the ✕. |

## Variants

| Type | Layout | Size |
|---|---|---|
| `strip` | One centred row: headline (13-M) and details (13-R, from 768px), chip, CTA (`md`), ✕. Truncates. | Full width, min 44px (the store header's bar is held at 40px) |
| `card` | `rounded-2xl`, 20px padding (24px sides from 640px). Text left, CTA and chip right; stacked on phones with the CTA on top, full width. | Full width of the grid, in its own row |
| `hero` | Centred: headline (30-M, 48-SB from 640px), details, CTA and chip in a row (stacked full width on phones). | 48px (64px from 640px) of padding above and below |
| `popup` | `rounded-2xl` card: headline (24-M), details, chip, full-width CTA, ✕ top right. The page shows it in a `Dialog` (`size="sm"`, transparent surface). | 400px wide |

| Tone | Fill | Text | Details | Chip |
|---|---|---|---|---|
| `dark` | `primary` | `primary-foreground` | `static-white-80` | `static-white-10` fill, `static-white-35` dashed edge. CTA `light`. |
| `light` | `surface-2`, `edge-4` hairline | `type-0` | `type-2` | `surface-1` fill, `edge-3` dashed edge. CTA `default`. |
| `accent` | `info-bg` | `type-info` | `type-info` | `surface-1` fill, `edge-accent` dashed edge. CTA `default`. |

## States

The chip and CTA take the `Button` / focus ring states; the chip has a keyboard focus outline in the current text colour. The banner itself isn't interactive.

## Tokens

`--ui--surface-promo-{tone}`, `--ui--text-promo-{tone}`, `--ui--text-promo-{tone}-muted` (dark, light), `--ui--surface-promo-{tone}-code`, `--ui--border-promo-{tone}-code`, `--ui--border-promo-light`. All point at L1 tokens (see `DesignSystem.md`, Component colour map).

### Dark theme

Mapped to the dark theme: inside `data-theme="dark"` its tokens resolve against the dark L1 values (DesignSystem.md › L1 · Dark). `light` and `accent` follow their L1 tokens. Dark-only choice: `dark` stays a dark banner, raised off the page: `--ui--surface-promo-dark` → `surface-3`, `--ui--text-promo-dark` → `type-0` (`primary` turns light in dark); its muted text and coupon chip keep their `static-white-*` tokens. Storybook: every story has the **Theme** control.

## Accessibility

The chip is a button named "Copy code BF30, 30% off". The ✕ is "Dismiss". On the client pages the strip and pop-up stay closed for the session once dismissed.
