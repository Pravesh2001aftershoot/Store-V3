import { useState } from 'react'
import { Field } from '../../components/ui'
import LeadForm from '../../photographer-dashboard/contacts/LeadForm'
import { blankForm, newField } from '../../photographer-dashboard/contacts/forms'
import spec from '../../../design-system/components/primitives/LeadForm.md?raw'
import { specDocs } from '../../../.storybook/specDocs'
import { HIDE_THEME } from '../../../.storybook/theme'

// A lead form as visitors fill it in: the public /f/<id> page, its embed, and the form builder's
// preview. Tokens: L1 (type-0 / 2, success-bg, type-success) and the Field, Select and Button tokens.

const form = blankForm()

export default {
  argTypes: HIDE_THEME, // dashboard component: no dark theme
  title: 'Primitives/Lead form',
  component: LeadForm,
  parameters: specDocs(spec),
  args: { form },
  decorators: [(Story) => <div className="w-[560px] max-w-full rounded-2xl border border-border bg-surface-1 p-8"><Story /></div>],
}

/** The starting enquiry form (preview: checks the fields and shows the thank-you without saving). */
export const Default = {}

/** Every field kind the builder offers, including a dropdown. */
export const AllKinds = {
  args: {
    form: {
      ...form,
      fields: ['name', 'email', 'phone', 'company', 'date', 'location', 'budget', 'guests', 'eventType', 'referral', 'message', 'customText', 'customSelect'].map(newField),
    },
  },
}

/** Only the two fields every form keeps: name and email. */
export const Minimal = { args: { form: { ...form, heading: 'Join the waitlist', intro: '', submitLabel: 'Join', fields: [newField('name'), newField('email')] } } }

/** A hidden field (Budget here) isn't drawn. */
export const WithHiddenField = { args: { form: { ...form, fields: form.fields.map((f) => (f.kind === 'budget' ? { ...f, hidden: true } : f)) } } }

/** After a good send: the thank-you message and Send another. */
export const Sent = {
  render: (args) => <LeadForm {...args} onSubmit={() => ({ ok: true })} />,
  play: async ({ canvasElement }) => {
    const set = (label, v) => {
      const input = [...canvasElement.querySelectorAll('input')].find((i) => i.labels?.[0]?.textContent === label)
      if (!input) return
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(input, v)
      input.dispatchEvent(new Event('input', { bubbles: true }))
    }
    set('Name', 'Jane Doe')
    set('Email', 'jane@example.com')
    canvasElement.querySelector('button[type="submit"]')?.click()
  },
}

/** Send with nothing filled in: each required field shows its error. */
export const Errors = {
  play: async ({ canvasElement }) => { canvasElement.querySelector('button[type="submit"]')?.click() },
}

/** Live: change the heading and watch the form follow (as the builder's preview does). */
export const Live = {
  render: function Render(args) {
    const [heading, setHeading] = useState(args.form.heading)
    return (
      <div className="space-y-6">
        <Field label="Heading" value={heading} onChange={(e) => setHeading(e.target.value)} />
        <LeadForm form={{ ...args.form, heading }} />
      </div>
    )
  },
}
