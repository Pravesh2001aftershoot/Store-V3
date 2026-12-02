import { useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import WorkGrid from '../../portfolio/components/WorkGrid'
import PortfolioHeader from '../../portfolio/components/PortfolioHeader'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/portfolio/WorkGrid.md?raw'

/**
 * WorkGrid reads genre, sort, view and q from the URL. The global decorator already provides a
 * MemoryRouter (and routers can't nest), so this sets the search params on it before rendering.
 * Search, sort and the grid/list toggle are hidden in the UI (SHOW_CONTROLS = false), so those
 * states are only reachable through the URL.
 */
function WithParams({ search, children }) {
  const navigate = useNavigate()
  const location = useLocation()
  useEffect(() => {
    navigate({ search }, { replace: true })
  }, [navigate, search])
  return location.search === search ? children : null
}
const withParams = (search) => (Story) => (
  <WithParams search={search}>
    <Story />
  </WithParams>
)

export default {
  title: 'Portfolio/WorkGrid',
  component: WorkGrid,
  parameters: { ...specDocs(spec), layout: 'fullscreen' },
  decorators: [(Story) => <div className="min-h-screen bg-surface-0"><Story /></div>],
}

export const Default = { name: 'Grid, all genres' }

export const Genre = { name: 'Genre tab chosen (Couples)', decorators: [withParams('?genre=couple')] }

export const ListView = { name: 'List view (URL only)', decorators: [withParams('?view=list')] }

export const MostPhotos = { name: 'Sorted by most photos, no year groups (URL only)', decorators: [withParams('?sort=largest')] }

export const NoResults = { name: 'Search with no results (URL only)', decorators: [withParams('?q=antarctica')] }

export const StickyToolbar = {
  name: 'Sticky toolbar under the header (scroll)',
  render: () => (
    <>
      <PortfolioHeader back={{ to: '/gallery', label: 'Gallery' }} links={[{ href: '#work', label: 'Work' }, { href: '#about', label: 'About' }, { href: '#contact', label: 'Contact' }]} />
      <WorkGrid />
    </>
  ),
}

export const Tablet = { name: 'Tablet (two columns)', globals: { viewport: { value: 'tablet' } } }

export const Phone = { name: 'Phone (one column, scrolling tabs)', globals: { viewport: { value: 'phone' } } }

export const PhoneList = { name: 'Phone list view (URL only)', decorators: [withParams('?view=list')], globals: { viewport: { value: 'phone' } } }
