import { useState } from 'react'
import FormFieldRow from '../../photographer-dashboard/contacts/FormFieldRow'
import { newField } from '../../photographer-dashboard/contacts/forms'
import spec from '../../../design-system/components/primitives/FormFieldRow.md?raw'
import { specDocs } from '../../../.storybook/specDocs'
import { HIDE_THEME } from '../../../.storybook/theme'

// One field in the lead form builder: icon, label, kind and Required, a show / hide Switch and ⋯.
// Click it to open its settings. Tokens: L1 (surface-1 / 2, border, type-0 / 3) and the Switch, Badge,
// Field, Checkbox, IconButton and Menu tokens.

const noop = () => {}

export default {
  argTypes: HIDE_THEME, // dashboard component: no dark theme
  title: 'Primitives/Form field row',
  component: FormFieldRow,
  parameters: specDocs(spec),
  args: { field: newField('location'), onToggle: noop, onChange: noop, onMove: noop, onRemove: noop },
  decorators: [(Story) => <ul className="w-[520px] max-w-full space-y-2"><Story /></ul>],
}

export const Default = {}

/** Settings open: Label, Placeholder and Required. */
export const Open = { args: { open: true } }

/** A dropdown, open: its options one per line. */
export const Dropdown = { args: { field: newField('eventType'), open: true } }

/** Hidden: dimmed, with a Hidden tag; it stays in the list but isn't on the form. */
export const Hidden = { args: { field: { ...newField('budget'), hidden: true } } }

/** Name and Email: a lock instead of the switch, Required can't be turned off, no Remove. */
export const Locked = { args: { field: newField('email'), open: true } }

/** A working list: open, hide, reorder and remove. */
export const List = {
  decorators: [],
  render: function Render() {
    const [fields, setFields] = useState(['name', 'email', 'phone', 'date', 'budget', 'message'].map(newField))
    const [open, setOpen] = useState(null)
    const move = (i, d) => setFields((l) => { const n = [...l]; [n[i], n[i + d]] = [n[i + d], n[i]]; return n })
    return (
      <ul className="w-[520px] max-w-full space-y-2">
        {fields.map((f, i) => (
          <FormFieldRow
            key={f.id}
            field={f}
            open={open === f.id}
            onToggle={() => setOpen(open === f.id ? null : f.id)}
            onChange={(p) => setFields((l) => l.map((x) => (x.id === f.id ? { ...x, ...p } : x)))}
            onMove={(d) => move(i, d)}
            onRemove={() => setFields((l) => l.filter((x) => x.id !== f.id))}
            first={i === 0}
            last={i === fields.length - 1}
          />
        ))}
      </ul>
    )
  },
}
