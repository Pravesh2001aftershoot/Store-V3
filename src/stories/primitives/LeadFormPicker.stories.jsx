import { useState } from 'react'
import LeadFormPicker from '../../photographer-dashboard/contacts/LeadFormPicker'
import { WEBSITE_FORM_ID } from '../../photographer-dashboard/contacts/forms'
import spec from '../../../design-system/components/primitives/LeadFormPicker.md?raw'
import { specDocs } from '../../../.storybook/specDocs'
import { HIDE_THEME } from '../../../.storybook/theme'

// Picks the lead form a public page shows (Website → Contact, Portfolio → Contact). Reads the forms
// saved in this browser (`store-v3:contact-forms`), so the list is whatever Contacts → Forms holds.
// Tokens: L1 (type-2, type-warning) and the Select and Button tokens.

function Picker({ value: start }) {
  const [value, setValue] = useState(start)
  return <LeadFormPicker value={value} onChange={setValue} />
}

export default {
  argTypes: HIDE_THEME, // dashboard component: no dark theme
  title: 'Primitives/Lead form picker',
  component: LeadFormPicker,
  parameters: specDocs(spec),
  render: (args) => <Picker {...args} />,
  decorators: [(Story) => <div className="w-[360px] max-w-full space-y-3"><Story /></div>],
}

/** The pre-built Website enquiry form picked: the note and Edit form. */
export const Default = { args: { value: WEBSITE_FORM_ID } }

/** The picked form was deleted: "Choose a form…" and the warning; no Edit form. */
export const DeletedForm = { args: { value: 'form-gone' } }
