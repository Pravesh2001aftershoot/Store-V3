import TemplateThumb from '../../photographer-dashboard/templates/TemplateThumb'
import { PREBUILT } from '../../data/galleryTemplates'
import { TemplateCard } from '../../components/ui'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/gallery/TemplateThumb.md?raw'
import { HIDE_THEME } from '../../../.storybook/theme'

const byId = Object.fromEntries(PREBUILT.map((t) => [t.id, t]))

export default {
  title: 'Gallery/TemplateThumb',
  component: TemplateThumb,
  parameters: specDocs(spec),
  argTypes: { ...HIDE_THEME, data: { control: false } },
  args: { data: byId['classic-studio'].data },
  decorators: [(Story) => <div className="max-w-[240px]"><Story /></div>],
}

export const Playground = {}

/** Every prebuilt and premium template, in a `TemplateCard`, as on the Templates page. */
export const Catalog = {
  decorators: [(Story) => <div className="max-w-[960px]"><Story /></div>],
  render: () => (
    <ul className="grid grid-cols-2 gap-x-4 gap-y-6 md:grid-cols-4">
      {PREBUILT.map((t) => (
        <li key={t.id}>
          <TemplateCard name={t.name}><TemplateThumb data={t.data} /></TemplateCard>
        </li>
      ))}
    </ul>
  ),
}

/** Dark cover and footer, uppercase serif headings. */
export const Dark = { args: { data: byId['midnight-gala'].data } }
/** No gaps between photos, rounded corners off, monospaced headings. */
export const NoGaps = { name: 'No gaps, mono', args: { data: byId['minimal-mono'].data } }
