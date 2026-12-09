# PortfolioHeader

The sticky top bar on portfolio pages: a way back, the photographer's name, section links and an "Enquire" button.

| | |
|---|---|
| Source | `src/portfolio/components/PortfolioHeader.jsx` (`export default PortfolioHeader`) |
| Used in | `PortfolioPage` (`/portfolio`: back to the client gallery, links Work / About / Contact), `ProjectPage` (`/portfolio/:slug`: back to `/portfolio#work`, link Contact; and its "This gallery isn’t available" state, back to `/portfolio`, no links) |
| Built on | react-router `Link`, `Button` (`sm`), Phosphor `CaretLeft`, `usePortfolio()` |

## Anatomy

1. **Bar**: `<header>`, sticky at the top, solid `surface-0` with a bottom border.
2. **Back link**: caret plus label ("Gallery" or "Portfolio"); label hidden on phones.
3. **Divider**: a 1px × 20px `border` line (from `sm`).
4. **Name**: the photographer's name, linking to `/portfolio`, truncated.
5. **Section nav** (from `md`): text pills for in-page anchors.
6. **Enquire** (when `contact.enquire`): a small primary `Button` opening `mailto:`.

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `back` | `{ to, label }` | | Where the back link goes and its label. |
| `links` | `{ href, label }[]` | `[]` | Section anchors shown from `md`. |

From `usePortfolio()`: `profile.name`, `profile.email`, `contact.enquire` (default `true`).

## Variants

| Variant | Background | Text / icon | Border | Shadow | Use for |
|---|---|---|---|---|---|
| Default | `surface-0` (#fafafa), solid | Name `type-0` (#181818); back `type-2` (#71717a); links `type-1` (#474747) | `border-b border-border` (#e4e4e7) | none | Every portfolio page |

Enquire is the `default` Button: `primary` (#181818), `primary-foreground` (#fafafa) text.

## Sizes

| Scale | Piece | Height | Padding x | Type token |
|---|---|---|---|---|
| XS | — | — | — | — |
| S | Enquire (`sm`) | 32px | 14px | `13-M` (13/20, 500) |
| M | Back link | 40px (`h-10`) | 8px (`px-2`) | `14-R` (14/20) |
| M | Section link | 36px (20 + `py-2`) | 12px (`px-3`) | `14-R` |
| L | Bar | 64px (`h-16`) | 16px, 32px from `md` | Name `16-SB` (16/20, 600) |

Caret icon 16px.

## States

| State | Trigger | What changes |
|---|---|---|
| Default | | As above. |
| Hover: back link | Pointer over | Fill `→ surface-2` (#f6f6f6), text `type-2 → type-0`. |
| Hover: section link | Pointer over | Fill `→ surface-2`, text `type-1 → type-0`. |
| Hover: Enquire | Pointer over | `#181818 → #303030` (`primary-hover`). |
| Hover: name | | No change. |
| Focus-visible | Keyboard | Enquire: Button ring. Back link, name and section links have no focus style of their own (browser outline). |
| Pressed | `:active` | Enquire scales to 0.98. |
| Active section | | Not tracked; no current-section highlight. |
| Enquire off | `contact.enquire` false | Not rendered. |
| No links | `links` empty | Nav renders empty. |
| Disabled / loading / error | | Not built in. |

## Spacing and layout

- `sticky top-0 z-40`. Inner row `mx-auto flex h-16 max-w-[1800px] items-center gap-3 px-4 md:px-8` (12px gap).
- Back link `-ml-2` (pulls 8px left so the caret lines up with the gutter), `rounded-full`, 4px gap.
- Divider `h-5 w-px bg-border`, hidden below `sm`.
- Name `min-w-0 truncate`.
- Nav `ml-auto`, 4px gap (`gap-1`), pills `rounded-full`.
- Enquire `shrink-0`, `ml-auto` (pushes right on phones and tablets without the nav), `md:ml-2` (8px after the nav).
- Sections that are anchor targets use `scroll-mt-16` to clear this bar.

## Responsive behaviour

| Width | Behaviour |
|---|---|
| Phone (< 640) | Caret only (label hidden), no divider, name, then Enquire on the right. Section links hidden. |
| Tablet (640–1023) | Back label and divider show from 640. Section links show from 768 (`md`), gutters 32px. |
| Desktop (≥ 1024) | Same as `md`, centred up to 1800px. |

Phone rules (CLAUDE.md): Enquire is a compact toolbar button in a header row, which the rules exempt from full width and from the bottom fixed bar. No dropdowns. The section links have no phone alternative.

## Motion

| What moves | Property | Duration | Easing | Trigger |
|---|---|---|---|---|
| Back link, section links | fill, colour | 150ms | Tailwind default (`transition`) | Hover |
| Enquire | Button hover and press | 300ms | CSS default | Hover, press |

The bar doesn't hide on scroll.

## Accessibility

- `<header>` landmark; the section links are in `<nav aria-label="Sections">`.
- On phones the back link is only a caret icon with no accessible name (the label is `hidden`, not visually hidden).
- Enquire is a link (`<a href="mailto:…">`) styled as a button.
- Section links have no `aria-current`.

## Content

"Gallery" / "Portfolio" (back), "Work", "About", "Contact" (links), "Enquire".

## Usage

- **Do:** pass only the anchors that exist on the page.
- **Do:** give every anchor target `scroll-mt-16`.
- **Don't:** add more than three links; the bar has no overflow handling.

## Known gaps

- The back link has no accessible name on phones (`hidden sm:inline` removes the label from the accessibility tree too).
- No `focus-visible` styles on the text links.
- No active-section state and no section links on phones.
- The header always shows; with the sticky work toolbar under it, about 112px of a phone screen is chrome.
