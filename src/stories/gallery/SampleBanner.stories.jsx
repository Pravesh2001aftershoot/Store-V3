import { fn } from 'storybook/test'
import SampleBanner from '../../gallery/components/SampleBanner'

// The strip at the top of the sample gallery when the photographer opens it from the dashboard
// welcome (View sample gallery → /g/<sample>?tour=sample). A sticky dark `primary` bar: one line ("A sample
// gallery, as your clients see it"), with Explore other features (`glass`) and Create your own (`light`) on the right. On phones
// the bar is the line only and the actions are a BottomCTA (stacked, full width, Create your own on top).

export default {
  title: 'Gallery/SampleBanner',
  component: SampleBanner,
  args: { onExplore: fn(), onCreate: fn() },
  parameters: { layout: 'fullscreen' },
}

export const Default = {}

export const Phone = { globals: { viewport: { value: 'phone' } } }
