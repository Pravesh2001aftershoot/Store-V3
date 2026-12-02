import { Label } from '../../gallery/templates/cover/controls'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/gallery/editor/Label.md?raw'

export default {
  title: 'Gallery editor/Label',
  component: Label,
  parameters: specDocs(spec),
  args: { children: 'Text alignment', info: '', aside: '' },
  argTypes: { info: { control: 'text' }, aside: { control: 'text' } },
  decorators: [(Story) => <div className="max-w-[360px] rounded-2xl border border-border bg-surface-1 p-5"><Story /></div>],
}

export const Default = {}
export const WithInfo = { name: 'With info', args: { info: 'Where the title, subtitle and buttons line up' } }
export const WithAside = { name: 'With aside value', args: { children: 'Overlay', aside: '40%' } }
