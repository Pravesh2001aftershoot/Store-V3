import { Reveal } from '../../components/ui'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/primitives/Reveal.md?raw'

// Plays once as it enters the view. Use the toolbar's "Remount component" to replay.
export default {
  title: 'Primitives/Reveal',
  component: Reveal,
  parameters: specDocs(spec),
  args: { delay: 0, y: 28 },
  argTypes: { delay: { control: { type: 'number', step: 0.05 } }, y: { control: { type: 'number' } }, as: { control: false } },
}

export const Default = {
  render: (args) => (
    <Reveal {...args} className="max-w-[360px] rounded-xl border border-border bg-surface-1 p-5">
      <p className="text-16-sb text-type-0">Fades up {args.y}px</p>
      <p className="mt-1 text-13-r text-type-2">Over 0.9s on the app curve, once.</p>
    </Reveal>
  ),
}

export const Staggered = {
  render: () => (
    <div className="grid gap-4 sm:grid-cols-3">
      {[0, 0.1, 0.2].map((delay) => (
        <Reveal key={delay} delay={delay} className="rounded-xl border border-border bg-surface-1 p-5">
          <p className="text-16-sb text-type-0">Delay {delay}s</p>
          <p className="mt-1 text-13-r text-type-2">Cards in a row step 0.1s apart.</p>
        </Reveal>
      ))}
    </div>
  ),
}
