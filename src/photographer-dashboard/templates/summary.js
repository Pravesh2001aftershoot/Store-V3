import { ALL_TEMPLATES as COVERS, SURFACES as COVER_SURFACES } from '../../gallery/templates/cover/config'
import { SURFACES as FOOTER_SURFACES, TEMPLATES as FOOTERS } from '../../gallery/templates/footer/config'
import { TEMPLATES as HEADINGS, font } from '../../gallery/templates/set-header/config'
import { ORIENTATION, SIZE, SPACING } from '../../gallery/lib/settings'

/** Photos per row (desktop) for each grid size, for the thumbnail. */
export const COLUMNS_FOR = { small: 4, medium: 3, large: 2 }

const named = (list, id) => list.find((t) => (t.id ?? t.template) === id)?.name ?? 'Custom'
const label = (list, id) => list.find((o) => o.id === id)?.label

/**
 * What a template is made of, for its details and cards: each part's name and the colours and fonts it sets.
 * `data` is a template's four parts (`dataOf` in data/galleryTemplates.js).
 */
export function summarise({ cover, grid, sections, footer }) {
  const surface = COVER_SURFACES.find((s) => s.id === cover.layout.surface)
  const foot = FOOTER_SURFACES.find((s) => s.id === footer.layout.surface)
  const overlay = cover.layout.composition === 'overlay'
  return {
    parts: [
      { id: 'cover', title: 'Cover', value: named(COVERS, COVERS.find((t) => t.layout.composition === cover.layout.composition)?.id) },
      { id: 'grid', title: 'Grid', value: `${label(ORIENTATION, grid.orientation)} · ${label(SIZE, grid.size)} · ${label(SPACING, grid.spacing)}` },
      { id: 'headings', title: 'Collection headings', value: named(HEADINGS, sections.layout.template) },
      { id: 'footer', title: 'Footer', value: named(FOOTERS, footer.layout.template) },
    ],
    colours: [
      ...(overlay ? [] : [{ label: `Cover · ${surface?.label ?? 'Gallery background'}`, bg: surface?.bg ?? 'var(--surface-0)' }]),
      { label: `Footer · ${foot?.label ?? 'Gallery background'}`, bg: foot?.bg ?? 'var(--surface-1)' },
    ],
    font: font(sections.type.font).label,
  }
}
