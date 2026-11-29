import { useMemo, useRef, useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { ArrowDown, ArrowUp, Plus, Trash, UploadSimple } from '@phosphor-icons/react'
import { useCatalogs, useStoreDraft, HERO_IMAGES, LIMITS, STORE_BUDGET, STORE_COPY, heroImage, resolveCopy, storeSize } from '../../data/storeConfig'
import { getPhoto, photos } from '../../data/gallery'
import ProductMockup from '../../components/ProductMockup'
import { cn } from '../../lib/utils'
import { Segmented } from '../../gallery/templates/cover/controls'
import { Select } from '../components/ui'
import { readImage } from './CustomProductEditor'
import { notify } from '../../gallery/lib/actions'
import { Section, Switch, TextField } from '../../gallery/templates/cover/controls'
import { Button } from '../../components/ui'
import { IconButton } from '../components/ui'
import EditorScreen, { ScreenContext } from './EditorScreen'

const TABS = [
  { id: 'hero', label: 'First fold' },
  { id: 'sections', label: 'Sections' },
  { id: 'faq', label: 'FAQ' },
]

/** The home page sections the Sections tab edits (the FAQ has its own tab). */
const SECTIONS = [
  { id: 'categories', label: 'Shop by category', hint: 'A card for each category, linking to its products' },
  { id: 'bestsellers', label: 'Most ordered', hint: 'Every product on sale, in a row clients drag through' },
  { id: 'packages', label: 'Packages', hint: 'Your packages on a dark band. {save} is the biggest saving in %.' },
]

const SECTION_NAMES = { categories: 'Shop by category', bestsellers: 'Most ordered', packages: 'Packages', faq: 'FAQ' }

/**
 * /dashboard/store/:catalogId/page — the words on the catalog's store home page, edited full screen
 * as a live preview editor (the same `EditorScreen` the product and package editors use). First fold:
 * the hero's headline, intro, buttons, its three images, badge and price card. Sections: the order of the
 * sections below the hero, then show or hide each one and change its eyebrow and heading. FAQ: the questions, their order, and the section's heading.
 * Edits are a draft (`useStoreDraft`) until Save; leaving with unsaved changes asks first.
 */
export default function StorePageScreen() {
  const { catalogId } = useParams()
  const { catalogs } = useCatalogs()
  if (!catalogs.some((c) => c.id === catalogId)) return <Navigate to="/dashboard/store" replace />
  return <Screen key={catalogId} catalogId={catalogId} />
}

function Screen({ catalogId }) {
  const s = useStoreDraft(catalogId)
  const navigate = useNavigate()
  const [tab, setTab] = useState('hero')
  const [section, setSection] = useState('categories') // the Sections tab's last-touched section
  const listUrl = `/dashboard/store/${catalogId}`
  const name = s.catalog?.name ?? 'Catalog'
  const copy = useMemo(() => resolveCopy(s.copy), [s.copy])

  const ctx = useMemo(() => ({
    eyebrow: `${name} · Store page`,
    backLabel: name,
    previewSrc: `/preview/store?catalog=${catalogId}`,
    previewHref: `/store?catalog=${catalogId}`,
    previewLabel: 'Store home page',
    dirty: s.dirty,
    onBack: () => {
      if (s.dirty && !window.confirm('Leave without saving? Your changes to the store page will be lost.')) return
      navigate(listUrl)
    },
    onSave: () => { s.save(); notify('Store page saved') },
    onDismiss: s.dismiss,
  }), [s, name, catalogId, listUrl, navigate])

  // Raw stored values, so a cleared field stays empty (and shows the delivered words as its placeholder).
  const raw = s.copy ?? {}
  const hero = raw.hero ?? {}
  const setHero = (patch) => s.setCopy((c) => ({ ...c, hero: { ...c.hero, ...patch } }))
  const sec = (id) => raw.sections?.[id] ?? {}
  const setSec = (id, patch) => s.setCopy((c) => ({ ...c, sections: { ...c.sections, [id]: { ...c.sections?.[id], ...patch } } }))
  const faq = raw.faq ?? STORE_COPY.faq
  const setFaq = (list) => s.setCopy((c) => ({ ...c, faq: list }))

  const setOrder = (order) => s.setCopy((c) => ({ ...c, order }))

  const target = tab === 'hero' ? 'top' : tab === 'faq' ? 'faq' : section
  const text = (v, fallback) => (typeof v === 'string' ? v : fallback)

  return (
    <ScreenContext.Provider value={ctx}>
      <EditorScreen
        title="Store page"
        subtitle={name}
        tabs={TABS}
        tab={tab}
        onTab={setTab}
        preview={copy}
        target={target}
        resetLabel="Reset page"
        onReset={s.copy ? () => { s.resetCopy(); notify('Store page reset') } : undefined}
      >
        {tab === 'hero' && (
          <div>
            <Section title="Headline" hint="The first thing clients read when they open the store.">
              <TextField label="Headline" value={text(hero.title, STORE_COPY.hero.title)} onChange={(v) => setHero({ title: v })} limit={LIMITS.headline} placeholder={STORE_COPY.hero.title} hint="Empty uses the original headline" multiline />
              <TextField label="Intro" value={text(hero.body, STORE_COPY.hero.body)} onChange={(v) => setHero({ body: v })} limit={LIMITS.intro} placeholder={STORE_COPY.hero.body} hint="{photographer} shows your name, linking to your portfolio" multiline />
            </Section>
            <Section title="Buttons">
              <TextField label="Main button" value={text(hero.primary, STORE_COPY.hero.primary)} onChange={(v) => setHero({ primary: v })} limit={LIMITS.cta} placeholder={STORE_COPY.hero.primary} hint="Opens the shop" />
              <TextField
                label="Second button"
                value={text(hero.secondary, STORE_COPY.hero.secondary)}
                onChange={(v) => setHero({ secondary: v })}
                limit={LIMITS.cta}
                placeholder={STORE_COPY.hero.secondary}
                hint="Opens your packages"
                enabled={copy.hero.showSecondary}
                onToggle={(on) => setHero({ showSecondary: on })}
              />
            </Section>
            <HeroImages s={s} copy={copy} />
            <Section title="Extras">
              <Row label="Photo count badge" hint={'“120 photos from …” above the headline'}>
                <Switch checked={copy.hero.badge} onChange={(on) => setHero({ badge: on })} label="Photo count badge" />
              </Row>
              <Row label="Packages price card" hint={'“Packages from $…” on the photos. Needs a package on sale.'}>
                <Switch checked={copy.hero.priceCard} onChange={(on) => setHero({ priceCard: on })} label="Packages price card" />
              </Row>
            </Section>
          </div>
        )}

        {tab === 'sections' && (
          <div>
            <Section title="Order" hint="The hero always comes first. Move the sections below it.">
              <ul className="space-y-1.5">
                {copy.order.map((id, i) => (
                  <li key={id} className={cn('flex items-center gap-1 rounded-xl bg-surface-2 p-1.5 pl-3 transition', !copy.sections[id].show && 'opacity-60')}>
                    <span className="w-5 shrink-0 text-12-m tabular-nums text-type-3">{i + 1}</span>
                    <span className="min-w-0 flex-1 py-1">
                      <span className="block truncate text-13-m text-type-0">{SECTION_NAMES[id]}</span>
                      <span className="block truncate text-12-r text-type-2">{copy.sections[id].show ? copy.sections[id].title.replaceAll('{save}', '…') : 'Hidden'}</span>
                    </span>
                    <IconButton small label={`Move ${SECTION_NAMES[id]} up`} disabled={i === 0} onClick={() => { setOrder(move(copy.order, i, -1)); setSection(id) }}><ArrowUp size={14} /></IconButton>
                    <IconButton small label={`Move ${SECTION_NAMES[id]} down`} disabled={i === copy.order.length - 1} onClick={() => { setOrder(move(copy.order, i, 1)); setSection(id) }}><ArrowDown size={14} /></IconButton>
                  </li>
                ))}
              </ul>
            </Section>
            {copy.order.filter((id) => id !== 'faq').map((id) => SECTIONS.find((x) => x.id === id)).map((x) => (
              // Touching a section's controls scrolls the preview to it.
              <div key={x.id} onFocusCapture={() => setSection(x.id)} onPointerDown={() => setSection(x.id)}>
                <SectionCopy
                  {...x}
                  values={sec(x.id)}
                  live={copy.sections[x.id]}
                  onChange={(patch) => setSec(x.id, patch)}
                />
              </div>
            ))}
          </div>
        )}

        {tab === 'faq' && (
          <div>
            <SectionCopy id="faq" label="FAQ section" hint="Questions clients often ask, at the bottom of the page" values={sec('faq')} live={copy.sections.faq} onChange={(patch) => setSec('faq', patch)} />
            <Section title={`Questions · ${faq.length}/${LIMITS.faq}`} hint="Questions without any text are left out. The first one shows open.">
              {faq.map((f, i) => (
                <div key={f.id} className="space-y-3 rounded-xl border border-border p-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-12-m text-type-2">Question {i + 1}</p>
                    <div className="flex items-center gap-0.5">
                      <IconButton small label="Move up" disabled={i === 0} onClick={() => setFaq(move(faq, i, -1))}><ArrowUp size={14} /></IconButton>
                      <IconButton small label="Move down" disabled={i === faq.length - 1} onClick={() => setFaq(move(faq, i, 1))}><ArrowDown size={14} /></IconButton>
                      <IconButton small label="Remove question" onClick={() => setFaq(faq.filter((x) => x.id !== f.id))}><Trash size={14} /></IconButton>
                    </div>
                  </div>
                  <TextField label="Question" value={f.q} onChange={(v) => setFaq(faq.map((x) => (x.id === f.id ? { ...x, q: v } : x)))} limit={LIMITS.question} placeholder="What clients ask" />
                  <TextField label="Answer" value={f.a} onChange={(v) => setFaq(faq.map((x) => (x.id === f.id ? { ...x, a: v } : x)))} limit={LIMITS.answer} placeholder="Your answer" multiline />
                </div>
              ))}
              {faq.length === 0 && <p className="text-13-r text-type-2">No questions, so the FAQ section is hidden.</p>}
              <Button
                variant="outline"
                size="sm"
                className="self-start max-sm:h-10 max-sm:w-full"
                disabled={faq.length >= LIMITS.faq}
                onClick={() => setFaq([...faq, { id: `f${Date.now().toString(36)}`, q: '', a: '' }])}
              >
                <Plus size={14} /> Add question
              </Button>
            </Section>
          </div>
        )}
      </EditorScreen>
    </ScreenContext.Provider>
  )
}

/**
 * The hero's three pictures. Each is a photo (from the gallery, or uploaded) or a product on sale shown
 * as its mockup, with the gallery photo it shows. "Use default" puts the delivered picture back.
 */
function HeroImages({ s, copy }) {
  const onSale = s.allProducts.filter((p) => !p.hidden)
  const setSlot = (i, patch) => s.setCopy((c) => {
    const images = [...(c.hero?.images ?? [null, null, null])]
    if (patch === null) images[i] = null
    else {
      // The first change starts from what the slot shows now.
      const now = heroImage(i, images[i], onSale)
      const base = images[i] ?? { kind: now.kind, photo: now.kind === 'photo' ? now.photo : null, upload: null, product: now.product?.id ?? null }
      images[i] = { ...base, ...patch }
    }
    return { ...c, hero: { ...c.hero, images } }
  })
  return (
    <Section title="Images" hint="The three pictures beside the headline. Photos come from the gallery, or upload your own.">
      {HERO_IMAGES.map((d, i) => (
        <HeroSlot key={i} label={d.label} img={heroImage(i, copy.hero.images[i], onSale)} products={onSale} onChange={(patch) => setSlot(i, patch)} />
      ))}
    </Section>
  )
}

function HeroSlot({ label, img, products, onChange }) {
  const [open, setOpen] = useState(false)
  const [more, setMore] = useState(24)
  const [busy, setBusy] = useState(false)
  const input = useRef(null)
  const isProduct = img.kind === 'product'

  const upload = async (file) => {
    if (!file?.type.startsWith('image/')) return
    setBusy(true)
    try {
      const up = await readImage(file)
      if (storeSize() + up.src.length > STORE_BUDGET) notify('No room for this photo — remove some product images first')
      else { onChange({ kind: 'photo', upload: up }); setOpen(false); notify('Photo uploaded') }
    } catch { notify(`Couldn’t read ${file.name}`) }
    setBusy(false)
  }

  return (
    <div className="space-y-3 rounded-xl border border-border p-3">
      <div className="flex items-center justify-between gap-2">
        <p className="text-12-m text-type-2">{label}</p>
        {img.custom && (
          <button onClick={() => { onChange(null); setOpen(false) }} className="rounded-full px-2 py-1 text-12-m text-type-2 transition hover:bg-surface-2 hover:text-type-0">
            Use default
          </button>
        )}
      </div>
      <Segmented
        options={[{ id: 'photo', label: 'Photo' }, { id: 'product', label: 'Product' }]}
        value={img.kind}
        onChange={(kind) => kind !== img.kind && (kind === 'photo' || products.length) && onChange({ kind })}
      />
      {isProduct && (
        <Select
          label="Product"
          className="w-full"
          value={img.product.id}
          onChange={(id) => onChange({ product: id })}
          options={products.map((p) => ({ value: p.id, label: p.name }))}
        />
      )}
      <div className="flex items-center gap-3">
        <div className="w-16 shrink-0 overflow-hidden rounded-lg bg-surface-2 ring-1 ring-black/5">
          {isProduct
            ? <ProductMockup product={img.product} items={img.photo ? [{ photoId: img.photo }] : undefined} className="aspect-square" scene={false} />
            : <img src={img.upload?.src ?? getPhoto(img.photo).src} alt="" className="aspect-square w-full object-cover" />}
        </div>
        <div className="flex min-w-0 flex-1 flex-wrap gap-1.5">
          <button onClick={() => setOpen((v) => !v)} aria-expanded={open} className="flex h-9 items-center rounded-full bg-surface-2 px-3.5 text-13-m text-type-0 transition hover:bg-[#ececec]">
            {open ? 'Close' : isProduct ? 'Photo in it' : 'Change photo'}
          </button>
          {!isProduct && (
            <button onClick={() => input.current?.click()} disabled={busy} className="flex h-9 items-center gap-1.5 rounded-full px-3 text-13-m text-type-1 transition hover:bg-surface-2 hover:text-type-0 disabled:opacity-50">
              <UploadSimple size={14} /> {busy ? 'Uploading…' : 'Upload'}
            </button>
          )}
          {isProduct && img.photo && (
            <button onClick={() => onChange({ photo: null })} className="flex h-9 items-center rounded-full px-3 text-13-m text-type-2 transition hover:bg-surface-2 hover:text-type-0">
              Product’s own photo
            </button>
          )}
          <input ref={input} type="file" accept="image/*" hidden onChange={(e) => { upload(e.target.files?.[0]); e.target.value = '' }} />
        </div>
      </div>
      {open && (
        <div>
          <div className="grid grid-cols-4 gap-1.5">
            {photos.slice(0, more).map((x) => (
              <button
                key={x.id}
                onClick={() => { onChange({ photo: x.id, upload: null }); setOpen(false) }}
                aria-label="Use this photo"
                aria-pressed={!img.upload && img.photo === x.id}
                className={cn('aspect-square overflow-hidden rounded-md ring-offset-2 transition hover:opacity-90', !img.upload && img.photo === x.id && 'ring-2 ring-type-0')}
              >
                <img src={x.thumb ?? x.src} alt="" loading="lazy" className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
          {more < photos.length && (
            <button onClick={() => setMore((m) => m + 24)} className="mt-2 w-full rounded-full py-2 text-13-m text-type-1 transition hover:bg-surface-2">
              Show more
            </button>
          )}
        </div>
      )}
    </div>
  )
}

/** Show / hide, eyebrow and heading for one home page section. */
function SectionCopy({ id, label, hint, values, live, onChange }) {
  const d = STORE_COPY.sections[id]
  return (
    <Section title={label} hint={hint}>
      <Row label="Show on the page" hint={live.show ? 'Clients see this section' : 'Hidden from clients'}>
        <Switch checked={live.show} onChange={(on) => onChange({ show: on })} label={`Show ${label}`} />
      </Row>
      <TextField label="Eyebrow" value={typeof values.eyebrow === 'string' ? values.eyebrow : d.eyebrow} onChange={(v) => onChange({ eyebrow: v })} limit={LIMITS.eyebrow} placeholder="Small label above the heading" hint="Optional" enabled={live.show} />
      <TextField label="Heading" value={typeof values.title === 'string' ? values.title : d.title} onChange={(v) => onChange({ title: v })} limit={LIMITS.heading} placeholder={d.title} hint="Empty uses the original heading" enabled={live.show} multiline />
    </Section>
  )
}

function Row({ label, hint, children }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div>
        <p className="text-13-m text-type-0">{label}</p>
        {hint && <p className="text-12-r text-type-2">{hint}</p>}
      </div>
      {children}
    </div>
  )
}

const move = (list, i, by) => {
  const next = [...list]
  const [x] = next.splice(i, 1)
  next.splice(i + by, 0, x)
  return next
}
