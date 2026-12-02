import Hero from '../../portfolio/components/Hero'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/portfolio/Hero.md?raw'

// Hero takes no props: greeting, profile, buttons and facts come from usePortfolio() (src/portfolio/data/portfolio.js).
export default {
  title: 'Portfolio/Hero',
  component: Hero,
  parameters: { ...specDocs(spec), layout: 'fullscreen' },
  decorators: [(Story) => <div className="bg-surface-0 pb-10"><Story /></div>],
}

export const Desktop = { name: 'Desktop (portrait beside the text)', globals: { viewport: { value: 'desktop' } } }
export const Tablet = { name: 'Tablet (portrait below, 4:3)', globals: { viewport: { value: 'tablet' } } }
export const Phone = { name: 'Phone (stacked, two-column facts)', globals: { viewport: { value: 'phone' } } }
