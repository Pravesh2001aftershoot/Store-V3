import { fn } from 'storybook/test'
import SampleBanner from '../../gallery/components/SampleBanner'

// The strip at the top of the sample gallery when the photographer opens it from the dashboard
// welcome (View sample gallery or a sample card → /g/<sample>?tour=sample). A sticky dark `primary` bar: one line ("A sample
// gallery, as your clients see it"), with Use this as a template (`light`) on the right. On phones the bar is the line
// only and the action is a full-width BottomCTA.

export default {
  title: 'Gallery/SampleBanner',
  component: SampleBanner,
  args: { onUseTemplate: fn() },
  argTypes: { kind: { control: 'inline-radio', options: [undefined, 'wedding', 'couple', 'family', 'portrait'], description: 'A built-in genre sample names its genre: "A sample wedding gallery, as your clients see it".' } },
  parameters: { layout: 'fullscreen' },
}

export const Default = {}

/** A built-in genre sample, opened from a card in the dashboard welcome\'s sample fan. */
export const Genre = { args: { kind: 'wedding' } }

export const Phone = { globals: { viewport: { value: 'phone' } } }
