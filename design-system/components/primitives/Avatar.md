# Avatar

A person or account in a circle: initials, a photo, or a face cropped from one of the gallery's photos. `AvatarStack` overlaps a few of them.

| | |
|---|---|
| Source | `src/components/ui/Avatar.jsx` (`export function Avatar`, `export function AvatarStack`, `initialsOf`, `AVATAR_SIZES`, `AVATAR_TONES`) |
| Used in | Client: `FacePane` (face grid, `fill`; match step, `3xl` with a ring; `FaceStack` wraps `AvatarStack` for the nav's People header), `SignIn` (match, `2xl` with a ring). Dashboard: the sidebar and account menu (`sm` / `lg`, `dark`), `AccountPage` (`xl`, `dark`), `ContactsPage` (`md`), `AnalyticsStep` people list (`md`, `dark` for the client). |
| Built on | `cn()` |

## Anatomy

1. **Circle**: `rounded-full`, clips its content.
2. **Content**: the face crop, the image, or the initials.
3. **Ring** (optional): a surface-coloured ring that separates it from what's behind.

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `face` | `{ photo: { thumb, w, h }, box: [x, y, w, h] }` | | A person found in the photos (`people` in `src/gallery/data/faces.js`). Wins over `src` and initials. |
| `src` | string | | An image URL (`object-cover`). |
| `initials` | string | | Shown when there's no face or image. |
| `name` | string | | Initials are derived from it when `initials` isn't given ("Sam & Alex" → "SA"). |
| `size` | `xs` · `sm` · `md` · `lg` · `xl` · `2xl` · `3xl` · `fill` | `md` | See Sizes. |
| `tone` | `muted` · `dark` | `muted` | The initials' fill. |
| `ring` | boolean | `false` | Adds the separating ring. |
| `label` | string | | Names it (`role="img"`); otherwise it's decorative (`aria-hidden`). |
| `className` | string | | Layout only. |

`AvatarStack`: `items` (Avatar props with `id`), `max` (3), `size` (`xs`), `className`. Each avatar gets a ring and overlaps the last by 8px.

## Variants

| Variant | Background | Text / icon | Border | Shadow | Use for |
|---|---|---|---|---|---|
| Muted | `surface-2` (#f6f6f6) | `type-1` (#474747) | none | none | Contacts, guests |
| Dark | `primary` (#181818) | `type-inverse` | none | none | The signed-in photographer; the client in analytics |
| Face / photo | covered by the image | — | none | none | People in a gallery |
| With ring | | | 2px (4px from `2xl`) `surface-1` ring | none | Stacks, large match avatars |

## Sizes

| Scale | Prop value | Height | Type token (initials) | Ring | Use |
|---|---|---|---|---|---|
| XS | `xs` | 24px | `11-SB` | 2px | People stack in the nav |
| S | `sm` | 32px | `12-SB` | 2px | Dashboard sidebar |
| M | `md` (default) | 36px | `12-SB` | 2px | Contacts, analytics rows |
| L | `lg` | 48px | `16-M` | 2px | Account menu |
| XL | `xl` | 56px | `16-M` | 2px | Account page header |
| 2XL | `2xl` | 96px | `16-M` | 4px | Sign-in match |
| 3XL | `3xl` | 128px | `16-M` | 4px | Find people match step |
| Fill | `fill` | its container's width, square | `16-M` | 2px | Face grid |

### Tokens (L1)

`--ui--surface-avatar` / `--ui--text-avatar` (muted), `--ui--surface-avatar-dark` / `--ui--text-avatar-dark`, `--ui--border-avatar-ring` (`surface-1`). They replace the dashboard-only `--ui--*-dash-avatar` tokens. Storybook: Foundations/Avatar › Tokens (L1).

## States

Not interactive. Where an avatar is a button (the face grid), the button carries the hover, selected and focus rings.

## Spacing and layout

The face crop is a square around the face box, 1.7× its larger side, nudged up 5% of the face height so hair shows rather than neck; positioned in percentages so it scales with the circle.

## Responsive behaviour

| Width | Behaviour |
|---|---|
| Phone (< 640) | Same sizes; `fill` follows its grid column. |
| Tablet / desktop | Same. |

## Motion

None.

## Accessibility

Decorative by default (`aria-hidden`), since a name is usually beside it. Pass `label` when it stands alone.

## Content

Initials: up to two letters, uppercase, from the first two words of the name (ignoring "&").

## Usage

- **Do:** use `dark` only for the signed-in photographer and the gallery's client.
- **Don't:** restyle the circle with `className`; pick a `size`.

## Known gaps

- Face images load lazily from the photo's thumbnail; there's no placeholder while loading beyond the muted fill.
