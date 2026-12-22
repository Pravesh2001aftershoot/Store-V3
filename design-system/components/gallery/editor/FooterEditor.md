# FooterEditor

The gallery footer editor: four tabs (Templates, Content, Socials, Style) in the shared `EditorPane`, beside a scrolling live preview of the footer.

| | |
|---|---|
| Source | `src/gallery/templates/footer/FooterEditor.jsx` (`export default FooterEditor`). Options and rules in `footer/config.js` |
| Used in | `FooterSection` (gallery page, opened by "Edit footer"; it also draws the preview stage and locks page scroll). Dashboard: `DesignStep`, docked `inline` with no `onClose` on wide screens, as a sheet otherwise |
| Built on | `EditorPane` (`modal={false}`), `FitThumb`, `Footer`; controls `Section`, `Label`, `Segmented`, `Swatches`, `Switch`, `TextField`; the Foundations `Button`, `IconButton`, `Field`, [TemplateCard](../../primitives/TemplateCard.md) and [PhotoTile](../../primitives/PhotoTile.md); Phosphor `Plus`, `Trash` and the platform logos |

## Anatomy

1. **Shell**: `EditorPane`, title "Customize footer", non-modal so the preview stage beside it can scroll.
2. **Tabs**: Templates · Content · Socials · Style. Opens on Templates.
3. **Templates tab**: one column of 6 template cards at their true height.
4. **Content tab**: Brand, Message, Contact and Links & small print sections.
5. **Socials tab**: a Show socials switch and style, the profile rows, and "Add a profile" chips.
6. **Style tab**: background swatches and, for the Photo card template, a photo picker.
7. **Footer**: "Reset all" (back to the Simple template with default words and socials; only when `resettable`, so not in the dashboard) and "Done".

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `open` | boolean | | Shows the editor. |
| `onClose` | function | | ✕ / Done / Esc. Left out by the dashboard's docked editor. |
| `phone` | boolean | | Bottom sheet layout (`useBreakpoint() === 'mobile'` in `FooterSection`). |
| `peek`, `onPeek` | boolean, function | | Phone sheet collapse, owned by the caller. |
| `gallery` | object | | For the template thumbnails. |
| `footer` | `useFooterConfig()` result | | `config` (`layout`, `show`, `content`, `socials`), `setLayout`, `setShow`, `setContent`, `setSocials`, `applyTemplate`, `reset`. |
| `photo` | object | | The card photo, for thumbnails. |
| `photos` | array | | Gallery photos for the Photo card picker. Required on the Style tab (`photos.slice` is unguarded). |
| `inline` | boolean | `false` | Passed to `EditorPane`. |
| `resettable` | boolean | `true` | Shows "Reset all" in the footer. The dashboard (`DesignStep`, `TemplateEditor`) passes `false`. |

Saved per gallery with `forGallery('footer', …)` (key `store-v3:gallery:{id}:footer`).

## Variants

No visual variants. The Content tab shows only the pieces the current template draws (`SUPPORTS` in `config.js`): the Wordmark field only for Statement and Wordmark, the Button field only for Let’s talk and Photo card. The Style tab's photo picker shows only for Photo card.

## Sizes

Fixed size (the `EditorPane`).

| Scale | Prop value | Height | Padding (x / y) | Gap | Type token | Icon | Radius |
|---|---|---|---|---|---|---|---|
| M | — | Pane height | 20px from the pane | Sections 20px | See each part below | 12–18px | See below |

## Templates tab

- **List:** one column, 16px apart (`space-y-4`). Order: Simple, Statement, Let’s talk, Photo card, Grid, Wordmark. No intro line.
- **Card:** a Foundations `TemplateCard`. Its button is laid over the card (`absolute inset-0 z-1 rounded-xl`), so the thumbnail, a real footer with its own links, isn't nested in a button. The frame is `rounded-xl` with 2px padding and a ring. Name `13-M type-0`, 8px under it.
- **Thumbnail:** `FitThumb` with no `aspect`, so each card takes its footer's true height at 1280px scaled to the card (about 0.28×). It renders the current words and socials with the template's own `layout` and `show` and the chosen card photo.

| State | Frame ring | Badge |
|---|---|---|
| Default | 1px `border` | none |
| Hover | 1px `edge-3` | none |
| Focus-visible | 2px `edge-focus` ring with a 2px offset round the card | |
| Selected (`layout.template === id`, stays selected after edits) | 2px `edge-0` | 20px `primary` circle with a 12px bold `Check` in `primary-foreground`, a 2px `surface-1` ring and a shadow, 8px from the top right |

Clicking a card applies its `layout` and `show`; words, socials and the card photo stay.

## Content tab

`Toggle` rows (local component): a `Label` (no bottom margin) and optional `12-R type-2` hint (2px below it) on the left, a `Switch` on the right, `gap-3`. The text block is vertically centred on the switch.

| Section | Hint | Control | Limit | Field hint / copy |
|---|---|---|---|---|
| Brand | | Toggle "Show logo" | | |
| | | TextField "Wordmark" + switch (Statement, Wordmark only) | 16 | "Your name, drawn edge to edge" |
| Message | | TextField "Tagline", multiline + switch | 90 | "A line about you or your work" |
| | | TextField "Button" + switch (Let’s talk, Photo card only) | 24 | "Opens an email to you" |
| Contact | "Clients can tap your email to write to you." | TextField "Email" (`type="email"`, placeholder "hello@yourstudio.com") + switch | 60 | "Shown as a link". Errors: "Enter a full email address, like name@studio.com" (invalid), "Add an email, or turn it off" (empty) |
| | | TextField "Location" (placeholder "City, country") + switch | 40 | "Where you’re based" |
| Links & small print | | Toggle "Quick links" | | "View gallery · Print store · Portfolio" |
| | | Toggle "Photographer credit" | | "Your name, linked to your portfolio" |
| | | Toggle "Back to top" | | |
| | | TextField "Terms of use" (`type="url"`, placeholder "yourstudio.com/terms") + switch | 200 | "A link to your page, opens in a new tab". Error: "Enter a web address, like yourstudio.com/terms" |
| | | TextField "Privacy policy" (`type="url"`, placeholder "yourstudio.com/privacy") + switch | 200 | Same, with "/privacy" |

Errors turn the field border and message `destructive` (#dc2626), only while the field's switch is on. An invalid email or link stays out of the footer until it's valid.

## Socials tab

### Social links

- Toggle "Show socials", hint "{filled} of {total} filled in".
- **Display as** `Segmented`: Icons · Names. While socials are off it sits in a wrapper at 50% opacity, `pointer-events-none`, `aria-disabled`.

### Your profiles

- `Section` "Your profiles", hint "Type a handle or paste a link. Empty ones stay hidden." The whole section drops to 50% while socials are off, but stays clickable.
- **Empty state:** a dashed `rounded-xl` box, 16px x / 20px y padding, centred `13-R type-2` "No profiles yet. Add one below."
- **Rows** (`SocialRow`), 10px apart (`space-y-2.5`): a Foundations `Field` (`size="md"`, 40px, `14-R`): the 16px platform logo as its `icon`, `aria-label` the platform name, `maxLength` 120, no autocomplete or spellcheck; a ghost `sm` trash `IconButton` as its `trailing` control (`aria-label` "Remove {platform}").
  - Link line: the field's `hint`, `12-R` under it, truncated. Shows the resolved link without `https://`, or "{Platform} · hidden until filled in".
  - Focus: the `Field` focus (`edge-focus` edge and a 4px `focus-halo` ring).
- Placeholders: Instagram "@yourstudio", Facebook "yourstudio", TikTok "@yourstudio", Pinterest "yourstudio", YouTube "@yourstudio", X "@yourstudio", Threads "@yourstudio", LinkedIn "in/yourname", Behance "yourstudio", WhatsApp "+1 305 555 0100", Website "yourstudio.com".
- Default list: Instagram (from the profile) and Facebook (empty).

### Add a profile

- `Section` "Add a profile", only while some platform isn't in the list.
- Buttons wrap, 6px apart: `Button variant="secondary" size="md" icon={Plus}` (32px, `surface-2`, `12-M`), then the platform logo and the name. Hover per `Button` secondary. A click adds an empty row at the end and removes the button.

## Style tab

- **Background** (`Section`): `Swatches` "Background": White (`surface-1`), Page (`surface-0`), Grey (`surface-2`), Dark (`type-0`). Dark re-maps the colour tokens inside the footer only.
- **Card photo** (`Section`, Photo card only), hint "The photo beside your text. Tap one to use it.":
  - Grid: 4 columns, 6px gap.
  - First tile "Cover photo": a text `PhotoTile` (square `rounded-lg` `surface-2`, centred `11-M type-1` text; hover `surface-3`); selected (no `photoId`) `ring-2 ring-edge-0 ring-offset-2` and the ✓ badge.
  - Photo tiles: Foundations `PhotoTile`s: square, `rounded-lg`, `surface-2`, lazy-loaded; hover 85% opacity; selected `ring-2 ring-edge-0 ring-offset-2` and a 20px white ✓ badge. `aria-label` "Use {name}", `aria-pressed`.
  - "Show more ({remaining})": `Button variant="secondary" size="md"`, full width; adds 24 more.

## States

| State | Trigger | What changes |
|---|---|---|
| Default | Open | Templates tab, the current template selected. |
| Piece hidden by template | Template doesn't draw it | Its control isn't rendered (Wordmark, Button). |
| Field off | A field's switch off | Field at 60%, input disabled, errors hidden. |
| Error | Invalid email or link, or email empty while on | Border and message `destructive`. |
| Counter near / at limit | 90% / 100% of the limit | Counter `type-warning` / `type-error`. |
| Socials off | "Show socials" off | Display as: 50%, no clicks. Your profiles: 50%, still editable. |
| No profiles | Empty list | Dashed empty box. |
| All platforms used | | "Add a profile" section disappears. |
| Row focus | Input focused | Row border `type-0`, 4px `focus-halo` ring. |
| Card photo chosen | Tile clicked | 2px `edge-0` ring with 2px offset and the ✓ badge. |
| Disabled (whole editor), loading | | Not handled. |

## Spacing and layout

- Template list 16px gap; profile rows 10px; chips and card photos 6px.
- Section, divider and pane padding come from `Section` and `EditorPane`.
- The preview stage (drawn by `FooterSection`, not here) sits at `left: PANE_W + 16` (416px) on tablet/desktop and above the sheet (`bottom: SHEET_H` or `PEEK_H`) on phones.

## Responsive behaviour

| Width | Behaviour |
|---|---|
| Phone (< 640) | `EditorPane` bottom sheet (`58svh`, collapses to 64px); the stage fills the space above it. Template cards are full width. Done and Reset all stack full width, Done on top, at the bottom of the sheet (rules 1 and 2). The "Add a profile" chips and the card-photo "Show more" are chips / list controls, not page actions. No dropdowns (rule 3 not needed). |
| Tablet (640–1023) | 400px left pane, stage to the right. |
| Desktop (≥ 1024) | Same as tablet. |
| Dashboard docked | `inline` in the right column, always open. |

## Motion

| What moves | Property | Duration | Easing | Trigger |
|---|---|---|---|---|
| Pane / sheet, tabs, tab body | see `EditorPane` | 0.55s / 0.4s / 0.2s | `[0.22, 1, 0.36, 1]` | Open, tab change |
| Segmented pill, Switch knob | see those specs | 0.35s / 0.25s | app curve | Value change |
| Card rings, chips, rows, tiles | colour, ring, opacity | 150ms | CSS default (`transition`) | Hover, focus, selection |
| Adding or removing a profile | none | | | Rows and chips appear and disappear instantly |

## Accessibility

- Dialog, title and tabs from `EditorPane`. Non-modal: no focus trap, no overlay.
- Template cards: the overlay button has `aria-label="{name} template"` and `aria-pressed`, so the footer's own links aren't nested in a button. The thumbnail is `inert`.
- Social inputs have visually hidden labels (the platform name). Remove buttons say "Remove {platform}".
- Card photo tiles use `aria-pressed`; the "Cover photo" tile is named by its text.
- The socials-off wrappers use `aria-disabled` / opacity, which don't stop keyboard use.

## Content

- Title "Customize footer". Preview label "Preview footer". Tabs "Templates", "Content", "Socials", "Style".
- Template names: "Simple", "Statement", "Let’s talk", "Photo card", "Grid", "Wordmark".
- Section titles: "Brand", "Message", "Contact", "Links & small print", "Social links", "Your profiles", "Add a profile", "Background", "Card photo".
- Defaults for unedited words: tagline "Honest, unhurried photographs of the days that matter.", button "Book a session", the profile's email and location, the studio name as wordmark.
- All field labels, hints, placeholders and errors are in the tab tables above.

## Usage

- **Do:** keep words and socials when a template is applied; templates change only `layout` and `show`.
- **Do:** validate as the user types and keep invalid values out of the footer rather than blocking the editor.
- **Don't:** wrap the footer thumbnail in a button; use the overlay button pattern.

## Known gaps

- Card photo pages are 24 here and 36 in the cover picker.
- "Your profiles" fades to 50% while socials are off but stays editable; "Display as" is blocked. The two treatments differ.
- Social values aren't validated; any text becomes a link.
- The social input's `maxLength` (120) has no counter, unlike every `TextField`.
- No motion when profiles are added or removed (Interaction.md gap 12).
