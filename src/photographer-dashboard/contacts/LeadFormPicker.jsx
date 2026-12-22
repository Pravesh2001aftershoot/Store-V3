import { Link } from 'react-router-dom'
import { PencilSimple, Plus } from '@phosphor-icons/react'
import { Button, Select } from '../../components/ui'
import { useForms } from './forms'
import { FORMS_PATH, formPath } from './paths'

/**
 * Picks which lead form (CRM → Lead forms) a public page shows: the website's Contact section and the
 * portfolio's Contact footer. A `Select` of every form (a bottom sheet on phones), a note, and **Edit
 * form** to open the picked form's builder. A deleted pick, or no forms at all, says the page shows an
 * email button instead. Render it under the editor's "Show a form" switch, only while that's on.
 * Spec: design-system/components/primitives/LeadFormPicker.md.
 */
export default function LeadFormPicker({ value, onChange }) {
  const { forms } = useForms()
  const picked = forms.find((f) => f.id === value)

  if (!forms.length) {
    return (
      <>
        <p className="text-12-r text-type-warning">You have no forms. Visitors see an email button until you make one.</p>
        <Button as={Link} to={FORMS_PATH} variant="outline" size="md" icon={Plus} className="w-full">Go to lead forms</Button>
      </>
    )
  }
  return (
    <>
      <Select
        size="lg"
        label="Form"
        value={picked ? picked.id : ''}
        placeholder="Choose a form…"
        onChange={onChange}
        options={forms.map((f) => ({ value: f.id, label: f.name }))}
        className="w-full"
      />
      {picked
        ? <p className="text-12-r text-type-2">Its fields, button and thank-you message are set in Lead forms.</p>
        : <p className="text-12-r text-type-warning">That form was deleted. Visitors see an email button until you choose another.</p>}
      {picked && <Button as={Link} to={formPath(picked.id)} variant="outline" size="md" icon={PencilSimple} className="w-full">Edit form</Button>}
    </>
  )
}
