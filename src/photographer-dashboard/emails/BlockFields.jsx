import { ArrowDown, ArrowUp, Plus, X } from '@phosphor-icons/react'
import { Button, Field, IconButton, Select, Tabs } from '../../components/ui'
import { ILLUSTRATIONS, resolveIllustration } from './core/illustrations'
import { uid } from './core/blocks'

const ALIGNS = [{ id: 'left', label: 'Left' }, { id: 'center', label: 'Centre' }, { id: 'right', label: 'Right' }]

function Choice({ label, items, value, onChange }) {
  return (
    <div>
      <p className="mb-1.5 text-13-m text-type-0">{label}</p>
      <Tabs variant="fill" size="sm" role="radiogroup" label={label} items={items} value={value} onChange={onChange} />
    </div>
  )
}

const T = ({ label, value, onChange, ...rest }) => (
  <Field size="md" label={label} value={value ?? ''} onChange={(e) => onChange(e.target.value)} {...rest} />
)

/** A list of rows (details, order lines), each a few fields, with ✕, ↑ and ↓ and an add button. */
function Rows({ label, rows, onChange, fields, blank, addLabel }) {
  const move = (i, d) => { const next = rows.slice(); const [r] = next.splice(i, 1); next.splice(i + d, 0, r); onChange(next) }
  return (
    <div className="space-y-2">
      <p className="text-13-m text-type-0">{label}</p>
      {rows.map((r, i) => (
        <div key={r.id} className="flex items-start gap-2 rounded-xl border border-border p-2.5">
          <div className="min-w-0 flex-1 space-y-2">
            {fields.map((f) => (
              <Field key={f.key} size="sm" aria-label={`${f.label} ${i + 1}`} placeholder={f.label} value={r[f.key] ?? ''} onChange={(e) => onChange(rows.map((x) => (x.id === r.id ? { ...x, [f.key]: e.target.value } : x)))} />
            ))}
          </div>
          <div className="flex shrink-0 flex-col">
            <IconButton variant="ghost" size="sm" icon={ArrowUp} label="Move up" disabled={i === 0} onClick={() => move(i, -1)} />
            <IconButton variant="ghost" size="sm" icon={ArrowDown} label="Move down" disabled={i === rows.length - 1} onClick={() => move(i, 1)} />
            <IconButton variant="ghost" size="sm" icon={X} label="Remove" onClick={() => onChange(rows.filter((x) => x.id !== r.id))} />
          </div>
        </div>
      ))}
      <Button variant="outline" size="md" icon={Plus} onClick={() => onChange([...rows, { id: uid(), ...blank }])} className="max-sm:w-full">{addLabel}</Button>
    </div>
  )
}

/** The form for one block, by kind. `set(patch)` merges into the block. */
export default function BlockFields({ block: b, set }) {
  const align = <Choice label="Alignment" items={ALIGNS} value={b.align ?? 'center'} onChange={(v) => set({ align: v })} />
  switch (b.kind) {
    case 'header':
      return (
        <div className="space-y-4">
          <p className="text-12-r text-type-2">The studio name and logo mark come from the Brand tab.</p>
          {align}
        </div>
      )
    case 'illustration':
      return (
        <div className="space-y-4">
          <Select size="sm" variant="subtle" label="Illustration" value={resolveIllustration(b.art)} onChange={(v) => set({ art: v })} options={ILLUSTRATIONS.map((i) => ({ value: i.id, label: i.label }))} className="w-full" />
          <Choice label="Size" items={[{ id: 'sm', label: 'Small' }, { id: 'md', label: 'Medium' }, { id: 'lg', label: 'Large' }]} value={b.size} onChange={(v) => set({ size: v })} />
          <Choice label="Backdrop" items={[{ id: 'none', label: 'None' }, { id: 'panel', label: 'Panel' }]} value={b.backdrop === 'wash' ? 'panel' : b.backdrop} onChange={(v) => set({ backdrop: v })} />
        </div>
      )
    case 'text':
      return (
        <div className="space-y-4">
          <T label="Heading" value={b.heading} onChange={(v) => set({ heading: v })} />
          <T label="Body" multiline rows={6} value={b.body} onChange={(v) => set({ body: v })} hint="A blank line starts a new paragraph. **Bold** and [link text](url) work." />
          {align}
        </div>
      )
    case 'button':
      return (
        <div className="space-y-4">
          <T label="Label" value={b.label} onChange={(v) => set({ label: v })} limit={40} />
          <T label="Link" value={b.url} onChange={(v) => set({ url: v })} hint="Merge tags like {{gallery_url}} are kept as they are." />
          {align}
        </div>
      )
    case 'details':
      return (
        <div className="space-y-4">
          <T label="Title" value={b.title} onChange={(v) => set({ title: v })} />
          <Rows label="Rows" rows={b.rows ?? []} onChange={(rows) => set({ rows })} fields={[{ key: 'label', label: 'Label' }, { key: 'value', label: 'Value' }]} blank={{ label: '', value: '' }} addLabel="Add row" />
        </div>
      )
    case 'order':
      return (
        <div className="space-y-4">
          <T label="Title" value={b.title} onChange={(v) => set({ title: v })} />
          <Rows label="Lines" rows={b.lines ?? []} onChange={(lines) => set({ lines })} fields={[{ key: 'name', label: 'Item' }, { key: 'meta', label: 'Options' }, { key: 'price', label: 'Price' }]} blank={{ name: '', meta: '', price: '' }} addLabel="Add line" />
          <div className="grid grid-cols-2 gap-2">
            <T label="Total label" value={b.total?.label} onChange={(v) => set({ total: { ...b.total, label: v } })} />
            <T label="Total" value={b.total?.value} onChange={(v) => set({ total: { ...b.total, value: v } })} />
          </div>
        </div>
      )
    case 'code':
      return (
        <div className="space-y-4">
          <Choice label="Style" items={[{ id: 'coupon', label: 'Coupon' }, { id: 'otp', label: 'Passcode' }]} value={b.style} onChange={(v) => set({ style: v })} />
          <T label="Label" value={b.label} onChange={(v) => set({ label: v })} />
          <T label="Code" value={b.value} onChange={(v) => set({ value: v })} limit={24} />
          <T label="Note" value={b.note} onChange={(v) => set({ note: v })} />
        </div>
      )
    case 'quote':
      return (
        <div className="space-y-4">
          <T label="Quote" multiline value={b.text} onChange={(v) => set({ text: v })} />
          <T label="Who said it" value={b.by} onChange={(v) => set({ by: v })} />
        </div>
      )
    case 'spacer':
      return <T label="Height" type="number" suffix="px" value={b.size} onChange={(v) => set({ size: Math.max(0, Math.min(120, Number(v) || 0)) })} />
    case 'footer':
      return (
        <div className="space-y-4">
          <T label="Note above the footer" multiline value={b.note} onChange={(v) => set({ note: v })} hint="Optional. The address is in the Brand tab; the unsubscribe and preferences links are always shown." />
        </div>
      )
    default:
      return <p className="text-12-r text-type-2">Nothing to edit here.</p>
  }
}
