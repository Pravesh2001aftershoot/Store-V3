// Print labs with a ready-made price sheet. A catalog can sell a lab's products (data/storeConfig.js
// `fulfilment`): either fulfilled by the lab (it prints, packs and ships every order; the photographer
// only sets a markup) or self-fulfilled with the lab's products and costs as the starting point.
//
// A lab offers some of the store's delivered products (catalog.js), at its own cost per size and per
// add-on choice. In this prototype each lab's costs are its `rate` of the delivered retail price,
// rounded to the cent; a real lab sends its own price sheet. Digital products are never a lab's: files
// are delivered by the gallery, so a lab catalog keeps them at the photographer's own prices.

export const LABS = [
  {
    id: 'whcc',
    name: 'WHCC',
    tagline: 'Pro lab · wall art, albums, prints and gifts',
    turnaround: 'Ships in 3–5 business days',
    rate: 0.4,
    products: ['framed-print', 'canvas', 'metal', 'triptych', 'heirloom-album', 'layflat-book', 'fine-art-print', 'acrylic-block', 'desk-frame'],
  },
  {
    id: 'nphotos',
    name: 'N-Photos',
    tagline: 'Pro lab · canvas, metal, prints and books',
    turnaround: 'Ships in 2–4 business days',
    rate: 0.36,
    products: ['canvas', 'metal', 'fine-art-print', 'layflat-book', 'acrylic-block', 'desk-frame'],
  },
]

export const labById = Object.fromEntries(LABS.map((l) => [l.id, l]))

/** Markup range, as a fraction of the lab's cost (1 = 100%: the client pays twice the lab's cost). */
export const MARKUP = { min: 0, max: 5, step: 0.05, default: 1 }

/**
 * Markup range for a self-fulfilled catalog with no lab, as a fraction of the store's suggested prices
 * (0.2 = 20%: an $80 size sells for $96).
 */
export const RETAIL_MARKUP = { min: 0, max: 2, step: 0.05, default: 0 }

/** A suggested price (or add-on delta) at a markup: whole dollars. */
export const retailMarked = (price, markup) => (price ? Math.round(price * (1 + markup)) : 0)

/** The lab's cost for a delivered price (a size price or an add-on's delta). */
export const labCost = (lab, retail) => Math.round(retail * lab.rate * 100) / 100

/** What the client pays for a lab cost at a markup: whole dollars, never below the cost. */
export const marked = (cost, markup) => (cost ? Math.max(Math.ceil(cost), Math.round(cost * (1 + markup))) : 0)

/** "100%" for a markup fraction. */
export const markupLabel = (m) => `${Math.round(m * 100)}%`

/** A catalog's fulfilment in a few words: "Fulfilled by WHCC", "Self-fulfilled · WHCC sheet" or "Self-fulfilled". */
export const fulfilmentLabel = (f) => {
  const lab = labById[f?.lab]
  if (f?.by === 'lab' && lab) return `Fulfilled by ${lab.name}`
  return lab ? `Self-fulfilled · ${lab.name} sheet` : 'Self-fulfilled'
}
