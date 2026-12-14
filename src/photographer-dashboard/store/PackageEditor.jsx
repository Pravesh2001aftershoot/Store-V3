import { Minus, Plus, Trash, Warning, X } from '@phosphor-icons/react'
import { money } from '../../lib/utils'
import { packagePrice, packageValue, slotValue, variantLabel } from '../../lib/pricing'
import { productById } from '../../data/catalog'
import { DISCOUNT, LIMITS, original } from '../../data/storeConfig'
import { notify } from '../../gallery/lib/actions'
import EditorScreen from './EditorScreen'
import { Segmented, TextField } from '../../gallery/templates/cover/controls'
import { Button, Section, Select, Slider, Switch } from '../../components/ui'
import { PriceInput } from '../components/ui'

const PRICE_MODES = [
  { id: 'discount', label: 'Discount' },
  { id: 'fixed', label: 'Set price' },
]

/**
 * Edits one package in a single panel: visibility and Most popular, name and tagline, the price (a
 * discount off the separate prices, or a price the photographer sets, with the live price, value and
 * saving), then the contents. Contents of the catalog's own packages are fixed; packages the
 * photographer built (custom) also edit their contents and can be deleted.
 */
export default function PackageEditor({ id, s, onClose }) {
  const custom = id ? s.cfg.custom.find((p) => p.id === id) : null
  const orig = id && (original.packageById[id] ?? custom)
  const live = orig && s.allPackages.find((p) => p.id === id)
  if (!orig || !live) return null

  const edit = s.cfg.packages[id] ?? {}
  // Custom packages edit their own name and tagline; catalog packages keep the original as a fallback.
  const setText = (patch) => (custom ? s.editCustom(id, patch) : s.editPackage(id, patch))
  const text = (k) => (custom ? custom[k] : edit[k] ?? orig[k])
  const price = packagePrice(live)
  const value = packageValue(live)
  const fixed = typeof live.price === 'number'

  return (
    <EditorScreen
      title={live.name}
      preview={live}
      tabs={[]}
      tab="details"
      resetLabel="Reset package"
      onReset={() => { s.resetPackage(id); notify(`${orig.name} reset`) }}
    >
      <div>
        <Section title="In the store">
          <Row label="Show in the store" hint={live.hidden ? 'Clients can’t order it right now' : 'Clients can order it'}>
            <Switch checked={!live.hidden} onChange={(on) => s.editPackage(id, { hidden: !on })} label="Show in the store" />
          </Row>
          <Row label="Most popular" hint="Highlights it among the packages">
            <Switch checked={!!live.popular} onChange={(on) => s.editPackage(id, { popular: on })} label="Most popular" />
          </Row>
        </Section>
        <Section title="How it’s listed">
          <TextField label="Name" value={text('name')} onChange={(v) => setText({ name: v })} limit={LIMITS.name} placeholder={custom ? 'Package name' : orig.name} hint={custom ? undefined : 'Empty uses the original name'} />
          <TextField label="Tagline" value={text('tagline') ?? ''} onChange={(v) => setText({ tagline: v })} limit={LIMITS.tagline} placeholder={custom ? 'One line on what it’s for' : orig.tagline} multiline />
        </Section>
        <Section title="Price">
          <Segmented
            options={PRICE_MODES}
            value={fixed ? 'fixed' : 'discount'}
            onChange={(m) => s.editPackage(id, { price: m === 'fixed' ? price : undefined })}
          />
          {fixed ? (
            <div>
              <Row label="Package price" hint={`${money(value)} if bought separately`}>
                <PriceInput value={live.price} onChange={(n) => s.editPackage(id, { price: n ?? 0 })} label="Package price" />
              </Row>
              {live.price > value && (
                <p className="mt-2 flex items-center gap-1.5 text-12-r text-type-warning"><Warning size={12} /> More than buying separately, so clients pay {money(value)}</p>
              )}
            </div>
          ) : (
            <Slider
              label="Package discount"
              value={Math.round(live.discount * 100)}
              onChange={(n) => s.editPackage(id, { discount: n / 100 })}
              min={DISCOUNT.min * 100}
              max={DISCOUNT.max * 100}
              step={DISCOUNT.step * 100}
              format={(n) => `${n}%`}
            />
          )}
          <div className="grid grid-cols-3 gap-2 rounded-xl bg-surface-2 p-3 text-center">
            <Figure label="Separately" value={money(value)} muted />
            <Figure label="Package" value={money(price)} />
            <Figure label="Client saves" value={money(value - price)} good />
          </div>
          <p className="text-12-r-p text-type-3">
            {fixed
              ? 'Your price stays the same when you change product prices.'
              : 'Off the price of buying each piece on its own, rounded to the nearest $5. It follows your product prices too — change a size’s price and it updates here.'}
          </p>
        </Section>
        {custom ? <EditContents pkg={custom} s={s} /> : <Contents live={live} />}
        {custom && (
          <Section title="Delete">
            <Button
              variant="outline"
              size="md"
              className="self-start text-type-error max-sm:h-10 max-sm:w-full"
              onClick={() => {
                if (!window.confirm(`Delete “${live.name}”? Clients can no longer order it.`)) return
                onClose()
                s.deletePackage(id)
                notify(`${live.name} deleted`)
              }} icon={Trash}>
              Delete package
            </Button>
          </Section>
        )}
      </div>
    </EditorScreen>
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

function Figure({ label, value, muted, good }) {
  return (
    <div>
      <p className="text-11-sb uppercase text-type-3">{label}</p>
      <p className={`mt-1 text-16-sb tabular-nums ${muted ? 'text-type-2 line-through' : good ? 'text-type-success' : 'text-type-0'}`}>{value}</p>
    </div>
  )
}

/** What's in the package, flagging products that are hidden from the store. */
function Contents({ live }) {
  return (
    <Section title="In this package" hint="Contents come from the catalog.">
      <ul className="divide-y divide-border rounded-xl border border-border">
        {live.slots.map((slot) => {
          const product = productById[slot.productId]
          return (
            <li key={slot.id} className="flex items-center gap-3 px-3 py-2.5">
              <span className="grid h-7 min-w-7 place-items-center rounded-full bg-surface-2 px-1.5 text-12-sb tabular-nums text-type-0">{slot.qty}×</span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-13-m text-type-0">{product.name}</p>
                <p className="truncate text-12-r text-type-2">{variantLabel(product, slot.variant)}</p>
              </div>
              {product.hidden && (
                <span className="text-type-warning"><Warning size={16} /><Tooltip title="Hidden from the store, but still sold in this package" /></span>
              )}
            </li>
          )
        })}
      </ul>
    </Section>
  )
}

/** A custom package's contents: product, size and quantity per line, plus add and remove. */
function EditContents({ pkg, s }) {
  // Catalog products and the photographer's own, in shop order.
  // Files aren't printed, so they can't go in a package.
  const products = s.allProducts.filter((p) => !p.digital).map((p) => ({ value: p.id, label: `${p.name}${p.hidden ? ' (hidden)' : ''}` }))
  return (
    <Section title="In this package" hint={`Up to ${LIMITS.slots} lines. The client picks a photo for each item.`}>
      {pkg.slots.length === 0 && <p className="rounded-xl bg-surface-2 p-3 text-13-r text-type-2">Empty packages stay hidden from the store. Add a product to sell it.</p>}
      <ul className="space-y-2">
        {pkg.slots.map((slot) => {
          const product = productById[slot.productId]
          const sizes = product.options.find((o) => o.id === 'size').values
          const book = product.mode === 'book'
          return (
            <li key={slot.id} className="rounded-xl border border-border p-2.5">
              <div className="flex items-center gap-2">
                <Select size="sm" corner="rounded" variant="subtle" label="Product" value={slot.productId} options={products} onChange={(v) => s.editSlot(pkg.id, slot.id, { productId: v })} className="min-w-0 flex-1" />
                <button
                  onClick={() => s.removeSlot(pkg.id, slot.id)}
                  aria-label={`Remove ${product.name}`}
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-type-2 transition hover:bg-surface-2 hover:text-type-0"
                >
                  <X size={16} />
                </button>
              </div>
              <div className="mt-2 flex items-center gap-2">
                <Select size="sm" corner="rounded" variant="subtle" label="Size" value={slot.variant.size} options={sizes.map((v) => ({ value: v.id, label: v.label }))} onChange={(v) => s.editSlot(pkg.id, slot.id, { variant: { ...slot.variant, size: v } })} className="min-w-0 flex-1" />
                {book ? (
                  <span className="shrink-0 text-12-r text-type-3">1 book</span>
                ) : (
                  <Stepper value={slot.qty} onChange={(n) => s.editSlot(pkg.id, slot.id, { qty: n })} label={`${product.name} quantity`} />
                )}
                <span className="w-14 shrink-0 text-right text-13-r tabular-nums text-type-1">{money(slotValue(slot))}</span>
              </div>
              {product.hidden && <p className="mt-2 flex items-center gap-1.5 text-12-r text-type-warning"><Warning size={12} /> Hidden from the store, but still sold in this package</p>}
            </li>
          )
        })}
      </ul>
      <Button variant="outline" size="md" className="self-start max-sm:h-10 max-sm:w-full" disabled={pkg.slots.length >= LIMITS.slots} onClick={() => s.addSlot(pkg.id)} icon={Plus}>
        Add a product
      </Button>
    </Section>
  )
}

function Stepper({ value, onChange, label }) {
  const btn = 'grid h-9 w-8 place-items-center text-type-1 transition hover:text-type-0 disabled:opacity-30'
  return (
    <span className="flex h-9 shrink-0 items-center rounded-lg border border-input" role="group" aria-label={label}>
      <button className={btn} onClick={() => onChange(value - 1)} disabled={value <= 1} aria-label="Fewer"><Minus size={12} /></button>
      <span className="w-6 text-center text-13-m tabular-nums text-type-0">{value}</span>
      <button className={btn} onClick={() => onChange(value + 1)} disabled={value >= LIMITS.qty} aria-label="More"><Plus size={12} /></button>
    </span>
  )
}
