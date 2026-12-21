import { PromoBanner, PROMO_TONES, PROMO_TYPES } from '../../components/ui'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/primitives/PromoBanner.md?raw'
import { PartTokens, TokenIntro } from './tokenTable'

export default {
  title: 'Foundations/PromoBanner',
  component: PromoBanner,
  parameters: specDocs(spec),
  args: { type: 'strip', tone: 'dark', headline: 'Black Friday: our biggest sale', body: 'The biggest prints and albums sale of the year.', cta: 'Shop the sale', code: 'BF30', discount: '30% off' },
  argTypes: {
    type: { control: 'inline-radio', options: PROMO_TYPES },
    tone: { control: 'inline-radio', options: PROMO_TONES },
    headline: { control: 'text' },
    body: { control: 'text' },
    cta: { control: 'text', description: 'The button’s text. Leave empty for no button.' },
    code: { control: 'text', description: 'The coupon code. Click it to copy.' },
    discount: { control: 'text', description: 'What the coupon gives, next to the code (hidden on phones).' },
    ctaProps: { control: false },
    onDismiss: { control: false },
  },
  decorators: [(Story) => <div className="max-w-[960px]"><Story /></div>],
}

export const Playground = {}
/** A slim bar above the gallery cover or the store header. The ✕ shows when `onDismiss` is given. */
export const Strip = { args: { type: 'strip', onDismiss: () => {} } }
/** Sits between photos in the grid. */
export const Card = { args: { type: 'card', tone: 'light' } }
/** The top of the store home. */
export const Hero = { args: { type: 'hero' } }
/** Opens once when a gallery does (the page puts it in a `Dialog`). */
export const Popup = { args: { type: 'popup', onDismiss: () => {} }, decorators: [(Story) => <div className="mx-auto max-w-[400px]"><Story /></div>] }
export const Tones = {
  render: () => (
    <div className="space-y-3">
      {PROMO_TONES.map((t) => <PromoBanner key={t} type="card" tone={t} headline={`${t[0].toUpperCase()}${t.slice(1)} tone`} body="Take 15% off prints this week." cta="Shop gifts" code="MUM15" discount="15% off" />)}
    </div>
  ),
}
export const NoCodeNoButton = { name: 'Message only', args: { type: 'card', code: '', cta: '', discount: '' } }

export const Tokens = {
  name: 'Tokens (L1)',
  render: () => (
    <div className="space-y-4">
      <TokenIntro><code>--ui--{'{surface|text|border}'}-promo-{'{tone}'}[-part]</code>. The CTA is a <code>Button</code> (light on dark, primary on light and accent).</TokenIntro>
      <PartTokens groups={PROMO_TONES.map((t) => [t, [`surface-promo-${t}`, `text-promo-${t}`, ...(t === 'accent' ? [] : [`text-promo-${t}-muted`]), `surface-promo-${t}-code`, `border-promo-${t}-code`, ...(t === 'light' ? ['border-promo-light'] : [])]])} />
    </div>
  ),
}
