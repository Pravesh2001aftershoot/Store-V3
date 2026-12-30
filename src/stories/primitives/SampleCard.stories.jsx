import { fn } from 'storybook/test'
import { SampleCard } from '../../photographer-dashboard/components/ui'
import { sampleCards } from '../../photographer-dashboard/auth/WelcomePage'
import { HIDE_THEME } from '../../../.storybook/theme'

// A sample gallery to open, from the dashboard welcome's fan: the photo at 4:5 in a 4px `surface-1` frame,
// the genre in a neutral Badge at the bottom left. Hover grows the photo 4% and deepens the shadow.
// Tokens: --ui--border-dash-sample-card (frame) → surface-1, --ui--surface-dash-sample-card (behind the photo)
// → surface-2, --ui--border-dash-sample-card-focus → edge-focus.

const cards = sampleCards()

export default {
  argTypes: HIDE_THEME, // dashboard component: no dark theme
  title: 'Primitives/Sample card',
  component: SampleCard,
  args: { src: cards[2]?.src, label: cards[2]?.label, name: 'Open the sample wedding gallery in a new tab', onClick: fn() },
}

export const Default = { decorators: [(Story) => <div className="w-[135px]"><Story /></div>] }

/** Every sample in the fan, flat. */
export const All = {
  render: (args) => (
    <div className="grid w-[720px] max-w-full grid-cols-5 gap-4">
      {cards.map((c) => <SampleCard key={c.id} {...args} src={c.src} label={c.label} name={`Open the sample ${c.label.toLowerCase()} gallery in a new tab`} />)}
    </div>
  ),
}
