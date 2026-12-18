# Coachmark

One step of a guided tour. The page dims, the control the step explains is cut out of the dim and ringed, and a card beside it says what the control does, with the step count, Back / Next and Skip tour.

| | |
|---|---|
| Source | `src/components/ui/Coachmark.jsx` (`export function Coachmark`, `COACHMARK_SIDES`) |
| Story | Foundations/Coachmark |
| Used in | Dashboard: the gallery editor's tour (`src/photographer-dashboard/gallery/GalleryTour.jsx`) |
| Built on | `Button`, `IconButton`, `PHONE_STACK`, `useIsPhone`, framer-motion, `createPortal` |

## Anatomy

1. **Dim**: covers the screen (`z-[90]`, portalled into `document.body`) and blocks clicks on the page, so the tour moves only through its own buttons. With `interactive`, four blockers frame the spotlight instead of one full-screen layer, so the target itself can be clicked (a tab to open, a button to press) and the rest of the page stays blocked.
2. **Spotlight**: a box 6px larger than the target on every side, `rounded-xl`, with a 2px ring. Its 9999px shadow is the dim, so the target shows through undimmed. It glides to the next target over 350ms on the app curve.
3. **Card**: 320px wide (never wider than the window less 24px), `rounded-2xl`, 16px padding, the menu shadow.
4. **Count**: "2 of 7", `12-M`. Hidden on a one-step tour.
5. **Title**: `16-M`. **Body**: `14-R-P`.
6. **Footer**: Skip tour (`ghost` `sm`, left) · Back (`outline` `sm`, from step 2) · Next (primary `sm`). The last step's Next reads "Done" and drops Skip tour.

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `open` | bool | | Shows the step. |
| `target` | element · CSS selector | | What the step points at, e.g. `[data-tour="publish"]`. Looked up every frame, so it can mount after the step opens. |
| `title` | node | | The card's heading. |
| `children` | node | | The card's body. |
| `step`, `total` | number | | The 1-based step and the tour's length, for the count. |
| `side` | `bottom` · `top` · `left` · `right` | `bottom` | Which side of the target the card opens on. |
| `onNext` | fn | | Next / Done. |
| `onBack` | fn | | Back. No Back button without it, or on step 1. |
| `onSkip` | fn | | Skip tour, the phone ✕ and Esc. |
| `nextLabel` | string | `Next` | Next's words. Left as `Next`, the last step says "Done". |
| `skipLabel` | string | `Skip tour` | Skip's words (and the ✕'s name on phones). |
| `interactive` | bool | `false` | The target takes clicks through the spotlight. The tour decides what the click does (usually move on, as Next would). |
| `className` | string | | Layout only, on the card. |

### Tokens (L1)

| Token | Points at |
|---|---|
| `--ui--surface-coachmark-scrim` | `scrim-40` |
| `--ui--border-coachmark-spotlight` | `surface-1` |
| `--ui--surface-coachmark` | `surface-1` |
| `--ui--border-coachmark` | `edge-4` |
| `--ui--text-coachmark-count` | `type-3` |
| `--ui--text-coachmark-title` | `type-0` |
| `--ui--text-coachmark-body` | `type-2` |

Storybook: Foundations/Coachmark › Tokens (L1).

## States

| State | What happens |
|---|---|
| Opening | The dim fades in over 200ms; the card fades up 6px over 250ms (app curve). The target scrolls to the middle of the screen. |
| Next / Back | The spotlight glides to the new target; the card fades in beside it. Focus goes to Next, so Enter moves on. |
| Target not in the page yet | The whole screen dims and the card sits in the middle until the target mounts. |
| Skip | Skip tour, the ✕ (phones) or Esc calls `onSkip`. |
| Interactive | The target under the spotlight can be clicked; everything else stays blocked. |

## Placement

12px from the spotlight, centred on it, on `side`. If that side doesn't fit it tries the opposite side; if neither fits (a tall target) the card sits at the bottom of the screen. It always stays 12px inside the window, and follows the target on scroll, resize and layout changes.

## Responsive

Phones (< 640px): the card is docked 12px from the bottom and sides of the screen, full width; when the target would sit under it (the step rail's bottom button), it docks 12px from the top instead. Next and Back stack full width, 48px tall, Next on top (`PHONE_STACK`); Skip tour becomes the ✕ in the card's top row.

## Accessibility

- The card is `role="dialog"` `aria-modal`, named by its title and described by its body.
- Focus moves to Next at every step; Esc skips.
- The dim and spotlight are `aria-hidden`.

## Do and don't

- Do point at one control per step, and say what it does for the photographer, not where it is.
- Do keep a tour short (under 8 steps) and give every tour a way to replay it.
- Do keep the card's button **Next** (and **Done** at the end). When a step wants the photographer to open a tab or press a button, ring it with `interactive` and say "Click …" in the body rather than naming the next step on the button.
- Don't use a coachmark for an error or a confirmation: use `Alert`, `Toast` or `Dialog`.
