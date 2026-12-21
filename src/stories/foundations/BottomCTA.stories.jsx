import { BottomCTA, Button } from '../../components/ui'

// Phones only (< 640px): a screen's primary action(s) in a bar fixed to the bottom of the screen.
// Renders nothing from 640px up, so these stories use the phone viewport. Two actions stack full width,
// primary on top (write them secondary first). Tokens: --ui--surface-bottom-cta (→ surface-1-95),
// --ui--border-bottom-cta (→ edge-4). While it shows, its height is on <html> as --bottom-cta-h.
// `portal` renders the bar into <body> (for pages with animated wrappers). Used by the dashboard's pages,
// the client gallery's SampleBanner and the store's phone screens (Product, Package, Cart, Checkout, Payment).

const Page = ({ children }) => (
  <div className="min-h-[900px] bg-background p-4">
    <p className="text-14-r text-type-2">Page content scrolls behind the bar; a spacer keeps the last row clear of it.</p>
    {children}
  </div>
)

export default {
  title: 'Foundations/BottomCTA',
  component: BottomCTA,
  parameters: { layout: 'fullscreen' },
  globals: { viewport: { value: 'phone' } },
}

export const One = {
  name: 'One action',
  render: () => <Page><BottomCTA><Button size="2xl">Create gallery</Button></BottomCTA></Page>,
}

export const Two = {
  name: 'Two actions (primary on top)',
  render: () => (
    <Page>
      <BottomCTA>
        <Button variant="outline" size="2xl">Explore other features</Button>
        <Button size="2xl">Create your own</Button>
      </BottomCTA>
    </Page>
  ),
}

export const Portal = {
  name: 'Portalled to <body> (store pages)',
  render: () => <Page><BottomCTA portal><Button size="2xl">Add to cart</Button></BottomCTA></Page>,
}
