import { useState } from 'react'
import { TextField } from '../../gallery/templates/cover/controls'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/gallery/editor/TextField.md?raw'

function Controlled(args) {
  const [value, setValue] = useState(args.value)
  const [enabled, setEnabled] = useState(args.enabled ?? true)
  return <TextField {...args} value={value} onChange={setValue} enabled={enabled} onToggle={args.withToggle ? setEnabled : undefined} />
}

export default {
  title: 'Gallery editor/TextField',
  component: TextField,
  parameters: specDocs(spec),
  args: { label: 'Title', value: 'Lexie & Taylor', limit: 40, hint: 'Shown large on the cover', placeholder: 'Lexie & Taylor', multiline: false, required: false, error: '', withToggle: false },
  argTypes: { onChange: { control: false }, onToggle: { control: false }, withToggle: { control: 'boolean', description: 'Story only: passes onToggle so the label row gets a Switch' }, error: { control: 'text' } },
  render: (args) => <Controlled {...args} />,
  decorators: [(Story) => <div className="max-w-[360px] rounded-2xl border border-border bg-surface-1 p-5"><Story /></div>],
}

export const Default = {}
export const Empty = { args: { value: '' } }
export const NearLimit = { name: 'Near limit (amber)', args: { value: 'Lexie & Taylor — an engagement in au' } }
export const AtLimit = { name: 'At limit (red)', args: { value: 'Lexie & Taylor — an engagement in autumn' } }
export const Required = { name: 'Required and empty', args: { value: '', required: true } }
export const Error = { args: { label: 'Link', value: 'instagram', error: 'Enter a full link, starting with https://', limit: 120 } }
export const Multiline = { args: { label: 'Subtitle', value: 'September 2026 · Lake District', limit: 80, multiline: true, hint: 'One or two short lines' } }
export const WithToggle = { name: 'With show/hide switch', args: { label: 'Subtitle', value: 'September 2026', limit: 80, withToggle: true } }
export const Hidden = { name: 'Switched off', args: { label: 'Subtitle', value: 'September 2026', limit: 80, withToggle: true, enabled: false } }
