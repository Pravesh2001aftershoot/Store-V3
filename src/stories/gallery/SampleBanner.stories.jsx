import { fn } from 'storybook/test'
import SampleBanner from '../../gallery/components/SampleBanner'

// The strip at the top of the sample gallery when the photographer opens it from the dashboard
// welcome (View sample gallery → /g/<sample>?tour=sample). Built on the Foundations Alert (info).
// From 640px the actions sit on the right; on phones they stack under it, full width, primary on top.

export default {
  title: 'Gallery/SampleBanner',
  component: SampleBanner,
  args: { onExplore: fn(), onCreate: fn() },
  parameters: { layout: 'fullscreen' },
}

export const Default = {}

export const Phone = { globals: { viewport: { value: 'phone' } } }
