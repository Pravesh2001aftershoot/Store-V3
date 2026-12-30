import { useState } from 'react'
import { MagnifyingGlass, X } from '@phosphor-icons/react'
import { Chip, Field, FIELD_SIZE_NAMES, FIELD_VARIANT_NAMES, IconButton, Switch } from '../../components/ui'
import { CORNER_NAMES } from '../../components/ui/corners'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/primitives/Field.md?raw'
import { PartTokens, TokenIntro } from './tokenTable'

export default {
  title: 'Foundations/Field',
  component: Field,
  parameters: specDocs(spec),
  args: { label: 'Email', placeholder: 'you@example.com', type: 'email', error: '', disabled: false, size: 'lg', variant: 'outline', corner: 'rounded' },
  argTypes: {
    error: { control: 'text' },
    disabled: { control: 'boolean' },
    size: { control: 'inline-radio', options: FIELD_SIZE_NAMES },
    variant: { control: 'inline-radio', options: FIELD_VARIANT_NAMES },
    corner: { control: 'inline-radio', options: CORNER_NAMES },
  },
  decorators: [(Story) => <div className="max-w-[360px]"><Story /></div>],
}

export const Default = {}
/** `rounded` (6px at the field's 44px, default), `pill` or `sharp`, the same corners as Button. */
export const Corners = {
  render: () => (
    <div className="grid max-w-sm gap-4">
      {CORNER_NAMES.map((c) => <Field key={c} corner={c} label={c} placeholder="Ex. 25" suffix="%" />)}
    </div>
  ),
}
/** sm 36px · md 40px · lg 44px (default), the same steps as Select. */
export const Sizes = {
  render: () => (
    <div className="grid gap-3">
      {FIELD_SIZE_NAMES.map((z) => <Field key={z} size={z} aria-label={z} placeholder={`${z} · ${{ sm: 36, md: 40, lg: 44, xl: 48 }[z] ?? 'inline'}px`} />)}
    </div>
  ),
}
/** outline (white, default) · muted (grey fill, no edge: editor side panels) · subtle (page fill: inside white cards). */
export const Variants = {
  render: () => (
    <div className="grid gap-3 rounded-xl bg-surface-1 p-4">
      {FIELD_VARIANT_NAMES.map((v) => <Field key={v} size="md" variant={v} aria-label={v} placeholder={v} />)}
    </div>
  ),
}
function SearchDemo(props) {
  const [q, setQ] = useState('lexie')
  return <Field size="md" corner="pill" icon={MagnifyingGlass} type="search" value={q} onChange={(e) => setQ(e.target.value)} onClear={() => setQ('')} placeholder="Search galleries" aria-label="Search galleries" {...props} />
}
/** The dashboard search: md pill, a leading MagnifyingGlass and a ✕ that clears while filled. */
export const Search = { render: () => <SearchDemo /> }
function ChipsDemo() {
  const [chips, setChips] = useState(['Flowers', 'Cake', 'Dancing & party', 'Sky'])
  const [q, setQ] = useState('')
  return (
    <Field
      size="lg"
      variant="muted"
      corner="pill"
      icon={MagnifyingGlass}
      type="search"
      aria-label="Search photos"
      placeholder={chips.length ? undefined : 'Search photos'}
      value={q}
      onChange={(e) => setQ(e.target.value)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' && q.trim()) { setChips((c) => [...c, q.trim()]); setQ('') }
        if (e.key === 'Backspace' && !q) setChips((c) => c.slice(0, -1))
      }}
      chips={chips.map((c) => (
        <Chip key={c} size="sm" selected icon={X} iconPosition="right" aria-pressed={undefined} aria-label={`Remove ${c}`} onClick={(e) => { e.preventDefault(); setChips((l) => l.filter((x) => x !== c)) }}>
          {c}
        </Chip>
      ))}
      className="w-[280px]"
    />
  )
}
/** `chips`: removable selected `Chip`s (sm) before the input, the gallery search's keywords. New ones join on the right; when they don't fit, their row scrolls sideways on its own (an 8px fade on a cut-off edge) and typing doesn't move it. With nothing typed the input folds away (12px for the caret while focused) so the chips run up to the end; once typing, it keeps 64px. Enter adds one, Backspace in an empty field takes the last. */
export const WithChips = { name: 'With chips (scrolls sideways)', render: () => <ChipsDemo /> }
/** `trailing`: a 32px control inside the field, e.g. the store editors' remove ✕ (sm, muted, pill). */
export const WithTrailing = {
  name: 'With a trailing button',
  render: () => <Field size="sm" variant="muted" corner="pill" defaultValue="Finish" aria-label="Option name" trailing={<IconButton variant="ghost" size="sm" icon={X} label="Remove Finish" />} />,
}
/** `prefix` and `modified`: the dashboard PriceInput (sm, numeric). The second differs from the catalog price, so its edge is darker. */
export const Price = {
  name: 'Price (prefix, modified)',
  render: () => (
    <div className="flex gap-3">
      <Field size="sm" numeric prefix="$" defaultValue="65" aria-label="Price" className="w-[104px]" />
      <Field size="sm" numeric modified prefix="$" defaultValue="72" aria-label="Changed price" className="w-[104px]" />
      <Field size="sm" numeric corner="pill" variant="muted" prefix="+$" defaultValue="35" aria-label="Pill price" className="w-[104px]" />
    </div>
  ),
}
/** `size="inline"`: renaming a title in place. It takes the text size of where it sits (here 30-M). */
export const Inline = {
  name: 'Inline (rename in place)',
  render: () => <div className="text-30-m text-type-0"><Field size="inline" defaultValue="Main catalog" aria-label="Catalog name" className="-mx-2" /></div>,
}
export const Filled = { args: { defaultValue: 'lexie@example.com' } }
export const Error = { args: { defaultValue: 'lexie@', error: 'Enter a valid email address' } }
export const Disabled = { args: { defaultValue: 'lexie@example.com', disabled: true } }
export const WithSuffix = { name: 'With suffix', args: { label: 'Markup on lab cost', placeholder: 'Ex. 25', type: 'text', inputMode: 'numeric', suffix: '%' } }
export const WithHint ={ name: 'With hint', args: { defaultValue: 'studio@aftershoot.com', disabled: true, hint: 'This is your sign-in email. Contact support to change it.' } }

/** Typing into a controlled field, for the limit stories. */
function Typed({ initial = '', ...props }) {
  const [value, setValue] = useState(initial)
  return <Field {...props} value={value} onChange={(e) => setValue(e.target.value)} />
}
/** `limit`: enforced, with an "n/limit" counter that turns amber in the last 10% and red at the limit. */
export const WithLimit = {
  name: 'With character limit',
  render: () => (
    <div className="max-w-[360px] space-y-5">
      <Typed size="md" label="Gallery title" limit={60} initial="Sam & Alex — Wedding" hint="Shown on the cover" />
      <Typed size="md" label="Button" limit={24} initial="View the full galler" hint="Near the limit" />
      <Typed size="md" label="Label" limit={12} initial="Wedding 2026" hint="At the limit" />
    </div>
  ),
}
/** `multiline`: a textarea (2 rows by default), same edge, states and counter. */
export const Multiline = {
  render: () => <div className="max-w-[360px]"><Typed size="md" label="Tagline" multiline limit={120} initial="Natural, unposed wedding photography in the Pacific Northwest." hint="A line about you or your work" /></div>,
}
/** `labelAside`: a control on the label row. The editors' show / hide switch, as `TextField` uses it. */
export const WithLabelSwitch = {
  name: 'With a switch on the label row',
  render: function LabelSwitch() {
    const [on, setOn] = useState(true)
    return (
      <div className="max-w-[360px]">
        <Typed size="md" label="Subtitle" limit={80} initial="by Esteban Gil" disabled={!on} labelAside={<Switch checked={on} onChange={setOn} label="Show subtitle" />} />
      </div>
    )
  },
}

export const Form = {
  name: 'In a form',
  render: () => (
    <div className="grid gap-4 sm:grid-cols-2">
      <Field label="First name" placeholder="Lexie" />
      <Field label="Last name" placeholder="Taylor" />
      <Field label="Address" placeholder="12 Harbour Street" className="sm:col-span-2" />
    </div>
  ),
}

/** The L1 field tokens: the input per state, plus the label, hint and error text. */
export const Tokens = {
  name: 'Tokens (L1)',
  render: () => (
    <div className="space-y-4">
      <TokenIntro><code>--ui--{'{surface|text|border|ring}'}-field[-{'{part|state}'}]</code>.</TokenIntro>
      <PartTokens
        groups={[
          ['input', ['surface-field', 'border-field', 'text-field', 'text-field-placeholder']],
          ['muted and subtle', ['surface-field-muted', 'border-field-muted', 'surface-field-subtle']],
          ['icon, prefix and suffix', ['text-field-icon', 'text-field-affix']],
          ['modified', ['border-field-modified']],
          ['focus', ['border-field-focus', 'ring-field-focus']],
          ['error', ['border-field-error', 'text-field-error']],
          ['counter (near the limit)', ['text-field-count-near']],
          ['disabled', ['surface-field-disabled', 'text-field-disabled']],
          ['label and hint', ['text-field-label', 'text-field-hint']],
        ]}
      />
    </div>
  ),
}
