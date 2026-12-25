import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Trash } from '@phosphor-icons/react'
import { Button, Select, Dialog } from '../../components/ui'
import { galleryKey, genreOf, GENRES, LIMITS, useGalleries } from '../../data/galleries'
import { useCatalogs } from '../../data/storeConfig'
import { purgeUploads } from '../../gallery/lib/library'
import { notify } from '../../gallery/lib/actions'
import { copyDesign } from '../../gallery/lib/sampleDesign'
import { finishWelcome } from '../auth/auth'
import { TextField } from '../../gallery/templates/cover/controls'
import { seedGalleryAccess } from '../gallery/presets'

export const UNTITLED = 'Untitled gallery'

/**
 * New gallery: makes an empty draft gallery at once ("Untitled gallery", then "Untitled gallery 2",
 * …, the first catalog) and opens its Design step, which asks for photos first (FirstPhotos). Its
 * title, client, date and catalog are changed later in Design › Gallery info or Settings.
 */
export function useNewGallery() {
  const { galleries, create } = useGalleries()
  const { catalogs } = useCatalogs()
  const navigate = useNavigate()
  // `template`: a gallery id whose cover, grid and footer design the new gallery starts with
  // (the sample banner's Use this as a template; see gallery/lib/sampleDesign.js).
  return (options, { template } = {}) => {
    const titles = new Set(galleries.map((g) => g.title))
    let title = UNTITLED
    for (let k = 2; titles.has(title); k++) title = `${UNTITLED} ${k}`
    const g = create({ title, catalogId: catalogs[0]?.id, template })
    // Its settings start as a copy of the default preset.
    seedGalleryAccess(g.id)
    // A new gallery starts on the sample it was started from, else on the default design; a template is picked in Design › Gallery info.
    if (template) copyDesign(template, g.id)
    // Making a gallery ends the welcome screen, wherever it's made from (the welcome's Create your first
    // gallery, or a sample's Use this as a template in the tab the welcome opened it in), so the dashboard
    // doesn't send this tab back to /welcome.
    finishWelcome()
    navigate(`/dashboard/galleries/${g.id}/design`, options)
  }
}

/** A gallery's settings: title, client, date and which store catalog its clients buy from, plus Delete. */
export default function GalleryForm({ open, onOpenChange, gallery }) {
  const { galleries, update } = useGalleries()
  const { catalogs } = useCatalogs()
  const [f, setF] = useState(null)

  useEffect(() => {
    if (!open) return
    setF({
      title: gallery?.title ?? '',
      client: gallery?.client ?? '',
      date: gallery?.date ?? '',
      catalogId: gallery?.catalogId ?? catalogs[0].id,
      genre: gallery?.genre || GENRES.find((x) => x.label === genreOf(gallery ?? {}))?.value || '',
    })
  }, [open]) // eslint-disable-line react-hooks/exhaustive-deps

  // Hooks before the early return, so the hook order is the same on every render.
  const del = useDeleteGallery(gallery, () => onOpenChange(false))

  if (!f) return null
  const set = (patch) => setF((x) => ({ ...x, ...patch }))
  const valid = f.title.trim().length > 0

  const submit = (e) => {
    e?.preventDefault()
    if (!valid) return
    update(gallery.id, { title: f.title.trim(), client: f.client.trim() || f.title.trim(), date: f.date.trim() || gallery.date, catalogId: f.catalogId, genre: f.genre })
    notify('Gallery updated')
    onOpenChange(false)
  }


  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title="Gallery settings"
      footer={
        <>
          <Button variant="ghost" size="md" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button size="md" onClick={submit} disabled={!valid}>Save</Button>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-4">
        <TextField label="Gallery title" value={f.title} onChange={(v) => set({ title: v })} limit={LIMITS.title} placeholder="Sam & Alex — Wedding" hint="Shown on the cover" />
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="Client name" value={f.client} onChange={(v) => set({ client: v })} limit={LIMITS.client} placeholder={f.title.trim() || 'Sam & Alex'} hint="Empty uses the title" />
          <TextField label="Date" value={f.date} onChange={(v) => set({ date: v })} limit={LIMITS.date} placeholder={new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })} hint="As you’d like it written" />
        </div>
        <div>
          <p className="mb-1.5 text-13-m text-type-0">Print store catalog</p>
          <Select size="sm" variant="subtle" label="Print store catalog" value={f.catalogId} onChange={(v) => set({ catalogId: v })} options={catalogs.map((c) => ({ value: c.id, label: c.name }))} className="w-full" />
          <p className="mt-1.5 text-12-r text-type-3">The products, packages and prices this gallery’s clients can order.</p>
        </div>
        <div>
          <p className="mb-1.5 text-13-m text-type-0">Genre</p>
          <Select size="sm" variant="subtle" label="Genre" value={f.genre} onChange={(v) => set({ genre: v })} options={[{ value: '', label: 'Not set' }, ...GENRES]} className="w-full" />
          <p className="mt-1.5 text-12-r text-type-3">Shown in the Galleries list.</p>
        </div>
        <div className="border-t border-border pt-4">
          <p className="text-13-m text-type-0">Delete gallery</p>
          <p className="mt-0.5 text-12-r text-type-2">{galleries.length > 1 ? 'Removes its photos, design and client link.' : 'You need at least one gallery.'}</p>
          <Button type="button" variant="negative-outline" size="md" className="mt-2 max-sm:h-10 max-sm:w-full" disabled={galleries.length < 2} onClick={del} icon={Trash}>
            Delete gallery
          </Button>
        </div>
        <button type="submit" hidden />
      </form>
    </Dialog>
  )
}

/** Delete a gallery after confirming: purges its uploads, toasts, and goes back to the Galleries grid. */
export function useDeleteGallery(gallery, onDone) {
  const { remove } = useGalleries()
  const navigate = useNavigate()
  return async () => {
    if (!window.confirm(`Delete “${gallery.title}”? Its photos, design and link are removed for good.`)) return
    await purgeUploads(galleryKey(gallery.id, 'library'))
    remove(gallery.id)
    onDone?.()
    notify(`${gallery.title} deleted`)
    navigate('/dashboard/galleries')
  }
}
