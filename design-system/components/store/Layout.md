# Layout

The print store's page shell: promo banner, sticky header with nav and cart, page transition, dark footer and the cart drawer.

| | |
|---|---|
| Source | `src/components/Layout.jsx` (`export default Layout`; internal `Header`, `CartButton`, `Footer`) |
| Used in | `App.jsx`, as the route element wrapping `/store`, `/shop`, `/shop/:categoryId`, `/product/:productId`, `/packages`, `/packages/:packageId`, `/cart`, `/preview/:kind/:id` and `/preview/store`. Not used by `/build`, `/checkout` or `/payment` (those use their own headers, for example `CheckoutShell`). |
| Built on | react-router (`useOutlet`, `NavLink`, `Link`), framer-motion (`motion`, `AnimatePresence`, `useScroll`, `useMotionValueEvent`), Phosphor icons, `Wordmark`, `PhotographerLink`, `CartDrawer`, Foundations `Button`, `IconButton` and `CountBadge`, `useStore`, `useActiveGallery`, `useCatalogVersion` |

## Anatomy

1. **Header** (`motion.header`, fixed to the top)
   1. **Promo banner**: one line on `type-0` (#181818).
   2. **Bar**: 64px row on `surface-0` (#fafafa) holding the `Wordmark`, the category nav, "Back to gallery", the cart button and the menu button.
2. **Phone menu** (below `lg`): a full-screen overlay with large nav links and a "Back to {client} gallery" link.
3. **Main** (`motion.main`): the routed page, re-keyed on every path change.
4. **Footer**: dark block with the inverted `Wordmark`, tagline, three link columns and a legal row. (A giant faded studio name between them is hidden for now: `SHOW_FOOTER_WORDMARK = false`.)
5. **CartDrawer**: always mounted, opened through the store's `drawer` state.

### Cart button (internal)

A Foundations `Button` (`default`, `xl`, 40px) with:
1. `Handbag` icon, 16px.
2. "Cart" label (from `sm`).
3. Count: a `CountBadge` `light` (16px, white on the dark button), which pops in (`scale 0.6 → 1`, 0.3s) when the count changes.

## API

`Layout` takes no props. It reads:

| Source | What it uses |
|---|---|
| `useActiveGallery()` | `title` in the banner, `client` in the phone menu, `id` for the "Back to gallery" path (`galleryPath(id)`). |
| `categories` (`src/data/catalog.js`) | Nav links ("Shop all", one per category, "Packages") and the footer's Shop column. |
| `gallery` (`src/data/gallery.js`) | `studio` for the footer and legal line, `logo` via `Wordmark`. |
| `useStore()` | `totals.itemCount` for the badge, `setDrawer(true)` to open the cart. |
| `useCatalogVersion()` | A key on the routed page so dashboard edits to the catalog re-mount it. |

## Variants

There are no visual variants. The header has two scroll treatments:

| Variant | Background | Text / icon | Border | Shadow | Use for |
|---|---|---|---|---|---|
| Top of page | `surface-0` | nav `type-2` (#71717a) | bottom border `transparent` | none | Scroll position 12px or less |
| Scrolled / menu open | `surface-0` | nav `type-2` | bottom border `border` (#e4e4e7) | none | Scrolled more than 12px, or phone menu open |

## Sizes

Fixed size. One row.

| Scale | Prop value | Height | Padding (x / y) | Gap | Type token | Icon | Radius |
|---|---|---|---|---|---|---|---|
| — | — | Banner 32px + bar 64px (`h-16`) | Bar 16px (`px-4`), 32px from `md` (`md:px-8`) | 16px between sides (`gap-4`), 32px logo to nav (`gap-8`), 24px between links (`gap-6`), 8px between right actions (`gap-2`) | Banner `12-R` (12/16, 400), links `14-R` (14/20, 400) | 18px (cart, menu), 15px (back arrow) | Pills `rounded-full` |

## States

| State | Trigger | Background | Text / icon | Border / ring | Other |
|---|---|---|---|---|---|
| Default | | Bar `surface-0` | Links `type-2` | Transparent bottom border | |
| Hover | Pointer over a nav link | — | `type-0` (#181818) | — | |
| Hover | Pointer over "Back to gallery" | `Button` `ghost` hover: `surface-2` (#f6f6f6) | `type-1` (#474747) → `type-0` | — | |
| Hover | Pointer over the cart button | `Button` `default` hover: `primary-hover` (#303030) | white | — | |
| Hover | Footer links | — | `static-white-80` → white | — | |
| Selected | Current route (`NavLink` active; "Shop all" matches `/shop` exactly) | — | `type-0` | 2px `type-0` underline at the bottom of the link (`h-0.5`) | Underline slides between links (`layoutId="nav-underline"`) |
| Scrolled | `scrollY > 12` | — | — | Bottom border turns `border` | 500ms colour transition |
| Hidden | Scrolling down past 240px | — | — | — | Header slides up by 100%. Scrolling up shows it again. Never hides while the menu is open. |
| Menu open | Menu button | Overlay `surface-0` | Menu icon swaps `List` → `X` | Bar border shows | |
| Focus-visible | | — | — | Browser default outline only | No custom focus style. |
| Pressed, disabled, loading, error | | — | — | — | Not handled. |
| Empty | Cart has 0 items | — | Badge shows "0" | — | The badge stays visible at 0. |

## Spacing and layout

- **Header**: `fixed inset-x-0 top-0`, `z-40`.
- **Banner**: `px-4 py-2` (16 / 8px), centred, `truncate` to one line, `12-R static-white-80`. The gallery title and "LEXIE10" are `static-white` and `font-medium`; the code is `font-mono`.
- **Bar content**: `mx-auto max-w-[1360px]`, `h-16` (64px), `justify-between`.
- **Nav link**: `py-1.5` (6px), `relative` so the underline sits on its bottom edge.
- **Back to gallery**: `Button` `ghost` `lg` (36px) with `ArrowLeft`, rendered as a `Link`, hidden below `md`.
- **Cart button**: `Button` `xl` (40px) with `Handbag`; the "Cart" label is hidden below `sm`, and the `CountBadge` sits 4px after it.
- **Menu button**: `IconButton` `muted` `lg`: 40px circle, `surface-2`, hover `surface-3`, 2px focus `ring`.
- **Phone menu**: `fixed inset-0`, `z-30` (under the header), `surface-0`, `px-4 pb-8 pt-32` (16 / 32 / 128px). Links are `30-M` (30/32, 500) rows, `py-4` (16px), `border-b`, with a 24px `ArrowUpRight` in `type-3` (#919191). The back link sits at the bottom (`mt-auto`), `14-R type-2`, `gap-2` (8px), 16px `Images` icon.
- **Main**: `pt-[104px]`, to clear the banner and bar.
- **Footer**: `mt-24` (96px) above, `bg-type-0 text-static-white`. Inner `max-w-[1360px] px-4 md:px-8 pt-16 pb-10` (64 / 40px). Grid `gap-10` (40px), `md:grid-cols-[1.4fr_1fr_1fr_1fr]`.
  - Brand column: inverted `Wordmark` with `mb-6` (24px), tagline `24-M` (24/28, 500) `static-white-90` capped at `max-w-sm` (384px), then `14-R static-white-60` "{studio} · {PhotographerLink}" `mt-4` (16px).
  - Link columns: heading `12-SB` (12/16, 600, +0.5% tracking) uppercase `static-white-40`, `mb-4` (16px); links `14-R static-white-80`, `space-y-2.5` (10px).
  - Giant studio name (hidden for now, `SHOW_FOOTER_WORDMARK`; the legal row then takes its `mt-16` instead of `mt-6`): `mt-16` (64px), `text-[18vw]` (`md:text-[15vw]`), `font-semibold`, `leading-[0.8]`, `tracking-[-0.06em]`, `white/[0.06]`, lowercase, one line, clipped.
  - Legal row: `mt-6 pt-6` (24px), `border-t static-white-10`, `12-R static-white-40`, `gap-2` (8px).

## Responsive behaviour

| Width | Behaviour |
|---|---|
| Phone (< 640) | Banner drops "Ordering from {title} ·" and shows only the code line. Cart button is icon + badge (no "Cart" label). "Back to gallery" is hidden. Nav is in the phone menu. Footer is one column; legal row stacks. |
| Tablet (640–1023) | "Cart" label shows. From `md` (768): "Back to gallery" shows, gutters become 32px, footer becomes four columns, giant name drops to 15vw. Nav still in the phone menu. |
| Desktop (≥ 1024) | Inline nav shows (`lg:flex`); menu button and phone menu are hidden (`lg:hidden`). |

Phone rules from CLAUDE.md: Layout has no primary action of its own, so it has no bottom CTA bar. The phone menu is a full-screen nav overlay, not an option list, so the bottom-sheet rule doesn't apply to it.

## Motion

All on the app curve `[0.22, 1, 0.36, 1]` unless noted.

| What moves | Property | Duration | Easing / spring | Trigger |
|---|---|---|---|---|
| Header | `y` 0 ↔ -100% | 450ms | App curve | Scroll down past 240px / scroll up |
| Bar border | colour | 500ms | CSS default (`transition-colors duration-500`) | Scroll past 12px |
| Nav underline | position (`layoutId`) | 400ms | App curve | Route change |
| Cart count | `y` 12 → 0 in, 0 → -12 out (`popLayout`) | 300ms | App curve | Item count changes |
| Phone menu | `clipPath` `inset(0 0 100% 0)` → `inset(0 0 0% 0)` (wipes down; reverses on close) | 600ms | App curve | Menu toggle |
| Phone menu links | opacity 0 → 1, `y` 24 → 0 | 600ms, delay 150ms + 50ms per link | App curve | Menu opens |
| Main | opacity 0 → 1, `y` 12 → 0; exit opacity → 0 (`mode="wait"`) | 500ms | App curve | Path change |
| Window | scroll to top, `behavior: 'instant'` | — | — | Path change |
| Hover colours | colour | 150ms | Tailwind default `transition` | Hover |

## Accessibility

- `<header>`, `<nav>`, `<main>` and `<footer>` landmarks. The phone menu has its own `<nav>`. Neither nav has an `aria-label`.
- Cart button: `aria-label="Open cart"`. The label replaces the visible count, so screen readers don't hear how many items are in the cart.
- Menu button: `aria-label="Menu"`. No `aria-expanded`, and the label doesn't change to "Close" when the icon becomes ✕.
- Phone menu: not a dialog. No focus trap, Esc doesn't close it, and the page behind isn't scroll-locked. It closes on any route change.
- Active nav link gets `aria-current="page"` from `NavLink`.
- The footer's giant studio name, when shown, is `select-none` text with no `aria-hidden`, so it is read out.

## Content

- Banner: "Ordering from **{gallery title}** · Use code **LEXIE10** for 10% off" (the first part hidden on phones).
- Nav: "Shop all", one link per category name, "Packages".
- "Back to gallery" (desktop); "Back to {client} gallery" (phone menu).
- Cart button: "Cart" + count.
- Footer tagline: "Printed with care for the people in the photographs."
- Footer columns: **Shop** (category names), **Help** (Shipping, Returns, Print quality), **Studio** (Gallery, Contact, Instagram).
- Legal: "© 2026 {studio}. Prototype store." and "Powered by your photographer’s gallery".

## Usage

- **Do:** render store pages as child routes of `Layout` so they get the header, footer, cart drawer and page transition.
- **Do:** start page content directly; `Layout` already adds the 104px top offset.
- **Don't:** add another fixed header inside a store page; the store header is `z-40` and the drawer `z-50`.
- **Don't:** put checkout or the builder under `Layout`; they use their own minimal headers.

## Known gaps

- `pt-[104px]` is a magic number; the banner (32px) plus bar (64px) is 96px, so content starts about 8px lower than the header.
- The banner's promo code "LEXIE10" and "10%" are hard-coded, not read from `PROMOS` in `src/state/store.jsx`.
- Footer links for Help, Contact and Instagram go to `#`. "Gallery" goes to `/`, not to the active gallery.
- "© 2026" is hard-coded.
- `text-[18vw]`, `leading-[0.8]` and `tracking-[-0.06em]` on the giant name are one-off values outside the type scale.
- Phone menu: no focus trap, no Esc, no scroll lock, no `aria-expanded` on its button.
- No focus-visible styles on the nav links. (The back link and cart button use the Button ring.)
