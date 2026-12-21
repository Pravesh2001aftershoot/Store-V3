# Footer

The end of a client gallery: studio details, links, socials and small print, in one of six templates and four backgrounds.

| | |
|---|---|
| Source | `src/gallery/templates/footer/Footer.jsx` (`export default Footer`). Settings and presets in `src/gallery/templates/footer/config.js` |
| Used in | `FooterSection` (on the page and in its preview stage), `FooterEditor` template cards (rendered at 1280px inside `FitThumb`) |
| Built on | `Button` (`outline`, `icon`), `Eyebrow`, `PhotographerLink`, react-router `Link`, Phosphor `ArrowUp` / `ArrowUpRight` / `PencilSimple` and the platform logos, Tailwind container queries |

## Anatomy

1. **Container**: `<footer>`, an `@container` with a top border (`border-t border-border`), `type-0` text and the background's class.
2. **Edit footer** button (only with `onEdit`): top right.
3. **Template body**: one of Simple, Statement, Let's talk, Photo card, Grid or Wordmark. Built from these shared parts:
   - **Logo**: `BrandLogo` (`where="footer"`, `--logo-h` 24px × the brand kit's footer size): the kit's image or text logo, the light one on Dark. See BrandLogo.
   - **Tagline**.
   - **Column labels** (`Label`): "Gallery", "Contact", "Follow", "Studio", "Get in touch".
   - **Nav links** (`NavLinks`): View gallery (button, calls `onGallery`), Print store (`/store`), Portfolio (`/portfolio`).
   - **Contact**: email (`mailto:`, can break after the `@`) and location.
   - **Socials**: outline icon buttons, or text links (`socialStyle: 'names'`).
   - **CTA** (Let's talk, Photo card): outline `Button`.
   - **Photo** (Photo card).
   - **Wordmark** (Statement, Wordmark): the studio name as an SVG that fills the width.
   - **Small print**: credit, the brand kit's Terms & conditions (a button that opens the text in a `Dialog`, when the kit has them on), Terms of use and Privacy policy links, Back to top.

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `gallery` | object | | `studio`, `logo`, `photographer`. |
| `config` | `{ layout, show, content, socials }` | | From `useFooterConfig()`. |
| `photo` | `{ src, w?, h?, focus? }` | | The Photo card photo (`layout.photoId`, else the cover photo). |
| `onGallery` | function | | "View gallery" click. `GalleryPage` scrolls to the grid. |
| `onEdit` | function | | Shows "Edit footer". Left out while editing and in the dashboard preview. |
| `className` | string | | Merged onto `<footer>`. |

### `config`

| Key | Values | Default |
|---|---|---|
| `layout.template` | `simple` · `statement` · `talk` · `card` · `grid` · `wordmark` | `simple` |
| `layout.surface` | `white` · `page` · `grey` · `dark`. Old values map: `paper`, `linen` → `grey`; `ink` → `dark`. | `white` |
| `layout.socialStyle` | `icons` · `names` | per template |
| `layout.photoId` | photo id | none (cover photo) |
| `show.*` | `logo`, `tagline`, `email`, `location`, `socials`, `links`, `cta`, `wordmark`, `credit`, `backToTop`, `terms`, `privacy` | per template |
| `content.*` | `tagline`, `email`, `location`, `cta`, `wordmark`, `terms`, `privacy` | see Content |
| `socials` | `[{ platform, value }]`, `value` a handle or URL | Instagram (from the profile) and Facebook (empty) |

`resolve()` turns these into what the template draws: empty text, an invalid email (`isEmail`), a legal link that isn't a web address (`isUrl`) and socials with no value come back `null` and are left out. Saved per gallery under `galleryKey(id, 'footer')`.

## Variants

### Templates

| Template (`id`) | Structure | Shows by default | Socials |
|---|---|---|---|
| Simple (`simple`) | Centred column: logo, socials, a `·`-separated email and location line, then credit, legal and Back to top stacked. "Logo, socials and a line of small print" | logo, email, socials, credit, back to top, legal (tagline, location, links, CTA, wordmark off) | icons |
| Statement (`statement`) | 12 columns from `@4xl`: tagline and location in 5, up to three titled columns in 7 (from column 6). A faint wordmark below, then small print. "Tagline beside link columns, faint wordmark" | everything but logo and CTA | names |
| Let's talk (`talk`) | 12 columns from `@4xl`: "Get in touch" eyebrow and a large tagline in 7; CTA, email and location in 5, right-aligned and bottom-aligned. A bordered bottom row: links and socials, then small print. "An invitation to get in touch, with a button" | everything but logo and wordmark | names |
| Photo card (`card`) | 2 columns from `@4xl`: logo, tagline, links, contact and socials on the left with small print under them; the photo on the right spanning both rows, with a caption and a small CTA. "Text beside a framed photo with a button" | everything but wordmark | icons |
| Grid (`grid`) | A `rounded-2xl` grid of 1px hairlines: a brand cell (logo top, tagline bottom), the titled columns, then a small-print cell and a Back to top cell. "Everything set in a grid of hairlines" | everything but CTA and wordmark | names |
| Wordmark (`wordmark`) | Tagline left (6 of 12); a "Get in touch" email row right (5, from column 8). Then Gallery / Follow / Studio columns (2, 4 from `@3xl`), the wordmark edge to edge in `type-0`, and a last row of © and legal with Back to top. "Columns over your name, edge to edge" | everything but logo and CTA | names |

`SUPPORTS` in `config.js` lists which `show` keys each template draws; the editor only offers those.

### Backgrounds (`SURFACES`)

| Background | Class | Swatch | Text / icon | Border |
|---|---|---|---|---|
| White (default) | `bg-surface-1` (#ffffff) | `--surface-1` | `type-0` (#181818), links `type-1` (#474747), small print `type-3` (#919191) | `border` (#e4e4e7) |
| Page | `bg-surface-0` (#fafafa) | `--surface-0` | same | same |
| Grey | `bg-surface-2` (#f6f6f6) | `--surface-2` | same | same |
| Dark | `bg-surface-1`, re-mapped | `--type-0` | re-mapped (below) | re-mapped |

**Dark token remap.** Dark sets `DARK_TOKENS` as inline CSS variables on the `<footer>`, so every token class inside picks them up and no template branches on it:

| Variable | Dark value |
|---|---|
| `--surface-0`, `--surface-1` | `#181818` |
| `--surface-2` | `var(--grey-800)` (#303030) |
| `--type-0` | `#fafafa` |
| `--type-1` | `#e4e4e7` |
| `--type-2` | `#919191` |
| `--type-3` | `#71717a` |
| `--border` | `var(--grey-800)` (#303030) |
| `--input` | `#474747` |
| `--primary` / `--primary-foreground` | `#fafafa` / `#181818` |
| `--ring` | `#fafafa` |

On Dark `BrandLogo` takes the kit's light logo (or recolours whichever it has to white).

### Socials

| `socialStyle` | Look |
|---|---|
| `icons` | 40px `outline` icon `Button`s (`size="icon"`, 16px platform icon), 8px gap, wrapping |
| `names` | Text links (the platform name). Stacked with a 10px gap in columns, or inline (`gap-x-5 gap-y-2`) |

Platforms: Instagram, Facebook, TikTok, Pinterest, YouTube, X, Threads, LinkedIn, Behance, WhatsApp, Website.

## Sizes

No size prop. Type changes with the footer's width:

| Scale | Where | Type token |
|---|---|---|
| XS | Column labels | `11-SB` (11/12, 600, +0.5%) uppercase `type-3` |
| S | Small print, Simple contact line, single-line link rows | `12-R` (12/16) `type-3`; `13-R` (13/16) `type-2`; `13-M` (13/20, 500) `type-1` |
| M | Links, email, location; Simple tagline | `14-R` (14/20) `type-1` / `type-2`; `14-R-P` (14/22) `type-2` |
| L | Taglines | `20-M` (20/24), `24-M` (24/28) from `@3xl`; Let's talk `24-M`, `30-M` (30/32) from `@3xl`. Wordmark email row `16-M` (16/20) |

Buttons: "Edit footer" `md` (32px, `12-M`, `PencilSimple` icon); social icons: outline `lg` `IconButton` links (40 × 40px, 20px icon); Let's talk CTA `xl` (40px, `14-M`, `slide` arrow); Photo card CTA `md` (32px).

Wordmark: an SVG `viewBox="0 0 (max(3, length) × 58) 76"`, `<text>` at font size 100, weight 500, `letterSpacing -3`, `textLength` = the view box width with `lengthAdjust="spacingAndGlyphs"`. Colour is `currentColor`: `text-border` (faint) in Statement, `type-0` in Wordmark.

## States

| State | Trigger | What changes |
|---|---|---|
| Default | | As in Variants. |
| Hover: links | Pointer over | `type-1` (or `type-2` / `type-3`) → `type-0`. Legal links also underline (2px offset). |
| Hover: Wordmark email row | Pointer over | Bottom border `border → type-0`; arrow `type-2 → type-0` and moves 2px up and right. |
| Hover: buttons | Pointer over | `outline` Button: `surface-1 → surface-2`; the Let's talk CTA's arrow slides. |
| Hover: credit name | Pointer over | `type-2 → type-0`, underlined. |
| Focus-visible | Keyboard | Buttons: Button ring (`ring`, which is #fafafa on Dark). Text links and Back to top have no focus style of their own (browser outline). |
| Pressed | `:active` | Buttons scale to 0.98. |
| Editing | `onEdit` undefined while the editor is open | "Edit footer" is removed. The copy in the preview stage ignores clicks (see `FooterSection`). |
| Empty column | Its pieces are off or empty | The column is dropped. With three, Contact takes a full row on narrow widths. |
| Empty right side (Let's talk) | No CTA, email or location | The right column is dropped. |
| No email | Off or invalid | Email, `mailto:` CTA link and the Wordmark "Get in touch" row are dropped. The CTA links to `/portfolio` instead. |
| No legal link | Switched off or not a web address | Left out of the small print. |
| Missing photo | No `photo` | Photo card has no figure. Unknown size: the frame is 4:3. |
| Disabled / loading / error | | Not built in. |

## Spacing and layout

- `PAD` (most templates): `mx-auto w-full max-w-[1800px] px-4 @3xl:px-8` (16px, 32px from a 768px footer).
- Edit footer: `absolute right-3 top-3 z-10` (12px); below a 448px footer (`@max-md`) it's a 32px square (`w-8 px-0`), icon only. 16px pencil.
- Simple: `py-12` (48px), `@3xl:py-16` (64px); column gap 24px (`gap-6`); tagline `max-w-sm` (384px); link row `gap-x-6 gap-y-2`.
- Statement: `py-16` / `@3xl:py-24` (64 / 96px); grid gap 48px; columns `grid-cols-2 gap-x-8 gap-y-10`, three columns `1fr 1.5fr 1fr` from `@xl`; logo `mb-8`; tagline `max-w-md`; wordmark `mt-16` / `@3xl:mt-24`; small print `mt-8`.
- Let's talk: `py-16` / `@3xl:py-24`; grid gap 40px; tagline `mt-4 max-w-xl`; right column gap 16px; bottom row `mt-16` (`@3xl:mt-20`), `border-t pt-6`, gap 24px; link and socials row gap 16px (32px from `@xl`).
- Photo card: `gap-x-16 gap-y-10`, `py-16` / `@3xl:py-24`; links `mt-8`, contact and socials `mt-6`. Photo `rounded-2xl bg-surface-2`, aspect ratio from the photo (4:3 if unknown), width `min(100%, round(560 × ratio) px)`, so at most 560px tall; right-aligned from `@4xl`. Caption `mt-4`, gap 12px.
- Grid: `py-12` / `@3xl:py-16`; `gap-px rounded-2xl border bg-border` (the gaps are the hairlines); cells `p-5` / `@3xl:p-6` (20 / 24px). Brand cell min 200px tall (320px from `@4xl`), `4fr / 8fr` columns from `@4xl`. Column cells min 160px tall from `@md`. Column grid: 1, 2, or 2 then `1fr 1.5fr 1fr` from `@md` for three.
- Wordmark: `pt-16` / `@3xl:pt-24`; grid gap 40px; email row `border-b pb-3`, gap 16px; columns `mt-14` (`@3xl:mt-20`), `gap-x-6 gap-y-10`; wordmark `mt-14` / `@3xl:mt-20`; last row `py-6`.
- Column label: `mb-4` (16px). Stacked lists: 10px gap (`gap-2.5`).
- Small print: column with 8px gap; from `@xl` a row, credit and legal 24px apart, Back to top on the right. Legal links 16px apart (`gap-x-4`).

## Responsive behaviour

Layouts use container queries on `<footer>`: `@md` 448px, `@xl` 576px, `@3xl` 768px, `@4xl` 896px, `@5xl` 1024px. The editor's preview stage is narrower than the window, so it shows the layout a client would get at that width.

| Width | Behaviour |
|---|---|
| Phone (< 640) | One column in every template. Titled columns sit two side by side; with three, Contact goes last on its own row. Small print stacks. "Edit footer" is icon only below 448px. Photo card: text, photo, then small print. |
| Tablet (640–1023) | Small print is one row from 576px. Padding grows at 768px. Statement, Let's talk, Photo card, Grid and Wordmark switch to their side-by-side layouts at 896px. Let's talk's bottom row splits at 1024px. |
| Desktop (≥ 1024) | Full layouts, capped at 1800px wide. |

Phone rules (CLAUDE.md): no bottom fixed CTA; the CTA is content. Buttons keep their own width on phones (Photo card's `md` CTA is `self-start`), not full width. No dropdowns.

## Motion

| What moves | Property | Duration | Easing | Trigger |
|---|---|---|---|---|
| Links, Back to top, legal | colour | 150ms | Tailwind default (`transition`) | Hover |
| Wordmark email arrow | `translate 2px, -2px`, colour | 150ms | Tailwind default | Row hover |
| Buttons | Button motion (300ms, scale 0.98) | 300ms | CSS default | Hover, press |
| Back to top | page scroll | browser smooth | native | Click (`scrollTo({ top: 0, behavior: 'smooth' })`) |

No entrance motion, and no transition between templates or backgrounds.

## Accessibility

- `<footer>` landmark.
- "Edit footer" has `aria-label="Edit footer"`, so it keeps its name when the label hides.
- Social icon links have `aria-label` and `title` with the platform name, open in a new tab (`rel="noreferrer"`).
- Terms of use and Privacy policy open in a new tab with no visible or announced hint.
- The wordmark SVG is `aria-hidden`; the logo `<img>` uses the studio name as `alt`.
- "View gallery" is a `<button>`; Print store and Portfolio are links.
- The Simple contact line's `·` separators are `aria-hidden`.

## Content

| Piece | Default | Limit |
|---|---|---|
| Tagline | "Honest, unhurried photographs of the days that matter." | 90 |
| Email | The profile email | 60 |
| Location | The profile location | 40 |
| CTA | "Book a session" | 24 |
| Wordmark | The studio name | 16 |
| Terms of use / Privacy policy | empty (hidden) | 200 |

Fixed copy: "Edit footer", "Gallery", "Contact", "Follow", "Studio", "Get in touch", "View gallery", "Print store", "Portfolio", "Back to top", "Terms of use", "Privacy policy", "© 2026 {studio}", "· Photographed by {photographer}", "Photos by {photographer}" (Wordmark), "Loved these photos?" and "Work with {photographer} on your next story." (Photo card caption).

## Usage

- **Do:** use the colour tokens inside templates (`type-*`, `surface-*`, `border`), so Dark works with no extra code.
- **Do:** use `@` container variants, not viewport breakpoints.
- **Do:** pick Names for socials in column templates and Icons in centred or card layouts.
- **Don't:** hard-code colours in a template; they won't follow the Dark remap.
- **Don't:** add a column without a label; columns are dropped when empty.

## Known gaps

- `YEAR` is hard-coded to 2026.
- Text links, legal links and Back to top have no `focus-visible` style.
- Legal links and social links open new tabs without telling screen-reader users.
- The Wordmark's letter width (58 per character) is a guess; very short or wide names stretch or squash.
- The Dark values are local (`DARK_TOKENS`); there's no global dark theme.
- The Photo card's caption copy ("Loved these photos?") isn't editable.
- No entrance motion and no transition between templates.
