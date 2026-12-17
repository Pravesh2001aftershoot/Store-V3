import { galleries as work } from '../portfolio/data/portfolio'

// Built-in sample galleries, one per genre, for the dashboard welcome's samples. They're read-only
// and live outside the gallery registry (`store-v3:galleries`), so they never show in the photographer's
// Galleries list and can't be edited or deleted. `getGallery(id)` and `useGalleryData(id)` resolve them,
// so `/g/<id>` renders them like any gallery; per-gallery settings (cover, grid, favourites…) are saved
// under `galleryKey(id, name)` as usual.
//
// Photos are the portfolio's own (src/portfolio/assets/work/<genre>/): PHOTOS of the genre in file order,
// after the first `skip` portfolio galleries (the first wedding one is Lexie & Taylor, the original
// sample), split into the gallery's collections in that order.

const PHOTOS = 36
// Portfolio exports are 1000px on the long edge; originals are simulated at 3× for print-quality checks.
const ORIGINAL_SCALE = 3

// Each genre has its own look, so "Use this as a template" (the sample banner) gives a new gallery
// something to start from: `cover` and `footer` are template ids (gallery/templates/cover|footer/config.js),
// `grid` overrides the grid defaults (gallery/lib/settings.js). Saved the first time the sample opens
// (gallery/lib/sampleDesign.js), unless something is saved already.
const DESIGNS = {
  wedding: { cover: 'full-bleed', grid: { spacing: 'thin', orientation: 'vertical', size: 'medium' }, footer: 'statement' },
  couple: { cover: 'split', grid: { spacing: 'airy', orientation: 'vertical', size: 'large', corners: 'rounded' }, footer: 'talk' },
  family: { cover: 'framed', grid: { spacing: 'thin', orientation: 'horizontal', size: 'medium', corners: 'rounded' }, footer: 'simple' },
  portraits: { cover: 'stacked', grid: { spacing: 'none', orientation: 'vertical', size: 'small' }, footer: 'wordmark' },
}

const DEFS = [
  { genre: 'wedding', label: 'Wedding', kind: 'wedding', skip: 1, client: 'Camila & Andrés', title: 'Camila & Andrés — Wedding', collections: ['Getting ready', 'Ceremony', 'Portraits', 'Celebration'] },
  { genre: 'couple', label: 'Couple', kind: 'couple', client: 'Maya & Jon', title: 'Maya & Jon — Couple session', collections: ['Golden hour', 'Portraits', 'Candids'] },
  { genre: 'family', label: 'Family', kind: 'family', client: 'The Alvarez Family', title: 'The Alvarez Family', collections: ['Together', 'Little ones', 'Candids'] },
  { genre: 'portraits', label: 'Portraits', kind: 'portrait', client: 'Dani', title: 'Dani — Personal brand', collections: ['Studio', 'Outdoors', 'Details'] },
]

const build = (def) => {
  const id = `sample-${def.genre}`
  const list = work.filter((g) => g.genre === def.genre).slice(def.skip ?? 0).flatMap((g) => g.photos).slice(0, PHOTOS)
  if (!list.length) return null
  const photos = list.map((p, i) => {
    const name = p.id.split('/').pop()
    return {
      id: `${id}/${name}`,
      name,
      src: p.src,
      thumb: p.src,
      w: p.w,
      h: p.h,
      ow: p.w * ORIGINAL_SCALE,
      oh: p.h * ORIGINAL_SCALE,
      collection: def.collections[Math.floor((i * def.collections.length) / list.length)],
    }
  })
  return {
    meta: {
      id,
      title: def.title,
      client: def.client,
      date: 'October 2026',
      collections: def.collections,
      catalogId: 'default',
      sample: true,
      genre: def.genre,
      // The sample banner's word: "A sample <kind> gallery, as your clients see it".
      kind: def.kind,
      builtIn: true,
      created: Date.UTC(2026, 9, 1),
      status: 'published',
      publishedAt: null,
    },
    label: def.label,
    design: DESIGNS[def.genre],
    photos,
    // The gallery cover is wide: the first landscape photo. The welcome card is 4:5: the first portrait one.
    cover: photos.find((p) => p.w > p.h) ?? photos[0],
    card: photos.find((p) => p.h > p.w) ?? photos[0],
  }
}

/** `[{ meta, label, design, photos, cover, card }]`, in the order above (genres without photos are left out). */
export const SAMPLE_GALLERIES = DEFS.map(build).filter(Boolean)
export const sampleGalleryById = Object.fromEntries(SAMPLE_GALLERIES.map((s) => [s.meta.id, s]))
