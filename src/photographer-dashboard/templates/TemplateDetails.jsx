import { Heart, PencilSimple, ShoppingCart } from '@phosphor-icons/react'
import { Button, Dialog, IconButton, Badge } from '../../components/ui'
import { KINDS, dataOf } from '../../data/galleryTemplates'
import TemplateThumb from './TemplateThumb'
import { summarise } from './summary'

/**
 * A prebuilt or premium template's details: a larger preview, what it's made of (the four parts, its colours and its font),
 * ♥ to favourite, and either Customise a copy (it makes a custom template from it and opens the editor) or, for a premium
 * one not bought yet, Buy. Premium templates are bought here (the prototype takes no payment).
 */
export default function TemplateDetails({ template: t, owned, favourite, onFavourite, onClose, onBuy, onCustomise }) {
  const sum = t ? summarise(dataOf(t)) : null
  return (
    <Dialog
      open={!!t}
      onOpenChange={(o) => !o && onClose()}
      title={t?.name ?? ''}
      description={t ? `${KINDS[t.kind]} template` : undefined}
      footer={
        t && (
          <>
            {owned ? (
              <Button size="md" icon={PencilSimple} onClick={onCustomise}>Customise a copy</Button>
            ) : (
              <>
                <Button variant="secondary" size="md" icon={PencilSimple} onClick={onCustomise}>Customise a copy</Button>
                <Button size="md" icon={ShoppingCart} onClick={onBuy}>Buy · ${t.price}</Button>
              </>
            )}
          </>
        )
      }
      footerStart={t && <IconButton size="md" label={favourite ? 'Remove from favourites' : 'Add to favourites'} aria-pressed={favourite} onClick={onFavourite}><Heart size={20} weight={favourite ? 'fill' : 'regular'} /></IconButton>}
    >
      {t && (
        <div className="flex gap-5 max-sm:flex-col">
          <TemplateThumb data={dataOf(t)} className="w-[180px] shrink-0 max-sm:w-full max-sm:max-w-[220px]" />
          <div className="min-w-0 flex-1">
            <p className="text-14-r-p text-type-2">{t.description}</p>
            {t.tags?.length > 0 && <div className="mt-3 flex flex-wrap gap-1.5">{t.tags.map((g) => <Badge key={g} tone="muted" size="md">{g}</Badge>)}</div>}
            <dl className="mt-4 space-y-2">
              {sum.parts.map((p) => (
                <div key={p.id} className="flex items-baseline justify-between gap-3 text-13-r">
                  <dt className="text-type-2">{p.title}</dt>
                  <dd className="min-w-0 truncate text-type-0">{p.value}</dd>
                </div>
              ))}
              <div className="flex items-center justify-between gap-3 text-13-r">
                <dt className="text-type-2">Colour</dt>
                <dd className="flex items-center gap-1.5">
                  {sum.colours.map((c) => <span key={c.label} title={c.label} className="h-4 w-4 rounded-full ring-1 ring-border" style={{ background: c.bg }} />)}
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-3 text-13-r">
                <dt className="text-type-2">Font</dt>
                <dd className="text-type-0">{sum.font}</dd>
              </div>
            </dl>
            {!owned && <p className="mt-4 text-12-r text-type-3">Buy it once to use it on any gallery. You can still customise a copy first.</p>}
          </div>
        </div>
      )}
    </Dialog>
  )
}
