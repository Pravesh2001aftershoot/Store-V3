import { useState } from 'react'
import { ArrowRight, ArrowCounterClockwise, Bell, Heart, Trash, UploadSimple } from '@phosphor-icons/react'
import { Button, INTERACTIONS, REVEALS, REVEAL_NAMES, Reveal, RevealMedia, Section } from '../../components/ui'
import { REVEAL } from '../../gallery/lib/settings'
import { photos } from '../gallery/fixtures'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/primitives/Interactions.md?raw'

// The interaction library in one place (`src/components/ui/interactions.jsx`): the icon interactions
// Button and IconButton play on hover, and the reveals content plays as it scrolls into view.
// New motion for any component is added to the library and shown here first.

const ICON_SAMPLES = { slide: ArrowRight, nudge: ArrowRight, lift: UploadSimple, pop: Heart, rotate: ArrowCounterClockwise, wiggle: Bell, none: Trash }

/** A small grid of photos that plays one reveal. "Replay" remounts it. */
function RevealGrid({ effect, columns = 3, count = 6 }) {
  const [run, setRun] = useState(0)
  const fx = REVEALS[effect] ?? REVEALS.none
  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-3">
        <p className="text-13-m text-type-0">{fx.label} <span className="text-12-r text-type-3">· {effect}</span></p>
        <Button variant="ghost" size="sm" icon={ArrowCounterClockwise} interaction="rotate" onClick={() => setRun((n) => n + 1)}>Replay</Button>
      </div>
      <div key={run} className="grid gap-1" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
        {photos.slice(0, count).map((p, i) => (
          <Reveal key={p.id} as="figure" effect={effect} delay={(i % columns) * (fx.stagger ?? 0)} className="relative aspect-[4/5] overflow-hidden bg-surface-2">
            <RevealMedia effect={effect} className="h-full w-full">
              <img src={p.thumb} alt="" className="h-full w-full object-cover" />
            </RevealMedia>
          </Reveal>
        ))}
      </div>
    </div>
  )
}

export default {
  title: 'Foundations/Interactions',
  parameters: specDocs(spec),
  args: { effect: 'blur' },
  argTypes: {
    effect: { control: 'select', options: REVEAL_NAMES, description: 'Reveal to play: a key of `REVEALS`.' },
  },
}

/** Pick a reveal in the controls and press Replay. */
export const Playground = {
  render: ({ effect }) => <div className="max-w-[640px]"><RevealGrid effect={effect} /></div>,
}

/** Every reveal the gallery grid offers (its Reveal setting), side by side. Scroll or press Replay to see one again. */
export const GridReveals = {
  name: 'Grid reveals',
  render: () => (
    <div className="grid gap-8 sm:grid-cols-2">
      {REVEAL.map((o) => <RevealGrid key={o.id} effect={o.id} />)}
    </div>
  ),
}

/** `fade`: the website and portfolio section entrance (Reveal's default). */
export const Fade = {
  name: 'Fade up (sections)',
  render: () => <div className="max-w-[640px]"><RevealGrid effect="fade" /></div>,
}

/** The icon interactions, on Button. Hover or Tab onto a button to play one. Full set: Foundations/Button › Interactions. */
export const IconInteractions = {
  name: 'Icon interactions',
  render: () => (
    <Section title="Icon interactions" hint="Play on hover and keyboard focus. Off when disabled and under reduced motion.">
      <div className="flex flex-wrap items-center gap-3">
        {Object.entries(INTERACTIONS).map(([id, it]) => (
          <Button key={id} variant="outline" icon={ICON_SAMPLES[id]} iconPosition={id === 'slide' || id === 'nudge' ? 'right' : 'left'} interaction={id}>{it.label}</Button>
        ))}
      </div>
    </Section>
  ),
}

export const Phone = { name: 'Phone', render: () => <RevealGrid effect="unveil" columns={2} count={4} />, globals: { viewport: { value: 'phone' } } }
