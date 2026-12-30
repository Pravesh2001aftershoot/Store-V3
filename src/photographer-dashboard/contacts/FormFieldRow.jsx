import {
  Buildings, CalendarBlank, CaretDown, ChatText, Confetti, CurrencyDollar, DotsThree, EnvelopeSimple, ListBullets, LockSimple,
  MapPin, Megaphone, Phone, TextAlignLeft, TextT, Trash, User, UsersThree, ArrowUp, ArrowDown,
} from '@phosphor-icons/react'
import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Checkbox, Field, IconButton, Menu, Switch, Badge, Tooltip } from '../../components/ui'
import { cn } from '../../lib/utils'
import { FIELD_KINDS, FORM_LIMITS } from './forms'

export const FIELD_ICONS = { User, EnvelopeSimple, Phone, Buildings, CalendarBlank, MapPin, CurrencyDollar, UsersThree, Confetti, Megaphone, ChatText, TextT, TextAlignLeft, ListBullets }
const ease = [0.22, 1, 0.36, 1]

/**
 * One field in the form builder. The row: the kind's icon, the label, a line with the kind and
 * Required, a show / hide `Switch`, and ⋯ (Move up, Move down, Remove). Clicking the row opens its
 * settings under it: Label, Placeholder (text kinds), Options (dropdowns, one per line), Required.
 * Name and Email are `locked`: always shown and required, no switch or Remove (a lock instead).
 */
export default function FormFieldRow({ field: f, open = false, onToggle, onChange, onMove, onRemove, first = false, last = false }) {
  const k = FIELD_KINDS[f.kind]
  const Icon = FIELD_ICONS[k.icon] ?? TextT
  const locked = !!k.locked
  const kindLabel = k.custom ? k.label : f.label === k.label ? (k.input === 'select' ? 'Dropdown' : k.input === 'textarea' ? 'Paragraph' : k.input === 'date' ? 'Date' : 'Short answer') : k.label
  const select = k.input === 'select'
  const hasPlaceholder = !select && k.input !== 'date'

  return (
    <li className={cn('rounded-xl border border-border bg-surface-1 transition', f.hidden && 'bg-surface-2-60')}>
      <div className="flex items-center gap-2 py-2 pl-2 pr-1.5">
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={open}
          className="flex min-w-0 flex-1 items-center gap-3 rounded-lg px-1 py-1 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span className={cn('grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-surface-2 text-type-1', f.hidden && 'text-type-3')}><Icon size={18} /></span>
          <span className="min-w-0 flex-1">
            <span className={cn('flex items-center gap-2 text-14-m', f.hidden ? 'text-type-3' : 'text-type-0')}>
              <span className="truncate">{f.label || k.label}</span>
              {f.hidden && <Badge size="xs" tone="muted">Hidden</Badge>}
            </span>
            <span className="block truncate text-12-r text-type-3">{[kindLabel, f.required && !f.hidden ? 'Required' : 'Optional'].join(' · ')}</span>
          </span>
          <CaretDown size={14} className={cn('shrink-0 text-type-3 transition', open && 'rotate-180')} />
        </button>
        {locked ? (
          <span className="grid h-8 w-8 place-items-center text-type-3">
            <LockSimple size={16} />
            <Tooltip title="Always on" detail="Name and email make the contact, so every form asks for them." />
          </span>
        ) : (
          <Switch checked={!f.hidden} onChange={(on) => onChange({ hidden: !on })} label={`Show ${f.label}`} />
        )}
        <Menu
          align="end"
          title={`${f.label} options`}
          trigger={({ toggle, open: o }) => <IconButton variant="ghost" size="sm" icon={DotsThree} label={`${f.label} options`} aria-expanded={o} onClick={toggle} />}
          items={[
            { label: 'Move up', icon: ArrowUp, disabled: first, onSelect: () => onMove(-1) },
            { label: 'Move down', icon: ArrowDown, disabled: last, onSelect: () => onMove(1) },
            ...(locked ? [] : [null, { label: 'Remove field', icon: Trash, danger: true, onSelect: onRemove }]),
          ]}
        />
      </div>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25, ease }} className="overflow-hidden">
            <div className="space-y-3 border-t border-border px-3 pb-3 pt-3">
              <Field size="md" label="Label" value={f.label} placeholder={k.label} limit={FORM_LIMITS.label} onChange={(e) => onChange({ label: e.target.value })} onBlur={() => !f.label.trim() && onChange({ label: k.label })} />
              {hasPlaceholder && <Field size="md" label="Placeholder (optional)" value={f.placeholder} limit={FORM_LIMITS.placeholder} onChange={(e) => onChange({ placeholder: e.target.value })} />}
              {select && (
                <OptionsField options={f.options} onChange={(options) => onChange({ options })} />
              )}
              <Checkbox checked={f.required} disabled={locked} onChange={(v) => onChange({ required: v })}>
                <span className="text-13-r text-type-1">Required{locked ? ' (always, for name and email)' : ''}</span>
              </Checkbox>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </li>
  )
}

/**
 * A dropdown's options, one per line. Typed into a draft (blank lines and repeats are fine while
 * typing); every change saves the non-empty lines, and the draft tidies up on blur.
 */
function OptionsField({ options, onChange }) {
  const [draft, setDraft] = useState(options.join('\n'))
  useEffect(() => {
    const lines = draft.split('\n').map((o) => o.trim()).filter(Boolean)
    if (lines.join('\n') !== options.join('\n')) setDraft(options.join('\n')) // changed elsewhere
  }, [options]) // eslint-disable-line react-hooks/exhaustive-deps
  const lines = (t) => [...new Set(t.split('\n').map((o) => o.trim().slice(0, FORM_LIMITS.option)).filter(Boolean))].slice(0, FORM_LIMITS.options)
  return (
    <Field
      size="md"
      multiline
      rows={4}
      label="Options"
      hint={`One per line, up to ${FORM_LIMITS.options}.`}
      error={!lines(draft).length ? 'Add at least one option' : null}
      value={draft}
      onChange={(e) => { setDraft(e.target.value); const next = lines(e.target.value); if (next.length) onChange(next) }}
      onBlur={() => setDraft(options.join('\n'))}
    />
  )
}
