import { readJSON } from '../../lib/persisted'
import { forGallery, galleryKey, useGalleryId } from '../../data/galleries'

// Gallery settings (the Settings step): who can open a gallery and what visitors can do in it.
// Saved per gallery under galleryKey(id, 'access'). The step edits a draft and writes it on Save.

export const ROLES = [
  { id: 'client', label: 'Client', plural: 'Clients' },
  { id: 'guest', label: 'Guest', plural: 'Guests' },
  { id: 'vendor', label: 'Vendor', plural: 'Vendors' },
]
export const roleLabel = (id) => (id === 'anyone' ? 'Client' : ROLES.find((r) => r.id === id)?.label ?? id)
export const rolePlural = (id) => (id === 'anyone' ? 'Clients' : ROLES.find((r) => r.id === id)?.plural ?? id)

/** Role-based access needs at least this many roles before it can be saved. */
export const MIN_ROLES = 2
export const IMAGE_SIZES = [
  { id: 'web', label: 'Web size' },
  { id: 'high', label: 'High res' },
]
export const LIMIT_MAX = 99999
/** Long edge of Web size downloads, in px. */
export const WEB_EDGES = [1200, 1600, 2048]
/** Long edge of High res downloads, in px; 0 is the original file (a number, so saved values survive merge). */
export const HIGH_EDGES = [3200, 4000, 0]
/** A size's resolution as shown: "2,048px long edge" or "Original resolution". */
export const edgeLabel = (edge) => (edge ? `${edge.toLocaleString()}px long edge` : 'Original resolution')

/** Gallery links: `gallery.aftershoot.com/` + gallery name + ending. Only the gallery name is editable. */
export const LINK_HOST = 'gallery.aftershoot.com/'
export const linkEnding = (s, aud) => (s.mode === 'roles' && !s.singleLink && aud !== 'all' ? `/${aud}` : '/view')
/** Lowercase letters, numbers and hyphens: spaces become hyphens, anything else is dropped. */
export const slugify = (v) => v.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '').slice(0, 60)
/** The gallery name in the link: the photographer's own, or one made from the gallery title. */
export const slugOf = (s, title) => (s.slug.custom ? s.slug.value : slugify(title ?? '').replace(/-+/g, '-').replace(/^-|-$/g, '') || 'gallery')

/** Sign-in methods. Anyone with the link: none / collect / approved. A role: password / collect / approved. */
export const SIGN_IN = { anyone: ['none', 'collect', 'approved'], role: ['password', 'collect', 'approved'] }
/** Visitors give an email: needed for a per-visitor download limit. */
export const emailSignIn = (d) => d.signIn === 'collect' || d.signIn === 'approved'
export const PASSWORD_RE = /^[A-Za-z0-9]{1,20}$/

// ---- Set rules (Settings → Sets → Set settings) ----
// One rule per set, for everyone who can see it (visibility stays per audience, in `sets.hidden`). A set
// allows downloads / sharing only when the audience's own Downloads / Sharing switch does too.

/** A set's rules when it has none saved: no password, downloadable, shareable, no set link. */
export const SET_RULE = { pin: { on: false, value: '' }, download: true, share: true, link: false }
/** This set's rules (the defaults filled in). */
export const setRuleOf = (s, title) => {
  const r = s.setRules?.[title]
  return { ...SET_RULE, ...r, pin: { ...SET_RULE.pin, ...r?.pin } }
}
/** Saved set rules, read safely: only well-formed entries, defaults filled in. */
function cleanSetRules(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {}
  const out = {}
  for (const [title, r] of Object.entries(raw)) {
    if (!r || typeof r !== 'object') continue
    out[title] = {
      pin: { on: r.pin?.on === true, value: typeof r.pin?.value === 'string' ? r.pin.value.replace(/[^A-Za-z0-9]/g, '').slice(0, 20) : '' },
      download: r.download !== false,
      share: r.share !== false,
      link: r.link === true,
    }
  }
  return out
}
/** A set's name in its link: `?set=portraits`. */
export const setLinkSlug = (title) => slugify(title).replace(/-+/g, '-').replace(/^-|-$/g, '') || 'set'
/** The set a set link opens (`?set=<slug>`), when that set exists and its link is on; else null. */
export const setFromSlug = (s, slug, titles) => (slug ? titles.find((t) => setLinkSlug(t) === slug && setRuleOf(s, t).link) ?? null : null)

/**
 * Moves a set's settings when it's renamed (`to`) or deleted (`to` null): its rules and every audience's
 * Set visibility entry, which are keyed by the set's title. Saved straight away, as the rename is.
 */
export function moveSetSettings(galleryId, from, to) {
  // Never saved: nothing to move, and saving now would turn the gallery's open defaults into real settings.
  if (readJSON(galleryKey(galleryId, 'access'), null) == null) return
  const store = family(galleryId)
  const s0 = store.get()
  if (!(from in s0.setRules) && !Object.values(s0.data).some((d) => d.sets.hidden.includes(from))) return
  store.set((s) => {
    const next = structuredClone(s)
    const rule = next.setRules[from]
    delete next.setRules[from]
    if (to && rule) next.setRules[to] = rule
    for (const d of Object.values(next.data)) {
      if (!d.sets.hidden.includes(from)) continue
      d.sets.hidden = d.sets.hidden.filter((t) => t !== from)
      if (to) d.sets.hidden.push(to)
    }
    return next
  })
}

/** One audience's settings: the whole gallery ("anyone"), or one role. */
const audience = ({ signIn, face, comments, hide, screenshot }) => ({
  signIn, // see SIGN_IN
  collectEmail: { on: signIn === 'collect' }, // kept in step with signIn (normalize) for older readers
  approved: { on: signIn === 'approved', people: [] }, // [{ id, name, email, phone }]
  pin: { on: false, value: '' }, // letters and numbers, 1–20
  faceSearch: { on: face, scope: 'all' }, // 'all' = whole gallery, 'own' = only photos they're in
  comments: { on: comments },
  filterByFace: { on: true }, // face scan decides it while on (filterForced)
  favoriting: { on: true },
  hideImages: { on: hide }, // no bulk hide
  screenshot: { on: screenshot },
  downloads: { on: true, pin: { on: false, code: '' }, personalUse: false, image: { on: true, sizes: { web: true, high: true }, limit: '', web: { edge: 2048, watermark: false }, high: { edge: 0 } }, video: { on: true } },
  sharing: { on: true, image: true, video: true },
  sets: { on: true, hidden: [] }, // collection titles kept off the gallery; always on (no switch)
})

/** New galleries (PRD section 5). Vendor starts with the Guest defaults. */
export function defaults() {
  const guest = audience({ signIn: 'collect', face: true, comments: false, hide: false, screenshot: true })
  return {
    preset: 'standard', // the settings preset this gallery uses (presets.js); an id no longer saved means it was deleted
    mode: 'anyone', // 'anyone' | 'roles'
    roles: ['client', 'guest'],
    singleLink: true, // one link for every role, or one link per role
    slug: { custom: false, value: '' }, // the gallery name in the link; not custom = from the title
    expiry: { all: '' }, // the gallery's one expiry date for every link, yyyy-mm-dd, '' = never
    setRules: {}, // set title → its own rules (SET_RULE), for every audience; sets with none use the defaults
    data: {
      anyone: audience({ signIn: 'none', face: false, comments: false, hide: false, screenshot: false }),
      client: audience({ signIn: 'approved', face: true, comments: true, hide: true, screenshot: false }),
      guest,
      vendor: structuredClone(guest),
    },
  }
}

/** Saved values over the defaults, keeping only what has the right type (old or hand-edited storage). */
function merge(def, saved) {
  if (Array.isArray(def)) return Array.isArray(saved) ? saved : def
  if (def && typeof def === 'object') {
    const out = {}
    for (const k of Object.keys(def)) out[k] = merge(def[k], saved?.[k])
    return out
  }
  return typeof saved === typeof def ? saved : def
}

/** Settings saved before the sign-in method existed: read it from the old email switches. */
function upgrade(raw) {
  for (const [aud, d] of Object.entries(raw?.data ?? {})) {
    if (!d || typeof d.signIn === 'string') continue
    if (aud === 'anyone') d.signIn = d.collectEmail?.on ? 'collect' : 'none'
    else d.signIn = d.approved?.on ? 'approved' : 'collect'
  }
  return raw
}

export function normalize(s) {
  const next = structuredClone(s)
  next.roles = ROLES.map((r) => r.id).filter((id) => next.roles.includes(id))
  if (!['anyone', 'roles'].includes(next.mode)) next.mode = 'anyone'
  for (const aud of ['anyone', ...ROLES.map((r) => r.id)]) {
    const d = next.data[aud]
    const allowed = SIGN_IN[aud === 'anyone' ? 'anyone' : 'role']
    if (!allowed.includes(d.signIn)) d.signIn = allowed[1]
    d.collectEmail.on = d.signIn === 'collect'
    d.approved.on = d.signIn === 'approved'
    // The download limit is counted per visitor email: no email sign-in, no limit.
    if (!emailSignIn(d)) d.downloads.image.limit = ''
    // Downloads are always free (no paid High res); a resolution outside the lists goes back to its default.
    const img = d.downloads.image
    delete img.highFree
    if (!WEB_EDGES.includes(img.web.edge)) img.web.edge = 2048
    if (!HIGH_EDGES.includes(img.high.edge)) img.high.edge = 0
    // Set visibility has no switch: settings saved with it off showed every set, so keep showing them all.
    if (!d.sets.on) { d.sets.on = true; d.sets.hidden = [] }
  }
  // A set whose rules are all back to the defaults keeps no entry.
  for (const t of Object.keys(next.setRules ?? {})) if (JSON.stringify(setRuleOf(next, t)) === JSON.stringify(SET_RULE)) delete next.setRules[t]
  // Required passwords are stored as on, not just shown as on.
  for (const r of ROLES) if (pinRequired(next, r.id)) next.data[r.id].pin.on = true
  return next
}

// `setRules` is keyed by set title, so merge() (which only keeps the defaults' keys) can't carry it over.
const load = (key) => {
  const raw = upgrade(readJSON(key, {}))
  return normalize({ ...merge(defaults(), raw), setRules: cleanSetRules(raw?.setRules) })
}
const family = forGallery('access', load)

/** This gallery's saved settings: `[settings, set]`. */
export const useGalleryAccess = () => family(useGalleryId()).use()

/** Any gallery's saved settings store (`get`, `subscribe`), outside a gallery: used by Contacts. */
export const galleryAccessStore = (id) => family(id)

// ---- Rules ----

/** Roles on the one shared link that let visitors in without an approved list. */
const openRoles = (s) => s.roles.filter((r) => s.data[r].signIn !== 'approved')

/**
 * Why a role must have a password, or null: Password only always has one; on one link for every role,
 * passwords tell apart the roles without an approved list once there are two or more of them.
 */
export function pinReason(s, role) {
  if (s.mode !== 'roles' || role === 'anyone') return null
  const d = s.data[role]
  if (d.signIn === 'password') return 'password'
  if (s.singleLink && d.signIn !== 'approved' && openRoles(s).length > 1) return 'shared'
  return null
}
export const pinRequired = (s, role) => !!pinReason(s, role)

/** Face scan decides Filter by face: on with Whole gallery, off with Only photos they're in, else null (free). */
export const filterForced = (d) => (d.faceSearch.on ? d.faceSearch.scope === 'all' : null)
/** Face scan → Whole gallery already lets visitors filter to photos they're in. */
export const filterIncluded = (d) => filterForced(d) === true
/** Whether visitors can filter by face. */
export const filterOn = (d) => filterForced(d) ?? d.filterByFace.on

/** The audiences being edited: the whole gallery, or each configured role. */
export const audiences = (s) => (s.mode === 'roles' ? s.roles : ['anyone'])

/**
 * The other role that already uses this role's password, or null. Only roles with Password protection on
 * count, on one link or a link each; upper and lower case count as the same.
 */
export function passwordClash(s, role) {
  if (s.mode !== 'roles' || role === 'anyone') return null
  const d = s.data[role]
  if (!d.pin.on || !d.pin.value) return null
  const v = d.pin.value.toLowerCase()
  return s.roles.find((r) => r !== role && s.data[r].pin.on && s.data[r].pin.value.toLowerCase() === v) ?? null
}

/** Why the settings can't be saved yet, or null: `{ message, aud, field }`. */
export function saveBlocker(s) {
  const of = (a) => (a === 'anyone' ? '' : ` for ${ROLES.find((r) => r.id === a).plural}`)
  if (s.mode === 'roles' && s.roles.length < MIN_ROLES) return { message: `Add at least ${MIN_ROLES} roles to save`, aud: null, field: 'roles' }
  if (s.slug.custom && !s.slug.value.replace(/-/g, '')) return { message: 'Enter a gallery name for the link', aud: null, field: 'slug' }
  for (const a of audiences(s)) {
    const d = s.data[a]
    if (d.pin.on && !PASSWORD_RE.test(d.pin.value)) return { message: `Enter a password of 1–20 letters or numbers${of(a)}`, aud: a, field: 'pin' }
    if (d.downloads.on && d.downloads.image.on && !IMAGE_SIZES.some((z) => d.downloads.image.sizes[z.id])) {
      return { message: `Pick at least one image size${of(a)}`, aud: a, field: 'sizes' }
    }
  }
  for (const [t, r] of Object.entries(s.setRules ?? {})) {
    if (r.pin.on && !PASSWORD_RE.test(r.pin.value)) return { message: `Enter a password of 1–20 letters or numbers for “${t}”`, aud: null, field: 'setPin', set: t }
  }
  // Roles never share a password, on one link or a link each (not case-sensitive).
  if (s.mode === 'roles') {
    for (const r of s.roles) {
      const other = passwordClash(s, r)
      if (other && s.roles.indexOf(other) < s.roles.indexOf(r)) return { message: `${rolePlural(other)} and ${rolePlural(r)} need different passwords`, aud: r, field: 'pin' }
    }
  }
  return null
}

// ---- Save: access changes and the all-sets-off warning ----

/** Every link of the gallery: `{ all }` for one link, or `{ client, guest, … }` for a link per role. */
export function galleryUrls(s, title) {
  const base = `${LINK_HOST}${slugOf(s, title)}`
  if (s.mode === 'roles' && !s.singleLink) return Object.fromEntries(s.roles.map((r) => [r, `${base}${linkEnding(s, r)}`]))
  return { all: `${base}${linkEnding(s, 'all')}` }
}

const signInLabel = (aud, m) => ({
  none: 'No sign-in needed',
  collect: 'Collect email on sign-up',
  password: 'Password only',
  approved: `Approved ${rolePlural(aud).toLowerCase()} only`,
})[m]
const passwordLabel = (d) => (d.pin.on ? `On · ${d.pin.value || '—'}` : 'Off')
const faceLabel = (d) => (!d.faceSearch.on ? 'Off' : d.faceSearch.scope === 'own' ? 'Only photos they’re in' : 'Whole gallery')
const people = (n) => `${n} ${n === 1 ? 'person' : 'people'}`
const emails = (d) => d.approved.people.map((p) => p.email.trim().toLowerCase()).sort().join(',')
/** Settings that don't change who can open the gallery: changing them saves without the review. */
const OTHER = ['favoriting', 'comments', 'hideImages', 'screenshot', 'downloads', 'sharing', 'sets']

/**
 * What an audience was before this save: the same audience, or "anyone" when roles were just turned on.
 * Null when there's nothing to compare (roles turned off, or a role just added).
 */
function previousAudience(before, after, aud) {
  if (before.mode === after.mode) return after.mode === 'roles' && !before.roles.includes(aud) ? null : aud
  return after.mode === 'roles' ? 'anyone' : null
}

/**
 * What Save changes about who can open the gallery, as rows for the "Review access changes" table, in
 * order: Access setting, Access URL, the changed gallery URLs, Roles, then each audience's Sign-in,
 * Approved list, Password protection and Face scan sign-in. `total` counts every setting changed in
 * the save (these rows plus the other settings), for the dialog's subtext.
 * Rows: `[{ key, label, sub, before, after }]`; `sub` names the role the row belongs to.
 */
export function accessChanges(before, after, title) {
  const rows = []
  const add = (key, label, b, a, sub = null) => rows.push({ key, label, sub, before: b, after: a })
  const roles = after.mode === 'roles'
  const modeLabel = (s) => (s.mode === 'roles' ? 'By role' : 'Anyone with the link')
  const linkLabel = (s) => (s.mode === 'roles' && !s.singleLink ? 'A link per role' : 'One link')

  if (before.mode !== after.mode) add('mode', 'Access setting', modeLabel(before), modeLabel(after))
  if (linkLabel(before) !== linkLabel(after)) add('links', 'Access URL', linkLabel(before), linkLabel(after))

  const bu = galleryUrls(before, title)
  const au = galleryUrls(after, title)
  if (bu.all && au.all) {
    if (bu.all !== au.all) add('url', 'Gallery URL', bu.all, au.all)
  } else {
    for (const r of ROLES.map((x) => x.id)) {
      if (!(r in bu) && !(r in au)) continue
      const b = bu[r] ?? bu.all ?? '—'
      const a = au[r] ?? au.all ?? '—'
      if (b !== a) add(`url-${r}`, `${roleLabel(r)} gallery URL`, b, a)
    }
  }

  if (roles && before.mode === 'roles' && before.roles.join() !== after.roles.join()) {
    const list = (s) => s.roles.map(rolePlural).join(', ')
    add('roles', 'Roles', list(before), list(after))
  }

  // Set passwords and set links change who can open a set; downloadable / shareable don't.
  const setPin = (s, t) => (setRuleOf(s, t).pin.on ? `On · ${setRuleOf(s, t).pin.value || '—'}` : 'Off')
  const setLink = (s, t) => (setRuleOf(s, t).link ? 'On' : 'Off')
  let other = before.expiry.all !== after.expiry.all ? 1 : 0
  for (const t of new Set([...Object.keys(before.setRules ?? {}), ...Object.keys(after.setRules ?? {})])) {
    if (setPin(before, t) !== setPin(after, t)) add(`set-pin-${t}`, 'Set password', setPin(before, t), setPin(after, t), t)
    if (setLink(before, t) !== setLink(after, t)) add(`set-link-${t}`, 'Set link', setLink(before, t), setLink(after, t), t)
    const r = (s) => setRuleOf(s, t)
    if (r(before).download !== r(after).download) other += 1
    if (r(before).share !== r(after).share) other += 1
  }
  for (const aud of audiences(after)) {
    const prev = previousAudience(before, after, aud)
    if (!prev) continue
    const a = before.data[prev]
    const b = after.data[aud]
    const sub = aud === 'anyone' ? null : roleLabel(aud)
    if (a.signIn !== b.signIn) add(`sign-${aud}`, 'Sign-in', signInLabel(prev, a.signIn), signInLabel(aud, b.signIn), sub)
    if ((a.signIn === 'approved' || b.signIn === 'approved') && emails(a) !== emails(b)) {
      add(`list-${aud}`, 'Approved list', people(a.approved.people.length), people(b.approved.people.length), sub)
    }
    if (passwordLabel(a) !== passwordLabel(b)) add(`pin-${aud}`, 'Password protection', passwordLabel(a), passwordLabel(b), sub)
    if (faceLabel(a) !== faceLabel(b)) add(`face-${aud}`, 'Face scan sign-in', faceLabel(a), faceLabel(b), sub)
    if (filterOn(a) !== filterOn(b)) other += 1
    for (const k of OTHER) if (JSON.stringify(a[k]) !== JSON.stringify(b[k])) other += 1
  }
  return { rows, total: rows.length + other }
}

/** Every set is turned off for this audience (a gallery with no sets has nothing to hide). */
const allSetsOff = (d, sets) => sets.length > 0 && sets.every((t) => d.sets.hidden.includes(t))

/**
 * The audiences this save leaves with no visible sets, when they had some before; empty when none.
 * Saved with no sets already: no warning again.
 */
export function setsTurnedOff(before, after, sets) {
  return audiences(after).filter((aud) => allSetsOff(after.data[aud], sets) && !allSetsOff(before.data[aud], sets))
}

/**
 * The all-sets-off warning copy: `banner` for the review dialog, `body` for the "Hide all images?" dialog.
 * Names the roles when only some are affected.
 */
export function setsOffCopy(after, affected) {
  if (affected.length === audiences(after).length) {
    return {
      banner: 'All sets in this gallery are turned off, so clients won’t see any images.',
      body: 'You’ve turned off every set in this gallery, so your clients won’t see any images when they open it.',
    }
  }
  const names = affected.map(rolePlural)
  const who = names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)}` : names[0]
  return {
    banner: `All sets for ${who} are turned off, so ${who.toLowerCase()} won’t see any images.`,
    body: `You’ve turned off every set for ${who}, so ${who.toLowerCase()} won’t see any images when they open it.`,
  }
}

export const randomPin = () => String(Math.floor(1000 + Math.random() * 9000))
export const initials = (name) => {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (!parts.length) return '?'
  return (parts.length === 1 ? parts[0].slice(0, 2) : parts[0][0] + parts[1][0]).toUpperCase()
}
