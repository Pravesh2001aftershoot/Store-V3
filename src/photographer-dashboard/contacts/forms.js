import { useCallback, useMemo } from 'react'
import { persisted, readJSON } from '../../lib/persisted'
import { EMAIL_RE, cleanPhone, emailKey, phoneOk, upsertContact } from './contacts'

// Lead forms: enquiry forms the photographer builds, shares as a link (`/f/<id>`) or embeds on another
// site. Everyone who sends one becomes a contact (a Lead when they're new) through `upsertContact`,
// so a person who writes in twice, or who's already a client, is still one contact.
//
// Stored under `store-v3:contact-forms`:
//   { forms: [{ id, name, heading, intro, submitLabel, success, fields: [Field], created, updated }],
//     responses: [{ id, formId, formName, email, name, answers: [{ id, kind, label, value }], at }],
//     seeded: true }
// `seeded`: the pre-built Website enquiry form (`WEBSITE_FORM_ID`) has been added. It's added once,
// on first load, so deleting it sticks.
// Field: { id, kind, label, placeholder, required, hidden, options? }.
// A response points at its contact by `email` (the contact's key), never by id: the contact can be
// edited, saved from a gallery or deleted and the response still finds the right person.

const KEY = 'store-v3:contact-forms'

export const FORM_LIMITS = { name: 60, heading: 80, intro: 280, submitLabel: 24, success: 200, label: 60, placeholder: 60, option: 40, options: 12, fields: 20, text: 200, textarea: 2000 }

/**
 * What a field can be. `input` decides the control; `contact` maps it onto the contact's own field;
 * `locked` fields are on every form, always shown and required (they make the contact); `once` kinds
 * can be added one time; the `custom*` kinds as many times as needed. `half`: shares a row from 640px.
 */
export const FIELD_KINDS = {
  name: { label: 'Name', input: 'text', contact: 'name', locked: true, placeholder: 'Your full name', icon: 'User' },
  email: { label: 'Email', input: 'email', contact: 'email', locked: true, placeholder: 'you@example.com', icon: 'EnvelopeSimple', half: true },
  phone: { label: 'Phone number', input: 'tel', contact: 'phone', placeholder: '+1 555 010 0199', icon: 'Phone', half: true },
  company: { label: 'Company', input: 'text', contact: 'company', placeholder: 'Business name', icon: 'Buildings', half: true },
  date: { label: 'Event date', input: 'date', icon: 'CalendarBlank', half: true },
  location: { label: 'Location', input: 'text', placeholder: 'Venue or city', icon: 'MapPin', half: true },
  budget: { label: 'Budget', input: 'money', placeholder: '3,500', icon: 'CurrencyDollar', half: true },
  guests: { label: 'Guest count', input: 'number', placeholder: '120', icon: 'UsersThree', half: true },
  eventType: { label: 'Event type', input: 'select', icon: 'Confetti', options: ['Wedding', 'Engagement', 'Portrait', 'Family', 'Event', 'Other'], half: true },
  referral: { label: 'How did you hear about us?', input: 'select', icon: 'Megaphone', options: ['Instagram', 'Google', 'A friend', 'A vendor', 'Other'] },
  message: { label: 'Message', input: 'textarea', placeholder: 'Tell me about your plans', icon: 'ChatText' },
  customText: { label: 'Short answer', input: 'text', custom: true, icon: 'TextT' },
  customLong: { label: 'Paragraph', input: 'textarea', custom: true, icon: 'TextAlignLeft' },
  customSelect: { label: 'Dropdown', input: 'select', custom: true, icon: 'ListBullets', options: ['Option 1', 'Option 2'] },
  customDate: { label: 'Date', input: 'date', custom: true, icon: 'CalendarBlank', half: true },
}
/** The Add field menu, in order: details first, then the custom kinds. */
export const ADDABLE = ['phone', 'company', 'date', 'location', 'budget', 'guests', 'eventType', 'referral', 'message']
export const CUSTOM = ['customText', 'customLong', 'customSelect', 'customDate']

const uid = (p) => `${p}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`
const str = (v, n) => String(v ?? '').slice(0, n)

/** A new field of `kind`, with the kind's defaults. */
export function newField(kind) {
  const k = FIELD_KINDS[kind]
  return {
    id: k.custom ? uid('f') : kind,
    kind,
    label: k.label,
    placeholder: k.placeholder ?? '',
    required: !!k.locked,
    hidden: false,
    ...(k.input === 'select' ? { options: [...k.options] } : {}),
  }
}

const cleanField = (f) => {
  const k = FIELD_KINDS[f?.kind]
  if (!k) return null
  const options = k.input === 'select'
    ? [...new Set((Array.isArray(f.options) ? f.options : k.options).map((o) => str(o, FORM_LIMITS.option).trim()).filter(Boolean))].slice(0, FORM_LIMITS.options)
    : undefined
  return {
    id: String(f.id || (k.custom ? uid('f') : f.kind)),
    kind: f.kind,
    label: typeof f.label === 'string' ? f.label.slice(0, FORM_LIMITS.label) : k.label, // empty while being retyped; shown as the kind's label
    placeholder: str(f.placeholder, FORM_LIMITS.placeholder),
    required: k.locked ? true : !!f.required,
    hidden: k.locked ? false : !!f.hidden,
    ...(options ? { options: options.length ? options : [...k.options] } : {}),
  }
}

/** Name and Email first and always there; one field per non-custom kind; at most `fields` fields. */
const cleanFields = (list) => {
  const out = []
  const seen = new Set()
  for (const raw of Array.isArray(list) ? list : []) {
    const f = cleanField(raw)
    if (!f || seen.has(f.id) || (!FIELD_KINDS[f.kind].custom && seen.has(`kind:${f.kind}`))) continue
    seen.add(f.id); seen.add(`kind:${f.kind}`)
    out.push(f)
  }
  const locked = ['name', 'email'].map((kind) => out.find((f) => f.kind === kind) ?? newField(kind))
  return [...locked, ...out.filter((f) => !FIELD_KINDS[f.kind].locked)].slice(0, FORM_LIMITS.fields)
}

const cleanForm = (f) => ({
  id: String(f.id),
  name: str(f.name, FORM_LIMITS.name) || 'Enquiry form',
  heading: str(f.heading, FORM_LIMITS.heading),
  intro: str(f.intro, FORM_LIMITS.intro),
  submitLabel: str(f.submitLabel, FORM_LIMITS.submitLabel) || 'Send',
  success: str(f.success, FORM_LIMITS.success),
  fields: cleanFields(f.fields),
  created: typeof f.created === 'number' ? f.created : Date.now(),
  updated: typeof f.updated === 'number' ? f.updated : Date.now(),
})

const cleanResponse = (r) => ({
  id: String(r.id),
  formId: String(r.formId),
  formName: str(r.formName, FORM_LIMITS.name),
  email: emailKey(r.email),
  name: str(r.name, 60),
  answers: (Array.isArray(r.answers) ? r.answers : []).filter((a) => a && a.label).map((a) => ({ id: String(a.id), kind: String(a.kind), label: str(a.label, FORM_LIMITS.label), value: str(a.value, FORM_LIMITS.textarea) })),
  at: typeof r.at === 'number' ? r.at : Date.now(),
})

const load = (k) => {
  const saved = readJSON(k, {})
  const forms = Array.isArray(saved?.forms) ? saved.forms.filter((f) => f?.id).map(cleanForm) : []
  return {
    forms: saved?.seeded || forms.some((f) => f.id === WEBSITE_FORM_ID) ? forms : [...forms, websiteForm()],
    responses: Array.isArray(saved?.responses) ? saved.responses.filter((r) => r?.id && r.formId && r.email).map(cleanResponse) : [],
    seeded: true,
  }
}

/** The starting point for New form: an enquiry form with the details most photographers ask for. */
export function blankForm(name = 'Enquiry form') {
  return cleanForm({
    id: uid('form'),
    name,
    heading: 'Let’s talk about your day',
    intro: 'Tell me a little about what you’re planning and I’ll get back to you within two days.',
    submitLabel: 'Send enquiry',
    success: 'Thanks! Your enquiry is in. I’ll be in touch within two days.',
    fields: [
      newField('name'), newField('email'), newField('phone'), newField('date'),
      newField('location'), newField('budget'), newField('message'),
    ],
  })
}

/**
 * The form every account starts with: the website's Contact section shows it (`contact.formId` in
 * `src/website/data/config.js`). No heading or intro, since the section has its own beside it. It's a
 * normal form: edit, share, duplicate or delete it like any other.
 */
export const WEBSITE_FORM_ID = 'form-website'
export function websiteForm() {
  const created = Date.UTC(2026, 0, 1)
  return cleanForm({
    id: WEBSITE_FORM_ID,
    name: 'Website enquiry',
    heading: '',
    intro: '',
    submitLabel: 'Send enquiry',
    success: 'Thanks! Your message is on its way. I’ll reply within two working days.',
    fields: [
      newField('name'), newField('email'), newField('date'),
      { ...newField('message'), placeholder: 'Where, when, and what you have in mind', required: true },
    ],
    created,
    updated: created,
  })
}

const store = persisted(KEY, load)

// ---- Values and validation (shared by the public form and the builder's preview) ----

/** A value typed into a field, cleaned for its kind. */
export function cleanValue(field, v) {
  const input = FIELD_KINDS[field.kind]?.input
  if (input === 'tel') return cleanPhone(v)
  if (input === 'money') return String(v ?? '').replace(/[^\d.,]/g, '').slice(0, 12)
  if (input === 'number') return String(v ?? '').replace(/\D/g, '').slice(0, 6)
  return String(v ?? '').slice(0, input === 'textarea' ? FORM_LIMITS.textarea : FORM_LIMITS.text)
}

/** The fields a visitor sees, in order. */
export const visibleFields = (form) => form.fields.filter((f) => !f.hidden)

/** { [fieldId]: message } for the visible fields that are missing or wrong. */
export function validate(form, values) {
  const errors = {}
  for (const f of visibleFields(form)) {
    const v = String(values[f.id] ?? '').trim()
    const input = FIELD_KINDS[f.kind].input
    if (!v) { if (f.required) errors[f.id] = input === 'select' ? 'Choose one' : `Enter ${f.kind === 'email' ? 'your email' : f.kind === 'name' ? 'your name' : 'an answer'}`; continue }
    if (input === 'email' && !EMAIL_RE.test(v)) errors[f.id] = 'Enter a valid email'
    else if (input === 'tel' && !phoneOk(v)) errors[f.id] = 'Enter a valid phone number'
    else if (input === 'select' && !f.options.includes(v)) errors[f.id] = 'Choose one'
  }
  return errors
}

/**
 * Takes a response: validates it, finds or makes the contact (`upsertContact`: one contact per
 * email, new people become Leads), and saves the answers. Returns { ok: true, contact, isNew } or
 * { ok: false, errors } / { ok: false, missing: true } when the form no longer exists.
 */
export function submitForm(formId, values) {
  const form = store.get().forms.find((f) => f.id === formId)
  if (!form) return { ok: false, missing: true }
  const errors = validate(form, values)
  if (Object.keys(errors).length) return { ok: false, errors }
  const shown = visibleFields(form)
  const val = (kind) => String(values[shown.find((f) => f.kind === kind)?.id] ?? '').trim()
  const { contact, isNew } = upsertContact(
    { name: val('name'), email: val('email'), phone: val('phone'), company: val('company') },
    { source: 'form', form: form.id, type: 'lead' }
  )
  const answers = shown
    .map((f) => ({ id: f.id, kind: f.kind, label: f.label.trim() || FIELD_KINDS[f.kind].label, value: String(values[f.id] ?? '').trim() }))
    .filter((a) => a.value)
  const r = cleanResponse({ id: uid('r'), formId: form.id, formName: form.name, email: contact.email, name: contact.name, answers, at: Date.now() })
  store.set((d) => ({ ...d, responses: [r, ...d.responses] }))
  return { ok: true, contact, isNew }
}

/** One saved form, outside React (the public page reads it before rendering). */
export const getForm = (formId) => store.get().forms.find((f) => f.id === formId) ?? null
export const subscribeForms = store.subscribe

// ---- Sharing ----

const origin = () => (typeof window !== 'undefined' ? window.location.origin : '')
/** The form's public link. */
export const formUrl = (formId) => `${origin()}/f/${formId}`
/**
 * The snippet to paste into another site: an iframe of the form (`?embed=1`: no page around it) and a
 * line that grows the iframe to the form's height (the form posts `{ type: 'store-v3-form', id, height }`).
 */
export function embedCode(formId) {
  const el = `lead-form-${formId}`
  return [
    `<iframe id="${el}" src="${formUrl(formId)}?embed=1" title="Enquiry form" style="width:100%;max-width:640px;border:0" height="760" loading="lazy"></iframe>`,
    `<script>addEventListener('message',function(e){var d=e.data;if(d&&d.type==='store-v3-form'&&d.id==='${formId}'){document.getElementById('${el}').height=d.height}})</script>`,
  ].join('\n')
}

// ---- Hook ----

/**
 * Forms, newest first, and their responses (newest first), plus actions. Each form gets `responses`
 * (how many) and `lastAt` (the latest response's time, or null).
 */
export function useForms() {
  const [data, set] = store.use()

  const forms = useMemo(() => {
    const count = new Map()
    const last = new Map()
    for (const r of data.responses) {
      count.set(r.formId, (count.get(r.formId) ?? 0) + 1)
      if (!last.has(r.formId) || r.at > last.get(r.formId)) last.set(r.formId, r.at)
    }
    return [...data.forms].sort((a, b) => b.created - a.created).map((f) => ({ ...f, responses: count.get(f.id) ?? 0, lastAt: last.get(f.id) ?? null }))
  }, [data])

  const create = useCallback((name) => {
    const taken = new Set(data.forms.map((f) => f.name))
    let n = name ?? 'Enquiry form'
    for (let i = 2; taken.has(n); i++) n = `${name ?? 'Enquiry form'} ${i}`
    const f = blankForm(n)
    set((d) => ({ ...d, forms: [f, ...d.forms] }))
    return f
  }, [data.forms, set])

  /** `patch`: fields to change, or `(form) => patch`. */
  const update = useCallback((formId, patch) => {
    set((d) => ({ ...d, forms: d.forms.map((f) => (f.id === formId ? cleanForm({ ...f, ...(typeof patch === 'function' ? patch(f) : patch), updated: Date.now() }) : f)) }))
  }, [set])

  const duplicate = useCallback((formId) => {
    const src = data.forms.find((f) => f.id === formId)
    if (!src) return null
    const f = cleanForm({ ...src, id: uid('form'), name: `${src.name} copy`.slice(0, FORM_LIMITS.name), created: Date.now(), updated: Date.now() })
    set((d) => ({ ...d, forms: [f, ...d.forms] }))
    return f
  }, [data.forms, set])

  /** Deletes a form. Its link stops working; its responses and the contacts they made stay. */
  const remove = useCallback((formId) => set((d) => ({ ...d, forms: d.forms.filter((f) => f.id !== formId) })), [set])

  /** Deletes every response from this email (when its contact is deleted). */
  const forget = useCallback((email) => set((d) => ({ ...d, responses: d.responses.filter((r) => r.email !== emailKey(email)) })), [set])

  /** The responses from one contact, newest first. */
  const responsesOf = useCallback((email) => data.responses.filter((r) => r.email === emailKey(email)), [data.responses])
  /** The email keys that answered a form. */
  const respondents = useCallback((formId) => new Set(data.responses.filter((r) => r.formId === formId).map((r) => r.email)), [data.responses])
  /** A form's name, live or as it was when its last response came in (for deleted forms). */
  const formName = useCallback((formId) => data.forms.find((f) => f.id === formId)?.name ?? data.responses.find((r) => r.formId === formId)?.formName ?? 'Deleted form', [data])

  return { forms, responses: data.responses, create, update, duplicate, remove, forget, responsesOf, respondents, formName }
}
