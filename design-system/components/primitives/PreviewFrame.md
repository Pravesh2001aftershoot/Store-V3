# Preview frame

The live preview of a client page in the dashboard's editors: a toolbar, then the page at a real device width, scaled to fit.

| | |
|---|---|
| Source | `src/photographer-dashboard/components/PreviewFrame.jsx` (default export, `PreviewTools`) |
| Used in | Gallery Design, Website, Brand kit, Template editor, Campaign editor, store product and package screens (`EditorScreen`) |
| Built on | `Segmented` (device switch), `IconButton` `clear` `sm`, `lib/embed.js` messages |

## Anatomy
1. Toolbar (56px): live dot + label, or `heading`; device switch; Reload; Open; `actions`. 2. Stage. 3. Page card (iframe, or `children`).

## API
| Prop | Type | Default | What it does |
|---|---|---|---|
| `src` | string | | The client page to load (`?embed=1` is added). |
| `href` | string | `src` | What Open loads in a new tab. |
| `target` | any | | The part to show, posted to the page on load and when it changes. |
| `data` | any | | An unsaved draft, posted to the page when it's ready and whenever it changes. |
| `fit` | boolean | `false` | Phones: no device switch, the page at the frame's own width, no card. |
| `label` | string | `Live preview` | Toolbar label and the iframe's title. |
| `heading` | node | | Replaces the live dot and label. |
| `actions` | node | | After Open. |
| `toolbar` | boolean | `true` | `false` hides it; the screen shows `PreviewTools` and passes `device` and `reloadKey`. |
| `device` | `desktop` \| `tablet` \| `phone` | own state | Controlled device. |
| `reloadKey` | number | `0` | Bump to reload. |
| `widths` | object | | Overrides the device widths (px). |
| `bare` | boolean | `false` | No page card; `children` centred on the stage. |
| `children` | node | | Shown instead of the iframe, in a scrolling page at the device width. |

`PreviewTools`: `device`, `onDevice`, `onReload`, `href`, `fit`, `switchClassName`.

## Variants
Devices: Desktop 1280px, Tablet 820px (at most 1180px tall), Phone 390px (at most 844px tall). The page is scaled down to fit the stage with 24px padding, so its breakpoints are real.

| Part | Look |
|---|---|
| Toolbar | `--ui--surface-dash-preview-toolbar` (`surface-1`), `--stroke` bottom edge `--ui--border-dash-preview-toolbar` (`edge-4`), `px-3`, 8px gaps; label `13-M` `--ui--text-dash-preview-label` (`type-0`); an 8px pinging `--ui--surface-dash-preview-live` (`success`) dot |
| Stage | `--ui--surface-dash-preview` (`surface-2`) |
| Page card | `--ui--surface-dash-preview-page` (`surface-0`), `rounded-xl`, a `--stroke` ring `--ui--ring-dash-preview-page` (`scrim-5`), soft shadow |

## Responsive behaviour
Screens pass `fit` on phones; the device switch is 132px wide.

## Accessibility
The iframe is titled by `label`. Reload and Open are named `IconButton`s.

## Tokens
`--ui--surface-dash-preview`, `--ui--surface-dash-preview-toolbar`, `--ui--border-dash-preview-toolbar`, `--ui--surface-dash-preview-live`, `--ui--text-dash-preview-label`, `--ui--surface-dash-preview-page`, `--ui--ring-dash-preview-page`.

## Known gaps
The page card's shadow is raw `rgba` values, not an elevation token. Storybook shows it with `children`: a client route can't load inside Storybook's iframe.
