# TextField

The editors' labelled text input: a thin wrapper over the Foundations [Field](../../primitives/Field.md) that adds a show/hide switch and the "required" message. Everything it draws comes from `Field`.

| | |
|---|---|
| Source | `src/gallery/templates/cover/controls.jsx` (`export function TextField`) |
| Used in | Client side: `CoverEditor` (Label, Title, Subtitle, Primary button, Secondary button), `FooterEditor` (Wordmark, Tagline, Button, Email, Location, Terms of use, Privacy policy), `SectionEditor` (Label, Title, Note). Dashboard also imports it: `ShareStep`, `WebsiteEditor`, `GalleryInfoEditor`, `PortfolioEditor`, `GalleryForm`, `AlbumsPage`, `CatalogsPage`, `PackageEditor`, `StorePageScreen` |
| Built on | [Field](../../primitives/Field.md) (`size="md"`, `limit`, `multiline`, `labelAside`), [Switch](../../primitives/Switch.md) |
| Story | Gallery editor/TextField; the parts are in Foundations/Field › With limit, Multiline, With label switch |

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `label` | string | | The field label (a real `<label>`). |
| `hint` | string | | Help under the field. Replaced by an error. |
| `value` / `onChange` | string / `(text) => void` | | Controlled text. `onChange` gets the text, cut to `limit`. |
| `limit` | number | | Passed to `Field`: `maxLength` and the `n/limit` counter (amber from 90%, red at the limit). |
| `multiline` | boolean | false | A two-line textarea. |
| `type` | string | | Input type (`email`, `url`); ignored when multiline. |
| `placeholder` | string | | |
| `onToggle` / `enabled` | `(on) => void` / boolean | — / true | With `onToggle`, a `Switch` sits at the end of the label row (`labelAside`, aria-label "Show {label}"). Off: the field fades to 60% and is disabled. |
| `required` | boolean | false | Empty while enabled shows the error "Required — the client’s name is shown instead". |
| `error` | string | | An error message (turns the border `destructive`). |

## Looks and states

See [Field](../../primitives/Field.md): 40px (`md`) input, `rounded` corners, focus `edge-focus` with the 4px halo, error border and message, disabled fill. The wrapper adds only the 60% fade (`transition-opacity`) when switched off.

## Responsive behaviour

Fills its column at every width. No buttons or option lists of its own.

## Accessibility

- The label is a `<label htmlFor>` tied to the input; the counter sits in the hint row.
- The switch is labelled "Show {label}".

## Known gaps

- The "required" copy is specific to the cover Title; other callers can't change it.
