# BrandLogo

The studio's logo as the gallery's brand kit sets it: an image (the kit's light or dark logo) or a text logo, scaled by the kit's size.

| | |
|---|---|
| Source | `src/components/BrandLogo.jsx` (`export default BrandLogo`); settings in `src/data/brandKits.js` |
| Used in | `Cover` (top bar and in-text), `Composed` covers, every `Footer` template |
| Built on | `useBrandKit()` (the kit of the current gallery), `LOGO_SIZES`, `LOGO_FONTS` |

## Anatomy

1. **Image logo**: an `<img>` at the template's logo height × the kit's size; `object-contain`, left aligned.
2. **Text logo**: a single line of the kit's name in its font (`Sans`, `Serif`, `Mono`), at 80% of the logo height; bold, capitals and wide spacing are kit settings.

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `gallery` | `{ logo, studio }` | | The studio's own logo, used when the kit has none. |
| `tone` | `'on-dark' \| 'on-light'` | | What the logo sits on. `on-dark` uses the kit's **light** logo (white text for a text logo), `on-light` its **dark** logo (`type-0` text). |
| `where` | `'cover' \| 'footer'` | `'cover'` | Which of the kit's two sizes applies. |
| `h` | CSS length | | Sets `--logo-h`, the template's own logo height (e.g. `clamp(18px, 2.4cqw, 30px)`). |
| `className`, `style` | | | Layout only. Templates set `--logo-h` with `[--logo-h:28px] @3xl:[--logo-h:32px]`. |

## Variants

| Kit setting | Result |
|---|---|
| Images, the logo for this tone added | That image, as is |
| Images, only the other tone added | The other image, recoloured: `brightness-0 invert` (white) on dark, `brightness-0` (black) on light |
| Images, none added | The studio's `gallery.logo`, recoloured the same way |
| Text logo with a name | The name as text. A text logo with no name falls back to the image rules |

## Sizes

Height = `--logo-h` × scale.

| Kit size | Scale | Cover top bar (28px / 32px from 768px) | Footer (24px) |
|---|---|---|---|
| Small | 0.75 | 21 / 24px | 18px |
| Medium | 1 | 28 / 32px | 24px |
| Large | 1.4 | 39 / 45px | 34px |

## Tokens

Colours come from the logo file. A text logo is `static-white` on dark and `type-0` on light. No component tokens.

## Accessibility

The image's `alt` is the studio name; a text logo is a `role="img"` with the name as its label.
