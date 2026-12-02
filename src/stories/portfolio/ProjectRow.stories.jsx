import { ProjectRow } from '../../portfolio/components/ProjectCard'
import { galleries } from '../../portfolio/data/portfolio'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/portfolio/ProjectRow.md?raw'

export default {
  title: 'Portfolio/ProjectRow',
  component: ProjectRow,
  parameters: specDocs(spec),
  args: { g: galleries[0] },
  argTypes: { g: { control: false } },
  decorators: [(Story) => <div className="px-3"><Story /></div>],
}

export const Desktop = { name: 'Desktop (genre, location, photo count)', globals: { viewport: { value: 'desktop' } } }

export const Phone = { name: 'Phone (genre line, year)', globals: { viewport: { value: 'phone' } } }

const List = () => (
  <div className="divide-y divide-border">
    {galleries.slice(0, 8).map((g) => (
      <ProjectRow key={g.slug} g={g} />
    ))}
  </div>
)

export const ListDesktop = { name: 'In a list (hover a row)', render: List, globals: { viewport: { value: 'desktop' } } }

export const ListPhone = { name: 'In a list at phone width', render: List, globals: { viewport: { value: 'phone' } } }
