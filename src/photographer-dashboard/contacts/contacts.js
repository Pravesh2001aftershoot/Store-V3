import { useCallback, useMemo, useSyncExternalStore } from 'react'
import { persisted, readJSON } from '../../lib/persisted'
import { getGalleries, subscribeGalleries, useGalleries } from '../../data/galleries'
import { galleryAccessStore } from '../gallery/access'

// The Contacts center: everyone the photographer works with, in one list.
//
// One person, one contact. The email (trimmed, lowercased: `emailKey`) is the only identity: every
// way in (New contact, Import, a gallery's approved list, a lead form) goes through it, so the same
// person can never be in Contacts twice.
//
// Two sources, merged by email:
//   1. Saved contacts — added by hand, imported from a CSV or made by a lead form, under `store-v3:contacts`:
//      { contacts: [{ id, type, name, email, phone, company, source, form, created, linked }], hidden: [email] }
//      `source`: 'manual' | 'import' | 'gallery' (a gallery contact the photographer edited) | 'form'.
//      `form`: the lead form that created it (source 'form'), else null.
//      `linked`: gallery ids the photographer attached the contact to (Add to gallery). Optional;
//      attaching doesn't change who can open the gallery.
//   2. Gallery contacts — read live from every gallery's approved lists (Settings → sign-in →
//      Approved … only), for the audiences the gallery uses. Never copied; they follow the gallery.
// A saved contact with the same email wins on its fields. Its galleries are the ones it's attached
// to plus the ones whose approved list it's on.
// Deleting a gallery contact adds its email to `hidden`, so it stays off this list (it stays on the
// gallery's approved list). Adding, importing or a form response from that email again un-hides it.
// Lead form responses live with the forms (`forms.js`) and point at a contact by email, not id.

const KEY = 'store-v3:contacts'

export const TYPES = [
  { id: 'client', label: 'Client', plural: 'Clients', tone: 'success' },
  { id: 'guest', label: 'Guest', plural: 'Guests', tone: 'muted' },
  { id: 'vendor', label: 'Vendor', plural: 'Vendors', tone: 'info' },
  { id: 'lead', label: 'Lead', plural: 'Leads', tone: 'warn' },
]
export const typeLabel = (id) => TYPES.find((t) => t.id === id)?.label ?? 'Client'
export const typeTone = (id) => TYPES.find((t) => t.id === id)?.tone ?? 'neutral'
export const SOURCES = [
  { id: 'manual', label: 'Added manually' },
  { id: 'import', label: 'Imported' },
  { id: 'gallery', label: 'From a gallery' },
  { id: 'form', label: 'From a lead form' },
]
export const LIMITS = { name: 60, email: 80, phone: 18, company: 60 }
export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
/** Digits, spaces and + - ( ). */
export const cleanPhone = (v) => String(v ?? '').replace(/[^\d+\-() ]/g, '').slice(0, LIMITS.phone)
export const phoneOk = (v) => (v.match(/\d/g)?.length ?? 0) >= 7

/** The identity of a contact: its email, trimmed and lowercased. */
export const emailKey = (email) => String(email ?? '').trim().toLowerCase()
const key = emailKey
const id = () => `c${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`

const clean = (c) => ({
  id: String(c.id),
  type: TYPES.some((t) => t.id === c.type) ? c.type : 'client',
  name: String(c.name ?? '').slice(0, LIMITS.name),
  email: String(c.email ?? '').trim().slice(0, LIMITS.email),
  phone: cleanPhone(c.phone),
  company: String(c.company ?? '').slice(0, LIMITS.company),
  source: SOURCES.some((s) => s.id === c.source) ? c.source : 'manual',
  form: typeof c.form === 'string' ? c.form : null,
  created: typeof c.created === 'number' ? c.created : Date.now(),
  linked: Array.isArray(c.linked) ? [...new Set(c.linked.filter((g) => typeof g === 'string'))] : [],
})

/** Keeps the first contact per email: a store written before the rule (or by hand) can't hold two. */
const dedupe = (list) => {
  const seen = new Set()
  return list.filter((c) => { const k = key(c.email); if (seen.has(k)) return false; seen.add(k); return true })
}

const load = (k) => {
  const saved = readJSON(k, {})
  return {
    contacts: Array.isArray(saved?.contacts) ? dedupe(saved.contacts.filter((c) => c?.id && c.name && c.email).map(clean)) : [],
    hidden: Array.isArray(saved?.hidden) ? saved.hidden.filter((e) => typeof e === 'string') : [],
  }
}
const store = persisted(KEY, load)

// ---- Gallery contacts ----

/** People on a gallery's approved lists, for the audiences it uses. `anyone` counts as Client. */
function approvedPeople(galleryId) {
  const s = galleryAccessStore(galleryId).get()
  const auds = s.mode === 'roles' ? s.roles : ['anyone']
  return auds.flatMap((aud) =>
    (s.data[aud]?.approved?.people ?? []).map((p) => ({ ...p, type: aud === 'anyone' ? 'client' : aud }))
  )
}

// A snapshot of every gallery's approved people, rebuilt when the gallery list or any access changes.
// A gallery contact's `created` is its oldest gallery's, so date filters have something to go on.
let snap = null
const subs = new Set()
let unsubs = []
const rebuild = () => { snap = null; subs.forEach((fn) => fn()) }
const watch = () => {
  unsubs.forEach((u) => u())
  unsubs = getGalleries().map((g) => galleryAccessStore(g.id).subscribe(rebuild))
}
function getSynced() {
  if (snap) return snap
  const byEmail = new Map()
  for (const g of getGalleries()) {
    for (const p of approvedPeople(g.id)) {
      if (!p.email || !EMAIL_RE.test(p.email.trim())) continue
      const k = key(p.email)
      const cur = byEmail.get(k)
      if (cur) {
        if (!cur.galleries.includes(g.id)) cur.galleries.push(g.id)
        if (g.created && (!cur.created || g.created < cur.created)) cur.created = g.created
        continue
      }
      byEmail.set(k, { id: `g:${k}`, type: p.type, name: p.name || p.email, email: p.email.trim(), phone: p.phone ?? '', company: '', source: 'gallery', form: null, created: g.created ?? 0, galleries: [g.id] })
    }
  }
  snap = [...byEmail.values()]
  return snap
}
function subscribeSynced(fn) {
  if (!subs.size) {
    snap = null // nothing was watching: galleries may have changed since the last read
    watch()
    unsubs.push(subscribeGalleries(() => { watch(); rebuild() }))
  }
  subs.add(fn)
  return () => {
    subs.delete(fn)
    if (!subs.size) { unsubs.forEach((u) => u()); unsubs = [] }
  }
}

// ---- The one way in ----

const FILLABLE = ['name', 'phone', 'company']
const unhide = (hidden, keys) => hidden.filter((e) => !keys.has(e))

/**
 * Finds the contact for this email, or makes one. Never makes a second contact for an email:
 * - Already saved: fills in only the fields it doesn't have yet (name, phone, company). Its type,
 *   email and anything the photographer typed stay as they are.
 * - On a gallery's approved list but not saved: saves it with the gallery's type, filling the same blanks.
 * - New: saves it as `type` (default Lead) with `source` and `form`.
 * A hidden email is un-hidden. Works outside React (the public form page). Returns { contact, isNew }.
 */
export function upsertContact(fields, { source = 'manual', form = null, type = 'lead' } = {}) {
  const k = key(fields.email)
  if (!EMAIL_RE.test(k)) throw new Error('A contact needs a valid email')
  const d = store.get()
  const fill = (base) => {
    const next = { ...base }
    for (const f of FILLABLE) if (!String(next[f] ?? '').trim() && String(fields[f] ?? '').trim()) next[f] = String(fields[f]).trim()
    return next
  }
  const hidden = unhide(d.hidden, new Set([k]))
  const existing = d.contacts.find((c) => key(c.email) === k)
  if (existing) {
    const c = clean(fill(existing))
    store.set({ contacts: d.contacts.map((x) => (x.id === existing.id ? c : x)), hidden })
    return { contact: c, isNew: false }
  }
  const gallery = getSynced().find((c) => key(c.email) === k)
  if (gallery) {
    const c = clean({ ...fill(gallery), id: id(), source: 'gallery', created: Date.now(), linked: [] })
    store.set({ contacts: [c, ...d.contacts], hidden })
    return { contact: c, isNew: d.hidden.includes(k) }
  }
  const c = clean({ ...fields, type, id: id(), source, form, created: Date.now() })
  store.set({ contacts: [c, ...d.contacts], hidden })
  return { contact: c, isNew: true }
}

// ---- Hook ----

/**
 * Every contact (saved + gallery), newest saved first then gallery contacts by name, plus actions.
 * Each contact: { id, type, name, email, phone, company, source, form, created, saved,
 *   linked: [galleryId] (attached by the photographer), approved: [galleryId] (on its approved list),
 *   galleries: [galleryId] (both, attached first) }.
 */
export function useContacts() {
  const [data, set] = store.use()
  const synced = useSyncExternalStore(subscribeSynced, getSynced, getSynced)
  const { galleries } = useGalleries()

  const contacts = useMemo(() => {
    const live = new Set(galleries.map((g) => g.id))
    const fromGallery = new Map(synced.map((c) => [key(c.email), { ...c, galleries: c.galleries.filter((g) => live.has(g)) }]))
    const hidden = new Set(data.hidden)
    const saved = [...data.contacts]
      .sort((a, b) => b.created - a.created)
      .map((c) => {
        const linked = c.linked.filter((g) => live.has(g))
        const approved = fromGallery.get(key(c.email))?.galleries ?? []
        return { ...c, linked, approved, galleries: [...new Set([...linked, ...approved])], saved: true }
      })
    const savedEmails = new Set(saved.map((c) => key(c.email)))
    const rest = [...fromGallery.values()]
      .filter((c) => c.galleries.length && !savedEmails.has(key(c.email)) && !hidden.has(key(c.email)))
      .sort((a, b) => a.name.localeCompare(b.name))
      .map((c) => ({ ...c, linked: [], approved: c.galleries, saved: false }))
    return [...saved, ...rest]
  }, [data, synced, galleries])

  /** The contact using this email, if any. `except`: the contact being edited. */
  const byEmail = useCallback((email, except) => contacts.find((c) => c.id !== except && key(c.email) === key(email)) ?? null, [contacts])
  /** True when another contact already uses this email. */
  const emailTaken = useCallback((email, except) => !!byEmail(email, except), [byEmail])

  /** Adds a contact by hand. An email that's already a contact fills that contact's blanks instead. */
  const add = useCallback((fields) => upsertContact(fields, { source: 'manual', type: fields.type }).contact, [])

  /**
   * Saves changes. A gallery contact becomes a saved one (it keeps showing its galleries).
   * Refuses (returns false) an email another contact already uses.
   */
  const update = useCallback((contact, fields) => {
    if (fields.email && contacts.some((c) => c.id !== contact.id && key(c.email) === key(fields.email))) return false
    set((d) => {
      if (contact.saved) return { ...d, contacts: d.contacts.map((c) => (c.id === contact.id ? clean({ ...c, ...fields }) : c)) }
      const c = clean({ ...fields, id: id(), source: 'gallery', created: Date.now() })
      return { ...d, contacts: [c, ...d.contacts] }
    })
    return true
  }, [set, contacts])

  /** Removes a contact. A gallery contact (or a saved one also on a gallery's list) is hidden from Contacts. */
  const remove = useCallback((contact) => {
    set((d) => ({
      contacts: d.contacts.filter((c) => c.id !== contact.id),
      hidden: contact.approved.length && !d.hidden.includes(key(contact.email)) ? [...d.hidden, key(contact.email)] : d.hidden,
    }))
  }, [set])

  /**
   * Sets the galleries a contact is attached to (`ids`; galleries it's on the approved list of are
   * shown anyway). A gallery contact becomes a saved one. Returns the ids newly attached.
   */
  const link = useCallback((contact, ids) => {
    const next = [...new Set(ids)]
    set((d) => {
      if (contact.saved) return { ...d, contacts: d.contacts.map((c) => (c.id === contact.id ? { ...c, linked: next } : c)) }
      const c = clean({ ...contact, id: id(), source: 'gallery', created: Date.now(), linked: next })
      return { ...d, contacts: [c, ...d.contacts] }
    })
    return next.filter((g) => !(contact.linked ?? []).includes(g))
  }, [set])

  /** Adds parsed rows (see `parseCsv`). Rows whose email is already saved are dropped here too. */
  const importRows = useCallback((rows) => {
    const at = Date.now()
    let added = []
    set((d) => {
      const have = new Set(d.contacts.map((c) => key(c.email)))
      added = dedupe(rows.filter((r) => !have.has(key(r.email)))).map((r, i) => clean({ ...r, id: id(), source: 'import', created: at - i }))
      return { contacts: [...added, ...d.contacts], hidden: unhide(d.hidden, new Set(added.map((c) => key(c.email)))) }
    })
    return added.length
  }, [set])

  return { contacts, byEmail, emailTaken, add, update, remove, link, importRows }
}

// ---- Filters and export ----

export const ADDED_RANGES = [
  { id: 'any', label: 'Any time' },
  { id: 'today', label: 'Today' },
  { id: '7', label: 'Last 7 days' },
  { id: '30', label: 'Last 30 days' },
  { id: '90', label: 'Last 90 days' },
  { id: 'year', label: 'This year' },
]
const since = (range, now = Date.now()) => {
  if (range === 'today') { const d = new Date(now); d.setHours(0, 0, 0, 0); return d.getTime() }
  if (range === 'year') return new Date(new Date(now).getFullYear(), 0, 1).getTime()
  const days = Number(range)
  return Number.isFinite(days) ? now - days * 864e5 : null
}

/**
 * The contacts that pass every filter. `f`: { type: 'all' | type id, q, added: ADDED_RANGES id,
 * gallery: 'any' | 'none' | gallery id, source: 'any' | SOURCES id | 'form:<formId>' }.
 * `respondents(formId)`: the email keys that answered that form (a 'form:<id>' source matches
 * anyone who answered it, not only the people it created).
 */
export function filterContacts(list, f, respondents) {
  const t = (f.q ?? '').trim().toLowerCase()
  const from = f.added && f.added !== 'any' ? since(f.added) : null
  const formId = f.source?.startsWith('form:') ? f.source.slice(5) : null
  const answered = formId && respondents ? respondents(formId) : null
  return list.filter((c) => {
    if (f.type && f.type !== 'all' && c.type !== f.type) return false
    if (t && !`${c.name} ${c.email} ${c.company}`.toLowerCase().includes(t)) return false
    if (from != null && !(c.created >= from)) return false
    if (f.gallery === 'none' && c.galleries.length) return false
    if (f.gallery && f.gallery !== 'any' && f.gallery !== 'none' && !c.galleries.includes(f.gallery)) return false
    if (answered) { if (!answered.has(key(c.email))) return false }
    else if (f.source && f.source !== 'any' && c.source !== f.source) return false
    return true
  })
}

/**
 * Saves the given contacts as a CSV. `extra`: more columns, [{ label, value: (contact) => string }]
 * (a form's answers).
 */
export function exportCsv(list, { galleryTitle = () => '', extra = [], filename = 'contacts.csv' } = {}) {
  const fmt = (t) => (t ? new Date(t).toISOString().slice(0, 10) : '')
  const head = ['Contact Type', 'Name', 'Email', 'Phone Number', 'Company', 'Source', 'Added', 'Galleries', ...extra.map((x) => x.label)]
  const rows = list.map((c) => [
    typeLabel(c.type), c.name, c.email, c.phone, c.company, SOURCES.find((s) => s.id === c.source)?.label ?? '', fmt(c.created),
    c.galleries.map(galleryTitle).filter(Boolean).join('; '), ...extra.map((x) => String(x.value(c) ?? '')),
  ])
  const csv = [head, ...rows].map((r) => r.map((v) => cell(String(v ?? ''))).join(',')).join('\r\n')
  saveFile(csv, filename)
}

function saveFile(csv, filename) {
  const url = URL.createObjectURL(new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' }))
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

// ---- CSV import ----

/** Template columns, in order. Headers are matched loosely (case, spaces and a trailing * ignored). */
export const COLUMNS = [
  { id: 'type', label: 'Contact Type', required: true, example: 'Client', hint: 'Client, Guest, Vendor or Lead' },
  { id: 'name', label: 'Name', required: true, example: 'Alex Turner' },
  { id: 'email', label: 'Email', required: true, example: 'alex@example.com' },
  { id: 'phone', label: 'Phone Number', required: true, example: '+1 555 010 0199' },
  { id: 'company', label: 'Company', required: false, example: 'Turner Printing Company' },
]
const ALIASES = {
  type: ['contacttype', 'type', 'role'],
  name: ['name', 'fullname', 'contactname'],
  email: ['email', 'emailaddress', 'mail'],
  phone: ['phonenumber', 'phone', 'phoneno', 'mobile'],
  company: ['company', 'business', 'companyname'],
}
export const MAX_IMPORT_ROWS = 2000
export const MAX_IMPORT_BYTES = 2 * 1024 * 1024

/** The template as a CSV file (opens in Excel, Numbers and Google Sheets): headers and one example row. */
export function downloadTemplate() {
  const csv = [COLUMNS.map((c) => (c.required ? `${c.label}*` : c.label)), COLUMNS.map((c) => c.example)]
    .map((r) => r.map(cell).join(','))
    .join('\r\n')
  saveFile(csv, 'contacts-template.csv')
}
const cell = (v) => (/[",\r\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v)

/** RFC 4180-ish: quoted fields, "" escapes, CRLF or LF, a leading BOM. Also reads ; or tab separated files. */
function rowsOf(text) {
  const t = text.replace(/^﻿/, '')
  const first = t.split(/\r?\n/, 1)[0]
  const sep = [',', ';', '\t'].map((s) => [s, first.split(s).length]).sort((a, b) => b[1] - a[1])[0][0]
  const rows = []
  let row = []
  let f = ''
  let q = false
  for (let i = 0; i < t.length; i++) {
    const ch = t[i]
    if (q) {
      if (ch === '"' && t[i + 1] === '"') { f += '"'; i++ } else if (ch === '"') q = false
      else f += ch
    } else if (ch === '"') q = true
    else if (ch === sep) { row.push(f); f = '' }
    else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && t[i + 1] === '\n') i++
      row.push(f); rows.push(row); row = []; f = ''
    } else f += ch
  }
  if (f || row.length) { row.push(f); rows.push(row) }
  return rows.filter((r) => r.some((v) => v.trim()))
}

/**
 * Reads a CSV made from the template. Returns { error } when the file can't be used, or
 * { ready: [row], skipped: [{ line, name, reason }] }. `taken(email)`: already a contact.
 */
export function parseCsv(text, taken) {
  const rows = rowsOf(text)
  if (!rows.length) return { error: 'This file is empty. Add your contacts under the headers in the template.' }
  const norm = (h) => h.toLowerCase().replace(/[^a-z]/g, '')
  const head = rows[0].map(norm)
  const col = Object.fromEntries(Object.entries(ALIASES).map(([k, names]) => [k, head.findIndex((h) => names.includes(h))]))
  const missing = COLUMNS.filter((c) => c.required && col[c.id] < 0).map((c) => c.label)
  if (missing.length) return { error: `Missing ${missing.join(', ')} ${missing.length > 1 ? 'columns' : 'column'}. Use the template’s headers in the first row.` }
  const body = rows.slice(1)
  if (!body.length) return { error: 'No contacts found under the headers.' }
  if (body.length > MAX_IMPORT_ROWS) return { error: `That’s ${body.length.toLocaleString()} rows. Import up to ${MAX_IMPORT_ROWS.toLocaleString()} at a time.` }

  const ready = []
  const skipped = []
  const seen = new Set()
  body.forEach((r, i) => {
    const get = (k) => (col[k] >= 0 ? (r[col[k]] ?? '').trim() : '')
    const line = i + 2
    const name = get('name')
    const email = get('email')
    const phone = cleanPhone(get('phone'))
    const typeRaw = get('type').toLowerCase().replace(/s$/, '')
    const type = TYPES.find((t) => t.id === typeRaw)?.id
    const skip = (reason) => skipped.push({ line, name: name || email || `Row ${line}`, reason })
    if (!name) return skip('No name')
    if (!EMAIL_RE.test(email)) return skip(email ? 'Email isn’t valid' : 'No email')
    if (!phoneOk(phone)) return skip(phone ? 'Phone number isn’t valid' : 'No phone number')
    if (!type) return skip(get('type') ? `Contact type “${get('type')}” isn’t Client, Guest, Vendor or Lead` : 'No contact type')
    if (seen.has(key(email))) return skip('Same email as an earlier row')
    if (taken(email)) return skip('Already in your contacts')
    seen.add(key(email))
    ready.push({ type, name: name.slice(0, LIMITS.name), email: email.slice(0, LIMITS.email), phone, company: get('company').slice(0, LIMITS.company) })
  })
  return { ready, skipped }
}
