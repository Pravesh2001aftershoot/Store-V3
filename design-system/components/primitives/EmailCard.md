# EmailCard

A library card for an email: a live thumbnail of it, its name, a line of detail, and when it sends.

| | |
|---|---|
| Source | `src/photographer-dashboard/emails/EmailCard.jsx` (default export); thumbnail `EmailThumb` in `EmailPreview.jsx` |
| Used in | Dashboard: Email editor library (templates and Your emails) |
| Built on | `Link`, `Badge`, `IconButton`, `Menu`, and the one email renderer (`core/render.js`) |
| Story | Primitives/Email card |

## Anatomy

1. **Panel**: a `rounded-2xl` `surface-2` link with 16px padding.
2. **Thumbnail frame**: a `rounded-lg` `surface-1` frame with a soft `0 10px 30px -12px` shadow, holding a 4:5 `EmailThumb` (the top of the email, scaled to the card; drawn once it scrolls into view). Grows 2% on hover.
3. **Best match** (optional): a `success` `Badge` (`md`), 12px in from the top left.
4. **Name**: `14-M`, truncated.
5. **Detail**: `12-R` `type-2`, truncated. The category by default.
6. **Sends** (optional): `12-R` `type-3` with a 12px `Clock`: "Sends: When a gallery is published".
7. **Options** (optional): a `ghost` `sm` `IconButton` (⋯) opening a `Menu`.

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `doc` | email doc | | The email to draw (from `createDoc`, or a saved email). |
| `brand` | brand kit | | The studio's kit (`useEmailBrand`); the thumbnail follows it. |
| `to` | string | | Where the card opens. |
| `title` | string | | Name. |
| `detail` | string | category | Line under the name. |
| `trigger` | string | | "Sends: …" line, for automations, campaigns and migrations. |
| `best` | boolean | `false` | Shows the "Best match" tag. |
| `menu` | `Menu` items | | Adds the ⋯ menu beside the name. |
| `menuLabel` | string | | Accessible name for the ⋯ button. |

## States

| State | Trigger | Change |
|---|---|---|
| Default | | As described. |
| Hover | Pointer over the card | Thumbnail frame scales to 1.02 over 500ms. |
| Not yet visible | Card is off screen | The frame is empty until it's within 200px of the viewport. |

## Tokens

Colours are L1 (`surface-1`, `surface-2`, `type-0` / `type-2` / `type-3`) and the `Badge`, `IconButton` and `Menu` component tokens. The thumbnail's own colours are the email's (`core/tokens.js`), not the dashboard's.

## Behaviour

- The thumbnail is an inert iframe (`pointer-events-none`, `aria-hidden`); the card is a link.
- Phones: one column; the ⋯ `Menu` opens as a bottom sheet.
