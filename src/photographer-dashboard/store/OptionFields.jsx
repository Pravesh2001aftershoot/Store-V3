import { useEffect, useState } from 'react'
import { Plus, X } from '@phosphor-icons/react'
import { cn } from '../../lib/utils'
import { LIMITS } from '../../data/storeConfig'
import { CHOICE_LOOKS, OPTION_LOOKS, defaultChoiceLook } from '../../lib/looks'
import { Button } from '../../components/ui'
import { PriceInput, Select } from '../components/ui'

// Option and choice fields shared by the product editors: the photographer's own products build every
// option with them, and catalog products use them for the choices and options added on top.

export const OPTION_TYPES = [
  { value: 'segmented', label: 'Buttons' },
  { value: 'card', label: 'Cards with a note' },
  { value: 'swatch', label: 'Colour swatches' },
]

/** Next free id like `z3` in a list of `{ id }`. */
export const nextId = (prefix, list) => `${prefix}${Math.max(0, ...list.map((x) => (String(x.id).startsWith(prefix) ? Number(String(x.id).slice(prefix.length)) || 0 : 0))) + 1}`

/** An empty choice for an option shown as `type` that changes `look` in the picture. */
export const blankChoice = (type, id, look) => ({
  id, label: '', delta: 0,
  ...(type === 'swatch' ? { hex: '#c8a679' } : {}),
  ...(type === 'card' ? { note: '' } : {}),
  ...(defaultChoiceLook(look) ? { look: defaultChoiceLook(look) } : {}),
})

/** A new option with two empty choices. */
export const blankOption = (id) => ({ id, label: '', type: 'segmented', values: [blankChoice('segmented', 'v1'), blankChoice('segmented', 'v2')] })

/**
 * One choice being edited: colour (swatches), name, add-on price, ✕, a note under it (cards), and how
 * it looks in the product picture when its option changes a mat, tone or sheen (`look`). `onChange(patch)`.
 */
export function ChoiceRow({ type, look, choice, index, onChange, onRemove, canRemove = true }) {
  const name = choice.label || `Choice ${index + 1}`
  return (
    <li>
      <div className="flex items-center gap-2">
        {type === 'swatch' && (
          <label className="relative h-9 w-9 shrink-0 cursor-pointer overflow-hidden rounded-full ring-1 ring-black/10" style={{ background: choice.hex }} title="Pick a colour">
            <input type="color" value={choice.hex?.startsWith('#') && choice.hex.length === 7 ? choice.hex : '#1d1d1d'} onChange={(e) => onChange({ hex: e.target.value })} aria-label={`${name} colour`} className="absolute inset-0 cursor-pointer opacity-0" />
          </label>
        )}
        <Field value={choice.label} onChange={(t) => onChange({ label: t })} limit={LIMITS.choiceLabel} placeholder={`Choice ${index + 1}`} label={`Choice ${index + 1} name`} className="min-w-0 flex-1" />
        <PriceInput value={choice.delta} onChange={(n) => onChange({ delta: n ?? 0 })} label={`${name} add-on price`} prefix="+$" className="w-[88px]" />
        <RemoveButton label={`Remove ${choice.label || `choice ${index + 1}`}`} disabled={!canRemove} onClick={onRemove} />
      </div>
      {type === 'card' && (
        <Field value={choice.note ?? ''} onChange={(t) => onChange({ note: t })} limit={LIMITS.note} placeholder="A short note, e.g. No glare" label={`${name} note`} className="mt-1.5 w-[calc(100%-2.75rem)]" />
      )}
      {CHOICE_LOOKS[look] && (
        <div className="mt-1.5 w-[calc(100%-2.75rem)]">
          <Select label={`${name}: in the picture`} value={choice.look ?? CHOICE_LOOKS[look][0].value} options={CHOICE_LOOKS[look]} onChange={(v) => onChange({ look: v })} className="w-full" />
        </div>
      )}
    </li>
  )
}

/**
 * One option being built: its name, how it's shown, and its choices (add, edit, remove; at least one
 * stays). `onChange(fn)` gets the option and returns the fields to change.
 */
export function OptionCard({ option: o, onChange, onRemove }) {
  const look = o.look ?? 'none'
  const retype = (opt, type) => opt.values.map(({ hex, note, ...v }) => ({ ...v, ...(type === 'swatch' ? { hex: hex ?? '#1d1d1d' } : {}), ...(type === 'card' ? { note: note ?? '' } : {}) }))
  // Leaving swatches drops a colour look (there's no colour to paint with).
  const setType = (type) => onChange((opt) => ({ type, values: retype(opt, type), ...(opt.look === 'color' && type !== 'swatch' ? { look: 'none' } : {}) }))
  // A colour look needs swatches, so it switches to them; other looks give each choice its first look.
  const setLook = (next) => onChange((opt) => {
    const type = next === 'color' ? 'swatch' : opt.type
    const values = retype(opt, type).map((v) => {
      const keep = CHOICE_LOOKS[next]?.some((l) => l.value === v.look)
      const { look: _, ...rest } = v
      return CHOICE_LOOKS[next] ? { ...rest, look: keep ? v.look : CHOICE_LOOKS[next][0].value } : rest
    })
    return { look: next, type, values }
  })
  const setChoice = (vid, patch) => onChange((opt) => ({ values: opt.values.map((v) => (v.id === vid ? { ...v, ...patch } : v)) }))
  const named = o.values.filter((v) => v.label.trim()).length
  return (
    <div className="rounded-xl border border-border p-3">
      <div className="flex items-center gap-2">
        <Field value={o.label} onChange={(v) => onChange(() => ({ label: v }))} limit={LIMITS.optionLabel} placeholder="Option name, e.g. Finish" label="Option name" className="flex-1" />
        <RemoveButton label={`Remove ${o.label || 'option'}`} onClick={onRemove} />
      </div>
      <div className="mr-11 mt-2 grid gap-2 sm:grid-cols-2">
        <Select label="Shown as" value={o.type} options={OPTION_TYPES} onChange={setType} className="w-full" />
        <Select label="In the picture" value={look} options={OPTION_LOOKS.map((l) => ({ ...l, label: l.value === 'none' ? 'Picture: no change' : `Picture: ${l.label.toLowerCase()}` }))} onChange={setLook} className="w-full" />
      </div>
      {look === 'none' && <p className="mr-11 mt-1.5 text-12-r text-type-3">The product picture stays the same whichever choice the client picks.</p>}
      <ul className="mt-3 space-y-2">
        {o.values.map((v, i) => (
          <ChoiceRow
            key={v.id}
            type={o.type}
            look={o.look}
            choice={v}
            index={i}
            onChange={(patch) => setChoice(v.id, patch)}
            canRemove={o.values.length > 1}
            onRemove={() => onChange((opt) => ({ values: opt.values.filter((x) => x.id !== v.id) }))}
          />
        ))}
      </ul>
      <div className="mt-2 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <Button variant="ghost" size="sm" className="-ml-2 self-start max-sm:ml-0 max-sm:h-10 max-sm:w-full" disabled={o.values.length >= LIMITS.choices} onClick={() => onChange((opt) => ({ values: [...opt.values, blankChoice(opt.type, nextId('v', opt.values), opt.look)] }))}>
          <Plus size={14} /> Add a choice
        </Button>
        {named === 0 && <span className="text-12-r text-amber-700">Name a choice to show it</span>}
      </div>
    </div>
  )
}

/** A compact one-line text input (36px), for list rows where a full TextField is too heavy. */
export function Field({ value, onChange, limit, placeholder, label, className }) {
  return (
    <input
      value={value}
      maxLength={limit}
      placeholder={placeholder}
      aria-label={label}
      onChange={(e) => onChange(e.target.value.slice(0, limit))}
      className={cn('h-9 min-w-0 rounded-lg border border-input bg-surface-1 px-3 text-13-r text-type-0 outline-none transition placeholder:text-type-3 focus:border-type-0 focus:ring-4 focus:ring-black/5', className)}
    />
  )
}

/** Whole numbers only, clamped to min–max when the field loses focus. */
export function NumberInput({ value, onChange, min, max, label }) {
  const [text, setText] = useState(String(value))
  useEffect(() => { setText(String(value)) }, [value])
  const commit = () => {
    const n = Math.min(max, Math.max(min, parseInt(text, 10) || min))
    setText(String(n))
    if (n !== value) onChange(n)
  }
  return (
    <input
      inputMode="numeric"
      aria-label={label}
      value={text}
      onChange={(e) => {
        const t = e.target.value.replace(/\D/g, '').slice(0, 3)
        setText(t)
        const n = parseInt(t, 10)
        if (n >= min && n <= max) onChange(n)
      }}
      onBlur={commit}
      onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
      className="h-9 w-[58px] shrink-0 rounded-lg border border-input bg-surface-1 px-2 text-center text-14-r tabular-nums text-type-0 outline-none transition focus:border-type-0 focus:ring-4 focus:ring-black/5"
    />
  )
}

export function RemoveButton({ label, onClick, disabled }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-type-2 transition hover:bg-surface-2 hover:text-type-0 disabled:pointer-events-none disabled:opacity-30"
    >
      <X size={14} />
    </button>
  )
}
