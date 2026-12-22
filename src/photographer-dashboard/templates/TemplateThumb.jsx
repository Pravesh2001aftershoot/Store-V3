import { cn } from '../../lib/utils'
import { photos } from '../../data/gallery'
import { SURFACES as COVER_SURFACES } from '../../gallery/templates/cover/config'
import { SURFACES as FOOTER_SURFACES } from '../../gallery/templates/footer/config'
import { font } from '../../gallery/templates/set-header/config'
import { COLUMNS_FOR } from './summary'

const img = (i) => photos[i % photos.length]
const Photo = ({ i, className }) => <img src={img(i).thumb ?? img(i).src} alt="" draggable={false} className={cn('h-full w-full object-cover', className)} />

/** The cover as a few boxes: full bleed (photo with the title over it) or a composed one on its backdrop colour. */
function Cover({ cover }) {
  const { composition, surface, flip } = cover.layout
  const title = <span className="text-11-sb leading-none">Lexie &amp; Taylor</span>
  if (composition === 'overlay') {
    return (
      <div className="relative h-full">
        <Photo i={0} />
        <div className="absolute inset-0 flex items-end bg-gradient-to-t from-scrim-60 to-transparent p-2 text-static-white">{title}</div>
      </div>
    )
  }
  const s = COVER_SURFACES.find((x) => x.id === surface) ?? COVER_SURFACES[0]
  const sideBySide = composition === 'split' || composition === 'strip'
  return (
    <div className={cn('flex h-full gap-2 p-2', sideBySide ? (flip ? 'flex-row-reverse' : 'flex-row') : 'flex-col items-center justify-center')} style={{ background: s.bg, color: s.ink }}>
      {composition === 'triptych' ? (
        <div className="flex min-h-0 flex-1 gap-1">{[1, 2, 3].map((i) => <div key={i} className="aspect-square h-full"><Photo i={i} /></div>)}</div>
      ) : (
        <div className={cn('min-h-0 overflow-hidden', sideBySide ? 'order-2 w-1/2 self-stretch' : composition === 'banner' ? 'w-full flex-1' : composition === 'corner' ? 'aspect-[2/3] h-1/2 self-end' : 'aspect-[2/3] h-3/4')}><Photo i={1} /></div>
      )}
      <div className={cn('shrink-0', sideBySide && 'order-1 flex flex-1 items-center', composition === 'corner' && 'self-start')}>{title}</div>
    </div>
  )
}

/**
 * A template drawn as a small page: the cover on its backdrop, a collection heading in the template's font, the grid (columns,
 * gaps and corners as set) and the footer on its own background. `data` is a template's four parts (`dataOf` in
 * data/galleryTemplates.js). Not interactive: put it inside a `TemplateCard`.
 */
export default function TemplateThumb({ data, className }) {
  const { cover, grid, sections, footer } = data
  const f = font(sections.type.font)
  const foot = FOOTER_SURFACES.find((x) => x.id === footer.layout.surface) ?? FOOTER_SURFACES[0]
  const cols = COLUMNS_FOR[grid.size] ?? 3
  const gap = { none: 0, thin: 2, airy: 5 }[grid.spacing] ?? 2
  const centred = sections.layout.align === 'center'
  return (
    <div className={cn('flex aspect-[3/4] flex-col overflow-hidden rounded-[10px] bg-surface-1', className)} aria-hidden>
      <div className="h-[34%] shrink-0"><Cover cover={cover} /></div>
      <p
        className={cn('shrink-0 truncate px-2 pb-1 pt-2 text-11-sb leading-none text-type-0', centred && 'text-center')}
        style={{ fontFamily: f.family, fontWeight: sections.type.weight, textTransform: sections.type.case === 'uppercase' ? 'uppercase' : undefined }}
      >
        Ceremony
      </p>
      <div className="grid min-h-0 flex-1 px-2" style={{ gridTemplateColumns: `repeat(${cols}, 1fr)`, gridAutoRows: '1fr', gap }}>
        {Array.from({ length: cols * 2 }, (_, i) => (
          <div key={i} className={cn('min-h-0 overflow-hidden', grid.corners === 'rounded' && 'rounded-[3px]')}><Photo i={i + 2} /></div>
        ))}
      </div>
      <div className="mt-2 flex h-[14%] shrink-0 items-center gap-1.5 px-2" style={{ background: foot.bg, color: foot.dark ? 'var(--surface-1)' : 'var(--type-0)' }}>
        <span className="h-1 w-5 rounded-full bg-current opacity-60" />
        <span className="h-1 w-8 rounded-full bg-current opacity-25" />
        <span className="ml-auto h-1 w-3 rounded-full bg-current opacity-25" />
      </div>
    </div>
  )
}
