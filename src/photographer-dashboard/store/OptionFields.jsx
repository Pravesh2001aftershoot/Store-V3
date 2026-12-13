import { useEffect, useId, useState } from 'react'
import { Plus, Trash, X } from '@phosphor-icons/react'
import { cn } from '../../lib/utils'
import { LIMITS } from '../../data/storeConfig'
import { CHOICE_LOOKS, OPTION_LOOKS, defaultChoiceLook } from '../../lib/looks'
import { Button, Select } from '../../components/ui'
import { Switch } from '../../gallery/templates/cover/controls'

// Option and choice fields shared by the product editors: the photographer's own products build every
// option with them, and catalog products use them for the choices and options added on top.

export const OPTION_TYPES = [
  { value: 'segmented', label: 'Buttons' },
  { value: 'card', label: 'Cards with a note' },
  { value: 'swatch', label: 'Colour swatches' },
]

/** Next free id like `z3` in a list of `{ id }`. */
export const nextId = (prefix, list) => `${prefix}${Math.max(0, ...list.map((x) => (String(x.id).startsWith(prefix) ? Number(String(x.id).slice(prefix.length)) || 0 : 0))) + 1}`

/** Colours a new swatch choice starts from, picked at random so a list of new swatches isn't one colour. */
const SWATCH_COLOURS = ['#1d1d1d', '#c8a679', '#efece6', '#5a3a25', '#8a9a8b', '#b4544a', '#3f5873', '#d9b44a', '#7d6b91', '#c98b6b']
export const randomSwatch = () => SWATCH_COLOURS[Math.floor(Math.random() * SWATCH_COLOURS.length)]

/** An empty choice for an option shown as `type` that changes `look` in the picture. */
export const blankChoice = (type, id, look) => ({
  id, label: '', delta: 0,
  ...(type === 'swatch' ? { hex: randomSwatch() } : {}),
  ...(type === 'card' ? { note: '' } : {}),
  ...(defaultChoiceLook(look) ? { look: defaultChoiceLook(look) } : {}),
})

/** A new option with two empty choices. */
export const blankOption = (id) => ({ id, label: '', type: 'segmented', values: [blankChoice('segmented', 'v1'), blankChoice('segmented', 'v2')] })

/**
 * One choice being edited: colour (swatches), name, 🗑, a note under it (cards), and how
 * it looks in the product picture when its option changes a mat, tone or sheen (`look`). Its add-on
 * price (`delta`) is set on the Pricing tab, not here. `onChange(patch)`.
 */
export function ChoiceRow({ type, look, choice, index, onChange, onRemove, canRemove = true }) {
  const name = choice.label || `Choice ${index + 1}`
  return (
    <li>
      <div className="flex items-center gap-2">
        {type === 'swatch' && (
          <label className="relative h-9 w-9 shrink-0 cursor-pointer overflow-hidden rounded-full ring-1 ring-scrim-10" style={{ background: choice.hex }} title="Pick a colour">
            <input type="color" value={choice.hex?.startsWith('#') && choice.hex.length === 7 ? choice.hex : '#1d1d1d'} onChange={(e) => onChange({ hex: e.target.value })} aria-label={`${name} colour`} className="absolute inset-0 cursor-pointer opacity-0" />
          </label>
        )}
        <Field value={choice.label} onChange={(t) => onChange({ label: t })} limit={LIMITS.choiceLabel} placeholder={`Choice ${index + 1}`} label={`Choice ${index + 1} name`} className="min-w-0 flex-1" />
        <RemoveButton trash label={`Remove ${choice.label || `choice ${index + 1}`}`} disabled={!canRemove} onClick={onRemove} />
      </div>
      {type === 'card' && (
        <Field value={choice.note ?? ''} onChange={(t) => onChange({ note: t })} limit={LIMITS.note} placeholder="A short note, e.g. No glare" label={`${name} note`} className="mt-2 w-[calc(100%-2.75rem)]" />
      )}
      {CHOICE_LOOKS[look] && (
        <div className="mt-2 w-[calc(100%-2.75rem)]">
          <Select size="sm" corner="pill" variant="muted" label={`${name}: in the picture`} value={choice.look ?? CHOICE_LOOKS[look][0].value} options={CHOICE_LOOKS[look]} onChange={(v) => onChange({ look: v })} className="w-full" />
        </div>
      )}
    </li>
  )
}

/** Picture options under "Picture": what the option changes in the product picture. */
const PICTURE_OPTIONS = OPTION_LOOKS.map((l) => ({ ...l, label: l.value === 'none' ? 'No change' : l.label }))

/**
 * One option being built, as a filled card: its name (✕ in the field removes the option), Style (how
 * it's shown) and Picture (what it changes in the product picture), then its choices (add, edit,
 * remove; at least one stays). `onChange(fn)` gets the option and returns the fields to change.
 */
export function OptionCard({ option: o, onChange, onRemove }) {
  const look = o.look ?? 'none'
  const retype = (opt, type) => opt.values.map(({ hex, note, ...v }) => ({ ...v, ...(type === 'swatch' ? { hex: hex ?? randomSwatch() } : {}), ...(type === 'card' ? { note: note ?? '' } : {}) }))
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
    <div className="rounded-2xl border border-border bg-surface-0 p-4">
      <Field
        value={o.label}
        onChange={(v) => onChange(() => ({ label: v }))}
        limit={LIMITS.optionLabel}
        placeholder="Option name e.g. Finish"
        label="Option name"
        onRemove={onRemove}
        removeLabel={`Remove ${o.label || 'option'}`}
      />
      <div className="mt-3 grid grid-cols-2 gap-3">
        <div className="min-w-0">
          <p className="mb-1.5 text-12-m text-type-1">Style*</p>
          <Select size="sm" corner="pill" variant="muted" label="Style" value={o.type} options={OPTION_TYPES} onChange={setType} className="w-full" />
        </div>
        <div className="min-w-0">
          <p className="mb-1.5 text-12-m text-type-1">Picture*</p>
          <Select size="sm" corner="pill" variant="muted" label="Picture" value={look} options={PICTURE_OPTIONS} onChange={setLook} className="w-full" />
        </div>
      </div>
      {look === 'none' && <p className="mt-3 text-13-r text-type-2">The product picture stays the same whichever choice the client picks</p>}
      <ul className="mt-4 space-y-3">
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
      <div className="mt-3 flex flex-col gap-2">
        <AddChoiceButton disabled={o.values.length >= LIMITS.choices} onClick={() => onChange((opt) => ({ values: [...opt.values, blankChoice(opt.type, nextId('v', opt.values), opt.look)] }))} />
        {named === 0 && <span className="text-12-r text-type-warning">Name a choice to show it</span>}
      </div>
    </div>
  )
}

/** "+ Add a choice" under a list of choices: the full-width outline `AddButton`. */
export function AddChoiceButton({ disabled, onClick }) {
  return <AddButton disabled={disabled} onClick={onClick}>Add a choice</AddButton>
}

/** A full-width 40px outlined pill button that adds a row ("+ Add a size", "+ Add Option", "+ Add a highlight"). */
export function AddButton({ disabled, onClick, children, className }) {
  return (
    <Button size="xl" variant="outline" className={cn('w-full', className)} disabled={disabled} onClick={onClick} icon={Plus}>
      {children}
    </Button>
  )
}

/**
 * A labelled text box in the side panel's filled look: the text, the character count under it inside
 * the box, and an optional hint under the box. The limit is enforced; the count turns amber in the
 * last 10%. `multiline` makes it a two-line textarea. `error` turns the border red and shows in red
 * in place of the hint.
 */
export function FilledField({ label, hint, value, onChange, limit, multiline, placeholder, error }) {
  const id = useId()
  const n = value.length
  const Input = multiline ? 'textarea' : 'input'
  return (
    <div>
      {label && <label htmlFor={id} className="mb-2 block text-14-r text-type-1">{label}</label>}
      <div className={cn('rounded-lg border bg-surface-2 px-3 pt-2.5 pb-2 transition focus-within:ring-4 focus-within:ring-scrim-5', error ? 'border-destructive' : 'border-border focus-within:border-edge-0')}>
        <Input
          id={id}
          value={value}
          maxLength={limit}
          placeholder={placeholder}
          rows={multiline ? 2 : undefined}
          onChange={(e) => onChange(e.target.value.slice(0, limit))}
          className="block w-full resize-none bg-transparent text-14-r text-type-0 outline-none placeholder:text-type-3"
        />
        <p className={cn('mt-2 text-12-r tabular-nums', n >= limit ? 'text-type-error' : n >= limit * 0.9 ? 'text-type-warning' : 'text-type-3')} aria-live="polite">
          {n}/{limit}
        </p>
      </div>
      {(error || hint) && <p className={cn('mt-1.5 text-11-r', error ? 'text-type-error' : 'text-type-2')}>{error || hint}</p>}
    </div>
  )
}

/**
 * A compact one-line text input (36px pill, filled), for list rows where a full field is too heavy.
 * `onRemove` puts a ✕ inside the pill, on the right.
 */
export function Field({ value, onChange, limit, placeholder, label, className, onRemove, removeLabel }) {
  const input = (
    <input
      value={value}
      maxLength={limit}
      placeholder={placeholder}
      aria-label={label}
      onChange={(e) => onChange(e.target.value.slice(0, limit))}
      className={cn(
        'h-9 min-w-0 bg-transparent text-14-r text-type-0 outline-none placeholder:text-type-3',
        onRemove ? 'flex-1 pl-3.5' : 'rounded-full border border-border bg-surface-2 px-3.5 transition focus:border-edge-0 focus:ring-4 focus:ring-scrim-5',
        !onRemove && className
      )}
    />
  )
  if (!onRemove) return input
  return (
    <div className={cn('flex min-w-0 items-center rounded-full border border-border bg-surface-2 transition focus-within:border-edge-0 focus-within:ring-4 focus-within:ring-scrim-5', className)}>
      {input}
      <button
        type="button"
        onClick={onRemove}
        aria-label={removeLabel}
        title={removeLabel}
        className="mr-1 grid h-7 w-7 shrink-0 place-items-center rounded-full text-type-1 transition hover:bg-surface-1 hover:text-type-0"
      >
        <X size={16} />
      </button>
    </div>
  )
}

/** Whole numbers only (a 36px filled pill), clamped to min–max when the field loses focus. */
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
      className="h-9 w-[58px] shrink-0 rounded-full border border-border bg-surface-2 px-2 text-center text-14-r tabular-nums text-type-0 outline-none transition focus:border-edge-0 focus:ring-4 focus:ring-scrim-5"
    />
  )
}

/** ✕ (or 🗑 with `trash`) beside a row. */
export function RemoveButton({ label, onClick, disabled, trash = false }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-type-2 transition hover:bg-surface-2 hover:text-type-0 disabled:pointer-events-none disabled:opacity-30"
    >
      {trash ? <Trash size={20} /> : <X size={16} />}
    </button>
  )
}

/**
 * The product editors' Quick buy row (Details, under "Show on store"): a switch that lists the product in
 * the gallery's Buy panel, the same as its toggle on the catalog list. `p` is the product as edited.
 * Products made from more than one photo get a note instead; at LIMITS.quickBuy other categories on, the
 * switch is disabled and says why.
 */
export function QuickBuyField({ p, s }) {
  const block = s.quickBuyBlock(p)
  const on = s.inQuickBuy(p)
  const cat = s.categories.find((c) => c.id === p.category)?.name
  const note = block === 'ineligible' ? 'Only products made from one photo can be in quick buy.'
    : !on && block === 'full' ? `Quick buy holds up to ${LIMITS.quickBuy} categories. Turn off a product in another category to add ${cat}.`
      : on && p.hidden ? 'Hidden from the store, so clients don’t see it in the Buy panel.'
        : 'Lists it when a client taps Buy on a photo in the gallery.'
  return (
    <div>
      <div className="flex items-center justify-between gap-4">
        <p className={cn('text-14-r', block === 'ineligible' ? 'text-type-2' : 'text-type-0')}>Quick buy</p>
        <Switch checked={on} disabled={!!block && !on} onChange={(v) => s.setProductQuickBuy(p, v)} label="Show in quick buy" />
      </div>
      <p className="mt-1 text-12-r text-type-3">{note}</p>
    </div>
  )
}
