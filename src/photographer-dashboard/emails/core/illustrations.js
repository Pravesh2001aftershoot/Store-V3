// The illustration library: isometric drawings from the Figma "Illustration Library" (Store-V3 file, page
// "Illustration Library"), one per email, each in a Light and a Dark variant (400 × 300) that match the email
// card surfaces. The SVGs are in `art/` as `<id>-light.svg` / `<id>-dark.svg`; the drawings carry their own colours.

const files = import.meta.glob('./art/*.svg', { query: '?raw', import: 'default', eager: true })
const svg = (id, theme) => files[`./art/${id}-${theme}.svg`]

/** id → label shown in the block's picker (the drawing's name in Figma). */
export const ILLUSTRATIONS = [
  { id: 'gallery-delivered', label: 'Keepsake box of prints' },
  { id: 'private-gallery-access', label: 'Locked print case' },
  { id: 'download-ready', label: 'Card reader and drive' },
  { id: 'gallery-expiring', label: 'Hourglass running out' },
  { id: 'selections-received', label: 'Light table' },
  { id: 'print-order', label: 'Packed parcel' },
  { id: 'session-invoice', label: 'Receipt printer' },
  { id: 'session-booked', label: 'Date stamper' },
  { id: 'welcome-client', label: 'Sealed letter' },
  { id: 'session-prep', label: 'Alarm clock' },
  { id: 'sneak-peek', label: 'Waist-level finder' },
  { id: 'review-request', label: 'Guestbook' },
  { id: 'anniversary', label: 'Wedding album' },
  { id: 'studio-news', label: 'Studio set' },
  { id: 'mini-sessions', label: 'Gold reflector' },
  { id: 'print-sale', label: 'Print browser bin' },
  { id: 'gift-card', label: 'Wrapped gift' },
  { id: 'referral', label: 'Instant camera' },
  { id: 'rebook', label: 'SLR and fresh film' },
]

/** Ids from the first version's generated drawings, so saved emails still show something. */
const LEGACY = { gallery: 'gallery-delivered', package: 'print-order', calendar: 'session-booked', gift: 'gift-card', clock: 'gallery-expiring', check: 'selections-received', lock: 'private-gallery-access', tag: 'print-sale' }

export const resolveIllustration = (id) => (svg(id, 'light') ? id : LEGACY[id] ?? ILLUSTRATIONS[0].id)

/** The drawing as a data URI, for the email's theme. */
export const illustrationUri = (id, dark) => `data:image/svg+xml;utf8,${encodeURIComponent(svg(resolveIllustration(id), dark ? 'dark' : 'light'))}`

export const ILLUSTRATION_SIZES = { sm: 240, md: 340, lg: 400 }
