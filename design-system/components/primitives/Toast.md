# Toast

Short feedback after an action: a dark pill with one line of text and, optionally, an icon and an action. `ToastStack` places and animates them.

| | |
|---|---|
| Source | `src/components/ui/Toast.jsx` (`export function Toast`, `export function ToastStack`) |
| Used in | `Toaster` (`src/gallery/components/Toaster.jsx`, fed by `notify()` in `src/gallery/lib/actions.js`): the gallery and the photographer dashboard. The Builder's notice (`src/pages/Builder.jsx`, `placement="top"`, `Info` icon). |
| Built on | framer-motion (`AnimatePresence`), `cn()` |

## Anatomy

1. **Stack**: a fixed, centred column (`z-[60]`, 8px gap, 16px side padding), `pointer-events-none`.
2. **Pill**: `rounded-full`, dark, `shadow-lg`.
3. **Icon** (optional): 16px, before the text.
4. **Message**: one line, truncated.
5. **Action** (optional): a text button on the right.

## API

`Toast`: `message`, `icon` (Phosphor component), `action` (`{ label, onClick }`), `className` (layout).

`ToastStack`:

| Prop | Type | Default | What it does |
|---|---|---|---|
| `toasts` | `[{ id, message, icon?, action? }]` | | What shows. Keyed by `id`. |
| `placement` | `bottom` · `top` | `bottom` | Where they sit and which way they move in. |
| `className` | string | | Position (`bottom-24` over the phone dock, `bottom-56` over the selection tray, `z-40`). |

Timing lives with the caller: `useToasts()` removes a toast after 2.6s (5s with an action); the Builder after 2.2s.

## Variants

| Variant | Background | Text / icon | Border | Shadow | Use for |
|---|---|---|---|---|---|
| Message | `static-black` | `static-white`, `13-M` | none | `shadow-lg` | Confirmations ("Link copied to clipboard") |
| With action | Same | Action `13-SB`, hover `static-white-10` fill and underline | none | Same | Undo-like follow-ups ("Change") |
| With icon | Same | 16px icon | none | Same | Builder notices |

## Sizes

One size: 36px tall (8px vertical padding), 16px left padding, 16px right (8px with an action), max width the viewport less 32px.

### Tokens (L1)

`--ui--surface-toast` (`static-black`), `--ui--text-toast` (`static-white`), `--ui--surface-toast-action-hover` (`static-white-10`). Storybook: Foundations/Toast › Tokens (L1).

### Dark theme

Mapped to the dark theme: inside `data-theme="dark"` its tokens resolve against the dark L1 values (DesignSystem.md › L1 · Dark). Dark-only choice: `--ui--surface-toast` → `surface-3` (`grey-800`), so the pill lifts off the near-black page; text stays `static-white`. Storybook: every story has the **Theme** control.

## States

| State | Trigger | What changes |
|---|---|---|
| Enter | Added to `toasts` | Fades in, moving 12px up (bottom) or 8px down (top). |
| Exit | Removed | Fades out, moving 8px down (bottom) or 4px up (top). |
| Action hover | Pointer over the action | `static-white-10` fill, underline. |
| Action focus | Keyboard | 2px white ring. |

Only a toast with an action takes clicks; the rest let clicks through.

## Spacing and layout

`fixed inset-x-0`, `bottom-6` (24px) or `top-20` (80px) by default; the gallery raises it to 96px over the phone dock and 224px over the selection tray, animating `bottom` over 300ms.

## Responsive behaviour

| Width | Behaviour |
|---|---|
| Phone (< 640) | Same pill; long messages truncate. The gallery keeps it above the dock. |
| Tablet / desktop | Same. |

## Motion

| What moves | Property | Duration | Easing | Trigger |
|---|---|---|---|---|
| Toast | opacity, y | 0.2s | `[0.22, 1, 0.36, 1]` | Enter / exit |

## Accessibility

The stack is `aria-live="polite"`, so new messages are announced. The action is a real button.

## Content

One short sentence, no full stop needed: "Photo hidden — find it under Hidden", "Added 3 photos to favourites".

## Usage

- **Do:** confirm what just happened and where to find it.
- **Don't:** put anything the person must act on in a toast; use an `Alert` or a dialog.

## Known gaps

- No tones (success, error); every toast is the dark pill.
