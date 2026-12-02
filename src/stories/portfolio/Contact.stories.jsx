import Contact from '../../portfolio/components/Contact'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/portfolio/Contact.md?raw'

export default {
  title: 'Portfolio/Contact',
  component: Contact,
  parameters: { ...specDocs(spec), layout: 'fullscreen' },
  args: { workHref: '#work' },
  decorators: [(Story) => <div className="bg-surface-0 pt-px"><Story /></div>],
}

export const Default = { name: 'Portfolio page (Browse galleries scrolls to #work)' }

export const ProjectPage = { name: 'Project page (Browse galleries links to /portfolio#work)', args: { workHref: '/portfolio#work' } }

export const Tablet = { name: 'Tablet (details below)', globals: { viewport: { value: 'tablet' } } }

export const Phone = { name: 'Phone (full-width buttons)', globals: { viewport: { value: 'phone' } } }
