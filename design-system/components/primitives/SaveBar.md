# Save bar

Shows while a dashboard form has unsaved changes, with Dismiss and Save.

| | |
|---|---|
| Source | `src/photographer-dashboard/components/SaveBar.jsx` (default export) |
| Used in | Account › Profile, Account › Store, gallery Settings (phones), store editors (phones) |
| Built on | `Button`, framer-motion, `usePhone` |

## Anatomy
1. Container (pill or bar). 2. Status dot. 3. Status line. 4. Dismiss. 5. Save.

## API
| Prop | Type | Default | What it does |
|---|---|---|---|
| `show` | boolean | | Shows it (with its enter / exit motion). |
| `blocker` | string | | Replaces "Unsaved changes" with why it can't be saved yet, and turns the dot red. |
| `onSave` | function | | Save. |
| `onDismiss` | function | | Dismiss (throw the changes away). |

## Variants
| Variant | Width | Background | Text | Buttons |
|---|---|---|---|---|
| Pill | 640px and up | `--ui--surface-dash-save-pill` → `primary`, `0 10px 30px rgba(0,0,0,.22)` shadow | `--ui--text-dash-save-pill` → `type-inverse` | Dismiss `ghost` `md` (`static-white-80`, `static-white` on a `static-white-10` hover), Save `light` `md` |
| Bar | Phones | `--ui--surface-dash-save-bar` → `surface-1-95`, `backdrop-blur-md`, `border-t` `edge-4` | `--ui--text-dash-save-bar` → `type-1` | Save `default` `2xl` over Dismiss `ghost` `2xl`, full width |

## States
| State | What changes |
|---|---|
| Unsaved | Dot `--ui--surface-dash-save-dot-on-pill` → `static-white-60` (pill) or `--ui--surface-dash-save-dot` → `type-3` (bar); "Unsaved changes". |
| Blocker | Dot `--ui--surface-dash-save-dot-blocker` → `destructive`; the `blocker` text. |

## Spacing and layout
Pill: `sticky bottom-4`, `z-20`, centred, `w-fit`, 24px above it (`mt-6`), `py-2 pl-5 pr-2`, 8px gaps, status line `13-M` with a 6px dot. Bar: `fixed` to the screen bottom, `z-40`, `px-4 pt-3`, bottom padding `max(12px, safe-area-inset-bottom)`, 8px gaps. Pages leave room under their content for the bar on phones (`max-sm:pb-56`).

## Motion
| What moves | Property | Duration | Easing | Trigger |
|---|---|---|---|---|
| Pill | opacity 0 → 1, y 16 → 0 | 0.3s | `[0.22, 1, 0.36, 1]` | `show` |
| Bar | y 100% → 0 | 0.45s | `[0.22, 1, 0.36, 1]` | `show` |

## Accessibility
`role="status"`, so the status line is announced when it appears or changes.

## Content
"Unsaved changes" · "Dismiss" · "Save".

## Usage
- **Do:** hide the page's `BottomCTA` while it shows on phones.
- **Don't:** use it where the actions already sit in a header (the Settings step on tablet / desktop keeps Dismiss / Save in its `StickyBar`).

## Tokens
`--ui--surface-dash-save-pill`, `--ui--text-dash-save-pill`, `--ui--text-dash-save-pill-dismiss`, `--ui--text-dash-save-pill-dismiss-hover`, `--ui--surface-dash-save-pill-dismiss-hover`, `--ui--surface-dash-save-dot-on-pill`, `--ui--surface-dash-save-bar`, `--ui--border-dash-save-bar`, `--ui--text-dash-save-bar`, `--ui--surface-dash-save-dot`, `--ui--surface-dash-save-dot-blocker`.

## Known gaps
The pill's shadow is a raw `rgba(0,0,0,.22)` value, not an elevation token. Dismiss on the pill is recoloured through `className` rather than a `Button` variant.
