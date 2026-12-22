import { MemoryRouter } from 'react-router-dom'
import '@fontsource-variable/geist'
import '../src/index.css'
import '../src/data/storeConfig' // same catalog setup as src/main.jsx
import { StoreProvider } from '../src/state/store'
import { THEME_ARG_TYPES, withTheme } from './theme'

/** The breakpoints every screen is checked at (CLAUDE.md): phone 390, tablet 820, desktop 1440. */
const viewports = {
  phone: { name: 'Phone · 390', styles: { width: '390px', height: '844px' }, type: 'mobile' },
  tablet: { name: 'Tablet · 820', styles: { width: '820px', height: '1180px' }, type: 'tablet' },
  desktop: { name: 'Desktop · 1440', styles: { width: '1440px', height: '900px' }, type: 'desktop' },
}

/** @type { import('@storybook/react-vite').Preview } */
export default {
  decorators: [
    // The Theme control (light / dark): see ./theme.jsx. Listed first, so it wraps the story inside the providers.
    withTheme,
    // Components that link or read the cart get the same providers as the app.
    (Story) => (
      <MemoryRouter>
        <StoreProvider>
          <Story />
        </StoreProvider>
      </MemoryRouter>
    ),
  ],
  args: { theme: 'light' },
  argTypes: THEME_ARG_TYPES,
  parameters: {
    layout: 'padded',
    controls: { expanded: true, sort: 'requiredFirst' },
    backgrounds: {
      options: {
        // Token values, so the canvas follows the Theme control.
        'surface-0': { name: 'surface-0 (page)', value: 'var(--surface-0)' },
        'surface-1': { name: 'surface-1 (card)', value: 'var(--surface-1)' },
        'surface-2': { name: 'surface-2 (muted)', value: 'var(--surface-2)' },
        'static-black': { name: 'static-black (dark panel)', value: 'var(--static-black)' },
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
