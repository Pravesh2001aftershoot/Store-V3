import { useEffect } from 'react'
import { Routes, Route, useNavigate } from 'react-router-dom'
import Layout from '../../components/Layout'
import ProductCard from '../../components/ProductCard'
import { withCart } from './CartSeed'
import { CARTS, products } from './fixtures'
import { specDocs } from '../../../.storybook/specDocs'
import spec from '../../../design-system/components/store/Layout.md?raw'

/** Stand-in routed page: the shop grid, tall enough to scroll. */
function Page() {
  return (
    <div className="mx-auto max-w-[1360px] px-4 pb-20 pt-8 md:px-8">
      <h1 className="mb-8 text-36-sb">Shop all</h1>
      <div className="grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4">
        {products.map((p) => <ProductCard key={p.id} product={p} />)}
      </div>
    </div>
  )
}

/** Opens the store at `path`, and optionally scrolls once the page has settled. */
function Store({ path = '/store', scroll = 0 }) {
  const nav = useNavigate()
  useEffect(() => { nav(path, { replace: true }) }, [nav, path])
  useEffect(() => {
    if (!scroll) return
    const t = setTimeout(() => window.scrollTo({ top: scroll, behavior: 'instant' }), 700)
    return () => clearTimeout(t)
  }, [scroll])
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="*" element={<Page />} />
      </Route>
    </Routes>
  )
}

export default {
  title: 'Store/Layout',
  component: Layout,
  parameters: { ...specDocs(spec), layout: 'fullscreen', docs: { ...specDocs(spec).docs, story: { inline: false, height: '720px' } } },
  render: (args) => <Store {...args} />,
  argTypes: {
    path: { control: 'select', options: ['/store', '/shop', '/shop/wall-art', '/shop/albums', '/packages'], description: 'Story only: the route the store opens at' },
    scroll: { control: { type: 'number', min: 0, step: 20 }, description: 'Story only: scrolls the page after it loads' },
  },
  args: { path: '/store', scroll: 0 },
  decorators: [withCart({ lines: CARTS.mixed })],
}

export const TopOfPage = { name: 'Top of page' }
export const Selected = { name: 'Current link (Shop all)', args: { path: '/shop' } }
export const SelectedCategory = { name: 'Current link (a category)', args: { path: '/shop/wall-art' } }
export const Scrolled = { name: 'Scrolled (border shows)', args: { path: '/shop', scroll: 120 } }
export const EmptyCart = { name: 'Empty cart (badge 0)', decorators: [withCart({ lines: [] })] }
export const CartOpen = { name: 'Cart open', decorators: [withCart({ lines: CARTS.mixed, drawer: true })] }
export const Tablet = { name: 'Tablet (menu button, Back to gallery)', globals: { viewport: { value: 'tablet' } } }
export const Phone = { globals: { viewport: { value: 'phone' } } }
export const PhoneMenu = {
  name: 'Phone menu open',
  globals: { viewport: { value: 'phone' } },
  play: async ({ canvasElement }) => {
    await new Promise((r) => setTimeout(r, 400))
    canvasElement.ownerDocument.querySelector('button[aria-label="Menu"]')?.click()
  },
}
