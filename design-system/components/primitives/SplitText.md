# SplitText

A large heading whose words rise into view one after another from behind a mask.

| | |
|---|---|
| Source | `src/components/ui/index.jsx` (`export function SplitText`) |
| Used in | 11 places: `Home` (5: hero `h1`, and the category, "How it works", bestsellers and packages `h2`s), `Shop`, `Packages`, `Cart`, portfolio `Hero` and `WebsitePage` (2: split and full-bleed hero) |
| Built on | framer-motion (`motion[as]`, variants, `whileInView`, `staggerChildren`), `useState` |

## Anatomy

1. **Heading**: a `motion` element (`<h1>` by default) that carries the caller's type classes and runs the stagger.
2. **Word mask** (one per word): an `inline-block` span with `overflow-hidden`, `pb-[0.08em]` so descenders aren't clipped, and `align-bottom`.
3. **Word**: an inner `inline-block` motion span holding the word and the space after it (none after the last word). This is what slides up.

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `text` | string | | The heading. Split into words on single spaces (`text.split(' ')`). |
| `as` | key of `motion` | `'h1'` | Element to render. 5 callers pass `'h2'` (the `Home` section headings); the rest use `h1`. |
| `delay` | number (seconds) | `0` | Wait before the first word moves (`delayChildren`). Only the `Home` hero sets it (`0.1`). |
| `className` | string | | Passed to the heading. This is where the type token goes: `text-48-sb md:text-72-sb` (Shop, Packages), `text-48-sb sm:text-60-sb lg:text-72-sb` (Home hero), `text-48-sb md:text-72-sb xl:text-96-sb` (portfolio Hero), `text-36-sb md:text-48-sb` (Home section heads), `text-48-sb md:text-60-sb` (Cart). |

To replay the animation when the text changes, callers remount it with a `key`: `key={hero.headline}` (website), `key={greeting}` (portfolio), `key={cat?.id || 'all'}` (Shop category).

## Variants

Not applicable. The look comes from the caller's type classes.

## Sizes

Not applicable. Size comes from the type token in `className`. In use it ranges from `36-SB` (36/40) to `96-SB` (96/92, -4% tracking).

## States

| State | Trigger | What changes |
|---|---|---|
| Hidden | Mounted, not yet in view | Each word sits at `y: 110%`, below its mask, so the heading is blank but takes its full height. |
| Shown | Enters the viewport | Words rise to `y: 0`, 60ms apart. |
| Live text (after shown) | `text` changes without a remount (the dashboard's live preview, as someone types) | Once `onViewportEnter` has fired, every word renders with `initial={false}` and `animate="show"`, so new words appear in place straight away instead of waiting for an entrance that already ran. |
| Hover, focus, pressed, selected, disabled, loading, error | | Not applicable. |
| Empty | `text` is `''` | Renders an empty heading with one empty word mask. |

## Spacing and layout

- No spacing of its own; callers add margins (`mt-4`) and widths (`max-w-[620px]`, `max-w-[640px]`, `max-w-[900px]`).
- Each word is an inline block, so lines break only between words. Callers add `break-words` for long single words.
- The `pb-[0.08em]` on each mask adds a little height below every line, so the heading is slightly taller than the plain token line height.

## Responsive behaviour

| Width | Behaviour |
|---|---|
| All widths | Same animation. Line breaks follow the width; words on later lines rise in the same order. |

## Motion

| What moves | Property | Duration | Easing | Trigger |
|---|---|---|---|---|
| Each word | `y` `110%` → `0` (of its own height) | 900ms | app curve `[0.22, 1, 0.36, 1]` | Heading enters the viewport (`whileInView="show"`, `once: true`) |
| Word to word | stagger | 60ms between words (`staggerChildren: 0.06`) | | |
| First word | start delay | `delay` (`delayChildren`) | | |

The viewport has no margin, so it starts as soon as any part of the heading is on screen. A 6-word heading finishes about 0.9 + 5 × 0.06 = 1.2s after it starts.

## Accessibility

- The heading is a real `<h1>` / `<h2>` with the full text in the DOM, so screen readers read it as one heading.
- It does not respect `prefers-reduced-motion`.
- Words are hidden by `overflow: hidden` and a transform, not by `display` or `visibility`, so the text is still selectable and findable.

## Content

- Short headings, one idea, sentence case: "Your cart", "Packages", "Shop all", "From gallery to your hands in four steps."
- Store-editable headings are capped at 60 characters (`LIMITS.headline` and `LIMITS.heading` in `src/data/storeConfig.js`).

## Usage

- **Do:** use it for the page title and big section headings only (`36-SB` and up).
- **Do:** pass `as="h2"` for section headings so the page keeps one `h1`.
- **Do:** give it a `key` when the text swaps to different content (category change) so the words rise again.
- **Don't:** use it for body text, labels or anything below 36px; the mask and stagger look broken at small sizes.
- **Don't:** pass text with line breaks or double spaces; it only splits on single spaces, so `\n` is ignored and double spaces create empty word masks.

## Known gaps

- No reduced-motion handling.
- Words are split on `' '` only: no support for `\n`, tabs or several spaces in a row.
- Uses the array index as the word `key`, so editing a word in the middle re-renders the words after it.
- Doesn't merge `className` with `cn()` (it has no base classes, so this is harmless today).
