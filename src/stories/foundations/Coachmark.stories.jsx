import { useState } from 'react'
import { RocketLaunch, ShareNetwork, SlidersHorizontal } from '@phosphor-icons/react'
import { Button, Coachmark, COACHMARK_SIDES, IconButton } from '../../components/ui'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/primitives/Coachmark.md?raw'
import { PartTokens, TokenIntro } from './tokenTable'

// A guided-tour step. The stories run a three-step tour over a small mock toolbar; Skip tour or Done ends it,
// and "Start tour" brings it back.

const STEPS = [
  { target: '[data-story-tour="publish"]', title: 'Publish your gallery', body: 'It stays a draft until you publish it. Publishing unlocks sharing.' },
  { target: '[data-story-tour="share"]', title: 'Share it with your client', body: 'Copy the link, send an email or print a QR code.', side: 'right' },
  { target: '[data-story-tour="settings"]', title: 'Choose who gets in', body: 'Passwords, downloads, favorites and more.', side: 'right' },
]

function Tour({ side }) {
  const [i, setI] = useState(0)
  const s = STEPS[i]
  return (
    <div className="flex min-h-[420px] gap-6 p-6">
      <div className="flex flex-col gap-2">
        <span data-story-tour="share" className="inline-flex"><IconButton variant="ghost" size="lg" icon={ShareNetwork} label="Share" /></span>
        <span data-story-tour="settings" className="inline-flex"><IconButton variant="ghost" size="lg" icon={SlidersHorizontal} label="Settings" /></span>
      </div>
      <div className="flex flex-1 items-start justify-end gap-2">
        <Button variant="outline" onClick={() => setI(0)}>Start tour</Button>
        <span data-story-tour="publish" className="inline-flex"><Button icon={RocketLaunch}>Publish</Button></span>
      </div>
      <Coachmark
        open={i !== null}
        target={s?.target}
        side={side ?? s?.side}
        title={s?.title}
        step={i + 1}
        total={STEPS.length}
        onNext={() => setI(i + 1 < STEPS.length ? i + 1 : null)}
        onBack={() => setI(i - 1)}
        onSkip={() => setI(null)}
      >
        {s?.body}
      </Coachmark>
    </div>
  )
}

export default {
  title: 'Foundations/Coachmark',
  component: Coachmark,
  parameters: specDocs(spec),
  argTypes: { side: { control: 'inline-radio', options: COACHMARK_SIDES } },
  render: (args) => <Tour {...args} />,
}

/** Three steps over a mock toolbar. Next, Back, Skip tour and Esc all work; "Start tour" starts again. */
export const Tour3Steps = { name: 'Tour (3 steps)' }

/** No target in the page: the card sits in the middle of the screen over a full dim. */
export const NoTarget = {
  name: 'No target',
  render: () => {
    const [open, setOpen] = useState(true)
    return (
      <div className="min-h-[320px] p-6">
        <Button variant="outline" onClick={() => setOpen(true)}>Show</Button>
        <Coachmark open={open} title="Welcome to your gallery" step={1} total={1} onNext={() => setOpen(false)} onSkip={() => setOpen(false)} nextLabel="Got it">
          A quick look at publishing, sharing and settings.
        </Coachmark>
      </div>
    )
  },
}

/** `interactive`: the ringed button takes the click (and moves the tour on); the rest of the page stays blocked. */
export const Interactive = {
  name: 'Interactive target',
  render: () => {
    const [open, setOpen] = useState(true)
    return (
      <div className="flex min-h-[320px] items-start gap-2 p-6">
        <Button variant="outline" onClick={() => setOpen(true)}>Show</Button>
        <span data-story-tour="click-me" className="inline-flex"><Button icon={RocketLaunch} onClick={() => setOpen(false)}>Publish</Button></span>
        <Coachmark open={open} interactive target='[data-story-tour="click-me"]' title="Publish this gallery" step={1} total={1} onNext={() => setOpen(false)} onSkip={() => setOpen(false)}>
          Click Publish, or press Next.
        </Coachmark>
      </div>
    )
  },
}

export const Tokens = {
  name: 'Tokens (L1)',
  render: () => (
    <div className="space-y-4 p-6">
      <TokenIntro>The coachmark's dim, the ring round its target and its card.</TokenIntro>
      <PartTokens
        groups={[
          ['Spotlight', ['surface-coachmark-scrim', 'border-coachmark-spotlight']],
          ['Card', ['surface-coachmark', 'border-coachmark', 'text-coachmark-count', 'text-coachmark-title', 'text-coachmark-body']],
        ]}
      />
    </div>
  ),
}
