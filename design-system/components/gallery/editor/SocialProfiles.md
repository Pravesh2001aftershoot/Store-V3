# SocialProfiles

A list of social profiles to fill in: one row per platform (a handle or a link), then buttons to add the platforms not in the list yet. One component for both places social links are edited, so they look and behave the same.

| | |
|---|---|
| Source | `src/gallery/templates/footer/SocialProfiles.jsx` (default export; `SocialRow` inside) |
| Used in | Client side: `FooterEditor` › Socials tab. Dashboard: Brand kit › Social links (`SocialsBody` in `photographer-dashboard/brand/KitEditors.jsx`) |
| Built on | `Section`, `Field`, `IconButton`, `Button`; platforms from `PLATFORMS` / `socialUrl` in `gallery/templates/footer/config.js` |

## Anatomy

1. **Profiles section**: a `Section` titled `title` ("Your profiles" in the footer, "Social links" in the brand kit).
2. **Note** (optional, `before`): anything above the rows. Both screens pass an `Alert size="sm"` saying where the list comes from.
3. **Empty state**: a dashed `rounded-xl` box, 16px × 20px padding, centred `13-R type-2` "No profiles yet. Add one below."
4. **Rows** (`SocialRow`), 10px apart: a Foundations `Field` (`size="md"`, 40px): the 16px platform logo as its `icon`, `aria-label` the platform name, `maxLength` 120, no autocomplete or spellcheck, the platform's placeholder; a ghost `sm` trash `IconButton` as `trailing` ("Remove {platform}"). The field's `hint` shows the resolved link without `https://`, truncated, or "{Platform} · hidden until filled in".
5. **Add a profile**: a `Section` shown while some platform isn't in the list. Wrapping `Button variant="secondary" size="md" icon={Plus}` with the platform logo and name, 6px apart. A click adds an empty row at the end and removes its button.

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `socials` | `[{ platform, value }]` | | The list, in order. `value` is a handle or a full link. Unknown platforms are skipped. |
| `onChange` | `(list) => void` | | Gets the whole new list on every edit, add and remove. |
| `title` | string | "Your profiles" | The profiles section's title. |
| `hint` | string | "Type a handle or paste a link. Empty ones stay hidden." | The section's hint (screen readers; `Section` doesn't draw hints). |
| `before` | node | | Shown above the rows. |
| `className` | string | | On the profiles section (layout, or the footer's 50% fade while socials are off). |

## Behaviour

- Platforms: Instagram, Facebook, TikTok, Pinterest, YouTube, X, Threads, LinkedIn, Behance, WhatsApp, Website, each at most once.
- A handle becomes the platform's profile link (`socialUrl`); a value starting with `http(s)://` is used as is. Empty rows stay in the list but are hidden on the gallery.
- No validation beyond that: anything typed is kept.

## Tokens

None of its own: `Section`, `Field`, `IconButton`, `Button` and `Alert` tokens. The empty state uses `edge` / `type-2`.

## Accessibility

- Each field is named by its platform; remove buttons say "Remove {platform}".
- Add buttons read as "{Platform}".
