import { WelcomeScreen } from '../../photographer-dashboard/auth/WelcomePage'

// The welcome screen a new photographer sees once, right after Create account (/welcome). It opens with a reveal
// (the logo alone, centred, lifting away after 1.3s; `intro: false` skips it), then: eyebrow, a word-by-word
// heading (SplitText), the actions, a fan of five sample galleries (SampleCard: Couple, Family, Wedding, Engagement,
// Portraits) that rise in and drift; a click opens one (onOpenSample). Phones: a flat row that scrolls sideways.
// On phones the actions sit in the dashboard's BottomCTA. Reload the story to replay.

export default {
  title: 'Primitives/Dashboard welcome',
  component: WelcomeScreen,
  parameters: { layout: 'fullscreen' },
  args: { email: 'jane@studio.com', onCreate: () => {}, onSkip: () => {}, onOpenSample: () => {} },
}

export const Welcome = {}

/** Straight to the page, without the opening reveal. */
export const WithoutReveal = { args: { intro: false } }
