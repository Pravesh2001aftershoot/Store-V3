import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Copy, DotsThree, MagnifyingGlass, Palette, PencilSimple, Plus, Star, Trash } from '@phosphor-icons/react'
import { Button, Field, IconButton, Menu, Tag } from '../../components/ui'
import { plural } from '../../lib/utils'
import { gallery as studio } from '../../data/gallery'
import { GalleryProvider, useGalleries } from '../../data/galleries'
import { galleriesOnKit, kitScope, useBrandKits } from '../../data/brandKits'
import BrandLogo from '../../components/BrandLogo'
import { notify } from '../../gallery/lib/actions'
import { BottomCTA, Empty, PageHeader } from '../components/ui'
import { usePhone } from '../lib/hooks'
import RenameKitDialog from './RenameKitDialog'

/**
 * Brand kit home: every kit as a card, like the Galleries grid. A card opens the kit's editor
 * (`/dashboard/brand-kit/<id>`); its ⋯ menu has Edit, Rename, Duplicate, Make default and Delete.
 * Search by name. New brand kit makes a blank kit and opens it.
 */
export default function BrandKitsPage() {
  const brand = useBrandKits()
  const { galleries } = useGalleries()
  const navigate = useNavigate()
  const phone = usePhone()
  const [q, setQ] = useState('')
  const [renaming, setRenaming] = useState(null)
  const shown = useMemo(() => {
    const t = q.trim().toLowerCase()
    return t ? brand.kits.filter((k) => k.name.toLowerCase().includes(t)) : brand.kits
  }, [brand.kits, q])

  const open = (id) => navigate(`/dashboard/brand-kit/${id}`)
  const create = () => {
    const k = brand.create()
    notify(`${k.name} created`)
    open(k.id)
  }
  const duplicate = (kit) => {
    const k = brand.duplicate(kit.id)
    if (k) notify(`${k.name} created`)
  }
  const remove = (kit) => {
    const count = galleriesOnKit(kit.id, galleries).length
    const note = count ? `${count === 1 ? 'The gallery' : `The ${count} galleries`} using it will switch to the default kit.` : ''
    if (!window.confirm(`Delete “${kit.name}”? ${note}`.trim())) return
    if (brand.remove(kit.id)) notify(`${kit.name} deleted`)
  }

  return (
    <div className="mx-auto max-w-[1400px] px-4 pb-6 pt-6 sm:pb-24 md:px-8 md:pt-10">
      <PageHeader title="Brand kit" actions={!phone && <Button size="xl" icon={Plus} onClick={create}>New brand kit</Button>} />

      <div className="mt-8 flex items-center gap-3">
        <Field size="md" corner="pill" icon={MagnifyingGlass} type="search" value={q} onChange={(e) => setQ(e.target.value)} onClear={() => setQ('')} placeholder="Search brand kits" aria-label="Search brand kits" className="w-full max-w-[360px]" />
        <p className="ml-auto shrink-0 text-13-r text-type-3 tabular-nums">{plural(shown.length, 'brand kit')}</p>
      </div>

      {shown.length === 0 ? (
        <div className="mt-6">
          <Empty icon={Palette} title={`No brand kits match “${q}”`} action={<Button variant="outline" size="md" onClick={() => setQ('')}>Clear search</Button>}>
            Search looks at the kit’s name.
          </Empty>
        </div>
      ) : (
        <ul className="mt-6 grid gap-x-4 gap-y-6 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
          {!q && !phone && (
            <li>
              <button
                onClick={create}
                className="group flex aspect-[4/3] w-full flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border text-type-2 transition hover:border-edge-2 hover:text-type-0"
              >
                <span className="grid h-12 w-12 place-items-center rounded-full bg-surface-2 transition group-hover:scale-105"><Plus size={20} /></span>
                <span className="text-14-m">New brand kit</span>
              </button>
            </li>
          )}
          {shown.map((k) => (
            <li key={k.id}>
              <KitCard
                kit={k}
                isDefault={brand.defaultId === k.id}
                count={galleriesOnKit(k.id, galleries).length}
                canDelete={brand.kits.length > 1}
                onEdit={() => open(k.id)}
                onRename={() => setRenaming(k)}
                onDuplicate={() => duplicate(k)}
                onDefault={() => { brand.setDefault(k.id); notify(`${k.name} is now the default kit`) }}
                onDelete={() => remove(k)}
              />
            </li>
          ))}
        </ul>
      )}

      <BottomCTA>
        <Button size="2xl" icon={Plus} onClick={create}>New brand kit</Button>
      </BottomCTA>

      <RenameKitDialog open={!!renaming} onClose={() => setRenaming(null)} kit={renaming} onSave={(name) => brand.update(renaming.id, (k) => ({ ...k, name }))} />
    </div>
  )
}

function KitCard({ kit, isDefault, count, canDelete, onEdit, onRename, onDuplicate, onDefault, onDelete }) {
  const to = `/dashboard/brand-kit/${kit.id}`
  const marks = [kit.watermark.on && 'Watermark', kit.terms.on && 'Terms'].filter(Boolean)
  return (
    <div className="group relative">
      <Link to={to} className="block overflow-hidden rounded-2xl bg-surface-2">
        <div className="relative grid aspect-[4/3] place-items-center p-8">
          <GalleryProvider id={kitScope(kit.id)}>
            <BrandLogo gallery={studio} tone="on-light" h="40px" className="max-h-16 transition duration-500 group-hover:scale-[1.03]" />
          </GalleryProvider>
          {isDefault && (
            <div className="absolute left-3 top-3">
              <Tag size="md" tone="neutral">Default</Tag>
            </div>
          )}
        </div>
      </Link>
      <div className="mt-3 flex items-start gap-2">
        <Link to={to} className="min-w-0 flex-1">
          <p className="truncate text-14-m text-type-0">{kit.name}</p>
          <p className="mt-0.5 truncate text-12-r text-type-2">{count === 0 ? 'No galleries yet' : plural(count, 'gallery', 'galleries')}</p>
          <p className="mt-1 truncate text-12-r text-type-3">{['Logo', ...marks, 'Cover, grid, footer'].join(' · ')}</p>
        </Link>
        <Menu
          align="end"
          title={`${kit.name} options`}
          trigger={({ toggle, open }) => (
            <IconButton variant="ghost" size="sm" icon={DotsThree} label={`${kit.name} options`} aria-expanded={open} onClick={toggle} className="-mr-1 shrink-0" />
          )}
          items={[
            { label: 'Edit brand kit', icon: PencilSimple, onSelect: onEdit },
            { label: 'Rename', icon: PencilSimple, onSelect: onRename },
            { label: 'Duplicate', icon: Copy, onSelect: onDuplicate },
            { label: isDefault ? 'Default kit' : 'Make default', icon: Star, active: isDefault, disabled: isDefault, hint: isDefault ? 'New galleries and galleries without a kit use it' : undefined, onSelect: onDefault },
            null,
            { label: 'Delete', icon: Trash, danger: true, disabled: !canDelete, hint: canDelete ? undefined : 'You need at least one kit', onSelect: onDelete },
          ]}
        />
      </div>
    </div>
  )
}
