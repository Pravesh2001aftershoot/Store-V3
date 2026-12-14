import { Field } from '../../components/ui'
import { CORNER_NAMES } from '../../components/ui/corners'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/primitives/Field.md?raw'
import { PartTokens, TokenIntro } from './tokenTable'

export default {
  title: 'Foundations/Field',
  component: Field,
  parameters: specDocs(spec),
  args: { label: 'Email', placeholder: 'you@example.com', type: 'email', error: '', disabled: false, corner: 'rounded' },
  argTypes: { error: { control: 'text' }, disabled: { control: 'boolean' }, corner: { control: 'inline-radio', options: CORNER_NAMES } },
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
export const Filled = { args: { defaultValue: 'lexie@example.com' } }
export const Error = { args: { defaultValue: 'lexie@', error: 'Enter a valid email address' } }
export const Disabled = { args: { defaultValue: 'lexie@example.com', disabled: true } }
export const WithSuffix = { name: 'With suffix', args: { label: 'Markup on lab cost', placeholder: 'Ex. 25', type: 'text', inputMode: 'numeric', suffix: '%' } }
export const WithHint ={ name: 'With hint', args: { defaultValue: 'studio@aftershoot.com', disabled: true, hint: 'This is your sign-in email. Contact support to change it.' } }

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
          ['focus', ['border-field-focus', 'ring-field-focus']],
          ['error', ['border-field-error', 'text-field-error']],
          ['disabled', ['surface-field-disabled', 'text-field-disabled']],
          ['label and hint', ['text-field-label', 'text-field-hint']],
        ]}
      />
    </div>
  ),
}
