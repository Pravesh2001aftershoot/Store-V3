import { Check, LockSimple } from '@phosphor-icons/react'
import { LIMITS } from '../../data/storeConfig'
import { Section } from '../../gallery/templates/cover/controls'
import { AddButton, Field, FilledField } from './OptionFields'

/**
 * The product page's Product details, Care and Shipping text (the page's Details, Care and Shipping &
 * production sections). `value` is `{ description, details: [string], care, shipping }`; `onChange`
 * gets a patch. `original` (a delivered product) shows its words as placeholders, and empty text falls
 * back to them; without one, empty Care or Shipping text leaves that section off the page. Digital
 * products have no Care or Shipping (their page says Delivery and Licence).
 *
 * Laid out as PRODUCT DETAILS (Description), then Highlight, Care and Shipping, each under a rule.
 *
 * `lab` (a lab-fulfilled catalog): read-only. The lab decides what it makes and what its page says, so
 * the text shows as it reads in the store, under a note naming the lab.
 */
export default function ContentFields({ value, onChange, original, digital = false, lab }) {
  if (lab) return <Locked value={value} digital={digital} lab={lab} />
  return (
    <div>
      <Section title="Product details">
        <FilledField
          label="Description"
          value={value.description}
          onChange={(v) => onChange({ description: v })}
          limit={LIMITS.description}
          placeholder={original?.description || 'What it’s made of, how it’s finished, what makes it special'}
          multiline
        />
      </Section>
      <Section>
        <Highlights list={value.details} onChange={(details) => onChange({ details })} />
      </Section>
      {!digital && (
        <>
          <Section>
            <FilledField label="Care" value={value.care} onChange={(v) => onChange({ care: v })} limit={LIMITS.care} placeholder={original?.care || 'e.g. Keep out of direct sunlight'} hint="How to look after it. Shown under Care." multiline />
          </Section>
          <Section>
            <FilledField label="Shipping" value={value.shipping} onChange={(v) => onChange({ shipping: v })} limit={LIMITS.shipping} placeholder={original?.shipping || 'e.g. Made to order in 5–7 business days, shipped tracked'} hint="How it’s made and sent. Shown under Shipping & production." multiline />
          </Section>
        </>
      )}
    </div>
  )
}

/** The checklist under the description: one pill per line (✕ inside removes it), up to LIMITS.details. */
function Highlights({ list, onChange }) {
  return (
    <div>
      <p className="mb-2 text-14-r text-type-1">Highlight</p>
      <div className="space-y-2">
        {list.map((d, i) => (
          <Field
            key={i}
            value={d}
            onChange={(v) => onChange(list.map((x, k) => (k === i ? v : x)))}
            limit={LIMITS.detail}
            placeholder="e.g. Solid oak, hand finished"
            label={`Highlight ${i + 1}`}
            onRemove={() => onChange(list.filter((_, k) => k !== i))}
            removeLabel={`Remove highlight ${i + 1}`}
          />
        ))}
      </div>
      <AddButton className="mt-2" disabled={list.length >= LIMITS.details} onClick={() => onChange([...list, ''])}>Add a highlight</AddButton>
    </div>
  )
}

function Locked({ value, digital, lab }) {
  const block = (text) => <p className="whitespace-pre-line rounded-xl bg-surface-2 px-3 py-2.5 text-13-r text-type-1">{text || '—'}</p>
  return (
    <div>
      <p className="mb-2 flex gap-2 rounded-xl bg-surface-2 px-3 py-2.5 text-12-r-p text-type-2">
        <LockSimple size={16} className="mt-px shrink-0" />
        {lab.name} fulfils this catalog’s orders, so the product details, care and shipping text come from the lab and can’t be changed.
      </p>
      <Section title="Product details">
        {block(value.description)}
        {value.details.length > 0 && (
          <ul className="space-y-1.5 px-1 text-13-r text-type-1">
            {value.details.map((d) => (
              <li key={d} className="flex items-center gap-2"><Check size={13} weight="bold" className="shrink-0" /> {d}</li>
            ))}
          </ul>
        )}
      </Section>
      {!digital && (
        <>
          <Section title="Care">{block(value.care)}</Section>
          <Section title="Shipping">{block(value.shipping)}</Section>
        </>
      )}
    </div>
  )
}
