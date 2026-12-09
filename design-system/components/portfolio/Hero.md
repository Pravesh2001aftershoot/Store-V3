# Hero

The portfolio's opening section: an oversized greeting, the photographer's disciplines and bio, two calls to action, a portrait and a strip of key facts.

| | |
|---|---|
| Source | `src/portfolio/components/Hero.jsx` (`export default Hero`) |
| Used in | `PortfolioPage` (`/portfolio`), inside `<main>` before `WorkGrid` |
| Built on | `SplitText`, `Reveal`, `Button`, framer-motion `motion.figure`, `usePortfolio()` (`src/portfolio/data/config.js`) |

`src/pages/Home.jsx` has its own unrelated `Hero`.

## Anatomy

1. **Section**: `<section id="about">`, page width and gutters.
2. **Text column**:
   1. **Greeting**: `<h1>` via `SplitText`.
   2. **Disciplines**: one line, comma-separated.
   3. **Bio**: a paragraph, max 580px.
   4. **CTA row** (optional): "View work" (primary, `icon={ArrowRight} iconPosition="right"` with the `slide` interaction) and "Get in touch" (`outline`).
3. **Portrait**: a `<figure>` with the photographer's photo, `rounded-lg`.
4. **Facts strip** (optional): up to four key–value pairs between two hairlines. "Availability" has a green dot.

## API

No props. Everything comes from `usePortfolio()`:

| Field | Source | What it does |
|---|---|---|
| `greeting` | `intro.greeting`, else "Hello! I’m {firstName}." | The `<h1>`. `SplitText` is keyed on it, so a change replays the reveal. |
| `profile.disciplines` | array | Joined with ", ". |
| `profile.bio` | string | Bio paragraph. |
| `profile.photo` | URL | Portrait (a chosen portfolio photo or an upload overrides it). |
| `profile.availability`, `role`, `location`, `since` | strings / year | Fact values. |
| `intro.buttons` | boolean, default `true` | Shows the CTA row. |
| `intro.facts` | boolean, default `true` | Shows the facts strip. |
| `intro.factList` | `{ availability, focus, location, experience }`, all `true` | Which facts show. |

Saved under `store-v3:portfolio`; edited from the photographer dashboard.

## Variants

| Variant | Background | Text / icon | Border | Shadow | Use for |
|---|---|---|---|---|---|
| Default | Page (`surface-0`, #fafafa) | Greeting `type-0` (#181818), disciplines `type-2` (#71717a), bio `type-1` (#474747) | Facts strip `border-y border-border` (#e4e4e7) | none | The only variant |

Buttons: "View work" is `default` (`primary` #181818); "Get in touch" is `outline` (`surface-1` with a 1px `input` #e4e4e7 border).

## Sizes

| Scale | Piece | Type token | Notes |
|---|---|---|---|
| XS | Fact label | `11-SB` (11/12, 600, +0.5%) uppercase `type-3` (#919191) | |
| S | Fact value | `14-M` (14/20, 500) `type-0` | |
| M | Bio | `16-R-P` (16/24) | Same at every width |
| L | Disciplines | `20-M` (20/24) | |
| XL | Greeting | `48-SB` (48/52) → `72-SB` (72/72, -3%) from `md` → `96-SB` (96/92, -4%) from `xl` | Display tokens |

Buttons are `lg`: 48px tall, 24px side padding, `16-M`. The availability dot is 8px (`h-2 w-2`), `success` (#15803d).

## States

| State | Trigger | What changes |
|---|---|---|
| Default | | As above. |
| Hover | Pointer over a button | "View work" `#181818 → #303030` (`primary-hover`) and the arrow slides; "Get in touch" `surface-1 → surface-2` (#f6f6f6). |
| Focus-visible | Keyboard | Button ring: 2px `ring` (#181818), 2px offset. |
| Pressed | `:active` | Buttons scale to 0.98. |
| Buttons off | `intro.buttons` false | CTA row not rendered. |
| Facts off | `intro.facts` false, or every fact unticked | Strip not rendered. |
| Missing portrait | Image fails | The `surface-2` figure shows at the image's aspect box. |
| Disabled / loading / error / selected | | Not built in. |

## Spacing and layout

- Section: `mx-auto max-w-[1800px] px-4 md:px-8` (16 / 32px gutters), `pt-10` (40px), `md:pt-16` (64px), `lg:pt-20` (80px), `scroll-mt-16` (64px under the sticky header).
- Grid: `items-end`, gap 40px (`gap-10`), 48px from `lg`. From `lg`, 12 columns: text 7 + portrait 5; from `xl`, text 8 + portrait 4.
- Disciplines `mt-5` (20px), `md:mt-6` (24px). Bio `mt-6` (24px), `max-w-[580px]`. CTA row `mt-8` (32px), `flex flex-wrap gap-2` (8px).
- Portrait: `overflow-hidden rounded-lg` (12px), `bg-surface-2`. Image `aspect-[4/5]`, `sm:aspect-[4/3]`, `lg:aspect-[4/5]`, `object-cover`.
- Facts: `mt-12` (48px), `md:mt-16` (64px), `py-6` (24px); 2 columns, 4 from `lg`; `gap-x-6 gap-y-5` (24 / 20px). Value `mt-1.5` (6px), dot gap 8px.

## Responsive behaviour

| Width | Behaviour |
|---|---|
| Phone (< 640) | One column: text, then a 4:5 portrait, then a 2-column facts strip. Greeting `48-SB`. CTAs keep their own width and sit side by side, wrapping. |
| Tablet (640–1023) | Portrait turns 4:3 (`sm`–`md`). Greeting `72-SB` from 768px. Gutters 32px from 768px. |
| Desktop (≥ 1024) | Text and portrait side by side (7 / 5, then 8 / 4 from 1280px), bottom-aligned; portrait back to 4:5. Facts in 4 columns. Greeting `96-SB` from 1280px. |

Phone rules (CLAUDE.md): the two CTAs should go full width and stack (primary on top) on phones; today they don't (see Known gaps). They are in-page anchors, not a screen's primary action, so no bottom fixed bar. No dropdowns.

## Motion

| What moves | Property | Duration | Easing | Trigger |
|---|---|---|---|---|
| Greeting words | `y 110% → 0` in a mask, stagger 0.06s | 0.9s | `[0.22, 1, 0.36, 1]` | In view, once (`SplitText`) |
| Disciplines | `opacity 0 → 1`, `y 16 → 0` | 0.9s | app curve, delay 0.25s | In view, once (`Reveal`) |
| Bio | same | 0.9s | delay 0.35s | In view, once |
| CTA row | same | 0.9s | delay 0.45s | In view, once |
| Portrait | `opacity 0 → 1`, `scale 0.96 → 1` | 1.1s | app curve | Mount |
| Facts strip | `opacity`, `y 12 → 0` | 0.9s | app curve | In view, once |
| Buttons | Button hover, arrow, press | 300ms | CSS default | Hover, press |

`Reveal` triggers when the element is 10% inside the viewport (`margin: '0px 0px -10% 0px'`).

## Accessibility

- The greeting is the page's `<h1>`.
- The portrait's `alt` is "Portrait of {name}".
- "View work" and "Get in touch" are `<a href="#work">` and `<a href="#contact">`; the targets use `scroll-mt-16`, and `html { scroll-behavior: smooth }` scrolls them.
- The availability dot is decorative and has no text alternative; the value carries the meaning.

## Content

- Greeting: "Hello! I’m {firstName}." (limit 40 when edited).
- Buttons: "View work", "Get in touch".
- Fact labels: "Availability", "Focus", "Location", "Experience". Experience reads "Since {year}".

## Usage

- **Do:** keep the bio short enough to sit beside the portrait on desktop.
- **Do:** use `16-R-P` for the bio at every width; it wraps.
- **Don't:** add a third CTA; the row is a primary + secondary pair.

## Known gaps

- On phones the CTAs keep their own width and share a row; CLAUDE.md asks for full width and stacked, primary on top. (`Contact` does this with `w-full sm:w-auto`.)
- The portrait has no loading fade; it zooms in on mount even if the image arrives later.
- No reduced-motion handling for the word reveal and portrait zoom.
