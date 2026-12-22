# Accordion

A list of questions or headings that each open to show more text, one at a time.

| | |
|---|---|
| Source | `src/components/ui/index.jsx` (`export function Accordion`) |
| Used in | 4 places: the dashboard's Gallery info editor (Details, Template, Print store and brand; `topRule={false}`) and `Home` (store FAQ section), `Product` (Details, Delivery, Licence, Shipping & production, Care) and `WebsitePage` (FAQ section) |
| Built on | framer-motion (`AnimatePresence`, `motion.div`, `motion.span`), Phosphor `Plus` / `Minus`, `useState`, `cn()` |

## Anatomy

1. **List**: a `<div>` with a 0.5px (`--stroke`) hairline above, below and between items.
2. **Item**: one block per entry in `items`.
3. **Header button**: full width, the question on the left, the toggle on the right.
4. **Toggle**: a 28px `surface-2` circle holding a `Plus` and a `Minus` (14px, bold) stacked on top of each other; one fades out as the other fades in.
5. **Panel**: the answer, shown only while the item is open, in a clipping wrapper that animates its height.

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `items` | `[{ id?, q, a }]` | | One entry per row. `q` is the header (node), `a` the panel content (node). `id` is the React key; without it `q` is used. |
| `defaultOpen` | number | `-1` | Index of the item open on first render. `-1` starts all closed. All 3 callers pass `0`. |
| `expanded` | boolean | `false` | Opens every item and ignores the open/closed state. The dashboard's live preview sets it on `Product` (`expanded={focus === 'details'}`) while the photographer edits that text. |
| `topRule` | boolean | `true` | `false` drops the hairline above the first item (the bottom and between-item lines stay), for a list that opens straight under a pane's tabs. The dashboard's Gallery info editor sets it. |
| `className` | string | | Merged with `cn()` on the list. `Product` adds `mt-8`. |

## Variants

One look.

| Variant | Background | Text / icon | Border | Shadow | Use for |
|---|---|---|---|---|---|
| Default | none (the page surface) | header `type-0` (#181818); answer `type-2` (#71717a); toggle icon `type-0` (inherited) on `surface-2` (#f6f6f6) | 0.5px (`--stroke`) `border` (#e4e4e7) top, bottom and between items | none | FAQs and product details |

## Sizes

One fixed size, no size variants.

| Scale | Prop value | Height | Padding (x / y) | Gap | Type token | Icon | Radius |
|---|---|---|---|---|---|---|---|
| L | (none) | Header row 68px for a one-line question (20px + 28px toggle + 20px) | Header 0 / 20px (`py-5`); panel 0 left, 40px right (`pr-10`), 20px bottom (`pb-5`) | 16px between question and toggle (`gap-4`) | Header `text-16-m` (16/20, 500); answer `text-14-r-p` (14/22, 400) | 16px bold `Plus` / `Minus` in a 28px circle | Toggle `rounded-full`; list none |

### Tokens (L1)

Colours come from its own L1 tokens in `src/index.css`, each pointing at a semantic token: `--ui--border-accordion` (`edge-4`), `--ui--text-accordion-question` (`type-0`), `--ui--text-accordion-answer` (`type-2`), `--ui--surface-accordion-toggle` (`surface-2`). Storybook: Foundations/Accordion › Tokens (L1).

## States

| State | Trigger | What changes |
|---|---|---|
| Closed | Default for every item except `defaultOpen` | Panel not rendered. Toggle shows `Plus`. `aria-expanded="false"`. |
| Open | Click or Enter / Space on the header | Panel grows in (see Motion). `Plus` turns 90° and fades out, `Minus` fades in. `aria-expanded="true"`. Any other open item closes, so only one is open at a time. |
| Close | Click the open header again | Panel shrinks out; `Minus` fades out, `Plus` turns back and fades in. |
| Expanded | `expanded={true}` | Every item is open. Clicks still change the hidden state but nothing visible happens until `expanded` goes back to `false`, when the last clicked item (or none) shows open. |
| Hover | Pointer over a header | No change. |
| Focus-visible | Keyboard focus | No custom style; the browser's default focus outline shows. |
| Pressed, disabled, loading, error | | Not built in. |
| Empty | `items` is `[]` | Renders just the top and bottom hairlines. Callers guard against this (`Home` hides the FAQ section when `copy.faq` is empty). |

## Spacing and layout

- Full width of its parent. `Home` puts it in the right column of a `lg:grid-cols-[1fr_1.4fr]` grid; `WebsitePage` in `lg:col-span-8`; `Product` under the buy box with `mt-8` (32px).
- The answer keeps 40px clear on the right (`pr-10`) so it doesn't run under the toggle column.
- The panel wrapper is `overflow-hidden` so text is clipped while the height animates.

## Responsive behaviour

| Width | Behaviour |
|---|---|
| Phone (< 640) | Same layout. Long questions wrap and the toggle stays vertically centred on the wrapped lines (`items-center`). |
| Tablet / desktop | Same. |

## Motion

| What moves | Property | Duration | Easing | Trigger |
|---|---|---|---|---|
| Panel | `height` 0 → `auto`, `opacity` 0 → 1 | 400ms | app curve `[0.22, 1, 0.36, 1]` | Item opens |
| Panel | `height` → 0, `opacity` → 0 | 400ms | app curve | Item closes |
| `Plus` | `rotate` 0 → 90°, `opacity` 1 → 0 | rotate: framer-motion default spring (stiffness 500, damping 25); opacity: framer-motion default tween (300ms) | not the app curve | Open / close |
| `Minus` | `opacity` 0 → 1 | 150ms | Tailwind default (`transition-opacity`) | Open / close |

The item open on first render shows without animating (`AnimatePresence initial={false}`).

## Accessibility

- Each header is a native `<button>`, so Enter and Space toggle it, and it carries `aria-expanded`.
- The panel has no `id`, and the button has no `aria-controls`, so the button and its panel aren't linked for assistive tech.
- The header text is not wrapped in a heading element.
- The buttons have no `type`, so inside a `<form>` they would submit it.
- The toggle icons are decorative and have no label; the question text names the button.

## Content

- Questions in sentence case, ending with "?" for FAQs. Product rows use short nouns: "Details", "Delivery", "Licence", "Shipping & production", "Care".
- Answers are plain paragraphs. Callers that allow line breaks wrap the answer in `whitespace-pre-line`.
- Store FAQ limits: 8 items, 100-character questions, 400-character answers (`LIMITS.faq`, `LIMITS.question`, `LIMITS.answer` in `src/data/storeConfig.js`).

## Usage

- **Do:** open the first item (`defaultOpen={0}`) so the section doesn't look empty.
- **Do:** keep answers short enough to read without scrolling the panel.
- **Don't:** put interactive forms or important actions inside a closed panel.
- **Don't:** use it for navigation or for steps that must be done in order.

## Known gaps

- No `aria-controls` / `id` link, no heading wrapper, no `type="button"`.
- No hover or focus-visible style, unlike `Button` (`focus-visible:ring-2 ring-ring`).
- The `Plus` rotation and fade use framer-motion's defaults, and the `Minus` uses a CSS fade, instead of the app curve.
- Only one item can be open at a time (outside `expanded`); there is no multi-open mode.
- No reduced-motion handling.
