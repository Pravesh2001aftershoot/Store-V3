import { createContext, useContext, useEffect, useMemo, useReducer, useState } from 'react'
import { lineSubtotal, lineCompareAt, lineItemCount, needsShipping, splitLine, sameEntry, MAX_LINE_QTY } from '../lib/pricing'
import { uid } from '../lib/utils'
import { packageById, productById } from '../data/catalog'
import { campaignStore, couponOff, findCoupon } from '../data/campaigns'

const StoreCtx = createContext(null)
const KEY = 'lumen-store-v3'

// A line can outlive what it points at (the photographer deleted their own product or package).
const resolves = (l) =>
  l?.kind === 'package'
    ? !!packageById[l.packageId] && Array.isArray(l.slots) && l.slots.every((s) => productById[s.productId])
    : !!productById[l?.productId]

const load = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY))
    if (!saved) return undefined
    // Older carts kept several photos on one print line: split them into one line per image.
    const lines = Array.isArray(saved.lines) ? saved.lines.filter(resolves).flatMap((l) => splitLine(l).map((x, i) => (i ? { ...x, id: uid() } : x))) : []
    return { ...saved, lines }
  } catch {
    return undefined
  }
}

const initial = { lines: [], checkout: {}, shipping: 'standard', promo: null }

/** Adds lines: a per-photo line becomes one line per image, and an image already in the cart (same product and choices) gets more copies instead. A file already in the cart isn't added twice. */
function addLines(lines, incoming) {
  const out = [...lines]
  for (const line of incoming.flatMap(splitLine)) {
    const i = out.findIndex((l) => sameEntry(l, line))
    if (i < 0) {
      out.push({ ...line, id: uid() })
      continue
    }
    if (productById[line.productId].digital) continue
    const have = out[i]
    out[i] = { ...have, photos: [...have.photos, ...line.photos].slice(0, MAX_LINE_QTY) }
  }
  return out
}

/** Replaces one line with several (split per image). The first keeps the original id and position, the rest follow it. */
function replaceLine(state, id, incoming) {
  const i = state.lines.findIndex((l) => l.id === id)
  const parts = incoming.flatMap(splitLine)
  if (i < 0 || !parts.length) return state
  const [first, ...rest] = parts
  const lines = [...state.lines]
  lines.splice(i, 1, { ...first, id }, ...rest.map((l) => ({ ...l, id: uid() })))
  return { ...state, lines }
}

function reducer(state, action) {
  switch (action.type) {
    case 'add':
      return { ...state, lines: addLines(state.lines, [action.line]) }
    case 'update':
      return replaceLine(state, action.id, [action.line])
    case 'replace':
      // one line → several (e.g. a photo switched to another variant became its own item)
      return replaceLine(state, action.id, action.lines)
    case 'qty': {
      // A per-image line's quantity: its photo entry repeated `qty` times.
      const qty = Math.max(1, Math.min(MAX_LINE_QTY, Math.round(action.qty) || 1))
      return { ...state, lines: state.lines.map((l) => (l.id === action.id && l.photos?.length ? { ...l, photos: Array.from({ length: qty }, () => ({ ...l.photos[0] })) } : l)) }
    }
    case 'remove':
      return { ...state, lines: state.lines.filter((l) => l.id !== action.id) }
    case 'duplicate': {
      const i = state.lines.findIndex((l) => l.id === action.id)
      const lines = [...state.lines]
      lines.splice(i + 1, 0, { ...structuredClone(state.lines[i]), id: uid() })
      return { ...state, lines }
    }
    case 'checkout':
      return { ...state, checkout: { ...state.checkout, ...action.data } }
    case 'shipping':
      return { ...state, shipping: action.value }
    case 'promo':
      return { ...state, promo: action.value }
    default:
      return state
  }
}

export const SHIPPING = [
  { id: 'standard', label: 'Standard', eta: '7–10 business days', price: 12 },
  { id: 'express', label: 'Express', eta: '3–5 business days', price: 28 },
  { id: 'pickup', label: 'Studio pickup', eta: 'Ready in 7 days', price: 0 },
]


export function StoreProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initial, (i) => ({ ...i, ...load() }))
  const [drawer, setDrawer] = useState(false)
  const [campaigns] = campaignStore.use() // a code works while its campaign is live

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(state))
  }, [state])

  const value = useMemo(() => {
    const subtotal = state.lines.reduce((s, l) => s + lineSubtotal(l), 0)
    const savings = state.lines.reduce((s, l) => s + (lineCompareAt(l) ? lineCompareAt(l) - lineSubtotal(l) : 0), 0)
    const itemCount = state.lines.reduce((s, l) => s + lineItemCount(l), 0)
    const { off: promoOff, freeShip } = couponOff(state.promo ? findCoupon(state.promo, campaigns) : null, subtotal)
    // Digital downloads don't ship: a cart of only files has no shipping step or fee.
    const shipped = needsShipping(state.lines)
    const ship = shipped && !freeShip ? SHIPPING.find((s) => s.id === state.shipping).price : 0
    const tax = Math.round((subtotal - promoOff) * 0.0825 * 100) / 100
    return {
      ...state,
      dispatch,
      drawer,
      setDrawer,
      shipped,
      totals: { subtotal, savings, itemCount, promoOff, promoShip: freeShip && shipped, ship, tax, total: subtotal - promoOff + ship + tax },
    }
  }, [state, drawer, campaigns])

  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>
}

export const useStore = () => useContext(StoreCtx)
