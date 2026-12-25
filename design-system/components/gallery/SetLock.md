# SetLock

A set the photographer gave its own password (dashboard → Settings → Sets → Set settings), shown in the client gallery in place of its photos until the visitor enters that password.

| | |
|---|---|
| Source | `src/gallery/components/SetLock.jsx` (default export; local `UnlockDialog`) |
| Used in | `GalleryPage`: a "Password-protected sets" grid under the photo grid (1 column on phones, 2 from 640px, 3 from 1024px), in the All view only |
| Built on | Foundations `Button`, `Dialog` (`size="sm"`, a bottom sheet on phones), `Field`; Phosphor `LockSimple`; framer-motion for the wrong-password shake |

## Anatomy

1. **Card**: `rounded-2xl`, `border-border`, `surface-1`.
2. **Cover**: the set's first photo, 3:2, blurred (`blur-xl`, scaled 110%) under a `scrim-20` wash; `surface-2` when the set has no photos.
3. **Lock**: a 48px `scrim-60` circle with a 24px white `LockSimple`.
4. **Text**: the set's name (`text-16-m`, `type-0`, truncates) and "{n} photos · Password protected" (`text-13-r`, `type-2`).
5. **Enter password**: `Button` `variant="outline"` `size="md"` with the lock icon; full width on phones (the text stacks above it).
6. **Unlock dialog**: title "Open {set}", description "{photographer} shared a password for this set with you.", a password `Field` (`size="lg"`, letters and numbers, up to 20), Cancel (outline) and Open set (disabled until something is typed), both `xl`.

## API

| Prop | Type | What it does |
|---|---|---|
| `title` | string | The set's name. |
| `cover` | photo (`{ thumb }`) or `null` | The set's first photo, shown blurred. |
| `count` | number | Photos in the set; `0` leaves the count out. |
| `photographer` | string | For the dialog's copy and the wrong-password line. |
| `onUnlock` | `(code) → boolean` | Called on Open set. Return `true` when the password matches: the dialog closes and the page adds the set to the gallery. `false` shakes the field and shows "That password isn’t right. Check the message from {photographer}." |

## Behaviour

- The page (`GalleryPage.unlockSet`) checks the code against the set's rule and saves it in the visitor's sign-in session (`session.setPins[title]`, sessionStorage under `galleryKey(id, 'visitor')`), so the set stays open for the visit and a new visit asks again. A toast says "{set} is open".
- Until it's opened, the set's photos are in none of the gallery: not the grid, the tabs, the lightbox, Favourites, the face filter, downloads or sharing.
- A set link (`?set=`) to a password-protected set asks for the password on the sign-in screen instead (`SignIn`, step `setPassword`), so SetLock never shows there.

## Tokens

Screen-level component (not a Foundations atom): it uses L1 tokens directly: `surface-1`, `surface-2`, `border`, `scrim-20`, `scrim-60`, `static-white`, `type-0`, `type-2`, `type-error`.

## Stories

Gallery/SetLock: Locked set, No photos yet, Phone. The stories accept the password “family”.
