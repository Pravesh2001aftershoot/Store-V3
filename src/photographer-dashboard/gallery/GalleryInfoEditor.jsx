import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Heart, Layout, Trash } from '@phosphor-icons/react'
import { Button, Label, Section, Select, Swatches, TemplateCard } from '../../components/ui'
import { LIMITS, useGalleries } from '../../data/galleries'
import { useBrandKits } from '../../data/brandKits'
import { applyTemplate, dataOf, useGalleryTemplate, useGalleryTemplates } from '../../data/galleryTemplates'
import { notify } from '../../gallery/lib/actions'
import { BACKGROUNDS, useGalleryBackground } from '../../gallery/lib/background'
import { useCatalogs } from '../../data/storeConfig'
import { TextField } from '../../gallery/templates/cover/controls'
import EditorPane from '../../gallery/templates/editor/EditorPane'
import { useDeleteGallery } from '../galleries/GalleryForm'
import TemplateThumb from '../templates/TemplateThumb'

/**
 * Design part "Gallery info": the same fields as the Gallery settings modal (title, client, date,
 * print store catalog, Delete), in the gallery's editor shell. Saves as you type, like the other
 * editors, in four underline tabs (Details, Template, Background, Store). An empty title isn't saved (the field shows an error); an empty client falls back to the
 * title and an empty date keeps the last one.
 */
const TABS = [
  { id: 'details', label: 'Details' },
  { id: 'template', label: 'Template' },
  { id: 'background', label: 'Background' },
  { id: 'store', label: 'Store' },
]

export default function GalleryInfoEditor({ open, onClose, phone, peek, onPeek, inline, id }) {
  const { galleries, update } = useGalleries()
  const { catalogs } = useCatalogs()
  const gallery = galleries.find((g) => g.id === id)
  const [tab, setTab] = useState('details')
  const [f, setF] = useState(() => ({
    title: gallery?.title ?? '',
    client: gallery?.client ?? '',
    date: gallery?.date ?? '',
    catalogId: gallery?.catalogId ?? catalogs[0].id,
  }))
  const brand = useBrandKits()
  const tpl = useGalleryTemplates()
  const current = useGalleryTemplate(id)
  const [background, setBackground] = useGalleryBackground(id)
  const navigate = useNavigate()
  const del = useDeleteGallery(gallery)
  if (!gallery) return null
  const kit = brand.kitOf(gallery.id)
  // Favourites first, then the rest of what the photographer can use.
  const choices = [...tpl.usable.filter((t) => tpl.favourite.includes(t.id)), ...tpl.usable.filter((t) => !tpl.favourite.includes(t.id))]

  const set = (patch) => {
    const next = { ...f, ...patch }
    setF(next)
    const title = next.title.trim()
    update(gallery.id, {
      ...(title && { title }),
      client: next.client.trim() || title || gallery.title,
      date: next.date.trim() || gallery.date,
      catalogId: next.catalogId,
    })
  }

  return (
    <EditorPane
      open={open}
      onClose={onClose}
      phone={phone}
      peek={peek}
      onPeek={onPeek}
      inline={inline}
      modal={false}
      title="Gallery info"
      previewLabel="Preview gallery"
      tabs={TABS}
      tab={tab}
      onTab={setTab}
    >
      {tab === 'details' && (
        <>
          <div className="space-y-3">
            <TextField
              label="Gallery title"
              value={f.title}
              onChange={(v) => set({ title: v })}
              limit={LIMITS.title}
              placeholder="Sam & Alex — Wedding"
              hint="Shown on the cover"
              error={!f.title.trim() ? 'Required — the last title is kept' : null}
            />
            <TextField label="Client name" value={f.client} onChange={(v) => set({ client: v })} limit={LIMITS.client} placeholder={f.title.trim() || 'Sam & Alex'} hint="Empty uses the title" />
            <TextField label="Date" value={f.date} onChange={(v) => set({ date: v })} limit={LIMITS.date} placeholder={new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })} hint="As you’d like it written" />
          </div>
          <Section title="Delete gallery" hint={galleries.length > 1 ? 'Removes its photos, design and client link.' : 'You need at least one gallery.'}>
            <Button type="button" variant="negative-outline" size="md" className="max-sm:h-10 max-sm:w-full" disabled={galleries.length < 2} onClick={del} icon={Trash}>
              Delete gallery
            </Button>
          </Section>
        </>
      )}

      {tab === 'template' && (
        // px-1 leaves room for the cards' 2px selection / focus ring, which the scroller would clip
        <div className="space-y-3 px-1">
          <div className="grid grid-cols-2 gap-3">
            {choices.map((t) => (
              <div key={t.id} className="relative">
                <TemplateCard
                  name={t.name}
                  selected={current?.id === t.id}
                  onClick={() => { applyTemplate(t, gallery.id); notify(`Now using ${t.name}`) }}
                >
                  <TemplateThumb data={dataOf(t)} />
                </TemplateCard>
                {tpl.favourite.includes(t.id) && <Heart size={14} weight="fill" aria-label="Favourite" className="pointer-events-none absolute left-3 top-3 z-2 text-static-white drop-shadow" />}
              </div>
            ))}
          </div>
          <Button variant="secondary" size="md" icon={Layout} className="w-full" onClick={() => navigate('/dashboard/templates')}>Browse and buy templates</Button>
        </div>
      )}

      {tab === 'background' && (
        <Section title="Gallery background" hint="Used by the nav bar, grid and collection headings, and by the cover and footer unless you pick their own background in their editors.">
          {/* px-1 keeps the chosen swatch's outline (2px + 2px gap) inside the scroller, which clips sideways */}
          <Swatches label="Gallery background" options={BACKGROUNDS} value={background} onChange={setBackground} columns={3} className="px-1" />
        </Section>
      )}

      {tab === 'store' && (
        <div className="space-y-4">
          <div>
            <Label>Print store catalog</Label>
            <Select size="sm" variant="subtle" label="Print store catalog" value={f.catalogId} onChange={(v) => set({ catalogId: v })} options={catalogs.map((c) => ({ value: c.id, label: c.name }))} className="w-full" />
          </div>
          <div>
            <Label>Brand kit</Label>
            <Select
              size="sm"
              variant="subtle"
              label="Brand kit"
              value={kit.id}
              onChange={(kitId) => {
                brand.link(gallery.id, kitId)
                notify(`Now using ${brand.kits.find((k) => k.id === kitId)?.name}`)
              }}
              options={brand.kits.map((k) => ({ value: k.id, label: k.id === brand.defaultId ? `${k.name} · Default` : k.name }))}
              className="w-full"
            />
          </div>
        </div>
      )}
    </EditorPane>
  )
}
