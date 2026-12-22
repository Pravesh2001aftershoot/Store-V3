import { WelcomeScreen } from '../../photographer-dashboard/auth/WelcomePage'
import { HIDE_THEME } from '../../../.storybook/theme'

// The welcome screen a new photographer sees once, right after Create account (/welcome). It opens with a reveal
// (the logo alone, centred, lifting away after 1.3s; `intro: false` skips it), then, centred: the logo, a word-by-word
// heading (SplitText), the line, Create your first gallery, a fan of three sample galleries (SampleCard: Family, Wedding,
// Portraits) that rise in and drift; a click opens one (onOpenSample). Phones: a flat row that scrolls sideways.
// On phones the action sits in the dashboard's BottomCTA. Reload the story to replay.

export default {
  argTypes: HIDE_THEME, // dashboard component: no dark theme
  title: 'Primitives/Dashboard welcome',
  component: WelcomeScreen,
  parameters: { layout: 'fullscreen' },
  args: { onCreate: () => {}, onOpenSample: () => {} },
}

export const Welcome = {}

/** Straight to the page, without the opening reveal. */
export const WithoutReveal = { args: { intro: false } }
