# PackageCollage

A 4:3 collage of up to three product mockups that shows what's in a package.

| | |
|---|---|
| Source | `src/components/PackageCard.jsx` (`export function PackageCollage`) |
| Used in | `PackageCard` (`counts={SHOW_BADGES}`, `false` for now, so no "× N" badges on the cards), and Quick buy's package rows (`PackageRow` in `src/gallery/components/QuickBuy.jsx`: an 84px square thumbnail, `counts={false}`). 2 uses. (`PackageDetail.jsx` lays out its own mockup grid.) |
| Built on | `ProductMockup`, `Badge`, `defaultVariant()` from `src/lib/pricing.js`, `productById` from `src/data/catalog.js`, `cn()` |

## Anatomy

1. **Grid**: 2 columns × 2 rows at 4:3.
2. **Cells**: the first three slots. The first spans both rows on the left; the second and third stack on the right.
3. **Mockups**: a `ProductMockup` per cell with the slot's variant and the default photos.
4. **Quantity badge** (optional): "× N" bottom left when a slot has more than one.

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `pkg` | package | required | Uses `pkg.slots` (`id`, `productId`, `qty`, `variant`). Slots after the third are left out. |
| `counts` | boolean | `true` | Shows the "× N" badge on slots with more than one piece. Off for small thumbnails, where the badges would cover the mockups. |
| `className` | string | | Merged onto the grid (layout only: size, aspect, gap, radius). `PackageCard` passes none; Quick buy passes `aspect-square w-[84px] gap-0.5 rounded-lg`. |

## Variants

| Variant | Background | Text / icon | Border | Shadow | Use for |
|---|---|---|---|---|---|
| 3+ slots | Each cell's mockup scene (`.wall`, or `surface-2` #f6f6f6 for digital) | — | none | none | Most packages |
| 2 slots | Same; bottom-right cell empty (shows the parent's background) | — | none | none | Two-product packages (The Keepsake) |
| 1 slot | Left cell only; right column empty | — | none | none | Not used by the delivered catalog |

The quantity badge is `Badge` default tone: `surface-1-90` (#ffffff at 90%) with `backdrop-blur`, `type-0` (#181818) text, 1px `border` (#e4e4e7).

## Sizes

Fixed size. One row. Width from the parent, height from the 4:3 ratio.

| Scale | Prop value | Height | Padding (x / y) | Gap | Type token | Icon | Radius |
|---|---|---|---|---|---|---|---|
| — | — | Width × 3/4 | 0; badge 10 / 2px (`px-2.5 py-0.5`) | 6px (`gap-1.5`) | Badge `11-M` (11/12, 500) | — | None on the grid (the parent clips it); badge `rounded-full` |

## States

| State | Trigger | What changes |
|---|---|---|
| Default | | Up to three mockups. |
| Multiple of a product | `slot.qty > 1` | "× N" badge, 8px from the cell's bottom and left (`bottom-2 left-2`). |
| Hover | | None of its own. `PackageCard` scales its wrapper to 1.04. |
| Focus, pressed, selected, disabled, loading, error, empty | | Not handled. |

## Spacing and layout

- `grid aspect-[4/3] grid-cols-2 grid-rows-2 gap-1.5 overflow-hidden`.
- Cell: `relative overflow-hidden`; the first adds `row-span-2`.
- Mockup: `!aspect-auto h-full`, overriding the mockup's 4:5 so it fills the cell.

## Responsive behaviour

| Width | Behaviour |
|---|---|
| All | Scales with its container. No breakpoints. |

## Motion

None of its own. Mockups keep their layout motion (600ms, `[0.22, 1, 0.36, 1]`).

## Accessibility

Decorative: mockup images are `alt=""`. The badge text "× N" is read out with the card's text.

## Content

"× N" (for example "× 4").

## Usage

- **Do:** use it inside a clipping, rounded parent (`PackageCard`'s `rounded-xl overflow-hidden`).
- **Don't:** rely on it to show every slot; only three fit.

## Known gaps

- With two slots the bottom-right cell is empty, and with one slot the right column is empty.
- Slots beyond three aren't hinted ("+N" or similar).
- Mockups use the catalog's default photos, not the client's.
- `!aspect-auto` uses `!important` to override the mockup's aspect.
