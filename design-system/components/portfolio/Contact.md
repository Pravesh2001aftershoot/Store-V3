# Contact

The closing section and footer of portfolio pages: a heading, a lead form (or, with the form off, the email button), "Browse galleries", key details, and a copyright line with Back to top.

| | |
|---|---|
| Source | `src/portfolio/components/Contact.jsx` (`export default Contact`) |
| Used in | `PortfolioPage` (`/portfolio`, `workHref="#work"`), `ProjectPage` (`/portfolio/:slug`, `workHref="/portfolio#work"`) |
| Built on | `Button`, `Reveal`, `LeadForm` (Primitives/Lead form), react-router `Link`, Phosphor `ArrowUpRight` / `InstagramLogo`, `usePortfolio()`, `getForm` / `subscribeForms` / `submitForm` (`photographer-dashboard/contacts/forms.js`) |

The gallery footer has its own private `Contact` helper in `Footer.jsx`; it is unrelated.

## Anatomy

1. **Footer**: `<footer id="contact">`, `surface-1` with a top border.
2. **With a form** (`contact.form` on and its form exists; the default):
   1. **Left** (5 of 12 columns from `lg`): eyebrow "Contact", the `<h2>` heading, the details (Email first, a `mailto:` row, then Availability, Based in, Social), then "Browse galleries" (`outline`).
   2. **Right** (7 columns): the picked `LeadForm` in a `rounded-2xl border surface-0` card (20px padding, 32px from `md`). Sending it makes the visitor a lead in CRM → Leads; the form's thank-you replaces it.
3. **Without a form** (off, or its form deleted):
   1. **CTA block** (left, 8 columns): eyebrow, heading, then the email (primary, `slide` arrow, `mailto:`) and "Browse galleries" (`outline`).
   2. **Details** (right, 4 columns): up to three key–value rows over hairlines: Availability, Based in, Social (with an Instagram icon).
4. **Bottom row**: "© 2026 {name}" and "Back to top".

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `workHref` | string | `'#work'` | Where "Browse galleries" goes. A `#` value renders an `<a>`; anything else a router `Link`. |

From `usePortfolio()`: `profile.email`, `availability`, `location`, `instagram`, `name`; `contactHeading`; `contact.availability`, `contact.location`, `contact.social` (all default `true`); `contact.form` (default `true`) and `contact.formId` (default `form-website`, the pre-built Website enquiry form), picked in Website → Portfolio → Contact with `LeadFormPicker`.

## Variants

| Variant | Background | Text / icon | Border | Shadow | Use for |
|---|---|---|---|---|---|
| Default | `surface-1` (#ffffff) | Heading and values `type-0` (#181818); keys `type-2` (#71717a); eyebrow and small print `type-3` (#919191) | `border-t border-border` (#e4e4e7); detail rows `border-b border-border` | none | Every portfolio page |

Buttons: the email is `default` (`primary` #181818); "Browse galleries" is `outline` (`surface-1`, 1px `input` #e4e4e7).

## Sizes

| Scale | Piece | Type token |
|---|---|---|
| XS | Eyebrow | `12-SB` (12/16, 600, +0.5%) uppercase |
| S | Copyright, Back to top | `12-R` (12/16) |
| M | Detail key / value | `14-R` (14/20) / `14-M` (14/20, 500) |
| L | Heading | `36-SB` (36/40); from `md` `60-SB` (60/64, -3%) without a form, `48-SB` beside one |

Buttons are `lg`: 48px, 24px side padding, `16-M`. Instagram icon 16px; Back to top arrow 12px.

## States

| State | Trigger | What changes |
|---|---|---|
| Default | | As above. |
| Hover: email button | Pointer over | `#181818 → #303030` (`primary-hover`); arrow slides. |
| Hover: Browse galleries | Pointer over | `surface-1 → surface-2` (#f6f6f6). |
| Hover: Back to top | Pointer over | `type-3 → type-0`. |
| Focus-visible | Keyboard | Buttons: Button ring. Back to top has no focus style of its own. |
| Pressed | `:active` | Buttons scale to 0.98. |
| Detail rows off | `contact.availability` / `location` / `social` false | That row is left out; with none, the details column is empty. |
| Form | `contact.form` on and the form exists | The two-column form layout; the email button becomes the Email row. Form errors, thank-you and Send another are `LeadForm`'s. |
| Form missing | The picked form was deleted | Falls back to the email-button layout. |
| Disabled / loading / error / empty | | Not built in. |

## Spacing and layout

- Footer: `mt-10` (40px), `scroll-mt-16` (64px under the header).
- Inner: `mx-auto max-w-[1800px] px-4 py-16 md:px-8 md:py-24` (16 / 32px gutters, 64 / 96px vertical).
- Grid: gap 40px; from `lg`, 12 columns: CTA 8, details 4 with `lg:pt-10` (40px). With a form: 5 and 7, 48px apart from `lg`; details `mt-10` (40px) under the heading, Browse galleries `mt-8` (32px) under them.
- Heading `mt-4` (16px). Buttons `mt-8` (32px), 8px gap; column below `sm`, wrapping row from `sm`.
- Detail rows: 24px apart (`space-y-6`), `pb-4` (16px), key and value `justify-between`, 16px gap, baseline-aligned; value right-aligned with a 6px icon gap.
- Bottom row: `mt-16` (64px), `md:mt-24` (96px), 8px gap; column below `sm`, row from `sm` with Back to top on the right.

## Responsive behaviour

| Width | Behaviour |
|---|---|
| Phone (< 640) | One column. Heading `36-SB`. Both buttons full width (`w-full`) and stacked, primary (email) on top. With a form: heading, details, Browse galleries (full width), then the form card; its submit is full width. Copyright above Back to top. |
| Tablet (640–1023) | Buttons size to content in a row (`sm:w-auto`). Bottom row splits left / right. Heading `60-SB` from 768px. |
| Desktop (≥ 1024) | CTA (8 columns) beside details (4); with a form, heading and details (5) beside the form (7). |

Phone rules (CLAUDE.md): the buttons follow rule 1 (full width, stacked, primary on top). They are section CTAs, not a screen's primary action, so no bottom fixed bar. No dropdowns.

## Motion

| What moves | Property | Duration | Easing | Trigger |
|---|---|---|---|---|
| CTA block | `opacity 0 → 1`, `y 28 → 0` | 0.9s | `[0.22, 1, 0.36, 1]` | In view, once (`Reveal`, default `y`) |
| Details | same | 0.9s | app curve, delay 0.1s | In view, once |
| Buttons | Button hover, arrow, press | 300ms | CSS default | Hover, press |
| Back to top | colour 150ms; page scroll | browser smooth | Tailwind default / native | Hover / click (`scrollTo({ top: 0, behavior: 'smooth' })`) |

## Accessibility

- `<footer>` landmark with `id="contact"` (target of the header's Contact link and the hero's "Get in touch").
- The heading is an `<h2>`.
- The email button is an `<a href="mailto:…">` whose label is the address itself.
- "Back to top" is a `<button>`; its arrow is an `ArrowUpRight` rotated −45° to point up.
- The Instagram icon is decorative; the row key "Social" and the handle carry the meaning.

## Content

- Eyebrow: "Contact".
- Heading: `contactHeading`, default "Have a day worth remembering? Let’s talk." (limit 80).
- Buttons: "{email}" (without a form), "Browse galleries".
- Keys: "Email" (with a form), "Availability", "Based in", "Social".
- The form's own words (button, thank-you) come from the form in CRM → Lead forms.
- Bottom: "© 2026 {name}", "Back to top".

## Usage

- **Do:** pass `workHref="/portfolio#work"` from pages that don't contain `#work`.
- **Don't:** put more than three detail rows; the column is sized for three.

## Known gaps

- The year "© 2026" is hard-coded.
- The section enters with `Reveal`'s default `y 28`, while the hero uses `y 16`.
- The Back to top arrow is a rotated `ArrowUpRight`; the gallery footer uses `ArrowUp`.
- No `focus-visible` style on Back to top.
- `mt-10` puts 40px of page background between the work grid and this footer on every page.
