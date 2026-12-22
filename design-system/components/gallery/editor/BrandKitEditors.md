# BrandKitEditors

The Brand kit's own editors — Logo, Watermark, Terms & conditions and Social links — in the gallery editor's shell (`EditorPane`). (A gallery's look — cover, grid, headings, footer — is a template, not part of the kit.)

| | |
|---|---|
| Source | `src/photographer-dashboard/brand/KitEditors.jsx` (`LogoEditor`, `WatermarkEditor`, `TermsEditor`, `SocialsEditor`; bodies `LogoBody`, `WatermarkBody`, `TermsBody`, `SocialsBody`) |
| Used in | Dashboard › Brand kit (`BrandKitTab.jsx`, one editor per part, docked) |
| Built on | `EditorPane`, `SocialProfiles`, `Alert`, `Section`, `Segmented`, `TextField`, `PositionGrid`, `Slider`, `Switch`, `Button`, `IconButton`, `Label` |


## Anatomy

1. **Pane**: `EditorPane` (docked `inline`, or the bottom sheet below 960px). Title: Customize logo · Customize watermark · Terms & conditions · Social links. No Reset: docked, the pane has no footer; as a bottom sheet the footer has only Done.
2. **Logo**: Use (Images / Text logo); Logo images (two upload rows: Dark logo on a white swatch, Light logo on a black swatch) or Text logo (Name, Font, Bold, Capitals, Wide spacing); Size (On the cover, In the footer: Small / Medium / Large).
3. **Watermark**: Show watermark; Mark (Text or Image: text, colour or upload); Appearance (Size, Opacity, Rotation sliders; Flip horizontally, Flip vertically); Placement (the 3 × 3 grid; Distance from the edge); Show on (Photo grid, Full-size view). Everything under the switch fades to 50% and stops taking input while it's off.
4. **Terms**: Show terms; Title (40); Terms (4,000, multi-line). Errors: "Add your terms, or turn this off".
5. **Social links**: `SocialProfiles` titled "Social links", with an `Alert size="sm"` above the rows: "Galleries using this kit show these in their footer. A gallery can still change its own." Rows and "Add a profile" as in [SocialProfiles](SocialProfiles.md). Until the kit has its own list (`socials: null`) it shows the profile's defaults (Instagram from the profile, Facebook empty); the first edit saves the list to the kit.

## API

| Prop | Type | What it does |
|---|---|---|
| `kit` | kit object | The kit being edited (`src/data/brandKits.js`). |
| `onEdit` | `(area, patch) => void` | Changes one area (`'logo'`, `'watermark'`, `'terms'`, or `'socials'` with the whole list); saves as you go. |
| `photo` | photo | Backdrop of the watermark's position grid. |
| `open`, `onClose`, `phone`, `peek`, `onPeek`, `inline` | | As every `EditorPane` editor. |

## Upload rows

`MarkUpload`: a 128 × 80px swatch (`bg-static-white`, `bg-static-black`, or a `surface-2` checkerboard for a mark of any colour) showing the image `object-contain`, "None yet" when empty; Upload / Replace (secondary `md` button) and a ghost trash `IconButton` to remove. Accepts PNG, SVG, JPEG, WebP up to 5 MB; anything but SVG is scaled to 800px on its long edge (PNG keeps transparency). A bad file shows the reason in `text-destructive` under the row.

## Tokens

Only the shared editor tokens (`Section`, `Label`, `Slider`, `Switch`, `Tabs`). The swatches use `static-white` / `static-black`.
