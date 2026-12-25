# SignIn

The full-screen sign-in in front of a protected client gallery: the cover photo beside (or above) a form that steps through role, email, password and face scan, or a dead end for an expired link.

| | |
|---|---|
| Source | `src/gallery/components/SignIn.jsx` (`export default SignIn`; internal `Heading`, `Expired`, `RoleStep`, `EmailStep`, `PasswordStep`, `FaceStep`) |
| Used in | `GalleryPage` (`src/gallery/GalleryPage.jsx`), returned instead of the gallery while `gated` (`!visitor.open && (visitor.expired || visitor.steps.length > 0)`) |
| Built on | framer-motion, `Button`, `Field` (`size="xl"`), `ChoiceCard` (`control="action"`) (`src/components/ui`), `ScanStep` (`FacePane.jsx`), [Avatar](../primitives/Avatar.md) (`face`, `2xl`, `ring`), `emailOk` / `isApproved` (`src/gallery/lib/visitor.js`), `rolePlural` (`photographer-dashboard/gallery/access.js`), `formatDate` (`photographer-dashboard/gallery/share.js`), `SCAN_MATCH` / `personById` / `withFaces` (`src/gallery/data/faces.js`), Phosphor icons, `cn()` |

## Anatomy

1. **Screen**: full height (`100dvh`), `surface-1`. A row from `md`, a column on phones.
2. **Cover**: the gallery's cover photo at its focus point, a dark bottom gradient, and the **photographer** (eyebrow), **title** and **date**.
3. **Form panel**: overlaps the cover on phones with rounded top corners; a fixed-width column from `md`.
4. **"Not {the client / a guest}? Change"** link (only after a role was picked from the cards).
5. **Step**, one at a time: a **heading** (optional 48px icon circle, title, body), then the step's controls.
   - **Role**: role cards.
   - **Email**: label, field, error line, Continue, privacy note.
   - **Password**: masked field, error line, Open gallery.
   - **Set password** (`setPassword`, a set link to a set with its own password): the same `PasswordStep` with `set`: masked field, error line, Open set.
   - **Face**: the Find people scan, then "Is this you?".
   - **Expired**: heading only.
6. **Footer line**: "Shared privately by {photographer}".

## API

| Prop | Type | Default | What it does |
|---|---|---|---|
| `gallery` | `{ title, client, photographer, date }` | | Names and copy. |
| `cover` | `{ src, focus: { x, y } }` | | Cover photo; focus defaults to 50% / 50%. Leave it out for a plain `type-0` panel. |
| `photos` | array | | Used by the face step (scan size and match count). |
| `state` | `{ visitor, session, setSession }` | | From `useVisitor`. `visitor.steps[0]` is the current step; `visitor.expired` shows the dead end. `setSession(patch)` saves a passed step. |

## Variants

The screen has one look. Its steps differ:

| Variant | Icon | Controls |
|---|---|---|
| `role` | none | One card per role in `visitor.roles` (client, guest, vendor) |
| `email` | `EnvelopeSimple` | Email field + Continue; privacy note unless the approved list is on |
| `password` | `LockSimple` | Password field + Open gallery |
| `setPassword` | `LockSimple` | Set password field + Open set. Replaces `password` on a set link (`?set=<set-name>`, `visitor.scope`) whose set has a password; accepts 1–20 characters (the gallery password needs 4); passing saves `session.setPins[scope]` |
| `face` | none | `ScanStep`, then the match: selfie + matched face, "Yes, that’s me", "That’s not me, scan again" |
| `expired` | `CalendarX` | None |

Parts:

| Part | Background | Text / icon | Border | Shadow |
|---|---|---|---|---|
| Cover | `type-0` (#181818) behind the photo; gradient `scrim-70 → scrim-20 → scrim-10` (bottom to top) | Photographer `text-11-sb` (11/12, 600) uppercase `tracking-wider` `static-white-80`; title `text-24-m` (24/28, 500), `text-30-m` (30/32, 500) from `md`, white; date `text-13-r` `static-white-80` | | |
| Form panel | `surface-1` (#ffffff) | | | |
| Heading icon circle | `surface-2` (#f6f6f6), 48px | `type-0`, 22px | | |
| Heading | | Title `text-24-m type-0`; body `text-14-r-p` (14/22, 400) `type-2` (#71717a) | | |
| Role card | `ChoiceCard control="action" size="lg"`: `surface-1`, hover `surface-2` | 20px role icon; "I’m the client" `text-14-m type-0`; hint `text-12-r type-2`; 16px `CaretRight` `type-2` | 0.5px `edge-4`, hover `edge-3`, `rounded-xl` (12px) | none |
| Email field | `Field size="xl"` with the label "Email": `surface-1` | `text-16-r` (`text-14-r` from `md`) `type-0`; placeholder `type-3`; label `text-13-m type-1` | 0.5px `edge-4`, 6px radius | |
| Password field | `Field size="xl" align="center"` | `text-16-r` (`text-14-r` from `md`) centred; placeholder `type-3` | 0.5px `edge-4`, 6px radius | |
| Error line | | `text-12-r` `destructive` (#dc2626) | | |
| Privacy note | | `text-12-r-p` (12/18) `type-3` | | |
| "Change" | `Button variant="ghost" size="md" icon={ArrowLeft}` | `text-12-m type-1` | | |
| Footer line | | `text-12-r type-3`, centred | | |
| Buttons | `Button` `default` | | | |

## Sizes

| Scale | Prop value | Height | Padding (x / y) | Gap | Type token | Icon | Radius |
|---|---|---|---|---|---|---|---|
| XS | — | — | — | — | — | — | — |
| S | — | 32px ("Change", ghost `md`) | 8px left, 12px right | 4px | `text-12-m` | 16px | full |
| M | — | 40px ("That’s not me, scan again", ghost `xl`) | 20px x (button) | 8px | `text-14-m` | 20px | full |
| L | — | 48px (Continue, Open gallery, Yes that’s me: `Button size="2xl"`; email and password `Field size="xl"`); role card about 70px (`ChoiceCard` `lg`, 16px padding) | 24px x (button); 14px x (fields); 16px (card) | 12px (card) | `text-16-m` (button), `text-16-r` (fields on phones) | 20px (card) | full (button); 6px (fields); 12px (card) |

No size prop; the screen fills the viewport.

## States

| State | Trigger | Background | Text / icon | Border / ring | Other |
|---|---|---|---|---|---|
| Default | Step shown | | | | Fields `autoFocus`. |
| Hover (role card) | Pointer over | `surface-2` | Caret `type-0`, moves 2px right | `edge-3` border | |
| Hover ("Change") | Pointer over | `surface-2` | `type-0` | | |
| Hover (buttons) | | | | | See `Button`. |
| Focus (email, password) | Focus | | | `Field` focus: `edge-focus` border + 4px `focus-halo` ring | |
| Focus-visible (role card, "Change") | Keyboard | | | 2px `edge-focus` ring (card), 2px outline (`Button`) | |
| Disabled | Email empty; password under 4 characters | | | | `Button` at 40% opacity. |
| Error (email) | Invalid, or not on the approved list | | Error line shows | `Field` error edge (`edge-error`) | Clears as the visitor types. `aria-invalid`. |
| Error (password) | Wrong password | | Error line shows | `Field` error edge while empty | Field shakes and clears. `aria-invalid` while empty after a wrong try. |
| Loading | | | | | None of its own; the face scan has its own scanning state (`ScanStep`). |
| Face match | Scan found a face | | | | 80px selfie overlapped 16px by a 96px matched face, each with a 4px `surface-1` ring. |
| Expired | `visitor.expired` | | | | Heading only, no actions. |
| Empty | No cover | `type-0` | | | Plain dark panel behind the names. |

## Spacing and layout

- Screen: `flex min-h-[100dvh] flex-col`, `md:flex-row`.
- Cover (phone): `h-[34vh] min-h-[220px]`, shrink 0. From `md`: `sticky top-0 h-[100dvh] flex-1`. Text block pinned to the bottom, 20px padding (`p-5`), 40px from `md` (`md:p-10`). Title 6px below the eyebrow, date 4px below the title.
- Form panel (phone): `-mt-4` (overlaps the cover by 16px), `rounded-t-2xl` (16px), `z-10`, `flex-1`. From `md`: no overlap, square corners, `w-[480px]`, `lg:w-[540px]`.
- Form column: `max-w-[400px]`, centred both ways, 20px x / 32px y (`px-5 py-8`), 32px x / 48px y from `md`.
- "Change" link: 24px above the step (`mb-6`).
- Heading: icon circle 20px above the title (`mb-5`), body 6px below (`mt-1.5`).
- Role cards: 24px below the heading, 8px apart (`grid gap-2`).
- Email: label 6px above the field, field 24px below the heading, error line 6px below (min 18px tall), Continue 12px below, note 16px below.
- Password: field 24px below the heading, error line 8px below (min 18px), Open gallery 12px below.
- Face match: title 24px below the faces, body 6px below, buttons 24px below and 8px apart, full width.
- Footer line: 20px sides, 24px bottom (`pb-6`), 32px from `md`.

## Responsive behaviour

| Width | Behaviour |
|---|---|
| Phone (< 640) | Cover on top, 34vh (min 220px), title `text-24-m`. The form sheet overlaps it by 16px with rounded top corners. Email field is 16px so iOS doesn't zoom. |
| Tablet (640–1023) | Below `md` (768) as phone. From `md`: cover on the left (sticky, full height), form 480px on the right, title `text-30-m`, email field `text-14-r`. |
| Desktop (≥ 1024) | Form column 540px. |

CLAUDE.md phone rules:
- **Full-width buttons:** every button is full width at every size (`w-full`, or a `grid` for the face match pair, primary on top).
- **Bottom fixed CTA:** not applied. The form is the whole screen and its primary button sits inline under the field, so the keyboard doesn't cover it.
- **Dropdowns as bottom sheets:** there are no dropdowns; roles are cards.

## Motion

| What moves | Property | Duration | Easing / spring | Trigger |
|---|---|---|---|---|
| Cover photo | `opacity 0 → 1`, `scale 1.06 → 1` | 1.2s | `[0.22, 1, 0.36, 1]` | Screen opens |
| Step | `opacity 0 → 1`, `x ±24 → 0`; exit `x ∓24`, `opacity → 0` (`mode="wait"`, `initial={false}`) | 0.3s | `[0.22, 1, 0.36, 1]` | Step passed (from the right) or "Change" (from the left) |
| Password field (a `motion.div` round the `Field`) | `x [0, −10, 10, −6, 6, 0]` | 0.4s | `[0.22, 1, 0.36, 1]` | Wrong password (the wrapper remounts to replay) |
| Role card, caret, link, fields | colour, border, background, `translate-x 2px`, `scale 0.99` | 150ms | Tailwind default `transition` | Hover, focus, press |

## Accessibility

- Email and password are `<form>`s, so Enter submits. Email uses `noValidate` and its own messages.
- Email field: `type="email"`, `inputMode="email"`, `autoComplete="email"`, a visible label, `aria-invalid`. Max 120 characters.
- Password field: `type="password"`, `aria-label="Gallery password"`, `autoComplete="off"`, `aria-invalid`. Letters and numbers only, 20 max.
- Error lines are `aria-live="polite"`.
- Role cards: the container is `role="list"`; each `ChoiceCard` (a plain button) sits in a `role="listitem"` wrapper, so it keeps its button role.
- Heading titles are `<h2>`; the gallery title on the cover is the `<h1>`.
- The cover photo is decorative (`alt=""`). The face match selfie is `alt="Your selfie"`.

## Content

- Cover: `{photographer}`, `{title}`, `{date}`. Footer: "Shared privately by {photographer}".
- Change: "Not the client? Change" / "Not a guest? Change" / "Not a vendor? Change".
- Role: "Welcome", "How do you know {client}? Pick one to open the gallery." Cards: "I’m the client" ("The gallery is for you: {client}"), "I’m a guest" ("You were there and want to see the photos"), "I’m a vendor" ("You worked on the day, e.g. planner, florist or venue").
- Email (approved list): "Sign in with your email", "Use the email address {photographer} sent this gallery to." Otherwise: "Enter your email", "{photographer} asks for your email before you view {title}." Label "Email", placeholder "you@example.com", "Continue". Note: "{photographer} will see that you visited. Your email isn’t shared with anyone else." Errors: "Enter a valid email address", "This email isn’t on the list for {roles}. Use the address the link was sent to, or ask {photographer} to add you."
- Password: "Enter the password", "{photographer} shared a password for this gallery with you.", placeholder "Password", "Open gallery". Error: "That password isn’t right. Check the message from {photographer}."
- Set password: "Enter the password for {set}", "{photographer} shared a password for this set with you.", placeholder "Password", `aria-label` "Set password", "Open set". Same error line. Story: Gallery/SignIn "Set link with a set password".
- Face: "Scan your face to sign in", "We’ll open the gallery on the photos you’re in." / "We’ll use it to find the photos you’re in." Match: "Is this you?", "We found you in N photo(s). You’ll see the photos you’re in." / "… You can show just those from People.", "Yes, that’s me", "That’s not me, scan again".
- Expired: "This link has expired", "The link to {title} stopped working on {date}. Ask {photographer} for a new one."

## Usage

- **Do:** keep one step on screen at a time; add new steps to `visitor.steps`, not as extra fields.
- **Do:** keep fields at 16px on phones.
- **Don't:** add secondary actions beside the primary button; stack them full width under it.

## Known gaps

- `tracking-wider` on the `11-SB` cover eyebrow overrides the token's letter spacing.
- "That’s not me, scan again" is a 40px ghost `xl` button under a 48px `lg` primary.
- The phone layout switches at `md` (768), not at the gallery's 640 tablet tier, so 640–767 gets the stacked phone layout.
- The expired screen has no action (no contact link).
