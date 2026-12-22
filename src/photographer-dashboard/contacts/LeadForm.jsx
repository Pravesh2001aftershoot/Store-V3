import { useEffect, useState } from 'react'
import { CheckCircle } from '@phosphor-icons/react'
import { Button, Field, Select } from '../../components/ui'
import { cn } from '../../lib/utils'
import { FIELD_KINDS, cleanValue, validate, visibleFields } from './forms'

/**
 * A lead form as a visitor fills it in: heading, intro, the visible fields in order, and the submit
 * button; after a good send, the thank-you message with **Send another**. Used by the public page
 * (`/f/<id>`, also embedded) and the builder's live preview.
 * - `onSubmit(values)` → `{ ok: true }` or `{ ok: false, errors }`. Leave it out (`preview`) to check
 *   the fields and show the thank-you without saving anything.
 * - `disabled`: fields and button can't be used (a thumbnail).
 */
export default function LeadForm({ form, onSubmit, preview = !onSubmit, disabled = false, className }) {
  const [values, setValues] = useState({})
  const [tried, setTried] = useState(false)
  const [errors, setErrors] = useState({})
  const [done, setDone] = useState(false)
  const fields = visibleFields(form)
  const halves = pairs(fields)

  // Live errors once the visitor has tried to send; the builder edits the form under the preview.
  useEffect(() => { if (tried) setErrors(validate(form, values)) }, [form, values, tried])

  const set = (f, v) => setValues((x) => ({ ...x, [f.id]: cleanValue(f, v) }))
  const submit = (e) => {
    e.preventDefault()
    if (disabled) return
    setTried(true)
    const errs = validate(form, values)
    setErrors(errs)
    if (Object.keys(errs).length) return
    const res = preview ? { ok: true } : onSubmit(values)
    if (res?.ok) { setDone(true); setTried(false); setErrors({}) } else if (res?.errors) setErrors(res.errors)
  }
  const again = () => { setValues({}); setDone(false) }

  if (done) {
    return (
      <div className={cn('flex flex-col items-center py-10 text-center', className)} role="status">
        <span className="grid h-12 w-12 place-items-center rounded-full bg-success-bg text-type-success"><CheckCircle size={24} weight="fill" /></span>
        <p className="mt-4 max-w-[420px] text-16-m text-type-0">{form.success || 'Thanks! Your message is in.'}</p>
        <Button variant="ghost" size="md" className="mt-4" onClick={again}>Send another</Button>
      </div>
    )
  }

  return (
    <form onSubmit={submit} noValidate className={cn('w-full', className)}>
      {form.heading && <h2 className="text-24-m text-type-0 max-sm:text-20-m">{form.heading}</h2>}
      {form.intro && <p className="mt-2 text-14-r-p text-type-2">{form.intro}</p>}
      <div className={cn('grid gap-4 sm:grid-cols-2', (form.heading || form.intro) && 'mt-6')}>
        {fields.map((f) => {
          const half = halves.has(f.id)
          return (
            <div key={f.id} className={cn(!half && 'sm:col-span-2')}>
              <FormInput field={f} value={values[f.id] ?? ''} onChange={(v) => set(f, v)} error={errors[f.id]} disabled={disabled} />
            </div>
          )
        })}
      </div>
      <Button type="submit" size="xl" disabled={disabled} className="mt-6 max-sm:w-full">{form.submitLabel || 'Send'}</Button>
    </form>
  )
}

/**
 * The ids of fields that share a row from 640px: two half-width kinds next to each other pair up,
 * left to right; a half field with no partner takes the whole row.
 */
function pairs(fields) {
  const out = new Set()
  for (let i = 0; i < fields.length - 1; i++) {
    if (FIELD_KINDS[fields[i].kind].half && FIELD_KINDS[fields[i + 1].kind].half) { out.add(fields[i].id); out.add(fields[i + 1].id); i++ }
  }
  return out
}

/** One field, drawn for its kind. */
function FormInput({ field: f, value, onChange, error, disabled }) {
  const input = FIELD_KINDS[f.kind].input
  const name = f.label.trim() || FIELD_KINDS[f.kind].label
  const label = f.required ? name : `${name} (optional)`
  if (input === 'select') {
    return (
      <div>
        <p className="mb-1.5 text-13-m text-type-1">{label}</p>
        <Select size="lg" label={name} value={value} onChange={onChange} placeholder={f.placeholder || 'Choose…'} options={f.options.map((o) => ({ value: o, label: o }))} className={cn('w-full', disabled && 'pointer-events-none')} />
        {error && <p className="mt-1.5 text-12-r text-(--ui--text-field-error)">{error}</p>}
      </div>
    )
  }
  const common = { label, value, error, disabled, placeholder: f.placeholder, onChange: (e) => onChange(e.target.value) }
  if (input === 'textarea') return <Field {...common} multiline rows={4} />
  if (input === 'money') return <Field {...common} prefix="$" inputMode="decimal" numeric />
  if (input === 'number') return <Field {...common} inputMode="numeric" numeric />
  if (input === 'date') return <Field {...common} type="date" />
  return <Field {...common} type={input} inputMode={input === 'tel' ? 'tel' : input === 'email' ? 'email' : undefined} autoComplete={f.kind === 'name' ? 'name' : f.kind === 'email' ? 'email' : f.kind === 'phone' ? 'tel' : undefined} />
}
