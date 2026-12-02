import { ProjectCard } from '../../portfolio/components/ProjectCard'
import { galleries } from '../../portfolio/data/portfolio'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/portfolio/ProjectCard.md?raw'

const wedding = galleries.find((g) => g.genre === 'wedding')
const family = galleries.find((g) => g.genre === 'family')

export default {
  title: 'Portfolio/ProjectCard',
  component: ProjectCard,
  parameters: specDocs(spec),
  args: { g: wedding, eager: true },
  argTypes: { g: { control: false } },
  decorators: [(Story) => <div className="w-[320px] max-w-full"><Story /></div>],
}

export const Default = { name: 'Default (hover and move across the cover to scrub)' }

export const Family = { name: 'Another genre', args: { g: family } }

export const SinglePhoto = {
  name: 'Single preview (nothing to scrub)',
  args: { g: { ...wedding, previews: wedding.previews.slice(0, 1) } },
}

export const InGrid = {
  name: 'In a grid',
  parameters: { layout: 'fullscreen' },
  decorators: [
    (Story, { args }) => (
      <div className="grid grid-cols-1 gap-x-4 gap-y-8 p-4 min-[480px]:grid-cols-2 md:p-8 lg:grid-cols-3 lg:gap-x-6 lg:gap-y-10">
        {galleries.slice(0, 6).map((g) => (
          <ProjectCard key={g.slug} g={g} eager={args.eager} />
        ))}
      </div>
    ),
  ],
}

export const Phone = { name: 'Phone (tap opens, no scrub)', globals: { viewport: { value: 'phone' } } }
