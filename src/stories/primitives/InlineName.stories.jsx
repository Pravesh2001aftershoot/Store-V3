import { useState } from 'react'
import { fn } from 'storybook/test'
import { InlineName } from '../../photographer-dashboard/components/InlineName'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/primitives/InlineName.md?raw'
import { HIDE_THEME } from '../../../.storybook/theme'
import { PartTokens, TokenIntro } from '../foundations/tokenTable'

export default {
  argTypes: { ...HIDE_THEME, value: { control: false } }, // dashboard component: no dark theme
  title: 'Primitives/Inline name',
  component: InlineName,
  parameters: specDocs(spec),
  args: { value: 'Wedding enquiry', label: 'Form name', limit: 60, onSave: fn() },
  // Holds the saved name, so a rename sticks. Click the name (hover shows the pencil; phones always show it).
  render: function Demo({ value, onSave, ...args }) {
    const [name, setName] = useState(value)
    return (
      <div className="w-[480px] max-w-full">
        <h1 className="text-30-m text-type-0 max-sm:text-24-m">
          <InlineName {...args} value={name} onSave={(v) => { onSave(v); setName(v) }} />
        </h1>
        <p className="mt-3 text-12-r text-type-3">Enter or click away saves · Esc cancels · an empty name keeps the old one</p>
      </div>
    )
  },
}

/** A page title (Form builder, catalogs, albums): the name in the title's own type. */
export const PageTitle = { name: 'Page title' }

/** A long name truncates; the field holds at most `limit` characters. */
export const LongName = { name: 'Long name', args: { value: 'Priya & Dev — Wedding at the Old Mill, rehearsal dinner and brunch', label: 'Album name' } }

/** Smaller text: it takes whatever type it sits in (a 14px toolbar name). */
export const InToolbar = {
  name: 'In a toolbar',
  render: function Demo({ value, onSave, ...args }) {
    const [name, setName] = useState('Spring mini sessions')
    return (
      <div className="flex h-14 w-[420px] items-center rounded-xl border border-border bg-surface-1 px-3 text-14-m text-type-0">
        <InlineName {...args} label="Campaign name" value={name} onSave={setName} />
      </div>
    )
  },
}

export const Tokens = {
  name: 'Tokens (L1)',
  render: () => (
    <div className="space-y-4">
      <TokenIntro><code>--ui--*-dash-inline-name-*</code>, plus the shared <code>Field</code> tokens while editing.</TokenIntro>
      <PartTokens groups={[['text', ['surface-dash-inline-name-hover', 'text-dash-inline-name-icon']]]} />
    </div>
  ),
}
