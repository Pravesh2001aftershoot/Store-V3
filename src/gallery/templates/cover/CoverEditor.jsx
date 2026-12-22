import { useLayoutEffect, useRef, useState } from 'react'
import { ArrowCounterClockwise, Check, CircleNotch, Crosshair, Images, PencilSimple, Trash, UploadSimple } from '@phosphor-icons/react'
import { Button, Chip, Dialog, IconButton, Label, Menu, PhotoTile, Section, Swatches, Switch, TemplateCard } from '../../../components/ui'
import { cn } from '../../../lib/utils'
import {
  COMPOSED_TEMPLATES, COMPOSITIONS, CTA_LAYOUT, CTA_SIZE, LIMITS, LOGO_ALIGN, LOGO_PLACEMENT, MARGIN_X, MARGIN_Y, OVERLAY, PHOTO_SIZE,
  SHAPES, SURFACES, TEMPLATES, TITLE_SIZE, WIDTH, isComposed, photoCount, supports,
} from './config'
import { FocalPoint, PositionGrid, Segmented, TextField } from './controls'
import { CENTER, UPLOAD_ID, readImage } from './photo'
import Composed from './Composed'
import { FOLLOW_OPTION } from '../../lib/background'
import EditorPane, { PANE_W, PEEK_H, SHEET_H } from '../editor/EditorPane'

const TABS = [
  { id: 'templates', label: 'Templates' },
  { id: 'layout', label: 'Layout' },
  { id: 'text', label: 'Text' },
  { id: 'photo', label: 'Photo' },
]

export { PANE_W, SHEET_H, PEEK_H }

/**
 * Cover editor. Opens from the left like a mirrored quick buy pane on tablet/desktop,
 * and as a bottom sheet on phones that can collapse to a bar to preview the full cover.
 * There's no dimming backdrop: the cover beside/above it is the live preview.
 */
export default function CoverEditor({ open, onClose, phone, peek, onPeek, gallery, photo, cover, media, photos = [], collections = [], inline = false, resettable = true }) {
  const [tab, setTab] = useState('templates')

  return (
    <EditorPane
      open={open}
      onClose={onClose}
      phone={phone}
      peek={peek}
      onPeek={onPeek}
      title="Customize cover"
      previewLabel="Preview cover"
      tabs={TABS}
      tab={tab}
      onTab={setTab}
      onReset={resettable ? () => { cover.reset(); media?.reset() } : undefined}
      inline={inline}
    >
      {tab === 'templates' && <TemplatesTab cover={cover} photo={photo} slots={media.slots} gallery={gallery} />}
      {tab === 'layout' && <LayoutTab cover={cover} photo={photo} />}
      {tab === 'text' && <TextTab cover={cover} />}
      {tab === 'photo' && <PhotoTab cover={cover} media={media} photos={photos} collections={collections} />}
    </EditorPane>
  )
}

// ── Templates ───────────────────────────────────────────────────────────────

function TemplatesTab({ cover, photo, slots, gallery }) {
  const card = (t, thumb) => (
    <TemplateCard key={t.id} name={t.name} selected={cover.template === t.id} onClick={() => cover.applyTemplate(t.id)}>
      {thumb}
    </TemplateCard>
  )
  return (
    <div>
      <div className="grid grid-cols-2 gap-3">
        {TEMPLATES.map((t) => card(t, <FullBleedThumb template={t} photo={photo} gallery={gallery} content={cover.config.content} />))}
        {COMPOSED_TEMPLATES.map((t) => card(t, <ComposedThumb template={t} slots={slots} gallery={gallery} content={cover.config.content} />))}
      </div>
    </div>
  )
}

/** A cover rendered at a desktop size and scaled down to fit the card, so thumbnails look like the real thing. */
const VW = 1200
function ScaledThumb({ className, children }) {
  const ref = useRef(null)
  const [scale, setScale] = useState(0.14)
  useLayoutEffect(() => {
    const ro = new ResizeObserver(([e]) => setScale(e.contentRect.width / VW))
    ro.observe(ref.current)
    return () => ro.disconnect()
  }, [])
  return (
    <div ref={ref} inert className={cn('relative aspect-[4/3] overflow-hidden rounded-[10px]', className)}>
      <div className="absolute left-0 top-0 origin-top-left" style={{ width: VW, height: VW * 0.75, transform: `scale(${scale})` }}>
        {children}
      </div>
    </div>
  )
}

function ComposedThumb({ template, slots, gallery, content }) {
  return (
    <ScaledThumb className="bg-surface-2">
      <Composed gallery={gallery} slots={slots} config={{ layout: template.layout, show: template.show, content }} still />
    </ScaledThumb>
  )
}

/** A still of the full-bleed cover: photo, gradient, logo, then eyebrow, title, subtitle and buttons at the bottom. */
function FullBleedThumb({ template, photo, gallery, content: C }) {
  const { show } = template
  return (
    <ScaledThumb className="bg-static-black">
      {photo && (
        <img
          src={photo.thumb ?? photo.src}
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
          style={{ objectPosition: photo.focus ? `${photo.focus.x}% ${photo.focus.y}%` : undefined }}
          draggable={false}
        />
      )}
      <div className="absolute inset-0" style={{ background: 'linear-gradient(to bottom, var(--scrim-35), var(--scrim-10) 45%, var(--scrim-70))' }} />
      <div className="absolute inset-x-0 top-0 flex items-center justify-between px-8 py-6">
        <img src={gallery.logo} alt="" className="h-9 w-auto brightness-0 invert" draggable={false} />
        {show.storeLink && <span className="rounded-full border border-static-white-40 px-5 py-2.5 text-[16px] font-medium text-static-white">Print store</span>}
      </div>
      <div className="absolute inset-x-0 bottom-0 flex flex-col items-center px-8 pb-16 text-center text-static-white">
        {show.eyebrow && C.eyebrow && <p className="mb-5 text-16-sb uppercase text-static-white-80">{C.eyebrow}</p>}
        <p className="text-[84px] font-semibold leading-none">{C.title || gallery.client}</p>
        {show.subtitle && C.subtitle && <p className="mt-5 text-[22px] text-static-white-80">{C.subtitle}</p>}
        <div className="mt-10 flex gap-4">
          {show.primaryCta && C.primaryCta && <span className="rounded-full bg-static-white px-9 py-4 text-[20px] font-medium text-static-black">{C.primaryCta}</span>}
          {show.secondaryCta && C.secondaryCta && <span className="rounded-full border border-static-white-40 px-9 py-4 text-[20px] font-medium">{C.secondaryCta}</span>}
        </div>
      </div>
    </ScaledThumb>
  )
}

// ── Layout ──────────────────────────────────────────────────────────────────

/** What "Flip sides" does, per composition. */
const FLIP_HINT = {
  banner: 'Title on the right, logo on the left',
  split: 'Photo on the left, title on the right',
  strip: 'Title panel on the right',
  corner: 'Photo top left, title bottom right',
  filmstrip: 'Title and buttons on the right',
  feature: 'Large photo on the left',
  porthole: 'Title bottom right, print on the left',
  spread: 'Text column on the left',
  lookbook: 'Photo on the right',
  margin: 'Title left of the photo, rail on the right',
  journal: 'Photos on the left, title on the right',
}
const LOGO_TOGGLE = [{ id: 'top-left', label: 'Show' }, { id: 'hidden', label: 'Hide' }]
const orientation = (p) => (!p?.w || !p?.h ? null : p.w > p.h * 1.05 ? 'landscape' : p.h > p.w * 1.05 ? 'portrait' : 'square')

/** Layout controls. Only the settings the current cover uses are rendered (see COMPOSITIONS in ./config). */
function LayoutTab({ cover, photo }) {
  const { layout: L } = cover.config
  const set = cover.setLayout
  const can = (setting) => supports(L, setting)
  const meta = COMPOSITIONS[L.composition]
  const found = orientation(photo)
  const shapes = SHAPES.map((s) => (s.id === 'auto' && found ? { ...s, hint: `Follows the photo — this one is ${found}` } : s))
  return (
    <div>
      {(can('shape') || can('photoSize') || can('flip')) && (
        <Section title="Photo" hint={`${meta.name} layout. Switch layouts under Templates.`}>
          {can('shape') && <Segmented label="Shape" options={shapes} value={L.shape} onChange={(shape) => set({ shape })} />}
          {can('photoSize') && (
            <Segmented label={L.composition === 'split' ? 'Photo width' : 'Size'} options={PHOTO_SIZE} value={L.photoSize} onChange={(photoSize) => set({ photoSize })} />
          )}
          {can('flip') && (
            <div className="flex items-center justify-between gap-3">
              <div>
                <Label>Flip sides</Label>
                <p className="-mt-1.5 text-12-r text-type-2">{FLIP_HINT[L.composition]}</p>
              </div>
              <Switch checked={L.flip} onChange={(flip) => set({ flip })} label="Flip sides" />
            </div>
          )}
        </Section>
      )}

      {can('surface') && (
        <Section title="Background">
          <Swatches label="Background" options={[FOLLOW_OPTION, ...SURFACES]} columns={5} value={L.surface} onChange={(surface) => set({ surface })} />
        </Section>
      )}

      <Section title="Text" hint={can('position') ? 'Tap where the title block should sit.' : undefined}>
        {can('position') && <PositionGrid value={L.position} onChange={(position) => set({ position })} photo={photo} />}
        {can('titleSize') && <Segmented label="Title size" options={TITLE_SIZE} value={L.titleSize} onChange={(titleSize) => set({ titleSize })} />}
        {can('width') && <Segmented label="Text width" options={WIDTH} value={L.width} onChange={(width) => set({ width })} />}
      </Section>

      {can('logoPlacement') ? (
        <LogoSection value={L.logo} onChange={(logo) => set({ logo })} />
      ) : can('logo') && (
        <Section title="Logo">
          <Segmented options={LOGO_TOGGLE} value={L.logo === 'hidden' ? 'hidden' : 'top-left'} onChange={(logo) => set({ logo })} />
        </Section>
      )}

      {(can('marginX') || can('marginY')) && <MarginsSection L={L} set={set} can={can} />}

      {can('overlay') && (
        <Section title="Overlay" hint="Darkens the photo behind the text so it stays readable.">
          <Segmented label="Strength" options={OVERLAY} value={L.overlay} onChange={(overlay) => set({ overlay })} />
        </Section>
      )}
    </div>
  )
}

/** Logo as three settings: show/hide, placement (top bar or in the text), and top-bar alignment. */
function LogoSection({ value, onChange }) {
  const shown = value !== 'hidden'
  const inBar = value.startsWith('top-')
  // Remember the last top-bar alignment so switching placement or hiding doesn't lose it.
  const [lastBar, setLastBar] = useState(inBar ? value : 'top-left')
  const [lastShown, setLastShown] = useState(shown ? value : 'top-left')
  const change = (next) => {
    if (next.startsWith('top-')) setLastBar(next)
    if (next !== 'hidden') setLastShown(next)
    onChange(next)
  }
  return (
    <Section title="Logo">
      <div className="flex items-center justify-between gap-3">
        <Label>Show logo</Label>
        <Switch checked={shown} onChange={(on) => change(on ? lastShown : 'hidden')} label="Show logo" />
      </div>
      {shown && (
        <>
          <Segmented label="Placement" options={LOGO_PLACEMENT} value={inBar ? 'top' : 'inline'} onChange={(p) => change(p === 'top' ? lastBar : 'inline')} />
          {inBar && <Segmented label="Alignment" options={LOGO_ALIGN} value={value} onChange={change} />}
        </>
      )}
    </Section>
  )
}

function MarginsSection({ L, set, can }) {
  return (
    <Section title="Margins" hint="Distance from the edges on a desktop screen. Scales down on smaller screens.">
      {can('marginX') && <Segmented label="Left & right" options={MARGIN_X} value={L.marginX} onChange={(marginX) => set({ marginX })} />}
      {can('marginY') && <Segmented label="Top & bottom" options={MARGIN_Y} value={L.marginY} onChange={(marginY) => set({ marginY })} />}
    </Section>
  )
}

// ── Text ────────────────────────────────────────────────────────────────────

function TextTab({ cover }) {
  const { content: C, show, layout: L } = cover.config
  const can = (setting) => supports(L, setting)
  const anyCta = show.primaryCta || show.secondaryCta
  const text = (key) => ({ value: C[key] ?? '', onChange: (v) => cover.setContent({ [key]: v }), limit: LIMITS[key] })
  const toggle = (key) => ({ enabled: show[key], onToggle: (on) => cover.setShow({ [key]: on }) })
  return (
    <div>
      <Section title="Heading">
        {can('eyebrow') && <TextField label="Label" hint="Small line above the title" {...text('eyebrow')} {...toggle('eyebrow')} />}
        <TextField label="Title" hint="Usually the client’s names" required {...text('title')} />
        {can('subtitle') && <TextField label="Subtitle" hint="Your name links to your portfolio" multiline {...text('subtitle')} {...toggle('subtitle')} />}
      </Section>

      {can('buttons') && (
        <Section title="Buttons">
          <TextField label="Primary button" hint="Scrolls to the photos" {...text('primaryCta')} {...toggle('primaryCta')} />
          <TextField label="Secondary button" hint="Opens the print store" {...text('secondaryCta')} {...toggle('secondaryCta')} />
          <div className={cn('space-y-3', !anyCta && 'pointer-events-none opacity-50')} aria-disabled={!anyCta}>
            <Segmented label="Arrangement" options={CTA_LAYOUT} value={L.ctaLayout} onChange={(ctaLayout) => cover.setLayout({ ctaLayout })} />
            <Segmented label="Size" options={CTA_SIZE} value={L.ctaSize} onChange={(ctaSize) => cover.setLayout({ ctaSize })} />
          </div>
        </Section>
      )}

      {can('storeLink') && (
        <Section title="Top bar">
          <div className="flex items-center justify-between gap-3">
            <div>
              <Label>Print store link</Label>
              <p className="-mt-1.5 text-12-r text-type-2">{isComposed(L) ? 'Shown in the top corner' : 'Shown opposite the logo'}</p>
            </div>
            <Switch checked={show.storeLink} onChange={(storeLink) => cover.setShow({ storeLink })} label="Show print store link" />
          </div>
        </Section>
      )}
    </div>
  )
}

// ── Photo ───────────────────────────────────────────────────────────────────
//
// One screen for every template: a card per photo the layout uses (1 for full-bleed, up to 3 for composed,
// in a 2-column grid). Hover a card for the edit button: "Choose from gallery" / "Upload new" open the
// choose-photo dialog. the crosshair button (top right of each card) opens the focal-point dialog.

const PAGE = 36
const spotName = (i, count) => (count === 1 ? 'Cover photo' : i === 0 ? 'Main photo' : `Photo ${i + 1}`)
const sourceOf = (p) => (p.id === UPLOAD_ID ? `Uploaded · ${p.name ?? 'image'}` : p.name ? `Gallery · ${p.name}` : 'From this gallery')

function PhotoTab({ cover, media, photos, collections }) {
  const count = photoCount(cover.config.layout)
  const composed = isComposed(cover.config.layout)
  const [choosing, setChoosing] = useState(null) // { slot, source }
  const [focusing, setFocusing] = useState(null) // slot
  const spots = media.slots.slice(0, count)
  const many = count > 1

  return (
    <div className="space-y-3 pt-1">
      <div className={cn('grid gap-3', many ? 'grid-cols-2' : 'grid-cols-1')}>
        {spots.map((p, i) => (
          <div key={i} className="min-w-0 space-y-2">
            <div className="group relative overflow-hidden rounded-xl bg-surface-2" style={{ aspectRatio: many ? '1 / 1' : '3 / 2' }}>
              <img src={p.thumb ?? p.src} alt={spotName(i, count)} draggable={false} className="h-full w-full object-cover" style={{ objectPosition: `${p.focus.x}% ${p.focus.y}%` }} />
              {many && <span className="absolute left-2 top-2 grid h-5 w-5 place-items-center rounded-full bg-static-white text-11-sb text-static-black shadow">{i + 1}</span>}
              <div className="absolute right-2 top-2 flex items-center gap-1.5">
                <IconButton variant="photo" size="sm" icon={Crosshair} label="Set focal point" onClick={() => setFocusing(i)} />
                <Menu
                  title={`Edit ${spotName(i, count).toLowerCase()}`}
                  align="end"
                  items={[
                    { id: 'gallery', label: 'Choose from gallery', icon: Images, onSelect: () => setChoosing({ slot: i, source: 'gallery' }) },
                    { id: 'upload', label: 'Upload new', icon: UploadSimple, onSelect: () => setChoosing({ slot: i, source: 'upload' }) },
                  ]}
                  trigger={({ toggle, open }) => (
                    <IconButton variant="photo" size="sm" icon={PencilSimple} label={`Edit ${spotName(i, count).toLowerCase()}`} aria-haspopup="menu" aria-expanded={open} onClick={toggle} />
                  )}
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      <ChoosePhoto
        key={choosing ? `${choosing.slot}-${choosing.source}` : 'closed'}
        open={!!choosing}
        onClose={() => setChoosing(null)}
        media={media}
        slot={choosing?.slot ?? 0}
        source={choosing?.source ?? 'gallery'}
        count={count}
        title={spotName(choosing?.slot ?? 0, count)}
        photos={photos}
        collections={collections}
        composed={composed}
      />
      <FocalDialog open={focusing != null && focusing < count} onClose={() => setFocusing(null)} media={media} photo={media.slots[focusing ?? 0]} title={spotName(focusing ?? 0, count)} />
    </div>
  )
}

const SOURCES = [{ id: 'gallery', label: 'From gallery' }, { id: 'upload', label: 'Upload' }]

/** The choose-photo dialog: pick from this gallery or upload an image. Choosing closes it. */
function ChoosePhoto({ open, onClose, media, slot, source: initial, count, title, photos, collections, composed }) {
  const photo = media.slots[slot]
  const { upload } = media
  const [source, setSource] = useState(initial)
  const [filter, setFilter] = useState('All')
  const [limit, setLimit] = useState(PAGE)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const [dragging, setDragging] = useState(false)
  const input = useRef(null)
  const usedIn = (id) => media.slots.slice(0, count).findIndex((p) => p.id === id)

  const list = filter === 'All' ? photos : photos.filter((p) => p.collection === filter)
  const shown = list.slice(0, limit)

  const pick = (id) => { media.choose(id, slot); onClose() }

  const takeFile = async (file) => {
    if (!file) return
    if (!file.type.startsWith('image/')) return setError('That file isn’t an image. Try a JPG, PNG or WebP.')
    setError(null)
    setBusy(true)
    try {
      const img = await readImage(file)
      media.setUpload({ ...img, name: file.name }, slot)
      onClose()
    } catch {
      setError('We couldn’t read that image. Try another file.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Dialog open={open} onClose={onClose} size="md" title="Change photo" description={title} initialFocus={false}>
      <div className="space-y-4">
        <Segmented options={SOURCES} value={source} onChange={setSource} />

        {source === 'gallery' && (
          <div className="space-y-3">
            <p className="text-12-r text-type-2">{list.length} photos · tap one to use it</p>
            <div className="-mx-5 flex gap-1.5 overflow-x-auto px-5 pb-1 [scrollbar-width:none]">
              {['All', ...collections].map((c) => (
                <Chip key={c} onClick={() => { setFilter(c); setLimit(PAGE) }} size="sm" selected={filter === c}>{c}</Chip>
              ))}
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {shown.map((p) => {
                const active = photo.id === p.id
                const elsewhere = count > 1 && !active ? usedIn(p.id) : -1
                return (
                  <PhotoTile
                    key={p.id}
                    src={p.thumb ?? p.src}
                    label={`Use ${p.name}`}
                    selected={active}
                    badge={elsewhere >= 0 ? elsewhere + 1 : undefined}
                    onClick={() => pick(p.id)}
                  />
                )
              })}
            </div>
            {list.length > shown.length && (
              <Button variant="secondary" size="md" className="w-full" onClick={() => setLimit((l) => l + PAGE)}>
                Show more ({list.length - shown.length})
              </Button>
            )}
          </div>
        )}

        {source === 'upload' && (
          <div className="space-y-3">
            <p className="text-12-r text-type-2">{composed ? 'Use a photo that isn’t in this gallery.' : 'Use a photo that isn’t in this gallery. Landscape works best.'}</p>
            <input
              ref={input}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => { takeFile(e.target.files?.[0]); e.target.value = '' }}
            />
            <button
              type="button"
              onClick={() => input.current?.click()}
              onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
              onDragLeave={() => setDragging(false)}
              onDrop={(e) => { e.preventDefault(); setDragging(false); takeFile(e.dataTransfer.files?.[0]) }}
              disabled={busy}
              className={cn(
                'flex w-full flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed px-4 py-8 text-center transition',
                dragging ? 'border-edge-0 bg-surface-2' : 'border-border hover:border-edge-3 hover:bg-surface-2'
              )}
            >
              {busy ? <CircleNotch size={24} className="animate-spin text-type-2" /> : <UploadSimple size={24} className="text-type-2" />}
              <span className="text-13-m text-type-0">{busy ? 'Preparing image…' : upload ? 'Upload a different image' : 'Upload from computer'}</span>
              <span className="text-12-r text-type-3">or drop an image here</span>
            </button>
            {error && <p className="text-12-r text-type-error">{error}</p>}

            {upload && (
              <div className="flex items-center gap-3">
                <PhotoTile src={upload.thumb} label="Use uploaded photo" selected={photo.id === UPLOAD_ID} onClick={() => pick(UPLOAD_ID)} className="h-14 w-20 shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-13-m text-type-0">{upload.name}</p>
                  <p className="text-12-r text-type-2">
                    {photo.id === UPLOAD_ID ? 'In this spot' : usedIn(UPLOAD_ID) >= 0 ? `In spot ${usedIn(UPLOAD_ID) + 1} · tap to use here` : 'Uploaded · tap to use'}
                  </p>
                </div>
                <IconButton onClick={media.removeUpload} variant="ghost" size="sm" aria-label="Remove uploaded photo"><Trash size={16} /></IconButton>
              </div>
            )}
          </div>
        )}
      </div>
    </Dialog>
  )
}

/** The focal-point dialog for one photo. Changes apply to the cover live. */
function FocalDialog({ open, onClose, media, photo, title }) {
  const focus = photo.focus ?? CENTER
  const centered = focus.x === CENTER.x && focus.y === CENTER.y
  return (
    <Dialog
      open={open}
      onClose={onClose}
      size="md"
      title="Focal point"
      description={`${title} · ${sourceOf(photo)}`}
      footerStart={<Button variant="ghost" size="md" disabled={centered} onClick={() => media.setFocus(photo.id, CENTER)} icon={ArrowCounterClockwise}>Center</Button>}
      footer={<Button variant="primary" size="md" onClick={onClose} icon={<Check weight="bold" />}>Done</Button>}
    >
      <div className="space-y-3">
        <p className="text-12-r text-type-2">Tap or drag to the part that should stay in view when the photo is cropped.</p>
        <FocalPoint photo={photo} value={focus} onChange={(point) => media.setFocus(photo.id, point)} />
        <p className="text-12-r tabular-nums text-type-2">{focus.x}% across · {focus.y}% down</p>
      </div>
    </Dialog>
  )
}
