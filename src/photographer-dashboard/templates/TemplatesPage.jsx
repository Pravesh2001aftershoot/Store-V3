import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Copy, DotsThree, Heart, Layout, MagnifyingGlass, PencilSimple, Plus, ShoppingCart, Trash } from '@phosphor-icons/react'
import { Button, Chip, Dialog, Field, IconButton, Menu, Select, Tag, TemplateCard } from '../../components/ui'
import { plural } from '../../lib/utils'
import { useGalleries } from '../../data/galleries'
import { KINDS, LIMITS, dataOf, galleriesOnTemplate, useGalleryTemplates } from '../../data/galleryTemplates'
import { notify } from '../../gallery/lib/actions'
import { TextField } from '../../gallery/templates/cover/controls'
import { BottomCTA, Empty, PageHeader } from '../components/ui'
import { usePhone } from '../lib/hooks'
import RenameKitDialog from '../brand/RenameKitDialog'
import TemplateThumb from './TemplateThumb'
import TemplateDetails from './TemplateDetails'

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'favourites', label: 'Favourites' },
  { id: 'prebuilt', label: 'Prebuilt' },
  { id: 'premium', label: 'Premium' },
  { id: 'custom', label: 'My templates' },
]

/**
 * Templates home (`/dashboard/templates`): every gallery template as a card — the prebuilt ones, the premium ones
 * (a price tag until bought, then "Owned") and the photographer's own. ♥ marks a favourite; filters and a search by name
 * narrow the list. A prebuilt or premium card opens its details (customise a copy, buy); a custom one opens its editor,
 * and its ⋯ menu has Edit, Rename, Duplicate and Delete. New template makes a custom one from a starting point.
 * Templates are picked for a gallery in Design › Gallery info › Template.
 */
export default function TemplatesPage() {
  const tpl = useGalleryTemplates()
  const { galleries } = useGalleries()
  const navigate = useNavigate()
  const phone = usePhone()
  const [filter, setFilter] = useState('all')
  const [q, setQ] = useState('')
  const [creating, setCreating] = useState(false)
  const [renaming, setRenaming] = useState(null)
  const [details, setDetails] = useState(null)

  const shown = useMemo(() => {
    const t = q.trim().toLowerCase()
    return tpl.all.filter((x) => {
      if (filter === 'favourites' && !tpl.favourite.includes(x.id)) return false
      if (['prebuilt', 'premium', 'custom'].includes(filter) && x.kind !== filter) return false
      return !t || x.name.toLowerCase().includes(t) || x.tags?.some((g) => g.toLowerCase().includes(t))
    })
  }, [tpl.all, tpl.favourite, filter, q])

  const edit = (t) => navigate(`/dashboard/templates/${t.id}`)
  const open = (t) => (t.kind === 'custom' ? edit(t) : setDetails(t))
  const duplicate = (t) => { const c = tpl.create(`${t.name} copy`, t); notify(`${c.name} created`) }
  const remove = (t) => {
    const used = galleriesOnTemplate(t.id, galleries)
    const note = used ? `${plural(used, 'gallery', 'galleries')} set to it keep their current look.` : ''
    if (!window.confirm(`Delete “${t.name}”? ${note}`.trim())) return
    tpl.remove(t.id)
    notify(`${t.name} deleted`)
  }
  const buy = (t) => { tpl.purchase(t.id); notify(`${t.name} is yours. Pick it in Design › Gallery info.`) }
  const counts = (id) => tpl.all.filter((x) => (id === 'all' ? true : id === 'favourites' ? tpl.favourite.includes(x.id) : x.kind === id)).length

  return (
    <div className="mx-auto max-w-[1400px] px-4 pb-6 pt-6 sm:pb-24 md:px-8 md:pt-10">
      <PageHeader title="Templates" actions={!phone && <Button size="xl" icon={Plus} onClick={() => setCreating(true)}>New template</Button>} />
      <p className="mt-2 max-w-[560px] text-14-r-p text-type-2">A template is a whole look for a gallery: cover, grid, collection headings, footer, colour and fonts. Pick one when you set up a gallery, in Gallery info.</p>

      <div className="mt-8 flex flex-wrap items-center gap-3">
        <Field size="md" corner="pill" icon={MagnifyingGlass} type="search" value={q} onChange={(e) => setQ(e.target.value)} onClear={() => setQ('')} placeholder="Search templates" aria-label="Search templates" className="w-full max-w-[360px]" />
        <p className="ml-auto shrink-0 text-13-r text-type-3 tabular-nums">{plural(shown.length, 'template')}</p>
      </div>
      <div role="group" aria-label="Filter templates" className="no-scrollbar -mx-4 mt-4 flex gap-2 overflow-x-auto px-4 md:mx-0 md:px-0">
        {FILTERS.map((f) => <Chip key={f.id} size="md" selected={filter === f.id} count={counts(f.id)} onClick={() => setFilter(f.id)}>{f.label}</Chip>)}
      </div>

      {shown.length === 0 ? (
        <div className="mt-6">
          {filter === 'favourites' && !q ? (
            <Empty icon={Heart} title="No favourites yet" action={<Button variant="outline" size="md" onClick={() => setFilter('all')}>Browse all templates</Button>}>
              Tap the heart on a template to keep it close. Favourites come first when you pick a template for a gallery.
            </Empty>
          ) : filter === 'custom' && !q ? (
            <Empty icon={Layout} title="No templates of your own yet" action={<Button size="md" icon={Plus} onClick={() => setCreating(true)}>New template</Button>}>
              Start from a prebuilt one or from scratch, and shape the cover, grid, headings and footer.
            </Empty>
          ) : (
            <Empty icon={Layout} title="No templates match" action={<Button variant="outline" size="md" onClick={() => { setQ(''); setFilter('all') }}>Clear filters</Button>}>
              Search looks at a template’s name and its tags.
            </Empty>
          )}
        </div>
      ) : (
        <ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5">
          {shown.map((t) => {
            const owned = t.kind !== 'premium' || tpl.owned.includes(t.id)
            const fav = tpl.favourite.includes(t.id)
            const used = galleriesOnTemplate(t.id, galleries)
            return (
              <li key={t.id}>
                <div className="relative">
                  <TemplateCard name={t.name} onClick={() => open(t)} label={t.kind === 'custom' ? `Edit ${t.name}` : `${t.name} template details`}>
                    <TemplateThumb data={dataOf(t)} />
                  </TemplateCard>
                  <div className="absolute left-3 top-3 z-2 flex gap-1.5">
                    {t.kind === 'premium' && (owned ? <Tag size="md" tone="success">Owned</Tag> : <Tag size="md" tone="dark">${t.price}</Tag>)}
                  </div>
                  <IconButton
                    size="sm"
                    label={fav ? `Remove ${t.name} from favourites` : `Add ${t.name} to favourites`}
                    aria-pressed={fav}
                    onClick={() => tpl.toggleFavourite(t.id)}
                    className="absolute right-3 top-3 z-2"
                  >
                    <Heart size={16} weight={fav ? 'fill' : 'regular'} />
                  </IconButton>
                </div>
                <div className="mt-1 flex items-start gap-2">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-12-r text-type-2">{KINDS[t.kind]}{t.tags?.length ? ` · ${t.tags[0]}` : ''}</p>
                    <p className="mt-0.5 truncate text-12-r text-type-3">{used ? plural(used, 'gallery', 'galleries') : owned ? 'Not used yet' : 'Buy to use it'}</p>
                  </div>
                  {t.kind === 'custom' && (
                    <Menu
                      align="end"
                      title={`${t.name} options`}
                      trigger={({ toggle, open: isOpen }) => <IconButton variant="ghost" size="sm" icon={DotsThree} label={`${t.name} options`} aria-expanded={isOpen} onClick={toggle} className="-mr-1 -mt-1 shrink-0" />}
                      items={[
                        { label: 'Edit template', icon: PencilSimple, onSelect: () => edit(t) },
                        { label: 'Rename', icon: PencilSimple, onSelect: () => setRenaming(t) },
                        { label: 'Duplicate', icon: Copy, onSelect: () => duplicate(t) },
                        null,
                        { label: 'Delete', icon: Trash, danger: true, onSelect: () => remove(t) },
                      ]}
                    />
                  )}
                </div>
                {!owned && <Button variant="secondary" size="md" icon={ShoppingCart} className="mt-2 w-full" onClick={() => setDetails(t)}>Buy · ${t.price}</Button>}
              </li>
            )
          })}
        </ul>
      )}

      <BottomCTA>
        <Button size="2xl" icon={Plus} onClick={() => setCreating(true)}>New template</Button>
      </BottomCTA>

      <NewTemplateDialog
        open={creating}
        onClose={() => setCreating(false)}
        templates={tpl.usable}
        onCreate={(name, from) => { const t = tpl.create(name, from); notify(`${t.name} created`); setCreating(false); edit(t) }}
      />
      <RenameKitDialog title="Rename template" open={!!renaming} onClose={() => setRenaming(null)} kit={renaming} onSave={(name) => tpl.rename(renaming.id, name)} />
      <TemplateDetails
        template={details}
        owned={details ? details.kind !== 'premium' || tpl.owned.includes(details.id) : false}
        favourite={details ? tpl.favourite.includes(details.id) : false}
        onFavourite={() => tpl.toggleFavourite(details.id)}
        onClose={() => setDetails(null)}
        onBuy={() => buy(details)}
        onCustomise={() => { const c = tpl.create(`${details.name} copy`, details); notify(`${c.name} created`); setDetails(null); edit(c) }}
      />
    </div>
  )
}

/** Name a new template and pick what it starts from (a blank design, or any template you can use). */
function NewTemplateDialog({ open, onClose, templates, onCreate }) {
  const [name, setName] = useState('')
  const [from, setFrom] = useState('blank')
  const valid = name.trim().length > 0
  const reset = () => { setName(''); setFrom('blank') }
  const close = () => { reset(); onClose() }
  const create = () => { if (valid) { onCreate(name, templates.find((t) => t.id === from) ?? null); reset() } }
  return (
    <Dialog
      open={open}
      onOpenChange={(o) => !o && close()}
      title="New template"
      description="Name it, then shape it with the gallery editors."
      footer={
        <>
          <Button variant="ghost" size="md" onClick={close}>Cancel</Button>
          <Button size="md" onClick={create} disabled={!valid}>Create template</Button>
        </>
      }
    >
      <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); create() }}>
        <TextField label="Name" value={name} onChange={setName} limit={LIMITS.name} placeholder="Wedding — light & airy" required />
        <div>
          <p className="mb-1.5 text-13-m text-type-0">Start from</p>
          <Select size="sm" variant="subtle" label="Start from" value={from} onChange={setFrom} options={[{ value: 'blank', label: 'Blank design' }, ...templates.map((t) => ({ value: t.id, label: t.name }))]} className="w-full" />
        </div>
        <button type="submit" hidden />
      </form>
    </Dialog>
  )
}
