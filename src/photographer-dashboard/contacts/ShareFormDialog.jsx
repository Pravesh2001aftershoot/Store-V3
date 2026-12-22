import { useRef } from 'react'
import { ArrowSquareOut, Copy } from '@phosphor-icons/react'
import { Button, Dialog, Field, IconButton } from '../../components/ui'
import { notify } from '../../gallery/lib/actions'
import { embedCode, formUrl } from './forms'

const copy = (text, message) => {
  navigator.clipboard?.writeText(text).then(() => notify(message), () => notify('Couldn’t copy. Select the text and copy it instead.'))
}

/**
 * Share a lead form: both ways at once, one under the other. **Form link** (the public `/f/<id>`
 * address, with ⧉ to copy it) and **Embed code** (the iframe snippet for another site, with Copy
 * code beside its label). Footer: Open form and Copy link.
 */
export default function ShareFormDialog({ open, onOpenChange, form: current }) {
  const last = useRef(current) // keeps the dialog filled while it animates closed
  if (current) last.current = current
  const form = last.current
  if (!form) return <Dialog open={false} onOpenChange={onOpenChange} title="" />
  const url = formUrl(form.id)
  const code = embedCode(form.id)
  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={`Share ${form.name}`}
      footer={(
        <>
          <Button variant="outline" size="xl" icon={ArrowSquareOut} onClick={() => window.open(url, '_blank', 'noreferrer')}>Open form</Button>
          <Button size="xl" icon={Copy} onClick={() => copy(url, 'Link copied')}>Copy link</Button>
        </>
      )}
    >
      <div className="space-y-2">
        <Field
          label="Form link"
          readOnly
          value={url}
          onFocus={(e) => e.target.select()}
          trailing={<IconButton variant="ghost" size="sm" icon={Copy} label="Copy link" onClick={() => copy(url, 'Link copied')} />}
        />
        <p className="text-12-r text-type-2">Put it in your Instagram bio, email signature or a reply. Everyone who sends the form shows up in Contacts as a lead.</p>
      </div>
      <div className="mt-5 space-y-2 border-t border-border pt-5">
        <Field
          label="Embed code"
          labelAside={<Button variant="ghost" size="sm" icon={Copy} onClick={() => copy(code, 'Embed code copied')}>Copy code</Button>}
          readOnly
          multiline
          rows={5}
          value={code}
          onFocus={(e) => e.target.select()}
        />
        <p className="text-12-r text-type-2">Paste it where the form should appear on your website: a Code block on Squarespace, Custom HTML on WordPress, Embed code on Wix. It grows to fit the form.</p>
      </div>
    </Dialog>
  )
}
