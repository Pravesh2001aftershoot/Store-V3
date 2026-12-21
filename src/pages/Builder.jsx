import { useEffect, useMemo, useReducer, useRef, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import * as Dialog from '@radix-ui/react-dialog'
import {
  X, Check, CheckCircle, ArrowLeft, ArrowRight, ArrowsOut, CaretLeft, CaretRight, MagnifyingGlassMinus, MagnifyingGlassPlus,
  ArrowCounterClockwise, Rectangle, Warning, Hand, Trash, PencilSimple, Tag, ShieldCheck, Info, Swap, PlusCircle, DownloadSimple, UserFocus,
} from '@phosphor-icons/react'
import { productById, packageById } from '../data/catalog'
import { gallery, photos, getPhoto } from '../data/gallery'
import {
  cellAspect, defaultOrientation, defaultVariant, lineQty, lineTotal, packagePrice, packageValue, requirement, requirementText,
  sizeOf, unitPrice, validate, variantLabel, bookExtras, frameInches,
} from '../lib/pricing'
import { sizeLabel, sizeUnitPref } from '../lib/units'
import { DEFAULT_CROP } from '../lib/crop'
import { useStore } from '../state/store'
import { AnimatedNumber, Badge, Button, Chip, IconButton, Slider, Tabs, ToastStack, useIsPhone } from '../components/ui'
import FacePane, { FaceStack, MATCH } from '../gallery/components/FacePane'
import { people, withFaces } from '../gallery/data/faces'
import CropEditor from '../components/CropEditor'
import OptionGroup from '../components/OptionGroup'
import CroppedImage from '../components/CroppedImage'
import ProductMockup from '../components/ProductMockup'
import PhotographerLink from '../components/PhotographerLink'
import { cn, money, plural } from '../lib/utils'

/** `Rectangle` stood upright, for the portrait orientation tab. */
const PortraitIcon = (props) => <Rectangle {...props} className={cn(props.className, 'rotate-90')} />

const ease = [0.22, 1, 0.36, 1]
const STEPS = ['Photos', 'Crop', 'Review']

// ---------------------------------------------------------------------------
// Wizard state machine
//
//   PHOTOS ⇄ CROP ⇄ REVIEW        (plus pills: jump to any earlier step, or later once every item is valid)
//
// `step`, the item being filled (`active`) and the photo being cropped (`cropIndex`) live in one reducer.
// Every step change goes through `goTo` in Builder, which holds the single guard (`firstInvalid`).

const STEP = { PHOTOS: 0, CROP: 1, REVIEW: 2 }

function wizardReducer(s, a) {
  switch (a.type) {
    case 'goto':
      return { ...s, step: a.step, cropIndex: a.cropIndex ?? s.cropIndex }
    case 'slot':
      return { ...s, active: a.index }
    case 'crop':
      return { ...s, cropIndex: typeof a.index === 'function' ? a.index(s.cropIndex) : a.index }
    case 'restructured': // slots were split/merged by a variant switch
      return { ...s, cropIndex: a.cropIndex, active: Math.min(s.active, a.slotCount - 1) }
    default:
      return s
  }
}

// ---------------------------------------------------------------------------
// setup

function initFrom(kind, id, params, lines) {
  if (kind === 'product') {
    const product = productById[id]
    return { kind, productId: id, slots: [{ key: 'main', product, variant: defaultVariant(product, params), qty: null, photos: [] }] }
  }
  if (kind === 'package') {
    const pkg = packageById[id]
    return {
      kind,
      packageId: id,
      slots: pkg.slots.map((s) => {
        const product = productById[s.productId]
        return { key: s.id, product, variant: defaultVariant(product, s.variant), qty: s.qty, photos: [] }
      }),
    }
  }
  const line = lines.find((l) => l.id === id)
  if (!line) return null
  if (line.kind === 'package') {
    const pkg = packageById[line.packageId]
    return {
      kind: 'package',
      editId: id,
      packageId: line.packageId,
      slots: line.slots.map((s) => {
        const product = productById[s.productId]
        return { key: s.slotId, product, variant: s.variant, qty: pkg.slots.find((x) => x.id === s.slotId).qty, photos: s.photos }
      }),
    }
  }
  const product = productById[line.productId]
  return { kind: 'product', editId: id, productId: line.productId, slots: [{ key: 'main', product, variant: line.variant, qty: null, photos: line.photos }] }
}

const slotTotal = (s) => lineTotal(s.product, s.variant, s.photos.length)

// ---------------------------------------------------------------------------
// variant switching (product builds only — package variants are fixed)

const sameVariant = (a, b) => Object.keys({ ...a, ...b }).every((k) => a[k] === b[k])

const findTwin = (slots, si, product, variant) =>
  slots.findIndex((s, i) => i !== si && s.product.id === product.id && sameVariant(s.variant, variant))

/** Position of a photo in the flattened crop list. */
const flatIndex = (slots, key, pi) => {
  let n = 0
  for (const s of slots) {
    if (s.key === key) return n + pi
    n += s.photos.length
  }
  return 0
}

/**
 * Move a single photo to another variant of the same product.
 * Joins an existing item with that exact variant, otherwise becomes a new item
 * placed right after its source. A lone photo just switches its item in place.
 */
function switchPhotoVariant(slots, si, pi, variant) {
  const src = slots[si]
  const entry = src.photos[pi]
  const next = slots.map((s) => ({ ...s, photos: [...s.photos] }))
  const ti = findTwin(slots, si, src.product, variant)
  let at
  let outcome
  if (ti > -1) {
    next[si].photos.splice(pi, 1)
    next[ti].photos.push(entry)
    at = { key: next[ti].key, pi: next[ti].photos.length - 1 }
    outcome = 'joined'
  } else if (src.photos.length === 1) {
    next[si].variant = variant
    at = { key: src.key, pi: 0 }
    outcome = 'switched'
  } else {
    next[si].photos.splice(pi, 1)
    const added = { key: `split-${Math.random().toString(36).slice(2, 8)}`, product: src.product, variant, qty: null, photos: [entry], split: true }
    next.splice(si + 1, 0, added)
    at = { key: added.key, pi: 0 }
    outcome = 'split'
  }
  const kept = next.filter((s) => s.photos.length)
  return { slots: kept, index: flatIndex(kept, at.key, at.pi), outcome }
}

/** Switch every photo in an item; merges into an identical item if one exists. */
function switchSlotVariant(slots, si, pi, variant) {
  const src = slots[si]
  const ti = findTwin(slots, si, src.product, variant)
  if (ti > -1) {
    const next = slots.map((s, i) => (i === ti ? { ...s, photos: [...s.photos, ...src.photos] } : s)).filter((_, i) => i !== si)
    const key = slots[ti].key
    return { slots: next, index: flatIndex(next, key, slots[ti].photos.length + pi), outcome: 'merged' }
  }
  const next = slots.map((s, i) => (i === si ? { ...s, variant } : s))
  return { slots: next, index: flatIndex(next, src.key, pi), outcome: 'switched' }
}

// ---------------------------------------------------------------------------

function TopBar({ title, step, goTo, canGo, onClose, noCrop }) {
  const phone = useIsPhone()
  // Digital files have no crop: the steps are Photos and Review.
  const items = STEPS.map((label, i) => ({ id: i, label, disabled: !canGo(i) })).filter((t) => !(noCrop && t.id === STEP.CROP))
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-surface-0-90 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-[1600px] items-center justify-between gap-3 px-3 md:px-6">
        <div className="flex min-w-0 items-center gap-3 sm:flex-1">
          <IconButton size="lg" icon={X} label="Close" onClick={onClose} />
          <p className="hidden truncate text-14-sb md:block">{title}</p>
        </div>
        <Tabs
          variant="fill"
          size={phone ? 'lg' : 'md'}
          label="Steps"
          items={items}
          value={step}
          onChange={goTo}
          className="w-full min-w-0 max-w-[360px] max-sm:flex-1"
        />
        {/* The total lives in the bottom bar; this keeps the steps centred. */}
        <div aria-hidden className="hidden sm:block sm:flex-1" />
      </div>
    </header>
  )
}

function SlotPill({ slot, active, onClick, index, className }) {
  const [unit] = sizeUnitPref.use()
  const v = validate(slot.product, slot.photos.length, slot.qty)
  const req = requirement(slot.product, slot.qty)
  return (
    <button
      onClick={onClick}
      className={cn(
        'flex w-full shrink-0 items-center gap-3 rounded-xl border p-2 text-left transition',
        // the second line of the active outline is drawn inside the border: an outer ring gets clipped by the
        // scrolling row (no room above or beside it), which squares off the pill's rounded corners
        active ? 'border-edge-0 bg-surface-1 shadow-[inset_0_0_0_1px_var(--type-0)]' : 'border-border bg-surface-1 hover:border-edge-3',
        'max-lg:w-auto max-lg:pr-4',
        className
      )}
    >
      <div className="w-12 shrink-0 overflow-hidden rounded-lg">
        <ProductMockup product={slot.product} variant={slot.variant} items={slot.photos} className="aspect-square" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-13-m">
          {slot.qty > 1 && `${slot.qty} × `}
          {slot.product.name}
        </p>
        <p className="truncate text-12-r text-type-2">{variantLabel(slot.product, slot.variant, { unit })}</p>
      </div>
      <span className={cn('flex items-center gap-1 text-12-r tabular-nums', v.ok ? 'text-type-success' : 'text-type-2')}>
        {v.ok ? <CheckCircle size={16} weight="fill" /> : `${slot.photos.length}/${req.min === req.max ? req.max : req.min + '+'}`}
        <span className="sr-only">{index}</span>
      </span>
    </button>
  )
}

// ---------------------------------------------------------------------------
// Step 1 – Photos

function Lightbox({ index, setIndex, selected, onToggle }) {
  const photo = index != null ? photos[index] : null
  return (
    <Dialog.Root open={index != null} onOpenChange={(o) => !o && setIndex(null)}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-scrim-85" />
        <Dialog.Content aria-describedby={undefined} className="fixed inset-0 z-50 flex flex-col p-4 outline-none" onKeyDown={(e) => {
          if (e.key === 'ArrowRight') setIndex((index + 1) % photos.length)
          if (e.key === 'ArrowLeft') setIndex((index - 1 + photos.length) % photos.length)
        }}>
          <Dialog.Title className="sr-only">Photo preview</Dialog.Title>
          {photo && (
            <>
              <div className="flex items-center justify-between text-static-white">
                <p className="text-13-r text-static-white-60">
                  {photo.name} · {index + 1} / {photos.length}
                </p>
                <Dialog.Close asChild>
                  <IconButton variant="dark" size="lg" icon={X} label="Close" />
                </Dialog.Close>
              </div>
              <div className="relative flex flex-1 items-center justify-center py-4">
                <IconButton variant="dark" size="lg" icon={CaretLeft} label="Previous photo" onClick={() => setIndex((index - 1 + photos.length) % photos.length)} className="absolute left-0 z-10" />
                <AnimatePresence mode="wait">
                  <motion.img
                    key={photo.id}
                    src={photo.src}
                    alt=""
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="max-h-[78vh] max-w-full rounded object-contain"
                  />
                </AnimatePresence>
                <IconButton variant="dark" size="lg" icon={CaretRight} label="Next photo" onClick={() => setIndex((index + 1) % photos.length)} className="absolute right-0 z-10" />
              </div>
              <div className="flex justify-center">
                <Button size="xl" variant={selected(photo.id) ? 'light' : 'outline'} className={selected(photo.id) ? '' : 'border-static-white-35 bg-transparent text-static-white hover:bg-static-white-10'} onClick={() => onToggle(photo)} icon={selected(photo.id) ? <Check weight="bold" /> : undefined}>
                  {selected(photo.id) ? 'Selected' : 'Select photo'}
                </Button>
              </div>
            </>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

// `lightbox` / `setLightbox` live in Builder, so the bottom bar's selected thumbs can open the same preview.
function PhotosStep({ slot, toggle, selectMany, clear, lightbox, setLightbox }) {
  const phone = useIsPhone()
  const [col, setCol] = useState('All')
  // Face filter: the same "Find people" pane as the gallery (scan your face or pick key faces).
  // Left out when the gallery has no key faces (no local photos / faces.json).
  const [faceFilter, setFaceFilter] = useState({ ids: [], mode: 'any' })
  const [facesOpen, setFacesOpen] = useState(false)
  const byFace = faceFilter.ids.length > 0
  const inCol = photos.filter((p) => col === 'All' || p.collection === col)
  const visible = byFace ? withFaces(inCol, faceFilter.ids, faceFilter.mode) : inCol
  const faceLabel = faceFilter.ids.length === 1 ? '1 person' : `${faceFilter.ids.length} people${faceFilter.mode === 'all' ? ' together' : ''}`
  const clearFaces = () => setFaceFilter({ ids: [], mode: 'any' })
  const order = (id) => slot.photos.findIndex((p) => p.photoId === id)
  const req = requirement(slot.product, slot.qty)

  return (
    <div>
      <div className="sticky top-16 z-20 -mx-3 flex flex-wrap items-center justify-between gap-3 bg-surface-0-90 px-3 py-3 backdrop-blur-xl md:-mx-6 md:px-6">
        <Tabs
          size={phone ? 'lg' : 'md'}
          label="Collections"
          items={gallery.collections.map((c) => ({ id: c, label: c }))}
          value={col}
          onChange={setCol}
          className="min-w-0 max-w-full"
        />
        <div className="flex flex-wrap items-center gap-1">
          {people.length > 0 && (byFace ? (
            <span className="flex items-center gap-0.5">
              <Chip
                selected
                icon={<FaceStack ids={faceFilter.ids} />}
                count={visible.length}
                title={faceFilter.ids.length > 1 ? MATCH.find((m) => m.id === faceFilter.mode)?.hint : 'Change people'}
                onClick={() => setFacesOpen(true)}
              >
                {faceLabel}
              </Chip>
              <IconButton variant="ghost" size={phone ? 'lg' : 'sm'} icon={X} label="Show everyone" title="Show everyone" onClick={clearFaces} />
            </span>
          ) : (
            <Button variant="ghost" size={phone ? 'xl' : 'md'} icon={UserFocus} onClick={() => setFacesOpen(true)} aria-expanded={facesOpen}>
              People
            </Button>
          ))}
          {req.max > 1 && visible.length > 0 && (
            <Button variant="ghost" size={phone ? 'xl' : 'md'} onClick={() => selectMany(visible)}>
              {req.max >= 100 ? 'Select all' : slot.product.mode === 'book' ? `Fill to ${req.min}` : 'Fill selection'}
            </Button>
          )}
          {slot.photos.length > 0 && (
            <Button variant="ghost" size={phone ? 'xl' : 'md'} onClick={clear}>
              Clear
            </Button>
          )}
        </div>
      </div>

      <motion.div layout className="columns-2 gap-3 pt-2 sm:columns-3 xl:columns-4 2xl:columns-5">
        {visible.map((p, i) => {
          const o = order(p.id)
          const sel = o > -1
          return (
            <motion.div
              key={p.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease, delay: Math.min(i, 12) * 0.03 }}
              className="group relative mb-3 break-inside-avoid"
            >
              <button
                onClick={() => toggle(p)}
                className={cn('relative block w-full overflow-hidden transition-all duration-300', sel ? 'bg-primary p-1.5' : 'bg-transparent p-0')}
                aria-pressed={sel}
              >
                <img
                  src={p.thumb}
                  alt={p.name}
                  loading="lazy"
                  className={cn('block w-full transition-transform duration-700', !sel && 'group-hover:scale-[1.03]')}
                  style={{ aspectRatio: p.w / p.h }}
                />
                <span
                  className={cn(
                    'absolute right-3 top-3 grid h-7 min-w-7 place-items-center rounded-full px-1.5 text-12-sb transition-all duration-300',
                    sel ? 'scale-100 bg-static-white text-static-black' : 'scale-90 bg-scrim-20 text-transparent ring-2 ring-static-white-80 backdrop-blur group-hover:scale-100'
                  )}
                >
                  {sel ? o + 1 : <Check size={12} />}
                </span>
              </button>
              {/* Shows on hover with a mouse; always there on touch screens, which have no hover. */}
              <IconButton
                variant="photo"
                size={phone ? 'lg' : 'sm'}
                icon={ArrowsOut}
                label={`Preview ${p.name}`}
                title="Preview"
                onClick={() => setLightbox(photos.indexOf(p))}
                className="absolute left-3 top-3 opacity-0 group-hover:opacity-100 focus-visible:opacity-100 pointer-coarse:opacity-100"
              />
            </motion.div>
          )
        })}
      </motion.div>

      {byFace && !visible.length && (
        <div className="flex flex-col items-center gap-3 py-16 text-center">
          <p className="text-14-r text-type-2">
            {faceFilter.mode === 'all' && faceFilter.ids.length > 1
              ? 'No photos with all of these people together here.'
              : col === 'All' ? 'No photos of these people.' : `No photos of these people in ${col}.`}
          </p>
          <Button variant="outline" size={phone ? 'xl' : 'md'} onClick={clearFaces} className="max-sm:w-full">
            Show everyone
          </Button>
        </div>
      )}

      <Lightbox index={lightbox} setIndex={setLightbox} selected={(id) => order(id) > -1} onToggle={toggle} />
      {people.length > 0 && (
        <FacePane
          open={facesOpen}
          onClose={() => setFacesOpen(false)}
          photos={photos}
          filter={faceFilter}
          onApply={(ids, mode) => { setFaceFilter({ ids, mode }); setFacesOpen(false) }}
        />
      )}
    </div>
  )
}

// ---------------------------------------------------------------------------
// Step 2 – Crop

function VariantPanel({ slot, draft, setDraft, twin, locked, onApply }) {
  const [unit] = sizeUnitPref.use()
  const { product } = slot
  const changed = draft && !sameVariant(draft, slot.variant)
  const canSplit = product.mode === 'unit' && slot.photos.length > 1
  const per = product.mode === 'unit'
  const priceOf = (v) => (per ? unitPrice(product, v) : unitPrice(product, v, slot.photos.length))
  const twinLabel = twin && `${product.name} ${sizeLabel(sizeOf(product, twin.variant), unit)}`
  const actionsRef = useRef(null)
  const phone = useIsPhone()
  const draftKey = draft ? JSON.stringify(draft) : ''
  // keep the apply buttons in view as options change (the side panel can scroll)
  useEffect(() => {
    if (changed) actionsRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
  }, [draftKey, changed])

  return (
    <div className="overflow-hidden rounded-xl border border-border">
      <div className="flex items-start justify-between gap-3 p-3">
        <div className="min-w-0">
          <p className="text-13-sb">Print options</p>
          <p className="text-12-r text-type-2">{variantLabel(product, slot.variant, { unit })}</p>
        </div>
        {locked ? (
          <Badge tone="muted" className="shrink-0">Set by package</Badge>
        ) : (
          <Button variant="secondary" size={phone ? 'xl' : 'sm'} icon={draft ? undefined : Swap} onClick={() => setDraft(draft ? null : { ...slot.variant })} className="shrink-0">
            {draft ? 'Cancel' : 'Switch'}
          </Button>
        )}
      </div>

      <AnimatePresence initial={false}>
        {draft && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.4, ease }}
            className="overflow-hidden"
          >
            <div className="space-y-4 border-t border-border p-3">
              {product.options.map((o) => (
                <OptionGroup key={o.id} compact option={o} value={draft[o.id]} onChange={(val) => setDraft((d) => ({ ...d, [o.id]: val }))} showPrices={false} />
              ))}

              {changed ? (
                <div ref={actionsRef} className="space-y-2.5 rounded-lg bg-surface-2 p-3">
                  <p className="flex items-baseline justify-between text-12-r text-type-2">
                    <span>{per ? 'Price each' : 'Item price'}</span>
                    <span className="tabular-nums">
                      <span className="line-through">{money(priceOf(slot.variant))}</span>{' '}
                      <span className="text-13-m text-type-0">{money(priceOf(draft))}</span>
                    </span>
                  </p>
                  {canSplit && (
                    <div>
                      <Button size={phone ? 'xl' : 'md'} className="w-full" onClick={() => onApply('photo', draft)} icon={PlusCircle}>
                        Only this photo
                      </Button>
                      <p className="mt-1.5 text-11-r text-type-2">
                        {twin
                          ? `Moves this photo into your ${twinLabel} item.`
                          : `Added to your cart as a second ${product.name}. The other ${plural(slot.photos.length - 1, 'photo')} stay as they are.`}
                      </p>
                    </div>
                  )}
                  <Button size={phone ? 'xl' : 'md'} variant={canSplit ? 'outline' : 'default'} className="w-full" onClick={() => onApply('all', draft)}>
                    {canSplit ? `Apply to all ${slot.photos.length} photos` : 'Apply'}
                  </Button>
                  {!canSplit && twin && <p className="text-11-r text-type-2">Combines with your matching {twinLabel} item.</p>}
                </div>
              ) : (
                <p className="text-12-r text-type-3">Pick new options. The crop on the left previews it before you apply.</p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function CropStep({ slots, items, index, setIndex, updatePhoto, removePhoto, locked, onSwitch }) {
  const [unit] = sizeUnitPref.use()
  // Phones: 40px orientation options, zoom buttons, Reset and Remove; a 40px tall zoom slider.
  const phone = useIsPhone()
  const cur = items[index]
  const slot = cur && slots[cur.si]
  const entry = slot?.photos[cur.pi]
  const [draft, setDraft] = useState(null)
  // close the switcher whenever the client moves to another photo
  useEffect(() => setDraft(null), [slot?.key, entry?.photoId])
  // ← / → move between photos, unless the key belongs to a field or a control that uses arrows itself (zoom slider, orientation tabs)
  useEffect(() => {
    const onKey = (e) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
      const t = e.target
      if (t.closest?.('input, textarea, select, [contenteditable="true"], [role="slider"], [role="tab"], [role="radio"], [role="option"], [role="menu"], [role="listbox"], [role="dialog"]')) return
      const to = e.key === 'ArrowRight' ? index + 1 : index - 1
      if (to < 0 || to >= items.length) return
      e.preventDefault()
      setIndex(to)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [index, items.length, setIndex])
  // keep the current filmstrip thumb in view as the photo changes
  const stripRef = useRef(null)
  useEffect(() => {
    // scroll the strip only (never the page), just enough to show the thumb
    const strip = stripRef.current
    const el = strip?.querySelector('[aria-current="true"]')
    if (!el) return
    const s = strip.getBoundingClientRect()
    const r = el.getBoundingClientRect()
    const pad = 12
    if (r.left < s.left + pad) strip.scrollBy({ left: r.left - s.left - pad, behavior: 'smooth' })
    else if (r.right > s.right - pad) strip.scrollBy({ left: r.right - s.right + pad, behavior: 'smooth' })
  }, [index])
  if (!cur) return null
  const v = draft || slot.variant
  const photo = getPhoto(entry.photoId)
  const aspect = cellAspect(slot.product, v, entry.orientation)
  const inches = frameInches(slot.product, v, entry.orientation)
  const twinIdx = draft ? slots.findIndex((s, i) => i !== cur.si && s.product.id === slot.product.id && sameVariant(s.variant, draft)) : -1
  const multi = !locked && slots.length > 1
  const crop = entry.crop || DEFAULT_CROP
  const canRemove = validate(slot.product, slot.photos.length - 1, slot.qty).ok
  const setZoom = (z) => updatePhoto(cur.si, cur.pi, { crop: { ...crop, zoom: Math.min(3, Math.max(1, z)) } })

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-[340px_minmax(0,1fr)]">
      <div className="min-w-0">
        <div className="relative overflow-hidden rounded-2xl bg-surface-3">
          <CropEditor
            photo={photo}
            crop={crop}
            aspect={aspect}
            onChange={(c) => updatePhoto(cur.si, cur.pi, { crop: c })}
            className="h-[48svh] min-h-[320px] lg:h-[calc(100svh-300px)]"
          />
          <div className="pointer-events-none absolute left-4 top-4 flex items-center gap-1.5 rounded-full bg-static-white-90 px-3 py-1.5 text-12-r text-type-1 backdrop-blur">
            <Hand size={16} /> Drag to reposition · scroll or pinch to zoom
          </div>
          <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-2">
            <IconButton variant="outline" size="lg" icon={CaretLeft} label="Previous photo" onClick={() => setIndex(Math.max(0, index - 1))} disabled={index === 0} />
            <span className="rounded-full bg-static-white px-3 py-2 text-12-m tabular-nums shadow">
              {index + 1} / {items.length}
            </span>
            <IconButton variant="outline" size="lg" icon={CaretRight} label="Next photo" onClick={() => setIndex(Math.min(items.length - 1, index + 1))} disabled={index === items.length - 1} />
          </div>
        </div>

        {/* filmstrip */}
        <div ref={stripRef} className="no-scrollbar mt-2 flex gap-2 overflow-x-auto p-1.5">
          {items.map((it, i) => {
            const s = slots[it.si]
            const e = s.photos[it.pi]
            const first = it.pi === 0 && slots.length > 1
            return (
              <div key={`${it.si}-${it.pi}`} className="flex shrink-0 items-end gap-2">
                {first && it.si > 0 && <span className="mx-1 h-12 w-px bg-border" />}
                {first && (
                  <span className="w-16 shrink-0 self-center text-11-r text-type-3">
                    <span className="block truncate" title={s.product.name}>{s.qty ? s.product.name : `Item ${it.si + 1}`}</span>
                    <span className="text-type-1">{sizeLabel(sizeOf(s.product, s.variant), unit)}</span>
                  </span>
                )}
                <button
                  onClick={() => setIndex(i)}
                  aria-label={`Crop photo ${i + 1}`}
                  aria-current={i === index ? 'true' : undefined}
                  className={cn('relative overflow-hidden transition', i === index ? 'ring-2 ring-edge-0 ring-offset-2' : 'opacity-70 hover:opacity-100')}
                >
                  <CroppedImage photo={getPhoto(e.photoId)} crop={e.crop} aspect={cellAspect(s.product, s.variant, e.orientation)} className="h-16" />
                </button>
              </div>
            )
          })}
        </div>
      </div>

      {/* controls: below the crop on phones and tablet, the left column from lg */}
      <aside className="no-scrollbar space-y-5 lg:order-first rounded-2xl border border-border bg-surface-1 p-5 lg:sticky lg:top-24 lg:max-h-[calc(100svh-190px)] lg:self-start lg:overflow-y-auto">
        <div>
          <p className="text-12-sb uppercase text-type-3">
            Photo {index + 1} of {items.length}
            {multi && ` · Item ${cur.si + 1} of ${slots.length}`}
          </p>
          <div className="mt-1 flex items-center gap-2">
            <p className="text-16-sb">{slot.product.name}</p>
            {multi && slot.split && <Badge tone="success">New item</Badge>}
          </div>
          <p className="text-13-r text-type-2">
            {inches.w} × {inches.h}"{draft && <span className="text-type-3"> · previewing</span>}
          </p>
        </div>

        <VariantPanel
          slot={slot}
          draft={draft}
          setDraft={setDraft}
          twin={twinIdx > -1 ? slots[twinIdx] : null}
          locked={locked}
          onApply={(scope, variant) => {
            setDraft(null)
            onSwitch(cur, scope, variant)
          }}
        />

        {slot.product.allowOrientation && (
          <div>
            <p className="mb-2 text-13-m">Orientation</p>
            <Tabs
              variant="fill"
              size={phone ? 'lg' : 'md'}
              role="radiogroup"
              label="Orientation"
              items={[{ id: 'portrait', label: 'Portrait', icon: PortraitIcon }, { id: 'landscape', label: 'Landscape', icon: Rectangle }]}
              value={entry.orientation}
              onChange={(o) => updatePhoto(cur.si, cur.pi, { orientation: o, crop: DEFAULT_CROP })}
            />
          </div>
        )}

        <Slider
          size={phone ? 'xl' : 'md'}
          label="Zoom"
          min={1}
          max={3}
          step={0.01}
          nudge={0.1}
          value={crop.zoom}
          onChange={setZoom}
          format={(z) => `${Math.round(z * 100)}%`}
          startIcon={MagnifyingGlassMinus}
          startLabel="Zoom out"
          endIcon={MagnifyingGlassPlus}
          endLabel="Zoom in"
        />

        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size={phone ? 'xl' : 'md'} onClick={() => updatePhoto(cur.si, cur.pi, { crop: DEFAULT_CROP })} icon={ArrowCounterClockwise}>
            Reset
          </Button>
          {canRemove && (
            <Button variant="ghost" size={phone ? 'xl' : 'md'} onClick={() => removePhoto(cur.si, cur.pi)} icon={Trash}>
              Remove photo
            </Button>
          )}
        </div>
        <p className="border-t border-border pt-4 text-12-r-p text-type-3">
          <PhotographerLink className="hover:text-type-0" /> reviews every crop before your order goes to print.
        </p>
      </aside>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Step 3 – Review

function ReviewStep({ state, slots, goCrop, total, compareAt, noCrop }) {
  const [unit] = sizeUnitPref.use()
  const phone = useIsPhone()
  const pkg = state.packageId && packageById[state.packageId]
  return (
    <div className="mx-auto max-w-3xl space-y-4 py-4">
      <div>
        <h2 className="text-36-sb">Review your order</h2>
        <p className="mt-1 text-16-r text-type-2">{noCrop ? 'Check the photos before adding them to your cart.' : 'Check sizes, quantities and crops before adding to your cart.'}</p>
      </div>

      {!pkg && slots.length > 1 && (
        <div className="flex items-start gap-2.5 rounded-xl bg-surface-2 p-4 text-13-r text-type-1">
          <Swap size={16} className="mt-px shrink-0" />
          <p>
            You switched options for some photos, so this goes into your cart as <b className="font-medium text-type-0">{slots.length} separate items</b>.
          </p>
        </div>
      )}

      {pkg && (
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 rounded-2xl bg-static-black p-5 text-static-white max-sm:p-4">
          <div>
            <p className="text-12-sb uppercase text-static-white-60">Package</p>
            <p className="text-20-m max-sm:text-16-sb">{pkg.name}</p>
          </div>
          <div className="text-right">
            {compareAt && <p className="text-13-r text-static-white-60 line-through">{money(compareAt)}</p>}
            <p className="text-24-m max-sm:text-20-m">{money(total)}</p>
          </div>
          {compareAt && (
            <Badge tone="success" size={phone ? 'md' : 'sm'} className="border-0 py-1">
              <Tag size={12} /> You save {money(compareAt - total)}
            </Badge>
          )}
        </div>
      )}

      {slots.map((s, si) => {
        const qty = lineQty(s.product, s.photos.length)
        const extras = bookExtras(s.product, s.photos.length)
        return (
          <motion.div
            key={s.key}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease, delay: si * 0.08 }}
            className="flex flex-col gap-5 rounded-2xl border border-border bg-surface-1 p-4 sm:flex-row"
          >
            <div className="w-full shrink-0 overflow-hidden rounded-xl sm:w-44">
              <ProductMockup product={s.product} variant={s.variant} items={s.photos} className="aspect-square" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-16-sb">{s.product.name}</p>
                    {!pkg && s.split && <Badge tone="success">New item</Badge>}
                  </div>
                  <p className="text-13-r text-type-2">{variantLabel(s.product, s.variant, { unit })}</p>
                </div>
                {!pkg && <p className="text-16-sb">{money(slotTotal(s))}</p>}
              </div>
              <div className="mt-3 flex flex-wrap gap-2 text-12-r">
                <Badge tone="muted">Qty {qty}</Badge>
                <Badge tone="muted">{plural(s.photos.length, 'photo')}</Badge>
                {!pkg && s.product.mode !== 'book' && <Badge tone="muted">{money(unitPrice(s.product, s.variant))} each</Badge>}
                {extras > 0 && <Badge tone="muted">+{money(extras)} extra photos</Badge>}
              </div>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {s.photos.slice(0, 14).map((e, i) =>
                  s.product.digital ? (
                    <img key={i} src={getPhoto(e.photoId).thumb} alt="" className="h-12 w-auto rounded-[3px] object-cover ring-1 ring-scrim-5" />
                  ) : (
                    <CroppedImage key={i} photo={getPhoto(e.photoId)} crop={e.crop} aspect={cellAspect(s.product, s.variant, e.orientation)} className="h-12 rounded-[3px] ring-1 ring-scrim-5" />
                  )
                )}
                {s.photos.length > 14 && <span className="self-center text-12-r text-type-2">+{s.photos.length - 14}</span>}
              </div>
              {!s.product.digital && (
                <Button variant="ghost" size={phone ? 'xl' : 'sm'} icon={PencilSimple} onClick={() => goCrop(si)} className="-ml-3 mt-3">
                  Edit crops
                </Button>
              )}
            </div>
          </motion.div>
        )
      })}

      <div className="flex items-center gap-2 rounded-xl bg-surface-2 p-4 text-13-r text-type-1">
        {noCrop ? (
          <><DownloadSimple size={20} className="shrink-0" /> The original files unlock in your gallery as soon as you pay.</>
        ) : (
          <><ShieldCheck size={20} className="shrink-0" /> <PhotographerLink className="hover:text-type-0" /> will review your crops and colour before printing.</>
        )}
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------

export default function Builder() {
  const { kind, id } = useParams()
  const [params] = useSearchParams()
  const nav = useNavigate()
  const { lines, dispatch, setDrawer } = useStore()
  const phone = useIsPhone()
  const [unit] = sizeUnitPref.use()
  const [state, setState] = useState(() => initFrom(kind, id, Object.fromEntries(params), lines))
  // Digital files (Digital Download) have nothing to crop: the wizard goes Photos → Review.
  const noCrop = !!state?.slots?.length && state.slots.every((s) => s.product.digital)
  const [wizard, send] = useReducer(wizardReducer, { step: kind === 'edit' && !noCrop ? STEP.CROP : STEP.PHOTOS, active: 0, cropIndex: 0 })
  const { step, active, cropIndex } = wizard
  const setActive = (index) => send({ type: 'slot', index })
  const setCropIndex = (index) => send({ type: 'crop', index })
  // Each message is a new object, so repeating the same text restarts its timer.
  const [notice, setNotice] = useState(null)
  const setFlash = (text) => setNotice(text ? { text, id: Math.random().toString(36).slice(2) } : null)

  useEffect(() => {
    if (!notice) return
    const t = setTimeout(() => setNotice(null), 2200)
    return () => clearTimeout(t)
  }, [notice])
  useEffect(() => { window.scrollTo({ top: 0 }) }, [step])

  const slots = state?.slots || []
  const items = useMemo(() => slots.flatMap((s, si) => s.photos.map((_, pi) => ({ si, pi }))), [slots])

  if (!state) return <div className="flex flex-col items-center gap-3 p-20 text-center"><p>Nothing to edit.</p><Button variant="outline" size="xl" onClick={() => nav('/cart')}>Back to cart</Button></div>

  const pkg = state.packageId && packageById[state.packageId]
  const extras = slots.reduce((s, x) => s + bookExtras(x.product, x.photos.length), 0)
  const total = pkg ? packagePrice(pkg) + extras : slots.reduce((s, x) => s + slotTotal(x), 0)
  const compareAt = pkg && packageValue(pkg) > packagePrice(pkg) ? packageValue(pkg) + extras : null
  const allValid = slots.every((s) => validate(s.product, s.photos.length, s.qty).ok)
  const slot = slots[Math.min(active, slots.length - 1)]
  const multi = !!pkg || slots.length > 1

  const setSlots = (fn) => setState((st) => ({ ...st, slots: fn(st.slots) }))
  const updateSlotPhotos = (si, fn) => setSlots((ss) => ss.map((s, i) => (i === si ? { ...s, photos: fn(s.photos) } : s)))
  const newEntry = (p) => ({ photoId: p.id, crop: DEFAULT_CROP, orientation: defaultOrientation(slot.product, p) })

  // Photos step preview (index into the gallery's photos), opened from the grid or the bottom bar's thumbs
  const [lightbox, setLightbox] = useState(null)
  const toggle = (p) => {
    const has = slot.photos.some((e) => e.photoId === p.id)
    if (has) return updateSlotPhotos(active, (ph) => ph.filter((e) => e.photoId !== p.id))
    const { max } = requirement(slot.product, slot.qty)
    if (slot.photos.length >= max) return setFlash(`This item holds ${plural(max, 'photo')}. Deselect one to swap.`)
    updateSlotPhotos(active, (ph) => [...ph, newEntry(p)])
  }
  const selectMany = (list) => {
    const { min, max: hardMax, step: st } = requirement(slot.product, slot.qty)
    const max = slot.product.mode === 'book' ? Math.max(min, slot.photos.length) : hardMax
    updateSlotPhotos(active, (ph) => {
      const out = [...ph]
      for (const p of list) if (out.length < max && !out.some((e) => e.photoId === p.id)) out.push(newEntry(p))
      // keep sets whole
      return st > 1 && max >= 100 ? out.slice(0, out.length - (out.length % st)) : out
    })
  }
  const updatePhoto = (si, pi, patch) => updateSlotPhotos(si, (ph) => ph.map((e, i) => (i === pi ? { ...e, ...patch } : e)))
  const removePhoto = (si, pi) => {
    updateSlotPhotos(si, (ph) => ph.filter((_, i) => i !== pi))
    setCropIndex((i) => Math.max(0, Math.min(i, items.length - 2)))
  }

  const switchVariant = (cur, scope, variant) => {
    const src = slots[cur.si]
    const r = (scope === 'photo' ? switchPhotoVariant : switchSlotVariant)(slots, cur.si, cur.pi, variant)
    setState((st) => ({ ...st, slots: r.slots }))
    send({ type: 'restructured', cropIndex: r.index, slotCount: r.slots.length })
    const name = `${src.product.name} ${sizeLabel(sizeOf(src.product, variant), unit)}`
    setFlash(
      {
        split: `Added as a new item · ${name}`,
        joined: `Moved to your ${name} item`,
        merged: `Combined with your matching ${name} item`,
        switched: `Switched to ${variantLabel(src.product, variant, { unit })}`,
      }[r.outcome]
    )
  }

  const close = () => nav(-1)

  // The one guard: you can always go back; going past PHOTOS needs every item filled correctly.
  const firstInvalid = () => slots.findIndex((s) => !validate(s.product, s.photos.length, s.qty).ok)
  const canGo = (to) => to <= step || allValid

  /** The only way to change step. `cropIndex` picks the photo to open when landing on CROP. */
  const goTo = (target, cropIndex) => {
    const to = noCrop && target === STEP.CROP ? (target > step ? STEP.REVIEW : STEP.PHOTOS) : target
    if (to === step || to < STEP.PHOTOS || to > STEP.REVIEW) return
    if (to > step) {
      const bad = firstInvalid()
      if (bad > -1) {
        setActive(bad)
        setFlash(validate(slots[bad].product, slots[bad].photos.length, slots[bad].qty).message)
        return
      }
    }
    // Coming from PHOTOS, cropping always starts at the first photo, whichever control got us here.
    const start = cropIndex ?? (to === STEP.CROP && step === STEP.PHOTOS ? 0 : undefined)
    send({ type: 'goto', step: to, cropIndex: start })
  }

  // phones, Photos step of a multi-item build: the CTA walks the items one by one, then moves on
  const slotIndex = Math.min(active, slots.length - 1)
  const stepItems = phone && multi && step === STEP.PHOTOS
  const nextSlot = stepItems ? slots[slotIndex + 1] : null
  const gotoSlot = (i) => {
    setActive(i)
    window.scrollTo({ top: 0 })
  }
  const next = () => {
    if (nextSlot) {
      const r = validate(slot.product, slot.photos.length, slot.qty)
      if (!r.ok) return setFlash(r.message)
      return gotoSlot(slotIndex + 1)
    }
    return step === STEP.REVIEW ? addToCart() : goTo(step + 1)
  }

  const addToCart = () => {
    // a product build becomes one cart line per variant (switched photos are their own item)
    const newLines =
      state.kind === 'package'
        ? [{ kind: 'package', packageId: state.packageId, slots: slots.map((s) => ({ slotId: s.key, productId: s.product.id, variant: s.variant, photos: s.photos })) }]
        : slots.filter((s) => s.photos.length).map((s) => ({ kind: 'product', productId: s.product.id, variant: s.variant, photos: s.photos }))
    if (state.editId) {
      dispatch({ type: 'replace', id: state.editId, lines: newLines })
      nav('/cart')
      return
    }
    newLines.forEach((line) => dispatch({ type: 'add', line }))
    nav(state.kind === 'package' ? `/packages/${state.packageId}` : `/product/${state.productId}?${new URLSearchParams(slots[0].variant)}`)
    setTimeout(() => setDrawer(true), 350)
  }

  const goCrop = (si) => goTo(STEP.CROP, items.findIndex((it) => it.si === si))

  const title = pkg
    ? `${pkg.name} Package`
    : slots.length > 1
      ? `${slot.product.name} · ${plural(slots.length, 'item')}`
      : `${slot.product.name} · ${variantLabel(slot.product, slot.variant, { unit })}`

  // bottom bar summary text
  const v = validate(slot.product, slot.photos.length, slot.qty)
  const qty = lineQty(slot.product, slot.photos.length)
  let summary
  if (step === STEP.PHOTOS) {
    if (!slot.photos.length) summary = requirementText(slot.product, slot.qty)
    else if (slot.product.mode === 'book') summary = `${plural(slot.photos.length, 'photo')} → 1 × ${slot.product.name} ${sizeLabel(sizeOf(slot.product, slot.variant), unit)}`
    else if (slot.product.digital) summary = `${plural(slot.photos.length, 'photo')} → ${plural(qty, 'high-res file')}`
    else summary = `${plural(slot.photos.length, 'photo')} → ${qty} × ${slot.product.name} ${sizeLabel(sizeOf(slot.product, slot.variant), unit)}`
  } else if (step === STEP.CROP) summary = 'Adjust each crop, then review your order'
  else summary = 'Everything look right?'

  return (
    <div className="min-h-screen bg-surface-0 pb-32">
      <ToastStack placement="top" className="z-40" toasts={notice ? [{ id: notice.id, message: notice.text, icon: Info }] : []} />

      <TopBar title={title} step={step} goTo={goTo} canGo={canGo} onClose={close} noCrop={noCrop} />

      <AnimatePresence mode="wait">
        <motion.div
          key={step}
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -24 }}
          transition={{ duration: 0.45, ease }}
          className="mx-auto max-w-[1600px] px-3 md:px-6"
        >
          {step === STEP.PHOTOS && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-[300px_minmax(0,1fr)]">
              <aside className="min-w-0 lg:sticky lg:top-24 lg:self-start lg:pt-4">
                {!multi && (
                  <div className="hidden overflow-hidden rounded-2xl border border-border bg-surface-1 lg:block">
                    <ProductMockup product={slot.product} variant={slot.variant} items={slot.photos} className="aspect-square" />
                    <div className="p-4">
                      <p className="text-16-sb">{slot.product.name}</p>
                      <p className="text-13-r text-type-2">{variantLabel(slot.product, slot.variant, { unit })}</p>
                      <Button variant="ghost" size="sm" icon={ArrowLeft} onClick={close} className="-ml-3 mt-2">
                        Change options
                      </Button>
                    </div>
                  </div>
                )}
                {multi && (
                  <>
                    <p className="mb-3 hidden text-12-sb uppercase text-type-3 lg:block">{pkg ? 'Fill each item' : `${slots.length} items`}</p>
                    {phone ? (
                      // phones: one card for the item being filled; the bottom CTA steps to the next item
                      <div className="pt-3">
                        <p className="mb-2 text-12-sb uppercase text-type-3">
                          Item {Math.min(active, slots.length - 1) + 1} of {slots.length}
                        </p>
                        <SlotPill slot={slot} index={active} active onClick={() => {}} className="max-lg:w-full cursor-default" />
                      </div>
                    ) : (
                      <div className="no-scrollbar -mx-3 flex gap-2 overflow-x-auto px-3 pt-3 lg:mx-0 lg:flex-col lg:px-0 lg:pt-0">
                        {slots.map((s, i) => (
                          <SlotPill key={s.key} slot={s} index={i} active={s === slot} onClick={() => setActive(i)} />
                        ))}
                      </div>
                    )}
                  </>
                )}
                <div className="mt-3 hidden rounded-xl bg-surface-2 p-3 text-13-r text-type-1 lg:block">{requirementText(slot.product, slot.qty)}</div>
              </aside>
              <div>
                {multi && (
                  <p className="pt-4 text-13-r text-type-2">
                    Choosing for <span className="font-medium text-type-0">{slot.qty > 1 && `${slot.qty} × `}{slot.product.name}</span> · {requirementText(slot.product, slot.qty)}
                  </p>
                )}
                <PhotosStep
                  slot={slot}
                  toggle={toggle}
                  selectMany={selectMany}
                  clear={() => updateSlotPhotos(active, () => [])}
                  lightbox={lightbox}
                  setLightbox={setLightbox}
                />
              </div>
            </div>
          )}
          {step === STEP.CROP && (
            <div className="pt-4">
              <CropStep slots={slots} items={items} index={Math.min(cropIndex, items.length - 1)} setIndex={setCropIndex} updatePhoto={updatePhoto} removePhoto={removePhoto} locked={pkg ? pkg.name : null} onSwitch={switchVariant} />
            </div>
          )}
          {step === STEP.REVIEW && <ReviewStep state={state} slots={slots} goCrop={goCrop} total={total} compareAt={compareAt} noCrop={noCrop} />}
        </motion.div>
      </AnimatePresence>

      {/* bottom action bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-surface-1-90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1600px] items-center gap-3 px-3 py-3 max-sm:flex-wrap md:px-6">
          {step === STEP.PHOTOS && slot.photos.length > 0 && (
            <div className="no-scrollbar hidden max-w-[40%] items-center gap-2 overflow-x-auto md:flex">
              <AnimatePresence initial={false}>
                {slot.photos.map((e, i) => {
                  const p = getPhoto(e.photoId)
                  return (
                    <motion.div
                      key={e.photoId}
                      layout
                      initial={{ opacity: 0, scale: 0.6 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.6 }}
                      className="relative h-14 w-14 shrink-0"
                    >
                      {/* the thumb opens the photo in the preview; the ✕ removes it */}
                      <button
                        type="button"
                        onClick={() => setLightbox(photos.indexOf(p))}
                        aria-label={`View photo ${i + 1}`}
                        className="block h-full w-full overflow-hidden outline-none transition hover:opacity-85 focus-visible:ring-2 focus-visible:ring-edge-focus focus-visible:ring-offset-2"
                      >
                        <img src={p.thumb} alt="" className="h-full w-full object-cover" />
                      </button>
                      <IconButton variant="photo" size="xs" icon={X} label="Remove photo" onClick={() => toggle(p)} className="absolute right-1 top-1" />
                    </motion.div>
                  )
                })}
              </AnimatePresence>
            </div>
          )}
          <div className="min-w-0 flex-1 max-sm:basis-full">
            <p className="truncate text-14-m">{summary}</p>
            {/* The amount is the one thing to read at a glance: 16-SB type-0; its label stays 12-R type-2. */}
            <p className="mt-0.5 truncate text-12-r text-type-2">
              {!pkg && !slot.photos.length && 'From '}
              {compareAt && <span className="mr-1.5 text-type-3 line-through">{money(compareAt)}</span>}
              <span className="mr-1 text-16-sb text-type-0">
                {pkg || slot.photos.length ? (
                  <AnimatedNumber value={total} format={money} />
                ) : (
                  money(unitPrice(slot.product, slot.variant, slot.product.mode === 'book' ? slot.product.book.min : 0))
                )}
              </span>
              {pkg ? `package price${extras ? ` incl. ${money(extras)} extra photos` : ''}` : slot.photos.length ? 'total' : ''}
            </p>
            {step === STEP.PHOTOS && !v.ok && slot.photos.length > 0 && <p className="truncate text-12-r text-type-warning">{v.message}</p>}
          </div>
          {stepItems && slotIndex > 0 && (
            <Button variant="outline" size="2xl" onClick={() => gotoSlot(slotIndex - 1)} className="max-sm:px-4" icon={ArrowLeft} aria-label="Previous item" />
          )}
          {step > STEP.PHOTOS && (
            <Button variant="outline" size="2xl" onClick={() => goTo(noCrop ? STEP.PHOTOS : step - 1)} className="max-sm:px-4" icon={ArrowLeft} aria-label="Back">
              <span className="max-sm:hidden">Back</span>
            </Button>
          )}
          <Button size="2xl" onClick={next} disabled={step === STEP.PHOTOS && slots.every((s) => !s.photos.length)} className="max-sm:flex-1" icon={ArrowRight} iconPosition="right">
            {nextSlot ? `Next: ${nextSlot.product.name}` : step === STEP.PHOTOS ? (noCrop ? 'Review' : 'Continue to crop') : step === STEP.CROP ? 'Review' : state.editId ? 'Update cart' : !pkg && slots.length > 1 ? `Add ${slots.length} items to cart` : 'Add to cart'}
          </Button>
        </div>
      </div>
    </div>
  )
}
