import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Link, Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { Reorder, animate, motion, useDragControls, useMotionValue } from 'framer-motion'
import { ArrowCounterClockwise, ArrowSquareOut, ArrowsDownUp, CaretLeft, PencilSimpleLine, Check, DotsSixVertical, HandHeart, Images, Lightning, Package as PackageIcon, Plus, Rows, SquaresFour, Storefront, Truck, X } from '@phosphor-icons/react'
import { Button } from '../../components/ui'
import { ProductImage } from '../../components/ProductMockup'
import { productById } from '../../data/catalog'
import { cn, money, plural } from '../../lib/utils'
import { persisted, readJSON } from '../../lib/persisted'
import { fromPrice, packageItemCount, packagePrice, packageValue } from '../../lib/pricing'
import { LIMITS, quickBuyEligible, useCatalogs, useStoreConfig } from '../../data/storeConfig'
import { useGalleries } from '../../data/galleries'
import { notify } from '../../gallery/lib/actions'
import { Segmented, Switch } from '../../gallery/templates/cover/controls'
import { BottomCTA, Chip, Empty, IconButton, Menu, PageHeader, Stat, Tag, ease } from '../components/ui'
import { usePhone } from '../lib/hooks'
import { InlineName } from '../components/InlineName'
import Modal from '../components/Modal'
import { fulfilmentLabel, markupLabel } from '../../data/labs'
import { MarkupField } from './LabFields'

const VIEWS = [
  { id: 'products', label: 'Products' },
  { id: 'packages', label: 'Packages' },
  { id: 'quick-buy', label: 'Quick buy' },
]
const LAYOUTS = [
  { id: 'table', label: 'Table', icon: Rows },
  { id: 'grid', label: 'Grid', icon: SquaresFour },
]
// Per viewer: which layout the catalog list shows. Not part of the catalog.
const layoutPref = persisted('store-v3:dash-catalog-layout', (k) => (readJSON(k) === 'grid' ? 'grid' : 'table'))

/**
 * One catalog: what the print store sells to the galleries using it, in what order, and at what
 * price. Products (or packages) show as a table, where rows drag to reorder, or as a grid of store
 * cards; both have quick visibility switches. Picking one opens its full-screen editor
 * (`ItemScreen`, one level inside the catalog). The Quick buy view picks what the gallery's Buy panel lists.
 */
export default function StoreTab() {
  const { catalogId } = useParams()
  const { catalogs } = useCatalogs()
  if (!catalogs.some((c) => c.id === catalogId)) return <Navigate to="/dashboard/store" replace />
  return <CatalogEditor key={catalogId} catalogId={catalogId} />
}

function CatalogEditor({ catalogId }) {
  const s = useStoreConfig(catalogId)
  const { rename } = useCatalogs()
  const { galleries } = useGalleries()
  const navigate = useNavigate()
  const usedBy = galleries.filter((g) => g.catalogId === catalogId)
  const phone = usePhone()
  const [params, setParams] = useSearchParams()
  const view = VIEWS.some((v) => v.id === params.get('view')) ? params.get('view') : 'products'
  const setView = (v) => setParams(v === 'products' ? {} : { view: v }, { replace: true })
  const [layout, setLayout] = layoutPref.use()
  const [cat, setCat] = useState('all')
  const [ordering, setOrdering] = useState(false) // the Reorder categories dialog
  const [pricing, setPricing] = useState(false) // the Markup dialog
  // A lab only makes what's on its sheet, so a lab-fulfilled catalog has no products of the photographer's own.
  const canCreate = !s.labFulfilled

  const live = s.allProducts.filter((p) => !p.hidden)
  const prices = live.map(fromPrice)
  const products = cat === 'all' ? s.allProducts : s.allProducts.filter((p) => p.category === cat)
  const catCount = useMemo(() => Object.fromEntries(s.categories.map((c) => [c.id, s.allProducts.filter((p) => p.category === c.id).length])), [s.allProducts, s.categories])

  const open = (kind, id) => navigate(`/dashboard/store/${catalogId}/${kind}/${id}`)
  const newProduct = () => {
    // The photographer's own products are printed: a new one in Digital Downloads goes to the first category.
    const p = s.createProduct(cat === 'all' || cat === 'digital' ? s.categories[0].id : cat)
    notify('Product added — it stays hidden until you switch it on')
    open('products', p.id)
  }
  const newPackage = () => {
    const pkg = s.createPackage('New package')
    notify('Package added — choose what’s in it')
    open('packages', pkg.id)
  }
  const reorderable = view === 'packages' || cat === 'all'
  const hint = view === 'quick-buy' ? `When a client taps Buy on a photo in the gallery, they choose from these categories. Up to ${LIMITS.quickBuy}, in this order; only products made from one photo can be listed.`
    : !reorderable ? 'Showing one category. Choose All to reorder.'
    : layout === 'grid' ? 'Hold the handle at the top left of a card and drag to reorder — clients see them in this order.'
    : 'Drag the handle to reorder — clients see them in this order.'

  return (
    <div className="mx-auto max-w-[1200px] px-4 pb-40 pt-6 md:px-8 md:pt-8">
      <Link to="/dashboard/store" className="-ml-1 inline-flex items-center gap-1 rounded-full px-1 text-13-m text-type-2 transition hover:text-type-0">
        <CaretLeft size={13} /> Catalogs
      </Link>
      <PageHeader
        className="mt-3"
        title={<InlineName value={s.catalog.name} onSave={(v) => { rename(catalogId, v); notify('Catalog renamed') }} limit={LIMITS.catalog} label="Catalog name" />}
        actions={
          <>
            {s.edited && (
              <Button variant="ghost" size="sm" onClick={() => window.confirm('Reset every product and package in this catalog to the original? Packages you built stay.') && (s.reset(), notify('Catalog reset'))}>
                <ArrowCounterClockwise size={14} /> Reset
              </Button>
            )}
            <Button as={Link} to={`/dashboard/store/${catalogId}/page`} variant="outline" size="sm">
              <PencilSimpleLine size={14} /> Edit store page
            </Button>
            <Button as="a" href={`/store?catalog=${catalogId}`} target="_blank" rel="noreferrer" variant="outline" size="sm">
              Preview store <ArrowSquareOut size={14} />
            </Button>
          </>
        }
      />
      {usedBy.length > 1 && (
        <div className="no-scrollbar -mx-4 mt-4 flex gap-1.5 overflow-x-auto px-4 sm:mx-0 sm:px-0">
          {usedBy.map((g) => (
            <Link key={g.id} to={`/dashboard/galleries/${g.id}`} className="flex h-8 shrink-0 items-center gap-1.5 rounded-full bg-surface-2 px-3 text-12-m text-type-1 transition hover:text-type-0">
              <Images size={13} /> {g.title}
            </Link>
          ))}
        </div>
      )}

      {/* One card: who fulfils orders, a hairline, then the summary. */}
      <div className="mt-6 overflow-hidden rounded-2xl border border-border bg-surface-1">
      <Fulfilment s={s} onEdit={() => setPricing(true)} />
      <div className="grid grid-cols-2 gap-x-6 gap-y-4 border-t border-border p-4 md:grid-cols-4 md:p-5">
        <Stat label="Products live" value={`${live.length}/${s.allProducts.length}`} hint={plural(s.categories.length, 'category', 'categories')} />
        <Stat label="Packages live" value={`${s.allPackages.filter((p) => !p.hidden).length}/${s.allPackages.length}`} hint="Bundles at a discount" />
        <Stat label="Prices from" value={prices.length ? money(Math.min(...prices)) : '—'} hint={prices.length ? `up to ${money(Math.max(...prices))} starting` : 'Nothing on sale'} />
        <Stat label="Customised" value={s.allProducts.filter((p) => s.isEdited(p.id)).length + s.allPackages.filter((p) => s.isPackageEdited(p.id)).length} hint="Products and packages" />
      </div>
      </div>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <div className="min-w-0 flex-1 sm:w-[360px] sm:flex-none">
            <Segmented options={VIEWS} value={view} onChange={setView} />
          </div>
          {/* Always in the row, so the tabs keep their width (and their pill its path) on every view. */}
          <motion.div
            className={cn('w-[88px] shrink-0', view === 'quick-buy' && 'pointer-events-none')}
            initial={false}
            animate={{ opacity: view === 'quick-buy' ? 0 : 1 }}
            transition={{ duration: 0.25, ease }}
            aria-hidden={view === 'quick-buy' || undefined}
            inert={view === 'quick-buy'}
          >
            <Segmented options={LAYOUTS} value={layout} onChange={setLayout} />
          </motion.div>
        </div>
        {/* Phones: New product / New package / Add category is the BottomCTA instead. */}
        {!phone && (view === 'quick-buy' ? (
          <AddQuickBuyCategory s={s} />
        ) : view === 'packages' ? (
          <Button size="sm" className="shrink-0" onClick={newPackage}>
            <Plus size={14} /> New package
          </Button>
        ) : canCreate && (
          <Button size="sm" className="shrink-0" onClick={newProduct}>
            <Plus size={14} /> New product
          </Button>
        ))}
      </div>
      <motion.div
        key={view}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease }}
      >
      {view === 'products' && (
        <div className="no-scrollbar -mx-4 mt-3 flex gap-1.5 overflow-x-auto px-4 sm:mx-0 sm:px-0">
          <Chip active={cat === 'all'} count={s.allProducts.length} onClick={() => setCat('all')}>All</Chip>
          {s.categories.map((c) => (
            <Chip key={c.id} active={cat === c.id} count={catCount[c.id]} onClick={() => setCat(c.id)}>{c.name}</Chip>
          ))}
          <span aria-hidden className="mx-0.5 h-9 w-px shrink-0 self-center bg-border" />
          <Chip onClick={() => setOrdering(true)} title="Change the order categories show in the store" className="bg-transparent ring-1 ring-inset ring-border">
            <ArrowsDownUp size={14} /> Reorder
          </Chip>
        </div>
      )}
      <p className="mt-3 text-12-r text-type-3">{hint}</p>

      {view === 'quick-buy' ? (
        <QuickBuyView s={s} />
      ) : view === 'products' ? (
        products.length === 0 ? (
          canCreate ? (
            <Empty icon={Storefront} title={cat === 'all' ? 'No products yet' : 'No products in this category'} action={<Button size="sm" onClick={newProduct}><Plus size={14} /> New product</Button>}>
              Make your own product to sell here.
            </Empty>
          ) : (
            <Empty icon={Storefront} title="No products in this category">
              {s.lab.name} doesn’t make anything for this category.
            </Empty>
          )
        ) : layout === 'grid' ? (
          <Grid ids={products.map((p) => p.id)} onReorder={reorderable ? s.setOrder : null}>
            {(id, handle) => <ProductCard p={s.allProducts.find((p) => p.id === id)} s={s} onOpen={() => open('products', id)} handle={handle} />}
          </Grid>
        ) : (
          <Table head={PRODUCT_COLS} ids={products.map((p) => p.id)} onReorder={reorderable ? s.setOrder : null}>
            {(id, handle) => <ProductRow p={s.allProducts.find((p) => p.id === id)} s={s} onOpen={() => open('products', id)} handle={handle} />}
          </Table>
        )
      ) : (
        s.allPackages.length === 0 ? (
          <Empty icon={PackageIcon} title="No packages yet" action={<Button size="sm" onClick={newPackage}><Plus size={14} /> New package</Button>}>
            Bundle a few products at a discount.
          </Empty>
        ) : layout === 'grid' ? (
          <Grid ids={s.allPackages.map((p) => p.id)} onReorder={s.setPackageOrder}>
            {(id, handle) => <PackageCard p={s.allPackages.find((p) => p.id === id)} s={s} onOpen={() => open('packages', id)} handle={handle} />}
          </Grid>
        ) : (
          <Table head={PACKAGE_COLS} ids={s.allPackages.map((p) => p.id)} onReorder={s.setPackageOrder}>
            {(id, handle) => <PackageRow p={s.allPackages.find((p) => p.id === id)} s={s} onOpen={() => open('packages', id)} handle={handle} />}
          </Table>
        )
      )}
      </motion.div>
      <CategoryOrder
        open={ordering}
        onClose={() => setOrdering(false)}
        categories={s.categories}
        counts={catCount}
        onSave={(ids) => { s.setCategoryOrder(ids); setOrdering(false); notify('Category order saved') }}
      />
      <MarkupDialog open={pricing} onClose={() => setPricing(false)} s={s} />
      {(view !== 'products' || canCreate) && <BottomCTA>
        {view === 'quick-buy' ? <AddQuickBuyCategory s={s} large /> : (
          <Button size="lg" onClick={view === 'packages' ? newPackage : newProduct}>
            <Plus size={18} /> {view === 'packages' ? 'New package' : 'New product'}
          </Button>
        )}
      </BottomCTA>}
    </div>
  )
}

// ── Fulfilment ─────────────────────────────────────────────────────────────

/**
 * Who prints and delivers this catalog's orders, the top row of the summary card (the stats sit under a hairline): a lab (and its turnaround) or the
 * photographer. Edit changes the catalog's markup: on the lab's costs with a lab's price sheet, or on the
 * store's suggested prices when self-fulfilled without one. A blank catalog has only the photographer's
 * own products, priced by hand, so it has no markup.
 */
function Fulfilment({ s, onEdit }) {
  const { lab, labFulfilled, fulfilment } = s
  const pct = markupLabel(s.markup)
  const hasMarkup = !!lab || !s.cfg.blank
  const Icon = labFulfilled ? Truck : HandHeart
  const body = labFulfilled
    ? `${lab.name} prints, packs and ships every order straight to your client (${lab.turnaround.toLowerCase()}). Prices are its cost + ${pct} unless you set your own.`
    : lab
      ? `You print and deliver orders. Products and starting prices come from ${lab.name}’s price sheet: its cost + ${pct}.`
      : s.cfg.blank
        ? 'You print and deliver orders, and set every price.'
        : s.markup > 0
          ? `You print and deliver orders. Prices start at the store’s suggested prices + ${pct}; set your own on any product.`
          : 'You print and deliver orders. Prices start at the store’s suggested prices; add a markup or set your own on any product.'
  return (
    <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center md:px-5">
      <div className="flex min-w-0 flex-1 items-start gap-3">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-surface-2 text-type-1"><Icon size={18} /></span>
        <div className="min-w-0">
          <p className="text-14-m text-type-0">{fulfilmentLabel(fulfilment)}</p>
          <p className="text-12-r-p text-type-2">{body}</p>
        </div>
      </div>
      {hasMarkup && (
        <Button variant="outline" size="sm" className="shrink-0 max-sm:w-full" onClick={onEdit}>
          Markup {pct} · Edit
        </Button>
      )}
    </div>
  )
}

/**
 * Markup for the whole catalog: on the lab's costs, or (self-fulfilled, no lab) on the store's suggested
 * prices of its printed products. Prices the photographer set by hand keep their price.
 */
function MarkupDialog({ open, onClose, s }) {
  const [markup, setMarkup] = useState(s.markup)
  useEffect(() => { if (open) setMarkup(s.markup) }, [open]) // eslint-disable-line react-hooks/exhaustive-deps
  const own = Object.values(s.cfg.products).reduce((n, e) => n + Object.values(e.prices ?? {}).reduce((k, o) => k + Object.keys(o).length, 0), 0)
  const save = () => {
    s.setMarkup(markup)
    onClose()
    notify(`Markup set to ${markupLabel(markup)}`)
  }
  if (!s.lab && s.cfg.blank) return null
  return (
    <Modal
      open={open}
      onOpenChange={(o) => !o && onClose()}
      title="Markup"
      footer={
        <>
          <Button variant="ghost" size="sm" onClick={onClose}>Cancel</Button>
          <Button size="sm" onClick={save} disabled={markup === s.markup}>Save markup</Button>
        </>
      }
    >
      <div className="space-y-3">
        <MarkupField lab={s.lab} markup={markup} onChange={setMarkup} />
        {!s.lab && <p className="text-12-r text-type-3">Applies to every printed product’s sizes and add-ons. Digital downloads and products you made yourself keep their prices.</p>}
        {own > 0 && <p className="text-12-r text-type-3">{plural(own, 'price')} you set yourself stay as they are. Reset a price in its product to follow the markup again.</p>}
      </div>
    </Modal>
  )
}

// ── Table ──────────────────────────────────────────────────────────────────

// Columns from 768px: handle, item (thumbnail, name, tags), the item's own columns, price, visible.
// Compact (110 / 76 / 88px) until 1280px so the name keeps room on tablets and small laptops, then 130 / 130 / 110px.
// Narrower than 768px, a row is the thumbnail, name, one line of detail and the switch.
const COLS = 'md:grid-cols-[28px_minmax(0,1fr)_110px_76px_88px_52px] xl:grid-cols-[28px_minmax(0,1fr)_130px_130px_110px_52px]'
const PRODUCT_COLS = { cols: COLS, labels: ['Product', 'Category', 'Sizes', 'From', 'Live'] }
const PACKAGE_COLS = { cols: COLS, labels: ['Package', 'Items', 'Discount', 'Price', 'Live'] }

/** The list as a table. `onReorder` (or null for a fixed order) turns on each row's drag handle. */
function Table({ head, ids, onReorder, children }) {
  const rows = ids.map((id) => (onReorder
    ? <Sortable key={id} id={id}>{(handle) => children(id, handle)}</Sortable>
    : <div key={id} className="border-b border-border last:border-b-0">{children(id, <span className="hidden w-7 md:block" />)}</div>))
  return (
    <div role="table" className="mt-3 overflow-hidden rounded-2xl border border-border bg-surface-1">
      <div role="row" className={cn('hidden h-10 items-center gap-3 border-b border-border bg-surface-2/60 px-3 text-11-sb uppercase text-type-3 md:grid', head.cols)}>
        <span />
        {head.labels.map((l, i) => <span key={l} role="columnheader" className={cn(i === 3 && 'text-right', i === 4 && 'text-center')}>{l}</span>)}
      </div>
      {onReorder ? <Reorder.Group axis="y" values={ids} onReorder={onReorder} role="rowgroup">{rows}</Reorder.Group> : <div role="rowgroup">{rows}</div>}
    </div>
  )
}

/**
 * Reorder categories: the catalog's categories as a list to drag by the handle. The order is what the
 * store's menu, Shop tabs and Home use for galleries on this catalog, and the chips here. Saved on Save.
 */
function CategoryOrder({ open, onClose, categories, counts, onSave }) {
  const [ids, setIds] = useState(() => categories.map((c) => c.id))
  useEffect(() => { if (open) setIds(categories.map((c) => c.id)) }, [open]) // eslint-disable-line react-hooks/exhaustive-deps
  const byId = Object.fromEntries(categories.map((c) => [c.id, c]))
  const changed = ids.join() !== categories.map((c) => c.id).join()
  return (
    <Modal
      open={open}
      onOpenChange={(o) => !o && onClose()}
      title="Reorder categories"
      footer={(
        <>
          <Button variant="outline" size="md" onClick={onClose}>Cancel</Button>
          <Button size="md" disabled={!changed} onClick={() => onSave(ids)}>Save order</Button>
        </>
      )}
    >
      <Reorder.Group axis="y" values={ids} onReorder={setIds} className="overflow-hidden rounded-2xl border border-border">
        {ids.map((id, i) => (
          <Sortable key={id} id={id}>
            {(handle) => (
              <div className="flex items-center gap-2 py-1.5 pl-1.5 pr-3">
                {handle}
                <span className="w-5 shrink-0 text-12-r tabular-nums text-type-3">{i + 1}</span>
                <span className="min-w-0 flex-1 truncate text-14-m text-type-0">{byId[id].name}</span>
                <span className="shrink-0 text-12-r text-type-3">{plural(counts[id] ?? 0, 'product')}</span>
              </div>
            )}
          </Sortable>
        ))}
      </Reorder.Group>
    </Modal>
  )
}

// ── Quick buy ──────────────────────────────────────────────────────────────

const NOT_SINGLE = { set: 'Uses a set of photos', book: 'Album or book', gallery: 'Every photo in the gallery' }

/** The catalog's categories that can join quick buy: not in it yet, with a product made from one photo. */
const quickBuyAddable = (s) => s.categories.filter((c) => !s.quickBuy.some((e) => e.category === c.id) && s.allProducts.some((p) => p.category === c.id && quickBuyEligible(p)))

/**
 * Add category: a menu of the categories that can join quick buy (a bottom sheet on phones). A new
 * category starts with its single-photo products that are on sale ticked (all of them if none is).
 * Disabled at LIMITS.quickBuy categories or when none is left to add.
 */
function AddQuickBuyCategory({ s, large }) {
  const addable = quickBuyAddable(s)
  const full = s.quickBuy.length >= LIMITS.quickBuy
  const add = (c) => {
    const eligible = s.allProducts.filter((p) => p.category === c.id && quickBuyEligible(p))
    const live = eligible.filter((p) => !p.hidden)
    s.setQuickBuy([...s.quickBuy, { category: c.id, products: (live.length ? live : eligible).map((p) => p.id) }])
    notify(`${c.name} added to quick buy`)
  }
  return (
    <Menu
      label="Add a category"
      items={addable.map((c) => ({ label: c.name, onClick: () => add(c) }))}
      trigger={({ toggle }) => (
        <Button
          size={large ? 'lg' : 'sm'}
          className={cn('shrink-0', large && 'w-full')}
          disabled={full || !addable.length}
          title={full ? `Quick buy holds up to ${LIMITS.quickBuy} categories` : !addable.length ? 'Every category with single-photo products is in' : undefined}
          onClick={toggle}
        >
          <Plus size={large ? 18 : 14} /> Add category
        </Button>
      )}
    />
  )
}

/**
 * Quick buy: the categories the gallery's Buy panel shows as chips (drag to reorder, ✕ to remove), and
 * which products each one lists. Products made from more than one photo show but can't be ticked.
 * Saves as you go, like the rest of the catalog.
 */
function QuickBuyView({ s }) {
  const list = s.quickBuy
  const ids = list.map((e) => e.category)
  const byId = Object.fromEntries(s.categories.map((c) => [c.id, c]))
  const write = (next) => s.setQuickBuy(next)
  const toggle = (cid, pid) => write(list.map((e) => (e.category !== cid ? e : {
    ...e, products: e.products.includes(pid) ? e.products.filter((k) => k !== pid) : [...e.products, pid],
  })))
  const remove = (cid) => { write(list.filter((e) => e.category !== cid)); notify(`${byId[cid]?.name ?? 'Category'} removed from quick buy`) }
  const noSingle = s.categories.filter((c) => !s.allProducts.some((p) => p.category === c.id && quickBuyEligible(p)))

  return (
    <div className="mt-3">
      <div className="mb-3 flex items-center justify-between gap-3">
        <p className="text-13-m text-type-1">
          <span className="tabular-nums text-type-0">{list.length}</span> of {LIMITS.quickBuy} categories
          {!s.quickBuyCustom && <span className="text-type-3"> · Default</span>}
        </p>
        {s.quickBuyCustom && (
          <Button variant="ghost" size="sm" onClick={() => { s.setQuickBuy(null); notify('Quick buy back to the default') }}>
            <ArrowCounterClockwise size={14} /> Use default
          </Button>
        )}
      </div>
      {list.length === 0 ? (
        <Empty icon={Lightning} title="Quick buy is empty" action={<AddQuickBuyCategory s={s} />}>
          Clients who tap Buy on a photo only see a link to the full store. Add a category to sell from the gallery.
        </Empty>
      ) : (
        <Reorder.Group axis="y" values={ids} onReorder={(next) => write(next.map((id) => list.find((e) => e.category === id)))} className="overflow-hidden rounded-2xl border border-border">
          {list.map((e, i) => {
            const c = byId[e.category]
            const items = s.allProducts.filter((p) => p.category === e.category)
            const picked = items.filter((p) => quickBuyEligible(p) && e.products.includes(p.id))
            const shown = picked.filter((p) => !p.hidden)
            return (
              <Sortable key={e.category} id={e.category}>
                {(handle) => (
                  <div className="pb-3">
                    <div className="flex items-center gap-2 py-1.5 pl-1.5 pr-2">
                      {handle}
                      <span className="w-5 shrink-0 text-12-r tabular-nums text-type-3">{i + 1}</span>
                      <div className="min-w-0 flex-1">
                        <p className="flex min-w-0 items-center gap-1.5">
                          <span className="truncate text-14-m text-type-0">{c?.name}</span>
                          {!shown.length && <Tag tone="warn">Not shown</Tag>}
                        </p>
                        <p className="truncate text-12-r text-type-2">
                          {!picked.length ? 'Tick a product to show this category'
                            : !shown.length ? 'Its ticked products are hidden in the store'
                            : `${shown.length} of ${plural(items.filter((p) => quickBuyEligible(p) && !p.hidden).length, 'product')}${c?.id === 'digital' ? ' · only in galleries that sell high-res files' : ''}`}
                        </p>
                      </div>
                      <IconButton small label={`Remove ${c?.name} from quick buy`} onClick={() => remove(e.category)}>
                        <X size={14} />
                      </IconButton>
                    </div>
                    <div className="grid gap-2 px-3 sm:grid-cols-2 lg:grid-cols-3">
                      {items.map((p) => (
                        <QuickBuyProduct key={p.id} p={p} checked={e.products.includes(p.id)} onToggle={() => toggle(e.category, p.id)} />
                      ))}
                    </div>
                  </div>
                )}
              </Sortable>
            )
          })}
        </Reorder.Group>
      )}
      {noSingle.length > 0 && (
        <p className="mt-3 text-12-r text-type-3">
          {noSingle.map((c) => c.name).join(', ')} can’t be added: every product in {noSingle.length === 1 ? 'it' : 'them'} needs more than one photo.
        </p>
      )}
    </div>
  )
}

/** One product in a quick-buy category: tick to list it. Multi-photo products are shown, disabled, with why. */
function QuickBuyProduct({ p, checked, onToggle }) {
  const ok = quickBuyEligible(p)
  const on = ok && checked
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={on}
      disabled={!ok}
      onClick={onToggle}
      title={ok ? undefined : 'Quick buy sells one photo at a time'}
      className={cn(
        'flex min-w-0 items-center gap-3 rounded-xl border p-1.5 pr-3 text-left transition',
        on ? 'border-type-0' : 'border-border hover:border-type-3',
        !ok && 'cursor-not-allowed opacity-50 hover:border-border'
      )}
    >
      <span className={cn('h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-surface-2', p.hidden && 'opacity-40 grayscale')}>{thumbOf(p)}</span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-13-m text-type-0">{p.name}</span>
        <span className="block truncate text-12-r text-type-2">
          {!ok ? NOT_SINGLE[p.mode] : p.hidden ? 'Hidden in the store' : `From ${money(fromPrice(p))}`}
        </span>
      </span>
      {ok && (
        <span className={cn('grid h-5 w-5 shrink-0 place-items-center rounded-md border transition', on ? 'border-type-0 bg-type-0 text-white' : 'border-type-3 bg-surface-1')}>
          {on && <Check size={12} weight="bold" />}
        </span>
      )}
    </button>
  )
}

/** A row that can be dragged by its handle only, so the rest of the row stays tappable and scrollable. */
function Sortable({ id, children }) {
  const controls = useDragControls()
  return (
    <Reorder.Item value={id} dragListener={false} dragControls={controls} className="relative border-b border-border bg-surface-1 last:border-b-0" whileDrag={{ scale: 1.01, boxShadow: '0 20px 40px -20px rgba(0,0,0,.35)', zIndex: 10 }}>
      {children(
        <button
          onPointerDown={(e) => controls.start(e)}
          aria-label="Drag to reorder"
          title="Drag to reorder"
          className="grid h-10 w-7 shrink-0 cursor-grab touch-none place-items-center rounded-md text-type-3 transition hover:bg-surface-2 hover:text-type-0 active:cursor-grabbing"
        >
          <DotsSixVertical size={18} weight="bold" />
        </button>
      )}
    </Reorder.Item>
  )
}

/** A table row: the whole row opens the item; the handle and the switch don't. */
function Row({ cols, hidden, onOpen, handle, thumb, title, tags, meta, cells, toggle }) {
  return (
    <div role="row" className={cn('group flex items-center gap-2 px-2 py-2 transition hover:bg-surface-2/50 md:grid md:gap-3 md:px-3', cols)}>
      {handle}
      <button onClick={onOpen} role="cell" className="flex min-w-0 flex-1 items-center gap-3 text-left">
        <span className={cn('h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-surface-2 transition', hidden && 'opacity-40 grayscale')}>{thumb}</span>
        <span className="min-w-0 flex-1">
          {/* Tags that don't fit beside the name wrap under it, so the name isn't cut short. */}
          <span className="flex min-w-0 flex-wrap items-center gap-x-1.5 gap-y-0.5">
            <span className={cn('max-w-full truncate text-14-m', hidden ? 'text-type-2' : 'text-type-0')}>{title}</span>
            {tags}
          </span>
          <span className="block truncate text-12-r text-type-2">{meta}</span>
        </span>
      </button>
      {cells.map((c, i) => (
        <button key={i} onClick={onOpen} tabIndex={-1} role="cell" className={cn('hidden min-w-0 truncate text-13-r text-type-1 md:block', i === 2 ? 'text-right' : 'text-left')}>{c}</button>
      ))}
      <span role="cell" className="flex justify-center">{toggle}</span>
    </div>
  )
}

const MODE = { unit: 'One photo per item', set: 'Photo set', book: 'Album / book', gallery: 'Whole gallery' }

/** What every view shows about a product: tags, the detail line, price now and as delivered, the switch. */
function productInfo(p, s) {
  const own = s.isOwnProduct(p.id)
  const now = fromPrice(p)
  const was = own ? now : fromPrice(s.productDef(p.id))
  const category = s.categories.find((c) => c.id === p.category)?.name
  const sizes = p.options.find((o) => o.id === 'size').values.length
  return {
    own, now, was, category,
    sizes: plural(sizes, p.digital ? 'file' : 'size'),
    kind: p.digital ? (p.mode === 'gallery' ? 'Every photo' : 'Unlocks High res') : MODE[p.mode],
    tags: <>{p.hidden && <Tag>Hidden</Tag>}{own && !p.hidden && <Tag tone="dark">Yours</Tag>}{s.isEdited(p.id) && !p.hidden && <Tag tone="success">Edited</Tag>}{p.badge && !p.hidden && <Tag className="max-sm:hidden">{p.badge}</Tag>}</>,
    price: <><span className="tabular-nums text-type-0">{money(now)}</span>{now !== was && <s className="ml-1 text-12-r tabular-nums text-type-3">{money(was)}</s>}</>,
    toggle: <Switch checked={!p.hidden} onChange={(on) => { s.editProduct(p.id, { hidden: !on }); notify(on ? `${p.name} is back in the store` : `${p.name} hidden from the store`) }} label={`Show ${p.name} in the store`} />,
  }
}

function packageInfo(p, s) {
  const price = packagePrice(p)
  const value = packageValue(p)
  return {
    price, value,
    tags: <>{p.hidden && <Tag>{p.slots.length ? 'Hidden' : 'Empty'}</Tag>}{s.isCustom(p.id) && !p.hidden && <Tag tone="dark">Yours</Tag>}{s.isPackageEdited(p.id) && !p.hidden && !s.isCustom(p.id) && <Tag tone="success">Edited</Tag>}{p.popular && !p.hidden && <Tag tone="dark" className="max-sm:hidden">Popular</Tag>}</>,
    toggle: <Switch checked={!p.hidden} onChange={(on) => { s.editPackage(p.id, { hidden: !on }); notify(on ? `${p.name} is back in the store` : `${p.name} hidden from the store`) }} label={`Show ${p.name} in the store`} />,
  }
}

// The store's own mockup, scaled down: rendered at card size, then fitted to the thumbnail.
const thumbOf = (p) => <span className="block h-[224px] w-[224px] origin-top-left scale-[0.2143]"><ProductImage product={p} className="h-full" /></span>

function ProductRow({ p, s, onOpen, handle }) {
  const i = productInfo(p, s)
  return (
    <Row
      cols={PRODUCT_COLS.cols}
      hidden={p.hidden}
      onOpen={onOpen}
      handle={handle}
      thumb={thumbOf(p)}
      title={p.name}
      tags={i.tags}
      meta={<><span className="md:hidden">{i.category} · {i.sizes} · from {money(i.now)}</span><span className="max-md:hidden">{i.kind}</span></>}
      cells={[i.category, i.sizes, i.price]}
      toggle={i.toggle}
    />
  )
}

function PackageRow({ p, s, onOpen, handle }) {
  const i = packageInfo(p, s)
  const items = plural(packageItemCount(p), 'item')
  const off = `${Math.round(p.discount * 100)}% off`
  return (
    <Row
      cols={PACKAGE_COLS.cols}
      hidden={p.hidden}
      onOpen={onOpen}
      handle={handle}
      thumb={<span className="grid h-full w-full place-items-center text-type-1"><PackageIcon size={22} /></span>}
      title={p.name}
      tags={i.tags}
      meta={<><span className="md:hidden">{items} · {off} · {money(i.price)}</span><span className="max-md:hidden">{p.tagline || (p.slots.length ? 'Bundle' : 'Nothing in it yet')}</span></>}
      cells={[items, off, <><span className="tabular-nums text-type-0">{money(i.price)}</span>{i.value > i.price && <s className="ml-1 text-12-r tabular-nums text-type-3">{money(i.value)}</s>}</>]}
      toggle={i.toggle}
    />
  )
}

// ── Grid ───────────────────────────────────────────────────────────────────

/**
 * The list as a grid of store cards. With `onReorder`, each card gets a drag handle (top left, shown on
 * hover; always on touch screens): hold it and drag, the card follows the pointer and the others slide
 * out of the way (Framer's `Reorder` only sorts along one axis, so this does its own hit testing).
 * Release saves the order; Esc puts it back.
 */
function Grid({ ids, onReorder, children }) {
  const [drag, setDrag] = useState(null) // { id, order } while dragging
  const items = useRef(new Map()) // id → { el, x, y }
  const d = useRef(null) // pointer start, the card's slot at the start, last pointer
  const order = drag?.order ?? ids
  const latest = useRef(order)
  latest.current = order

  // Keep the dragged card under the pointer: its offset is the pointer's travel minus how far its slot moved.
  const follow = useCallback(() => {
    const it = d.current && items.current.get(d.current.id)
    if (!it) return
    it.x.set(d.current.px - d.current.sx - (it.el.offsetLeft - d.current.left))
    it.y.set(d.current.py - d.current.sy - (it.el.offsetTop - d.current.top))
  }, [])
  useLayoutEffect(follow, [order, follow])

  const start = (id, e) => {
    if (e.button !== 0) return
    e.preventDefault()
    const el = items.current.get(id).el
    d.current = { id, sx: e.clientX, sy: e.clientY, px: e.clientX, py: e.clientY, left: el.offsetLeft, top: el.offsetTop }
    setDrag({ id, order: ids })
  }

  useEffect(() => {
    if (!drag) return
    const id = drag.id
    const move = (e) => {
      d.current.px = e.clientX
      d.current.py = e.clientY
      follow()
      // The card under the pointer (not the one being dragged) takes its place.
      let over = null
      items.current.forEach((it, k) => {
        if (k === id) return
        const r = it.el.getBoundingClientRect()
        if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) over = k
      })
      if (!over) return
      setDrag((cur) => {
        const next = cur.order.filter((k) => k !== id)
        next.splice(cur.order.indexOf(over), 0, id)
        return next.join() === cur.order.join() ? cur : { ...cur, order: next }
      })
    }
    const end = (save) => {
      const it = items.current.get(id)
      if (it) { animate(it.x, 0, { duration: 0.35, ease }); animate(it.y, 0, { duration: 0.35, ease }) }
      if (save && latest.current.join() !== ids.join()) onReorder(latest.current)
      setDrag(null)
      d.current = null
    }
    const up = () => end(true)
    const key = (e) => { if (e.key === 'Escape') end(false) }
    document.body.style.cursor = 'grabbing'
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
    window.addEventListener('keydown', key)
    return () => {
      document.body.style.cursor = ''
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up)
      window.removeEventListener('keydown', key)
    }
  }, [drag?.id]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <ul className={cn('mt-3 grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 xl:grid-cols-4', drag && 'select-none')}>
      {order.map((id) => (
        <GridItem key={id} id={id} items={items} dragging={drag?.id === id}>
          {children(id, onReorder && (
            <button
              onPointerDown={(e) => start(id, e)}
              onClick={(e) => e.preventDefault()}
              aria-label="Hold and drag to reorder"
              title="Hold and drag to reorder"
              className={cn(
                'absolute left-2 top-2 z-10 grid h-8 w-8 cursor-grab touch-none place-items-center rounded-full bg-surface-1/90 text-type-1 shadow-[0_1px_3px_rgba(0,0,0,.12)] backdrop-blur-sm transition hover:text-type-0 active:cursor-grabbing',
                'opacity-0 group-hover:opacity-100 focus-visible:opacity-100 [@media(hover:none)]:opacity-100',
                drag?.id === id && 'opacity-100'
              )}
            >
              <DotsSixVertical size={16} weight="bold" />
            </button>
          ))}
        </GridItem>
      ))}
    </ul>
  )
}

/** One grid slot: slides to its new place when the order changes; the dragged one follows the pointer instead. */
function GridItem({ id, items, dragging, children }) {
  const ref = useRef(null)
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  useLayoutEffect(() => {
    const map = items.current
    map.set(id, { el: ref.current, x, y })
    return () => map.delete(id)
  }, [id, items, x, y])
  return (
    <motion.li
      ref={ref}
      layout={dragging ? false : 'position'}
      transition={{ layout: { duration: 0.35, ease } }}
      style={{ x, y, zIndex: dragging ? 20 : undefined }}
      animate={{ scale: dragging ? 1.03 : 1, boxShadow: dragging ? '0 24px 48px -20px rgba(0,0,0,.35)' : '0 0 0 rgba(0,0,0,0)' }}
      className="relative rounded-2xl"
    >
      {children}
    </motion.li>
  )
}

/**
 * A store card, price first: the image (or contents) with the tags floating at its top right (the
 * drag handle takes the top left), then the price large with the switch beside it, then the name and
 * its properties (category, sizes / items, discount).
 */
function Card({ hidden, onOpen, handle, media, title, tags, meta, price, toggle }) {
  return (
    <div className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-surface-1 transition hover:border-type-3">
      {handle}
      {/* Pills over the image: the muted ones turn white so they read on the light mockup backdrop. */}
      <div className="pointer-events-none absolute right-2 top-2 z-[5] flex max-w-[calc(100%-56px)] flex-wrap justify-end gap-1 [&>span]:shadow-[0_1px_3px_rgba(0,0,0,.12)] [&>span.bg-surface-2]:bg-surface-1/90 [&>span.bg-surface-2]:text-type-1 [&>span.bg-surface-2]:backdrop-blur-sm">
        {tags}
      </div>
      <button onClick={onOpen} className="flex flex-1 flex-col text-left">
        <span className={cn('block overflow-hidden bg-surface-2 transition', hidden && 'opacity-40 grayscale')}>{media}</span>
      </button>
      <div className="flex items-center justify-between gap-2 px-3 pt-3">
        <button onClick={onOpen} tabIndex={-1} className={cn('min-w-0 truncate text-left text-20-m', hidden ? 'text-type-2' : 'text-type-0')}>{price}</button>
        {toggle}
      </div>
      <button onClick={onOpen} tabIndex={-1} className="block min-w-0 px-3 pb-3 pt-1 text-left">
        <span className={cn('block truncate text-14-m', hidden ? 'text-type-2' : 'text-type-0')}>{title}</span>
        <span className="mt-0.5 block truncate text-12-r text-type-2">{meta}</span>
      </button>
    </div>
  )
}

function ProductCard({ p, s, onOpen, handle }) {
  const i = productInfo(p, s)
  return (
    <Card
      hidden={p.hidden}
      onOpen={onOpen}
      handle={handle}
      media={<ProductImage product={p} className="transition duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]" />}
      title={p.name}
      tags={i.tags}
      meta={`${i.category} · ${i.sizes}`}
      price={<><span className="mr-1 text-12-r text-type-3">from</span>{i.price}</>}
      toggle={i.toggle}
    />
  )
}

function PackageCard({ p, s, onOpen, handle }) {
  const i = packageInfo(p, s)
  return (
    <Card
      hidden={p.hidden}
      onOpen={onOpen}
      handle={handle}
      media={(
        <span className="flex aspect-[4/5] flex-col justify-center gap-1.5 p-3">
          {p.slots.length ? p.slots.slice(0, 4).map((x) => (
            <span key={x.id} className="flex items-center gap-2 rounded-lg bg-surface-1 px-2.5 py-1.5 text-12-m text-type-1">
              <span className="tabular-nums text-type-3">{x.qty}×</span>
              <span className="truncate">{productById[x.productId]?.name}</span>
            </span>
          )) : <span className="grid place-items-center text-type-3"><PackageIcon size={28} /></span>}
          {p.slots.length > 4 && <span className="px-2.5 text-12-r text-type-3">+{p.slots.length - 4} more</span>}
        </span>
      )}
      title={p.name}
      tags={i.tags}
      meta={`${plural(packageItemCount(p), 'item')} · ${Math.round(p.discount * 100)}% off`}
      price={<><span className="tabular-nums text-type-0">{money(i.price)}</span>{i.value > i.price && <s className="ml-1 text-12-r tabular-nums text-type-3">{money(i.value)}</s>}</>}
      toggle={i.toggle}
    />
  )
}
