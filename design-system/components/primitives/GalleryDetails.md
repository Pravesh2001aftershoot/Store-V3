# Gallery details

A gallery's facts as label / value rows: the Galleries card's ⓘ popover and an expanded table row.

| | |
|---|---|
| Source | `src/photographer-dashboard/galleries/GalleryDetails.jsx` (`GalleryDetails`, `useGalleryMeta`, `StatusTag`, `createdOn`) |
| Used in | `GalleryCard` popover (every field but `status`), `GalleriesTable` row; `StatusTag` on the `GalleryCard` cover |
| Built on | `Badge` |

## Anatomy
1. `dl`. 2. Row (label, value). Status value is a `Badge` `md`.

## API
| Prop | Type | Default | What it does |
|---|---|---|---|
| `meta` | object | | `useGalleryMeta()(gallery)`: `catalog`, `kit`, `genre`, `created`, `published`. |
| `count` | number | | File count, shown as "N files". |
| `fields` | array | all | Which rows, in order: `catalog`, `kit`, `files`, `genre`, `created`, `status`. |
| `layout` | `list` \| `grid` | `list` | Label left / value right, or label over value in columns (2, 4 from `lg`). |

## Variants
`list`: label `13-R type-2`, value `13-M type-0` right-aligned, 12px between rows. `grid`: label `12-R type-3`, value `13-M type-0`, 24px × 16px gaps. Values truncate; unset ones read `—`.

## States
Status: Published `Badge` `success`, Draft `Badge` `neutral`.

## Tokens
`type-0`, `type-2`, `type-3` (L1) plus the `Badge` tokens.
