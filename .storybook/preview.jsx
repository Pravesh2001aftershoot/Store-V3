import { MemoryRouter } from 'react-router-dom'
import '@fontsource-variable/geist'
import '../src/index.css'
import '../src/data/storeConfig' // same catalog setup as src/main.jsx
import { StoreProvider } from '../src/state/store'

/** The breakpoints every screen is checked at (CLAUDE.md): phone 390, tablet 820, desktop 1440. */
const viewports = {
  phone: { name: 'Phone · 390', styles: { width: '390px', height: '844px' }, type: 'mobile' },
  tablet: { name: 'Tablet · 820', styles: { width: '820px', height: '1180px' }, type: 'tablet' },
  desktop: { name: 'Desktop · 1440', styles: { width: '1440px', height: '900px' }, type: 'desktop' },
}

/** @type { import('@storybook/react-vite').Preview } */
export default {
  decorators: [
    // Components that link or read the cart get the same providers as the app.
    (Story) => (
      <MemoryRouter>
        <StoreProvider>
          <Story />
        </StoreProvider>
      </MemoryRouter>
    ),
  ],
  parameters: {
    layout: 'padded',
    controls: { expanded: true, sort: 'requiredFirst' },
    backgrounds: {
      options: {
        'surface-0': { name: 'surface-0 (page)', value: '#fafafa' },
        'surface-1': { name: 'surface-1 (card)', value: '#ffffff' },
        'surface-2': { name: 'surface-2 (muted)', value: '#f6f6f6' },
        'type-0': { name: 'type-0 (dark)', value: '#181818' },
      },
    },
    viewport: { options: viewports },
    options: {
      storySort: { order: ['Foundations', ['Colours', 'Typography', 'Radius', 'Elevation', 'Motion', 'Iconography', 'Button', 'IconButton', 'Badge', 'CountBadge', 'Tag', 'Chip', 'Tabs', 'Field', 'Select', 'Menu', 'Checkbox', 'Radio', 'Switch', 'Accordion', 'Eyebrow', 'Spinner'], 'Primitives', 'Store', 'Gallery', 'Gallery editor', 'Gallery templates', 'Portfolio'] },
    },
  },
  initialGlobals: { backgrounds: { value: 'surface-0' } },
  tags: ['autodocs'],
}
