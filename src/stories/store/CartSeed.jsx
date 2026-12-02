import { useLayoutEffect, useState } from 'react'
import { useStore } from '../../state/store'

/**
 * Puts a known cart in the story's StoreProvider through its own actions, then renders the story.
 * Clears whatever an earlier story left in localStorage first, so every story starts the same.
 */
export function CartSeed({ lines = [], promo = null, shipping = 'standard', drawer = false, children }) {
  const store = useStore()
  const [ready, setReady] = useState(false)
  useLayoutEffect(() => {
    store.lines.forEach((l) => store.dispatch({ type: 'remove', id: l.id }))
    lines.forEach((line) => store.dispatch({ type: 'add', line: structuredClone(line) }))
    store.dispatch({ type: 'promo', value: promo })
    store.dispatch({ type: 'shipping', value: shipping })
    store.setDrawer(drawer)
    setReady(true)
    // Seed once per mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return ready ? children : null
}

/** Story decorator: `decorators: [withCart({ lines, promo, shipping, drawer })]`. */
export const withCart = (opts) => (Story) => (
  <CartSeed {...opts}>
    <Story />
  </CartSeed>
)
