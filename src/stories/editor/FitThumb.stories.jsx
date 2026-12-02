import FitThumb from '../../gallery/templates/editor/FitThumb'
import { photos } from '../../data/gallery'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/gallery/editor/FitThumb.md?raw'

/** A desktop-width block to shrink, like a footer or heading template render. */
const Sample = ({ tall }) => (
  <div className="bg-surface-1 px-16 py-14">
    <p className="text-12-sb uppercase text-type-2">Chapter one</p>
    <p className="mt-3 text-72-sb text-type-0">Golden hour</p>
    {tall && (
      <div className="mt-10 grid grid-cols-3 gap-4">
        {photos.slice(0, 3).map((p) => <img key={p.id} src={p.thumb} alt="" className="aspect-[4/3] w-full object-cover" />)}
      </div>
    )}
  </div>
)

export default {
  title: 'Gallery editor/FitThumb',
  component: FitThumb,
  parameters: specDocs(spec),
  args: { width: 1280, aspect: '' },
  argTypes: { aspect: { control: 'inline-radio', options: ['', '3/1', '4/3', '16/9'] }, children: { control: false } },
  decorators: [(Story) => <div className="w-[360px]"><Story /></div>],
}

export const TrueHeight = { name: 'True height (footer cards)', render: (args) => <FitThumb {...args} aspect={args.aspect || undefined}><Sample tall /></FitThumb> }
export const FixedAspect = { name: 'Fixed 3:1 (heading cards)', args: { aspect: '3/1' }, render: (args) => <FitThumb {...args}><Sample /></FitThumb> }
export const TooTall = { name: 'Content taller than the frame', args: { aspect: '3/1' }, render: (args) => <FitThumb {...args}><Sample tall /></FitThumb> }

export const InACard = {
  name: 'In a template card',
  render: () => (
    <button className="w-full rounded-xl p-2 text-left ring-1 ring-border transition hover:ring-type-3">
      <FitThumb aspect="3/1"><Sample /></FitThumb>
      <p className="mt-2 px-1 text-13-m text-type-0">Classic</p>
    </button>
  ),
}
