# BrandKitEditors

The Brand kit's own editors — Logo, Watermark and Terms & conditions — in the gallery editor's shell (`EditorPane`), plus the panel a gallery's Design step uses to edit its kit in place.

| | |
|---|---|
| Source | `src/photographer-dashboard/brand/KitEditors.jsx` (`LogoEditor`, `WatermarkEditor`, `TermsEditor`, `KitPanelEditor`; bodies `LogoBody`, `WatermarkBody`, `TermsBody`) |
| Used in | Dashboard › Brand kit (`BrandKitTab.jsx`, one editor per part, docked); Design step › Brand kit (`KitPanelEditor`, tabs) |
| Built on | `EditorPane`, `Section`, `Segmented`, `TextField`, `PositionGrid`, `Slider`, `Switch`, `Button`, `IconButton`, `Label` |

The kit's gallery template (Cover, Grid, Collection headings, Footer) has no editor of its own here: the Brand kit tab docks the gallery's `CoverEditor`, `GridEditor`, `SectionEditor` (Collection headings) and `FooterEditor`, saved to the kit.

## Anatomy

1. **Pane**: `EditorPane` (docked `inline`, or the bottom sheet below 960px). Title: Customize logo · Customize watermark · Terms & conditions · Brand kit. Footer: Reset all.
2. **Logo**: Use (Images / Text logo); Logo images (two upload rows: Dark logo on a white swatch, Light logo on a black swatch) or Text logo (Name, Font, Bold, Capitals, Wide spacing); Size (On the cover, In the footer: Small / Medium / Large).
3. **Watermark**: Show watermark; Mark (Text or Image: text, colour or upload); Appearance (Size, Opacity, Rotation sliders; Flip horizontally, Flip vertically); Placement (the 3 × 3 grid; Distance from the edge); Show on (Photo grid, Full-size view). Everything under the switch fades to 50% and stops taking input while it's off.
4. **Terms**: Show terms; Title (40); Terms (4,000, multi-line). Errors: "Add your terms, or turn this off".
5. **Brand kit panel** (Design step): tabs Logo · Watermark · Terms · Kit. The first three show a note "You're editing *kit*. N galleries use this kit…". Kit: Apply the kit's template here, Save this gallery's style to the kit, Open Brand kit.

## API

| Prop | Type | What it does |
|---|---|---|
| `kit` | kit object | The kit being edited (`src/data/brandKits.js`). |
| `onEdit` | `(area, patch) => void` | Changes one area (`'logo'`, `'watermark'`, `'terms'`); saves as you go. |
| `photo` | photo | Backdrop of the watermark's position grid. |
| `galleryId` | string | `KitPanelEditor` only: the gallery the Kit tab acts on. |
| `open`, `onClose`, `phone`, `peek`, `onPeek`, `inline` | | As every `EditorPane` editor. |

## Upload rows

`MarkUpload`: a 128 × 80px swatch (`bg-static-white`, `bg-static-black`, or a `surface-2` checkerboard for a mark of any colour) showing the image `object-contain`, "None yet" when empty; Upload / Replace (secondary `md` button) and a ghost trash `IconButton` to remove. Accepts PNG, SVG, JPEG, WebP up to 5 MB; anything but SVG is scaled to 800px on its long edge (PNG keeps transparency). A bad file shows the reason in `text-destructive` under the row.

## Tokens

Only the shared editor tokens (`Section`, `Label`, `Slider`, `Switch`, `Tabs`). The swatches use `static-white` / `static-black`.
