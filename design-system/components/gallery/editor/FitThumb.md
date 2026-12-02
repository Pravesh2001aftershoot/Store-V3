# FitThumb

Renders its children at a desktop width and scales them down to fit a card, so template thumbnails look like the real thing.

| | |
|---|---|
| Source | `src/gallery/templates/editor/FitThumb.jsx` (`export default FitThumb`) |
| Used in | `FooterEditor` template cards (natural height, a real `Footer` at 1280px) and `SectionEditor` template cards (`aspect="3/1"`, `className="bg-background"`, a real `SectionHeader`). The dashboard doesn't import it directly; it shows up there through those two editors in `DesignStep`. `CoverEditor` doesn't use it: its cards use a private `ScaledThumb` (1200px, fixed 4:3). |
| Built on | React `useLayoutEffect` + `ResizeObserver`, CSS `transform: scale()`, `cn()` |

## Anatomy

1. **Box**: the card-sized frame, `relative overflow-hidden`, `rounded-[10px]`, `surface-2` (#f6f6f6) by default. `inert`.
2. **Inner**: an absolutely positioned layer at the full render width (`width` px), scaled from its top-left corner (`origin-top-left`).
3. **Children**: the real component (a footer or a heading), rendered at desktop size.

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `children` | node | | What to render and shrink. |
| `width` | number | `1280` | Render width in px. The scale is `box width ÷ width`. |
| `aspect` | string (CSS `aspect-ratio`) | | Without it, the box takes the content's scaled height. With it (for example `'3/1'`), every box is the same shape and the content is centred, shrunk further if it's too tall. |
| `className` | string | | Merged with `cn()`, for example `bg-background` to swap the backdrop. |

## Variants

| Variant | Background | Text / icon | Border | Shadow | Use for |
|---|---|---|---|---|---|
| Natural height (no `aspect`) | `surface-2` | from children | none | none | Footer templates, whose heights differ |
| Fixed aspect (`aspect`) | `surface-2`, or `background` (#fafafa) via `className` | from children | none | none | Heading templates, all the same 3:1 frame |

## Sizes

The box width comes from its parent; there's no size prop.

| Scale | Prop value | Height | Padding (x / y) | Gap | Type token | Icon | Radius |
|---|---|---|---|---|---|---|---|
| XS | — | — | — | — | — | — | — |
| S | — | — | — | — | — | — | — |
| M | default | Natural: content height × scale (a 1280px footer in the 356px-wide card body ≈ 0.28×). Aspect: width ÷ ratio (about 119px for 3:1 in the 400px pane) | 0 | — | from children | — | 10px (`rounded-[10px]`) |
| L | — | — | — | — | — | — | — |

## States

| State | Trigger | What changes |
|---|---|---|
| Default | Measured | Scale = box width ÷ `width`. With `aspect`, scale = min(that, box height ÷ content height), and the content is offset to centre it (`top` / `left`). |
| Before first measure | First render | `w` is 0, so the scale falls back to `0.27` and the content height to `600px` until the `ResizeObserver` fires. |
| Content too tall (aspect) | Content height × scale > box height | Shrinks further so the whole thing fits, centred both ways. |
| Hover, focus, selected, disabled | | None. The box is `inert`; the card around it owns hover and selected styles. |
| Loading, error, empty | | Not handled. Empty children give an empty `surface-2` box. |

## Spacing and layout

- Box: `relative overflow-hidden rounded-[10px] bg-surface-2`. Height is set inline: `aspectRatio` with `aspect`, `height: contentHeight × scale` without.
- Inner: `absolute origin-top-left`, `width` px wide, `transform: scale(s)`, `top` / `left` offsets only with `aspect`.
- A `ResizeObserver` watches both the box and the inner layer, so it re-scales when the card resizes or the content changes height. The effect re-runs only when `width` changes.

## Responsive behaviour

| Width | Behaviour |
|---|---|
| Phone (< 640) | Scales to the sheet's card width. The content is still rendered at 1280px, so the thumbnail shows the desktop layout. |
| Tablet (640–1023) | Same, at the 400px pane's card width. |
| Desktop (≥ 1024) | Same. |

No CLAUDE.md phone rules apply: it has no buttons or options.

## Motion

None. Scale changes apply instantly when the observer fires.

## Accessibility

- The box is `inert`, so nothing inside can be focused or clicked. Links in a footer thumbnail don't navigate, and screen readers skip the content.
- The card that wraps it must carry the accessible name and state (both editors use `aria-label="<name> template"` and `aria-pressed`).

## Content

None of its own.

## Usage

- **Do:** use `aspect` when cards should line up in a uniform list; leave it out when each template's own height matters.
- **Do:** render the real component inside, with the current content, so the thumbnail updates live.
- **Don't:** put interactive controls inside and expect them to work; the box is `inert`.

## Known gaps

- `rounded-[10px]` is a literal; `rounded-md` resolves to the same 10px and should be used.
- The `0.27` / `600px` fallback can show a wrongly sized frame for one paint before the first measure.
- `CoverEditor` has its own copy of this idea (`ScaledThumb`, 1200px, starting scale `0.14`, fixed 4:3) instead of using `FitThumb`.
