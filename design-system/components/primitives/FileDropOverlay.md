# File drop overlay

The full-screen "drop to add" card shown while files from the computer are dragged over a dashboard drop zone.

| | |
|---|---|
| Source | `src/photographer-dashboard/components/ui.jsx` (`FileDropOverlay`, `useFileDrop`, `UPLOAD_FORMATS`) |
| Used in | Gallery Photos, Design's first-photos screen |
| Built on | framer-motion |

## Anatomy
1. Scrim. 2. Card: upload icon, title, formats line.

## API
| Prop | Type | Default | What it does |
|---|---|---|---|
| `open` | boolean | | Shows it (pass `dragging` from `useFileDrop`). |
| `title` | string | | "Drop to add to Highlights". |

`useFileDrop(onFiles)` returns `{ dragging, zone }`: spread `zone` on the element that takes the drop. Only drags that carry files count; dragging photos inside the page is ignored.

## Variants
| Part | Look |
|---|---|
| Scrim | `--ui--surface-dash-file-drop-scrim` (`surface-0-90`), `backdrop-blur-sm`, `z-50` |
| Card | `--ui--surface-dash-file-drop` (`surface-1`), 2px dashed `--ui--border-dash-file-drop` (`edge-0`), `rounded-3xl`, `px-12 py-10`, `shadow-xl` |
| Title | `20-M` `--ui--text-dash-file-drop-title` (`type-0`), 12px under a 24px `UploadSimple` |
| Line | `13-R` `--ui--text-dash-file-drop-hint` (`type-2`) |

## Motion
| What moves | Property | Duration | Easing | Trigger |
|---|---|---|---|---|
| Overlay | opacity | 0.15s | default | `open` |

## Accessibility
`pointer-events-none`; it's a visual cue only, the drop goes to the zone underneath.

## Content
The line is `UPLOAD_FORMATS`: "JPEG, PNG, WebP or AVIF · resized to 2400px".

## Tokens
`--ui--surface-dash-file-drop-scrim`, `--ui--surface-dash-file-drop`, `--ui--border-dash-file-drop`, `--ui--text-dash-file-drop-title`, `--ui--text-dash-file-drop-hint`.

## Known gaps
None.
