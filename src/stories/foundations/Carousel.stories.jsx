import { Carousel } from '../../components/ui'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/primitives/Carousel.md?raw'
import { photos } from '../../data/gallery'
import { PartTokens, TokenIntro } from './tokenTable'

// Slides one at a time. Hover or focus pauses autoplay; arrow keys and a swipe turn it.

const Slide = ({ i, title }) => {
  const p = photos[i % photos.length]
  return (
    <div>
      <img src={p.thumb ?? p.src} alt="" draggable={false} className="aspect-[16/10] w-full rounded-xl bg-surface-2 object-cover" />
      <p className="mt-3 text-16-m text-type-0">{title}</p>
      <p className="mt-1 text-14-r-p text-type-2">Slide {i + 1}: any content can sit in a slide.</p>
    </div>
  )
}
const ITEMS = ['Portfolio', 'Website', 'Print store', 'Album designer', 'Your account'].map((t, i) => <Slide key={t} i={i * 5} title={t} />)

export default {
  title: 'Foundations/Carousel',
  component: Carousel,
  parameters: specDocs(spec),
  args: { label: 'What you can do', interval: 5000, controls: true },
  argTypes: { items: { control: false }, index: { control: false }, onIndexChange: { control: false } },
  render: (args) => <div className="max-w-[520px] p-6"><Carousel {...args} items={ITEMS} /></div>,
}

/** Autoplay every 5s; dots and ← / → under the slides. */
export const Playground = {}

/** No autoplay: it turns only from the dots, arrows, keys or a swipe. */
export const Manual = { args: { interval: 0 } }

export const Tokens = {
  name: 'Tokens (L1)',
  render: () => (
    <div className="space-y-4 p-6">
      <TokenIntro>The carousel's dots.</TokenIntro>
      <PartTokens groups={[['Dots', ['surface-carousel-dot', 'surface-carousel-dot-hover', 'surface-carousel-dot-active', 'border-carousel-dot-focus']]]} />
    </div>
  ),
}
