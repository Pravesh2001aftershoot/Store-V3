import { Field } from '../../components/ui'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/primitives/Field.md?raw'

export default {
  title: 'Foundations/Field',
  component: Field,
  parameters: specDocs(spec),
  args: { label: 'Email', placeholder: 'you@example.com', type: 'email', error: '', disabled: false },
  argTypes: { error: { control: 'text' }, disabled: { control: 'boolean' } },
  decorators: [(Story) => <div className="max-w-[360px]"><Story /></div>],
}

export const Default = {}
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
