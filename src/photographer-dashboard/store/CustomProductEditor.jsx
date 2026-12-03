import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Info, Plus, Star, Trash, UploadSimple, Warning, X } from '@phosphor-icons/react'
import { LIMITS, LOOKS, MODES, STORE_BUDGET, sizeLabel, storeSize } from '../../data/storeConfig'
import { notify } from '../../gallery/lib/actions'
import EditorScreen from './EditorScreen'
import ContentFields from './ContentFields'
import { PricingMode, VariantPrices, showsPricing } from './VariantPrices'
import { AddButton, FilledField, NumberInput, OptionCard, RemoveButton, blankOption, nextId } from './OptionFields'
import { Section, Switch } from '../../gallery/templates/cover/controls'
import { Button } from '../../components/ui'
import ProductMockup from '../../components/ProductMockup'
import { PriceInput, Select } from '../components/ui'

const TABS = [
  { id: 'details', label: 'Details' },
  { id: 'content', label: 'Content' },
  { id: 'images', label: 'Images' },
  { id: 'options', label: 'Options' },
]

const MODE_HINT = {
  unit: 'Each photo the client picks makes one item, so more photos means a higher quantity.',
  set: 'Every few photos make one item, like a triptych.',
  book: 'One item holding a range of photos. Photos above the included number cost extra.',
}

/**
 * Builds and edits one of the photographer's own products: Details (visibility, name, tagline, badge,
 * category, delete), Content (description, highlights, care and shipping text), Images (product shots and the preview look) and
 * Options: how photos work and each size with its price first, then options (choices like finish or
 * colour, each with an add-on price), then Pricing: by option, or by variant with a price per
 * combination (VariantPrices.jsx). Everything saves as it's typed; there's nothing to reset to.
 */
export default function CustomProductEditor({ id, s, onClose }) {
  const [tab, setTab] = useState('details')
  useEffect(() => { setTab('details') }, [id])
  const def = id ? s.cfg.customProducts.find((p) => p.id === id) : null
  const live = def && s.allProducts.find((p) => p.id === id)
  if (!def || !live) return null

  const edit = (patch) => s.editOwnProduct(id, patch)
  const sizes = def.options.find((o) => o.id === 'size').values
  const extras = def.options.filter((o) => o.id !== 'size')

  return (
    <EditorScreen
      title={live.name}
      panelTitle="Customize Product"
      preview={live}
      tabs={TABS}
      tab={tab}
      onTab={setTab}
    >
      {tab === 'details' && <Details def={def} live={live} s={s} edit={edit} onClose={onClose} />}
      {tab === 'content' && (
        <ContentFields
          value={{ description: def.description, details: def.details, care: def.care ?? '', shipping: def.shipping ?? '' }}
          onChange={edit}
        />
      )}
      {tab === 'images' && <Images def={def} live={live} edit={edit} />}
      {tab === 'options' && (
        <>
          <Sizes def={def} sizes={sizes} edit={edit} />
          <Options def={def} extras={extras} edit={edit} />
          {showsPricing(live) && (
            <>
              <PricingMode product={live} mode={def.pricing} onChange={(m) => edit({ pricing: m })} />
              <VariantPrices
                product={live}
                onChange={(key, n) => s.setVariantPrice(id, key, n)}
                onReset={() => { edit({ variantPrices: {} }); notify('Variant prices reset') }}
              />
            </>
          )}
        </>
      )}
    </EditorScreen>
  )
}

// ── Details ────────────────────────────────────────────────────────────────

function Details({ def, live, s, edit, onClose }) {
  const usedIn = s.allPackages.filter((p) => p.slots.some((x) => x.productId === def.id))
  return (
    <div>
      <Section>
        <div className="flex items-center justify-between gap-4">
          <p className="text-14-r text-type-0">Show on store</p>
          <Switch checked={!live.hidden} onChange={(on) => { edit({ hidden: !on }); notify(on ? `${live.name} is in the store` : `${live.name} hidden from the store`) }} label="Show on store" />
        </div>
      </Section>
      <Section title="How it’s listed">
        <FilledField label="Name" value={def.name} onChange={(v) => edit({ name: v })} limit={LIMITS.name} placeholder="Eg. Wooden Photo Block" error={!def.name.trim() ? 'Give it a name — it shows as “Untitled product”' : null} />
        <FilledField label="Tagline" value={def.tagline} onChange={(v) => edit({ tagline: v })} limit={LIMITS.tagline} placeholder="One line under the name" hint="Small text with the title" multiline />
        <FilledField label="Badge" value={def.badge} onChange={(v) => edit({ badge: v })} limit={LIMITS.badge} placeholder="Eg. New" hint="A small label on the product card. Empty for none" />
        <div>
          <p className="mb-2 text-14-r text-type-1">Category</p>
          <Select pill label="Category" value={def.category} options={s.categories.filter((c) => c.id !== 'digital').map((c) => ({ value: c.id, label: c.name }))} onChange={(v) => edit({ category: v })} className="w-full" />
          <p className="mt-1.5 text-11-r text-type-2">Where it’s listed in the store</p>
        </div>
      </Section>
      <Section title="Delete">
        {usedIn.length > 0 && (
          <p className="flex gap-2 rounded-xl bg-amber-50 px-3 py-2.5 text-12-r-p text-amber-800">
            <Warning size={16} className="mt-px shrink-0" />
            In {usedIn.map((p) => p.name).join(', ')}. Deleting it takes it out of {usedIn.length === 1 ? 'that package' : 'those packages'} too.
          </p>
        )}
        <Button
          variant="outline"
          size="sm"
          className="self-start text-destructive max-sm:h-10 max-sm:w-full"
          onClick={() => {
            if (!window.confirm(`Delete “${live.name}”? Clients can no longer order it${usedIn.length ? ', and it’s removed from your packages' : ''}.`)) return
            onClose()
            s.deleteProduct(def.id)
            notify(`${live.name} deleted`)
          }}
        >
          <Trash size={14} /> Delete product
        </Button>
      </Section>
    </div>
  )
}

// ── Images ─────────────────────────────────────────────────────────────────

/** Downscales an upload to a JPEG small enough to keep a few per product in localStorage (~100KB). */
export function readImage(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      const scale = Math.min(1, 1000 / Math.max(img.naturalWidth, img.naturalHeight))
      const c = document.createElement('canvas')
      c.width = Math.round(img.naturalWidth * scale)
      c.height = Math.round(img.naturalHeight * scale)
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height)
      URL.revokeObjectURL(url)
      resolve({ src: c.toDataURL('image/jpeg', 0.8), w: c.width, h: c.height })
    }
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('unreadable')) }
    img.src = url
  })
}

function Images({ def, live, edit }) {
  const input = useRef(null)
  const [busy, setBusy] = useState(false)
  const room = LIMITS.images - def.images.length

  const upload = async (files) => {
    const list = [...files].filter((f) => f.type.startsWith('image/'))
    if (!list.length) return
    if (list.length > room) notify(`Only ${room} more ${room === 1 ? 'image fits' : 'images fit'} — up to ${LIMITS.images} per product`)
    setBusy(true)
    const added = []
    let size = storeSize()
    for (const f of list.slice(0, room)) {
      try {
        const img = await readImage(f)
        if (size + img.src.length > STORE_BUDGET) { notify('No room for more images — remove some from your products first'); break }
        size += img.src.length
        added.push(img)
      } catch { notify(`Couldn’t read ${f.name}`) }
    }
    setBusy(false)
    if (added.length) {
      edit((p) => ({ images: [...p.images, ...added].slice(0, LIMITS.images) }))
      notify(added.length === 1 ? 'Image added' : `${added.length} images added`)
    }
  }
  const move = (i, to) => edit((p) => {
    const images = [...p.images]
    const [img] = images.splice(i, 1)
    images.splice(to, 0, img)
    return { images }
  })

  return (
    <div>
      <Section title="Product images" hint={`Shown on the product card and page. The first is the cover. Up to ${LIMITS.images}.`}>
        <div className="grid grid-cols-3 gap-2">
          {def.images.map((img, i) => (
            <div key={i} className="group relative aspect-square overflow-hidden rounded-xl bg-surface-2">
              <img src={img.src} alt={`Image ${i + 1}`} className="h-full w-full object-cover" />
              {i === 0 && <span className="absolute left-1.5 top-1.5 rounded-full bg-primary px-2 py-0.5 text-11-m text-primary-foreground">Cover</span>}
              <div className="absolute inset-x-1.5 bottom-1.5 flex justify-end gap-1">
                {i > 0 && <ImageAction label="Make cover" onClick={() => { move(i, 0); notify('Cover changed') }}><Star size={13} /></ImageAction>}
                {i > 0 && <ImageAction label="Move earlier" onClick={() => move(i, i - 1)}><ArrowLeft size={13} /></ImageAction>}
                {i < def.images.length - 1 && <ImageAction label="Move later" onClick={() => move(i, i + 1)}><ArrowRight size={13} /></ImageAction>}
                <ImageAction label="Remove image" onClick={() => edit((p) => ({ images: p.images.filter((_, k) => k !== i) }))}><X size={13} /></ImageAction>
              </div>
            </div>
          ))}
          {room > 0 && (
            <button
              onClick={() => input.current?.click()}
              disabled={busy}
              className="flex aspect-square flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-border text-12-m text-type-2 transition hover:border-type-3 hover:text-type-0 disabled:opacity-50"
            >
              <UploadSimple size={18} />
              {busy ? 'Adding…' : 'Add images'}
            </button>
          )}
        </div>
        <input ref={input} type="file" accept="image/*" multiple hidden onChange={(e) => { upload(e.target.files); e.target.value = '' }} />
        {!def.images.length && <p className="text-12-r-p text-type-3">No images yet: the card shows the preview below with the client’s photo instead.</p>}
      </Section>
      <Section title="Preview with the client’s photo" hint="The store also shows the product with the client’s own photo in it. Pick the look closest to yours.">
        <div className="flex gap-3">
          <div className="w-[112px] shrink-0 overflow-hidden rounded-xl">
            <ProductMockup product={live} className="h-full w-full" />
          </div>
          <div className="min-w-0 flex-1 space-y-3">
            <div>
              <p className="mb-1.5 text-13-m text-type-0">Look</p>
              <Select label="Preview look" value={def.style} options={LOOKS.map((l) => ({ value: l.id, label: l.label }))} onChange={(v) => edit({ style: v })} className="w-full" />
            </div>
            <Row label="Landscape photos" hint="Clients can turn the crop sideways">
              <Switch checked={def.allowOrientation} onChange={(on) => edit({ allowOrientation: on })} label="Allow landscape photos" />
            </Row>
          </div>
        </div>
      </Section>
    </div>
  )
}

function ImageAction({ label, onClick, children }) {
  return (
    <button onClick={onClick} aria-label={label} title={label} className="grid h-7 w-7 place-items-center rounded-full bg-surface-1/90 text-type-0 shadow-sm backdrop-blur transition hover:bg-surface-1">
      {children}
    </button>
  )
}

// ── Sizes ──────────────────────────────────────────────────────────────────

function Sizes({ def, sizes, edit }) {
  const setSizes = (fn) => edit((p) => ({ options: p.options.map((o) => (o.id === 'size' ? { ...o, values: fn(o.values) } : o)) }))
  const setSize = (sid, patch) => setSizes((vals) => vals.map((v) => {
    if (v.id !== sid) return v
    const next = { ...v, ...patch }
    return { ...next, label: sizeLabel(next.w, next.h) }
  }))
  const addSize = () => setSizes((vals) => {
    const last = vals[vals.length - 1]
    const w = Math.min(LIMITS.inches, last.w + 4)
    const h = Math.min(LIMITS.inches, last.h + 4)
    return [...vals, { id: nextId('z', vals), label: sizeLabel(w, h), w, h, price: Math.round(last.price * 1.4) }]
  })
  const setBook = (patch) => edit((p) => ({ book: { ...p.book, ...patch } }))

  return (
    <>
      <Section title="How photos work">
        <Select pill label="How photos work" value={def.mode} options={MODES.map((m) => ({ value: m.id, label: m.label }))} onChange={(v) => edit({ mode: v })} className="w-full" />
        {def.mode === 'set' && (
          <Row label="Photos per item" hint="The client picks photos in multiples of this">
            <NumberInput value={def.setSize} onChange={(n) => edit({ setSize: n })} min={2} max={LIMITS.setSize} label="Photos per item" />
          </Row>
        )}
        {def.mode === 'book' && (
          <>
            <Row label="Photos included" hint="In the size price">
              <NumberInput value={def.book.min} onChange={(n) => setBook({ min: n })} min={1} max={LIMITS.bookPhotos} label="Photos included" />
            </Row>
            <Row label="Most photos" hint={def.book.max < def.book.min ? 'Can’t be below the included photos' : 'The most a client can add'}>
              <NumberInput value={def.book.max} onChange={(n) => setBook({ max: n })} min={1} max={LIMITS.bookPhotos} label="Most photos" />
            </Row>
            <Row label="Each extra photo" hint="Above the included photos">
              <PriceInput pill value={def.book.perExtra} onChange={(n) => setBook({ perExtra: n ?? 0 })} label="Price per extra photo" className="w-24 sm:w-28" />
            </Row>
          </>
        )}
        <p className="flex gap-2 rounded-xl bg-surface-2 px-3 py-2.5 text-12-r-p text-type-2">
          <Info size={16} className="mt-px shrink-0" />
          {MODE_HINT[def.mode]}
        </p>
      </Section>
      <Section title="Sizes" hint="Width × height in inches sets the shape of the client’s crop">
        <ul className="space-y-4 rounded-2xl border border-border bg-surface-0 p-4">
          {sizes.map((v) => (
            <li key={v.id} className="flex items-center gap-2">
              <span className="flex shrink-0 items-center gap-1">
                <NumberInput value={v.w} onChange={(n) => setSize(v.id, { w: n })} min={1} max={LIMITS.inches} label={`${v.label} width`} />
                <span className="text-12-r text-type-3">×</span>
                <NumberInput value={v.h} onChange={(n) => setSize(v.id, { h: n })} min={1} max={LIMITS.inches} label={`${v.label} height`} />
                <span className="text-12-r text-type-3">in</span>
              </span>
              <span className="flex-1" />
              <PriceInput pill value={v.price} onChange={(n) => setSize(v.id, { price: n ?? 0 })} label={`${v.label} price`} className="w-24 sm:w-28" />
              <RemoveButton trash label={`Remove ${v.label}`} disabled={sizes.length === 1} onClick={() => setSizes((vals) => vals.filter((x) => x.id !== v.id))} />
            </li>
          ))}
        </ul>
        <Button variant="outline" size="sm" className="self-start max-sm:h-10 max-sm:w-full" disabled={sizes.length >= LIMITS.sizes} onClick={addSize}>
          <Plus size={14} /> Add a size
        </Button>
        {sizes.length === 1 && <p className="text-12-r text-type-3">A product needs at least one size.</p>}
        {sizes.length >= LIMITS.sizes && <p className="text-12-r text-type-3">Up to {LIMITS.sizes} sizes per product.</p>}
      </Section>
    </>
  )
}

// ── Options ────────────────────────────────────────────────────────────────

function Options({ def, extras, edit }) {
  const setOption = (oid, fn) => edit((p) => ({ options: p.options.map((o) => (o.id === oid ? { ...o, ...fn(o) } : o)) }))
  const addOption = () => edit((p) => {
    const id = nextId('o', p.options.filter((o) => o.id !== 'size'))
    return { options: [...p.options, blankOption(id)] }
  })
  return (
    <>
      <Section title="Options">
        {extras.length === 0 && (
          <p className="rounded-xl bg-surface-2 p-3 text-13-r-p text-type-2">No options yet: clients just pick a size. Add one for things like a finish or a colour.</p>
        )}
        <div className="space-y-4">
          {extras.map((o) => (
            <OptionCard key={o.id} option={o} onChange={(fn) => setOption(o.id, fn)} onRemove={() => edit((p) => ({ options: p.options.filter((x) => x.id !== o.id) }))} />
          ))}
        </div>
        <AddButton disabled={extras.length >= LIMITS.options} onClick={addOption}>Add Option</AddButton>
        {extras.length >= LIMITS.options && <p className="text-12-r text-type-3">Up to {LIMITS.options} options per product.</p>}
      </Section>
    </>
  )
}

// ── Small fields ───────────────────────────────────────────────────────────

function Row({ label, hint, children }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div className="min-w-0">
        <p className="text-14-r text-type-0">{label}</p>
        {hint && <p className="text-12-r text-type-2">{hint}</p>}
      </div>
      {children}
    </div>
  )
}
