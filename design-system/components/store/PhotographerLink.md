# PhotographerLink

The photographer's name as an inline link to their portfolio. It takes the type and colour of the text around it.

| | |
|---|---|
| Source | `src/components/PhotographerLink.jsx` (`export default PhotographerLink`) |
| Used in | Store `Layout` footer, `Home.jsx` (2), `Builder.jsx` (2), gallery `QuickBuy.jsx`, gallery footer `Footer.jsx` (2), cover `Cover.jsx` and `Composed.jsx`. 10 uses. |
| Built on | react-router `Link`, `gallery.photographer` from `src/data/gallery.js`, `cn()` |

## Anatomy

1. **Link**: inline text, the photographer's name.

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `className` | string | | Merged onto the link. Callers set the hover colour (and sometimes the base colour) here. |

## Variants

No variants of its own. Callers pass:

| Variant | Background | Text / icon | Border | Shadow | Use for |
|---|---|---|---|---|---|
| `hover:text-type-0` (6 uses) | none | Inherited; `type-0` (#181818) on hover | none | none | Light surfaces: Home, Builder, QuickBuy, gallery footer |
| `text-type-2 hover:text-type-0` (1 use) | none | `type-2` (#71717a); `type-0` on hover | none | none | Gallery footer credit line |
| `hover:text-static-white` (2 uses) | none | Inherited; white on hover | none | none | Dark surfaces: store footer, full-bleed cover |
| No class (1 use) | none | Inherited | none | none | Composed cover |

## Sizes

No size. It inherits the font from its parent (for example `14-R` in the store footer, `12-R-P` in QuickBuy).

| Scale | Prop value | Height | Padding (x / y) | Gap | Type token | Icon | Radius |
|---|---|---|---|---|---|---|---|
| — | — | Line height of the parent | 0 | — | Inherited | — | — |

## States

| State | Trigger | Background | Text / icon | Border / ring | Other |
|---|---|---|---|---|---|
| Default | | — | Inherited | — | No underline |
| Hover | Pointer over | — | Caller's hover colour | — | Underline, 2px offset (`underline-offset-2`) |
| Focus-visible | Keyboard | — | — | Browser default outline | No underline on focus |
| Pressed, selected, disabled, loading, error, empty | | | | | Not handled. |

## Spacing and layout

Inline. No padding or margin.

## Responsive behaviour

| Width | Behaviour |
|---|---|
| All | Inline text; wraps with its sentence. |

## Motion

| What moves | Property | Duration | Easing / spring | Trigger |
|---|---|---|---|---|
| Link | colour, underline | 150ms | Tailwind default `transition` | Hover |

## Accessibility

- A real link (`<a>`) to `/portfolio`.
- `title="View {photographer}’s portfolio"` adds a tooltip. Its text is the photographer's name.

## Content

- Text: `gallery.photographer` ("Esteban Gill").
- Tooltip: "View Esteban Gill’s portfolio".
- Typical sentences around it: "Every order is reviewed by {name} before it goes to print, so colour and crop are exactly right." (Home), "{name} reviews every crop before your order goes to print." (Builder, QuickBuy), "Photographed by {name}" / "Photos by {name}" (gallery footer).

## Usage

- **Do:** use it wherever the photographer's name appears, so it always leads to the portfolio.
- **Do:** pass a hover colour that contrasts with the surface.
- **Don't:** put it inside another link or a button.

## Known gaps

- No underline or colour change on keyboard focus, only on hover.
- It always opens in the same tab, so clicking it in the Builder or QuickBuy leaves the order in progress.
- The name comes from the single `gallery` object, not the active gallery.
