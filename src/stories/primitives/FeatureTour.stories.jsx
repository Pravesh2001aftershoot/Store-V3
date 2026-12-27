import { useState } from 'react'
import { fn } from 'storybook/test'
import { Button } from '../../components/ui'
import { FeatureIntro } from '../../photographer-dashboard/components/FeatureTour'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/primitives/FeatureTour.md?raw'
import { HIDE_THEME } from '../../../.storybook/theme'
import { PartTokens, TokenIntro } from '../foundations/tokenTable'

// The tour's steps are the shared Coachmark (Foundations/Coachmark; the account steps are on Primitives/Dashboard menu ›
// Tour), pointing at the real sidebar, so only the intro dialog is shown here.

export default {
  argTypes: HIDE_THEME, // dashboard component: no dark theme
  title: 'Primitives/Feature tour',
  component: FeatureIntro,
  parameters: { ...specDocs(spec), layout: 'fullscreen' },
  args: { onStart: fn(), onClose: fn() },
}

/** The intro: feature cards in a carousel (5s each) and the call-out. A bottom sheet on phones, call-out first. */
export const Intro = {
  render: function Demo(args) {
    const [open, setOpen] = useState(true)
    const close = () => { args.onClose(); setOpen(false) }
    return (
      <div className="h-[720px] p-6">
        {!open && <Button variant="outline" size="md" onClick={() => setOpen(true)}>Open the intro</Button>}
        <FeatureIntro open={open} onStart={() => { args.onStart(); setOpen(false) }} onClose={close} />
      </div>
    )
  },
}

export const Tokens = {
  name: 'Tokens (L1)',
  parameters: { layout: 'padded' },
  render: () => (
    <div className="space-y-4">
      <TokenIntro><code>--ui--*-dash-feature-*</code>; the dialog, carousel, eyebrow and buttons read their own Foundations tokens.</TokenIntro>
      <PartTokens
        groups={[
          ['call-out', ['text-dash-feature-intro-title', 'text-dash-feature-intro-body']],
          ['feature card', ['surface-dash-feature-card-photo', 'surface-dash-feature-card-icon', 'text-dash-feature-card-icon', 'text-dash-feature-card-title', 'text-dash-feature-card-body']],
        ]}
      />
    </div>
  ),
}
