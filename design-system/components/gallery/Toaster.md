# Toaster

The stack of short confirmation messages at the bottom of the screen, fed by `notify(message, action)`.

| | |
|---|---|
| Source | `src/gallery/components/Toaster.jsx` (`export default Toaster`); store in `src/gallery/lib/actions.js` (`notify`, `useToasts`) |
| Used in | `GalleryPage` (`raised={selecting || isPhone}`) and `PhotographerDashboard` (`src/photographer-dashboard/PhotographerDashboard.jsx`, not raised). Messages come from `notify()` calls across the gallery (downloads, share, favourites, hide, sets, sign-in) and the dashboard. |
| Built on | The Foundations [Toast / ToastStack](../primitives/Toast.md) (pill, action and animation), a module-level pub/sub in `actions.js` |

## Anatomy

1. **Stack**: a fixed, full-width column, centred, that lets clicks through.
2. **Toast**: a dark pill holding the message.
3. **Action** (optional): a text button at the end of the pill, for example "Change".

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `raised` | boolean | `false` | Lifts the stack from 24px to 96px above the bottom, clear of the selection bar or phone dock. |

To show a toast, call `notify(message, action?)` from anywhere:

| Argument | Type | What it does |
|---|---|---|
| `message` | string | The text. One line; truncates. |
| `action` | `{ label, onClick }` | Optional button. Keeps the toast for 5s instead of 2.6s. |

## Variants

| Variant | Background | Text / icon | Border | Shadow | Use for |
|---|---|---|---|---|---|
| Message | `--ui--surface-toast` (`static-black`) | `text-13-m` (13/20, 500) `--ui--text-toast` | none | Tailwind `shadow-lg` | Confirmations and errors (no separate error style) |
| With action | `--ui--surface-toast` | Message as above; action `text-13-sb` (13/16, 600) white | none | `shadow-lg` | A follow-up, such as changing a remembered download size |

## Sizes

| Scale | Prop value | Height | Padding (x / y) | Gap | Type token | Icon | Radius |
|---|---|---|---|---|---|---|---|
| XS | — | — | — | — | — | — | — |
| S | — | 36px | 16px left, 16px right (8px with an action) / 8px | 8px | `text-13-m` | — | full |
| M | — | — | — | — | — | — | — |
| L | — | — | — | — | — | — | — |

Fixed size: one row. The action button is 24px tall (`px-2.5 py-1`, 10 / 4px).

## States

| State | Trigger | Background | Text / icon | Border / ring | Other |
|---|---|---|---|---|---|
| Default | `notify()` | `--ui--surface-toast` | `--ui--text-toast` | | Stays 2.6s, then leaves. Doesn't take clicks. |
| With action | `notify(msg, action)` | | | | Takes clicks (`pointer-events-auto`). Stays 5s. |
| Hover (action) | Pointer over | `--ui--surface-toast-action-hover` (`static-white-10`) | | | Underline, 2px offset. |
| Focus-visible (action) | Keyboard focus | | | 2px `--ui--text-toast` ring | |
| Raised | `raised` | | | | Stack at 96px instead of 24px. |
| Several | More `notify()` calls | | | | Stack in order, 8px apart. |
| Pressed / Disabled / Loading / Error / Empty | | | | | None. With no toasts, the stack is empty. |

## Spacing and layout

- Stack (`ToastStack`, `placement="bottom"`): `fixed inset-x-0 z-[60]`, `flex flex-col items-center`, 8px gap, 16px side padding, `bottom-6` (24px) or `bottom-24` (96px). `pointer-events-none`.
- Toast: `inline-flex items-center gap-2` (8px), `rounded-full`, `max-w-full`, `py-2` (8px), `pl-4` (16px), `pr-4` (16px) or `pr-2` (8px) with an action.
- Message: `min-w-0 truncate`. Action: `shrink-0`.
- `z-[60]` sits above the nav and dock (`z-40`), the lightbox and the selection bar (`z-50`), and below `BottomSheet` (`z-[80]`) and `ScreenshotGuard` (`z-[200]`).

## Responsive behaviour

| Width | Behaviour |
|---|---|
| Phone (< 640) | Always raised (96px) in the gallery, above the dock. Long messages truncate within the 16px gutters. |
| Tablet (640–1023) | 24px from the bottom; 96px while selecting. |
| Desktop (≥ 1024) | Same as tablet. |

The action is an inline text button, an exception to the phone full-width rule.

## Motion

| What moves | Property | Duration | Easing / spring | Trigger |
|---|---|---|---|---|
| Toast | Enter `opacity 0 → 1`, `y 12 → 0`; exit `opacity → 0`, `y → 8` | 0.2s | `[0.22, 1, 0.36, 1]` | Shown / timed out |
| Stack | `bottom` 24px ↔ 96px | 300ms | Tailwind default curve | `raised` changes |
| Action | background | 150ms | Tailwind default `transition` | Hover |

## Accessibility

- The stack is `aria-live="polite"`, so new messages are announced.
- Toasts can't be dismissed by hand; they time out. An action disappears after 5s, which is short for keyboard and screen reader users.
- The action is a native `<button>` with its label as text.

## Content

Examples from the gallery: "Link copied to clipboard", "Couldn’t share this photo", "Downloading {name} · {size} · {note}", "Downloading N photos…", "N links copied to clipboard", "You can keep up to 2 sets — delete one to make another", "Welcome, {first name}", "Signed in as {email}". Action label: "Change".

## Usage

- **Do:** use `notify()` for short, past-tense feedback that needs no decision.
- **Do:** pass `raised` whenever a bottom bar is showing.
- **Don't:** put essential information or a required decision in a toast; it times out.
- **Don't:** use it for long messages; it truncates to one line.

## Known gaps

- No error or success styling; every toast is the same dark pill.
- No manual dismiss, and no pause on hover or focus.
- `shadow-lg` is Tailwind's default, not a documented shadow.
- `notify()` reaches every mounted `Toaster`, so two would show each message twice.
- The stack moves with Tailwind's default curve, not the app curve.
