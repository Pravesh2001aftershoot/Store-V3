import PortfolioHeader from '../../portfolio/components/PortfolioHeader'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/portfolio/PortfolioHeader.md?raw'

// Same props PortfolioPage passes.
const LINKS = [
  { href: '#work', label: 'Work' },
  { href: '#about', label: 'About' },
  { href: '#contact', label: 'Contact' },
]

export default {
  title: 'Portfolio/PortfolioHeader',
  component: PortfolioHeader,
  parameters: { ...specDocs(spec), layout: 'fullscreen' },
  args: { back: { to: '/gallery', label: 'Gallery' }, links: LINKS },
}

export const Default = { name: 'Desktop (section links)', globals: { viewport: { value: 'desktop' } } }

export const BackToPortfolio = {
  name: 'Back to portfolio (project page)',
  args: { back: { to: '/portfolio', label: 'Portfolio' }, links: [] },
}

export const Tablet = { name: 'Tablet', globals: { viewport: { value: 'tablet' } } }

export const Phone = { name: 'Phone (caret only, no links)', globals: { viewport: { value: 'phone' } } }

export const Sticky = {
  name: 'Sticky over the page (scroll)',
  render: (args) => (
    <div className="bg-surface-0">
      <PortfolioHeader {...args} />
      <div className="mx-auto max-w-[1800px] space-y-4 px-4 py-10 md:px-8">
        {Array.from({ length: 12 }, (_, i) => (
          <div key={i} className="h-40 rounded-lg bg-surface-2" />
        ))}
      </div>
    </div>
  ),
}
