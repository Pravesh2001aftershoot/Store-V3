import { useState } from 'react'
import { fn } from 'storybook/test'
import { Button } from '../../components/ui'
import SaveBar from '../../photographer-dashboard/components/SaveBar'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/primitives/SaveBar.md?raw'
import { HIDE_THEME } from '../../../.storybook/theme'
import { PartTokens, TokenIntro } from '../foundations/tokenTable'

export default {
  argTypes: { ...HIDE_THEME, blocker: { control: 'text' } }, // dashboard component: no dark theme
  title: 'Primitives/Save bar',
  component: SaveBar,
  parameters: { ...specDocs(spec), layout: 'fullscreen' },
  args: { show: true, blocker: '', onSave: fn(), onDismiss: fn() },
  // Tablet/desktop: a pill stuck to the bottom of the page. Phone 390: the bar fixed to the bottom of the screen.
  render: ({ blocker, ...args }) => (
    <div className="flex min-h-[320px] flex-col justify-end p-6">
      <SaveBar {...args} blocker={blocker || null} />
    </div>
  ),
}

/** Unsaved changes: Dismiss and Save. */
export const Default = {}

/** A change that can't be saved yet: the dot turns `destructive` and the line says why. */
export const Blocker = { args: { blocker: 'Set a password before turning on Password protection' } }

/** Toggle a setting to bring the bar in; Save or Dismiss sends it away (0.3s, 0.45s on phones, app curve). */
export const EnterAndExit = {
  name: 'Enter and exit',
  render: function Demo(args) {
    const [dirty, setDirty] = useState(false)
    const done = () => setDirty(false)
    return (
      <div className="flex min-h-[320px] flex-col justify-between p-6">
        <Button variant="outline" size="md" className="self-start" onClick={() => setDirty((d) => !d)}>
          {dirty ? 'Undo the change' : 'Make a change'}
        </Button>
        <SaveBar show={dirty} onSave={() => { args.onSave(); done() }} onDismiss={() => { args.onDismiss(); done() }} />
      </div>
    )
  },
}

export const Tokens = {
  name: 'Tokens (L1)',
  parameters: { layout: 'padded' },
  render: () => (
    <div className="space-y-4">
      <TokenIntro><code>--ui--*-dash-save-*</code>.</TokenIntro>
      <PartTokens
        groups={[
          ['pill (640px and up)', ['surface-dash-save-pill', 'text-dash-save-pill', 'text-dash-save-pill-dismiss', 'text-dash-save-pill-dismiss-hover', 'surface-dash-save-pill-dismiss-hover', 'surface-dash-save-dot-on-pill']],
          ['bar (phones)', ['surface-dash-save-bar', 'border-dash-save-bar', 'text-dash-save-bar', 'surface-dash-save-dot']],
          ['blocker', ['surface-dash-save-dot-blocker']],
        ]}
      />
    </div>
  ),
}
