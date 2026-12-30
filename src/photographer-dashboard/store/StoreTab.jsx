import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Link, Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { Reorder, animate, motion, useDragControls, useMotionValue } from 'framer-motion'
import { ArrowCounterClockwise, ArrowSquareOut, ArrowsDownUp, CaretLeft, PencilSimpleLine, DotsSixVertical, HandHeart, Images, Lightning, Package as PackageIcon, Plus, Rows, SquaresFour, Storefront, Truck } from '@phosphor-icons/react'
import { Button, IconButton, Switch, Tabs, Badge, Tooltip, Dialog } from '../../components/ui'
import { ProductImage } from '../../components/ProductMockup'
import { productById } from '../../data/catalog'
import { cn, money, plural } from '../../lib/utils'
import { persisted, readJSON } from '../../lib/persisted'
import { fromPrice, packageItemCount, packagePrice, packageValue } from '../../lib/pricing'
import { LIMITS, useCatalogs, useStoreConfig } from '../../data/storeConfig'
import { useGalleries } from '../../data/galleries'
import { notify } from '../../gallery/lib/actions'
import { Segmented } from '../../gallery/templates/cover/controls'
import { BottomCTA, Empty, PageHeader, Stat, ease } from '../components/ui'
import { usePhone } from '../lib/hooks'
import { InlineName } from '../components/InlineName'
import { fulfilmentLabel, markupLabel } from '../../data/labs'
import { MarkupField } from './LabFields'

// A category tab's quick-buy mark: the filled lightning, at the tab's icon size.
const QuickBuyMark = (props) => <Lightning {...props} weight="fill" />

const VIEWS = [
  { id: 'products', label: 'Products' },
  { id: 'packages', label: 'Packages' },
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
 * (`ItemScreen`, one level inside the catalog). Products also carry a Quick buy toggle (a column in the
 * table, a lightning button on the card) that lists them in the gallery's Buy panel, whose categories
 * follow the store's category order (Reorder). The Quick buy switch above the list turns the pick off:
 * the toggles then show "—" and the Buy panel lists every single-photo product. An old `?view=quick-buy`
 * link opens Products.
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
  // Started from scratch and nothing built yet: one empty state in place of the views, chips and lists.
  const scratch = canCreate && s.cfg.blank && s.allProducts.length === 0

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
  const qbCats = new Set(s.quickBuyOff ? [] : s.quickBuyOn.map((e) => e.category))
  const setQuickBuyOn = (on) => {
    s.setQuickBuyOff(!on)
    notify(on ? 'Quick buy on — the Buy panel lists the products you pick' : 'Quick buy off — the Buy panel lists every one-photo product')
  }
  const hint = !reorderable ? 'Showing one category. Choose All to reorder.'
    : layout === 'grid' ? 'Hold the handle at the top left of a card and drag to reorder — clients see them in this order.'
    : 'Drag the handle to reorder — clients see them in this order.'

  return (
    <div className="mx-auto max-w-[1200px] px-4 pb-40 pt-6 md:px-8 md:pt-8">
      <Link to="/dashboard/store" className="-ml-1 inline-flex items-center gap-1 rounded-full px-1 text-13-m text-type-2 transition hover:text-type-0">
        <CaretLeft size={12} /> Catalogs
      </Link>
      <PageHeader
        className="mt-3"
        title={<InlineName value={s.catalog.name} onSave={(v) => { rename(catalogId, v); notify('Catalog renamed') }} limit={LIMITS.catalog} label="Catalog name" />}
        actions={
          <>
            {s.edited && (
              <Button variant="ghost" size="md" onClick={() => window.confirm('Reset every product and package in this catalog to the original? Packages you built stay.') && (s.reset(), notify('Catalog reset'))} icon={ArrowCounterClockwise}>
                Reset
              </Button>
            )}
            <Button as={Link} to={`/dashboard/store/${catalogId}/page`} variant="outline" size="md" icon={PencilSimpleLine}>
              Edit store page
            </Button>
            <Button as="a" href={`/store?catalog=${catalogId}`} target="_blank" rel="noreferrer" variant="outline" size="md" icon={ArrowSquareOut} iconPosition="right">
              Preview store
            </Button>
          </>
        }
      />
      {usedBy.length > 1 && (
        <div className="no-scrollbar -mx-4 mt-4 flex gap-1.5 overflow-x-auto px-4 sm:mx-0 sm:px-0">
          {usedBy.map((g) => (
            <Link key={g.id} to={`/dashboard/galleries/${g.id}`} className="flex h-8 shrink-0 items-center gap-1.5 rounded-full bg-surface-2 px-3 text-12-m text-type-1 transition hover:text-type-0">
              <Images size={12} /> {g.title}
            </Link>
          ))}
        </div>
      )}

      {/* One card: who fulfils orders, a hairline, then the summary. */}
      <div className="mt-6 overflow-hidden rounded-2xl border border-border bg-surface-1">
      <Fulfilment s={s} onEdit={() => setPricing(true)} />
      <HomePage s={s} />
      <div className="grid grid-cols-2 gap-x-6 gap-y-4 border-t border-border p-4 md:grid-cols-4 md:p-5">
        <Stat label="Products live" value={`${live.length}/${s.allProducts.length}`} hint={plural(s.categories.length, 'category', 'categories')} />
        <Stat label="Packages live" value={`${s.allPackages.filter((p) => !p.hidden).length}/${s.allPackages.length}`} hint="Bundles at a discount" />
        <Stat label="Prices from" value={prices.length ? money(Math.min(...prices)) : '—'} hint={prices.length ? `up to ${money(Math.max(...prices))} starting` : 'Nothing on sale'} />
        <Stat label="Customised" value={s.allProducts.filter((p) => s.isEdited(p.id)).length + s.allPackages.filter((p) => s.isPackageEdited(p.id)).length} hint="Products and packages" />
      </div>
      </div>

      {scratch ? (
        <div className="mt-8">
          <Empty
            icon={Storefront}
            title="Add your first product"
            action={!phone && <Button size="md" onClick={newProduct} icon={Plus}>New product</Button>}
          >
            This catalog starts from scratch. Make a product, set its sizes and prices, then switch it on to sell it. Packages come once you have products to bundle.
          </Empty>
        </div>
      ) : (<>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <div className="min-w-0 flex-1 sm:w-[260px] sm:flex-none">
            <Segmented options={VIEWS} value={view} onChange={setView} />
          </div>
          <div className="w-[88px] shrink-0">
            <Segmented options={LAYOUTS} value={layout} onChange={setLayout} />
          </div>
        </div>
        {/* Phones: New product / New package / Add category is the BottomCTA instead. */}
        {!phone && (view === 'packages' ? (
          <Button size="md" className="shrink-0" onClick={newPackage} icon={Plus}>
            New package
          </Button>
        ) : canCreate && (
          <Button size="md" className="shrink-0" onClick={newProduct} icon={Plus}>
            New product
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
        <div className="-mx-4 mt-3 flex items-center gap-3 px-4 sm:mx-0 sm:px-0">
          <Tabs
            label="Categories"
            items={[
              { id: 'all', label: 'All', count: s.allProducts.length },
              ...s.categories.map((c) => ({ id: c.id, label: c.name, count: catCount[c.id], ...(qbCats.has(c.id) && { icon: QuickBuyMark, hint: 'In quick buy' }) })),
            ]}
            value={cat}
            onChange={setCat}
            className="-mb-px min-w-0 flex-1"
          />
          <Button variant="outline" size="md" icon={ArrowsDownUp} onClick={() => setOrdering(true)} title="Change the order categories show in the store and the gallery’s Buy panel" className="shrink-0">
            Reorder
          </Button>
        </div>
      )}
      {view === 'products' ? (
        <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
          <p className="text-12-r text-type-3">
            {hint}
            {!s.quickBuyOff && <> Tap <Lightning size={12} weight="fill" className="inline align-[-1px]" /> to list a product in the gallery’s Buy panel.</>}
          </p>
          <div className="flex min-h-8 shrink-0 items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2.5">
              <Switch checked={!s.quickBuyOff} onChange={setQuickBuyOn} label="Quick buy" />
              {s.quickBuyOff ? (
                <p className="text-12-m text-type-1">
                  Quick buy off<span className="text-type-3"> · Buy panel lists every one-photo product</span>
                  <Tooltip title="Clients see every product made from one photo in the gallery’s Buy panel, in the store’s order." />
                </p>
              ) : (
                <p className="text-12-m text-type-1">
                  <span className="tabular-nums text-type-0">{s.quickBuyOn.length}</span> of {LIMITS.quickBuy} quick buy categories
                  {!s.quickBuyCustom && <span className="text-type-3"> · Default</span>}
                  <Tooltip title="The gallery’s Buy panel shows these categories in the store’s order. Use Reorder to change it." />
                </p>
              )}
            </div>
            {s.quickBuyCustom && !s.quickBuyOff && (
              <Button variant="ghost" size="md" className="shrink-0" onClick={() => { s.setQuickBuy(null); notify('Quick buy back to the default') }} icon={ArrowCounterClockwise}>
                Use default
              </Button>
            )}
          </div>
        </div>
      ) : <p className="mt-3 text-12-r text-type-3">{hint}</p>}

      {view === 'products' ? (
        products.length === 0 ? (
          canCreate ? (
            <Empty icon={Storefront} title={cat === 'all' ? 'No products yet' : 'No products in this category'} action={<Button size="md" onClick={newProduct} icon={Plus}>New product</Button>}>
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
          <Empty icon={PackageIcon} title="No packages yet" action={<Button size="md" onClick={newPackage} icon={Plus}>New package</Button>}>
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
      </>)}
      <CategoryOrder
        open={ordering}
        onClose={() => setOrdering(false)}
        categories={s.categories}
        counts={catCount}
        onSave={(ids) => { s.setCategoryOrder(ids); setOrdering(false); notify('Category order saved') }}
      />
      <MarkupDialog open={pricing} onClose={() => setPricing(false)} s={s} />
      {(scratch || view === 'packages' || (view === 'products' && canCreate)) && <BottomCTA>
        <Button size="2xl" onClick={view === 'packages' && !scratch ? newPackage : newProduct} icon={Plus}>
          {view === 'packages' && !scratch ? 'New package' : 'New product'}
        </Button>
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
/**
 * The catalog's store home page switch (`homePage`, off by default). Off: the gallery's Buy prints / Shop
 * prints buttons open Shop all. On: they open the store home page, whose words Edit store page changes.
 */
function HomePage({ s }) {
  const set = (on) => {
    s.setHomePage(on)
    notify(on ? 'Store home page on — Buy prints opens it' : 'Store home page off — Buy prints opens Shop all')
  }
  return (
    <div className="flex items-center gap-3 border-t border-border p-4 md:px-5">
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-surface-2 text-type-1"><Storefront size={20} /></span>
      <div className="min-w-0 flex-1">
        <p className="text-14-m text-type-0">Store home page</p>
        <p className="text-12-r-p text-type-2">
          {s.homePage
            ? 'Buy prints opens your store’s home page first. Change its words with Edit store page.'
            : 'Buy prints takes clients straight to Shop all. Turn on to open with your store’s home page.'}
        </p>
      </div>
      <Switch checked={s.homePage} onChange={set} label="Store home page" />
    </div>
  )
}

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
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-surface-2 text-type-1"><Icon size={20} /></span>
        <div className="min-w-0">
          <p className="text-14-m text-type-0">{fulfilmentLabel(fulfilment)}</p>
          <p className="text-12-r-p text-type-2">{body}</p>
        </div>
      </div>
      {hasMarkup && (
        <Button variant="outline" size="md" className="shrink-0 max-sm:w-full" onClick={onEdit}>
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
  const own = Object.values(s.cfg.products).reduce((n, e) => n + Object.values(e.prices ?? {}).reduce((k, o) => k + Object.keys(o).length, 0)
    + (e.pricing === 'variants' ? Object.keys(e.variantPrices ?? {}).length : 0), 0)
  const save = () => {
    s.setMarkup(markup)
    onClose()
    notify(`Markup set to ${markupLabel(markup)}`)
  }
  if (!s.lab && s.cfg.blank) return null
  return (
    <Dialog
      open={open}
      onOpenChange={(o) => !o && onClose()}
      title="Markup"
      footer={
        <>
          <Button variant="ghost" size="md" onClick={onClose}>Cancel</Button>
          <Button size="md" onClick={save} disabled={markup === s.markup}>Save markup</Button>
        </>
      }
    >
      <div className="space-y-3">
        <MarkupField lab={s.lab} markup={markup} onChange={setMarkup} />
        {!s.lab && <p className="text-12-r text-type-3">Applies to every printed product’s sizes and add-ons. Digital downloads and products you made yourself keep their prices.</p>}
        {own > 0 && <p className="text-12-r text-type-3">{plural(own, 'price')} you set yourself stay as they are. Reset a price in its product to follow the markup again.</p>}
      </div>
    </Dialog>
  )
}

// ── Table ──────────────────────────────────────────────────────────────────

// Columns from 768px: handle, item (thumbnail, name, tags), the item's own columns, price, (products) quick buy, visible.
// Compact (110 / 76 / 88px) until 1280px so the name keeps room on tablets and small laptops, then 130 / 130 / 110px.
// Narrower than 768px, a row is the thumbnail, name, one line of detail and the switch.
const COLS = 'md:grid-cols-[28px_minmax(0,1fr)_110px_76px_88px_52px] xl:grid-cols-[28px_minmax(0,1fr)_130px_130px_110px_52px]'
const PRODUCT_GRID = 'md:grid-cols-[28px_minmax(0,1fr)_104px_64px_80px_72px_52px] xl:grid-cols-[28px_minmax(0,1fr)_130px_120px_110px_84px_52px]'
// `center`: the columns (by label index) centred in the header — the toggles; `right`: the price.
const PRODUCT_COLS = { cols: PRODUCT_GRID, labels: ['Product', 'Category', 'Sizes', 'From', 'Quick buy', 'Live'], right: [3], center: [4, 5] }
const PACKAGE_COLS = { cols: COLS, labels: ['Package', 'Items', 'Discount', 'Price', 'Live'], right: [3], center: [4] }

/** The list as a table. `onReorder` (or null for a fixed order) turns on each row's drag handle. */
function Table({ head, ids, onReorder, children }) {
  const rows = ids.map((id) => (onReorder
    ? <Sortable key={id} id={id}>{(handle) => children(id, handle)}</Sortable>
    : <div key={id} className="border-b border-border last:border-b-0">{children(id, <span className="hidden w-7 md:block" />)}</div>))
  return (
    <div role="table" className="mt-3 overflow-hidden rounded-2xl border border-border bg-surface-1">
      <div role="row" className={cn('hidden h-10 items-center gap-3 border-b border-border bg-surface-2-60 px-3 text-11-sb uppercase text-type-3 md:grid', head.cols)}>
        <span />
        {head.labels.map((l, i) => <span key={l} role="columnheader" className={cn('truncate', head.right.includes(i) && 'text-right', head.center.includes(i) && 'text-center')}>{l}</span>)}
      </div>
      {onReorder ? <Reorder.Group axis="y" values={ids} onReorder={onReorder} role="rowgroup">{rows}</Reorder.Group> : <div role="rowgroup">{rows}</div>}
    </div>
  )
}

/**
 * Reorder categories: the catalog's categories as a list to drag by the handle. The order is what the
 * store's menu, Shop tabs, Home and the gallery's Buy panel use for galleries on this catalog, and the chips here. Saved on Save.
 */
function CategoryOrder({ open, onClose, categories, counts, onSave }) {
  const [ids, setIds] = useState(() => categories.map((c) => c.id))
  useEffect(() => { if (open) setIds(categories.map((c) => c.id)) }, [open]) // eslint-disable-line react-hooks/exhaustive-deps
  const byId = Object.fromEntries(categories.map((c) => [c.id, c]))
  const changed = ids.join() !== categories.map((c) => c.id).join()
  return (
    <Dialog
      open={open}
      onOpenChange={(o) => !o && onClose()}
      title="Reorder categories"
      footer={(
        <>
          <Button variant="outline" size="xl" onClick={onClose}>Cancel</Button>
          <Button size="xl" disabled={!changed} onClick={() => onSave(ids)}>Save order</Button>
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
    </Dialog>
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
          className="grid h-10 w-7 shrink-0 cursor-grab touch-none place-items-center rounded-md text-type-3 transition hover:bg-surface-2 hover:text-type-0 active:cursor-grabbing"
        >
          <DotsSixVertical size={20} weight="bold" />
          <Tooltip title="Drag to reorder" />
        </button>
      )}
    </Reorder.Item>
  )
}

/** A table row: the whole row opens the item; the handle and the switch don't. */
function Row({ cols, hidden, onOpen, handle, thumb, title, tags, meta, cells, extra, toggle }) {
  return (
    <div role="row" className={cn('group flex items-center gap-2 px-2 py-2 transition hover:bg-surface-2-60 md:grid md:gap-3 md:px-3', cols)}>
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
      {/* Products only: the Quick buy toggle, from 768px (narrower, it's a tag and the product editor). */}
      {extra !== undefined && <span role="cell" className="hidden justify-center md:flex">{extra}</span>}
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
    tags: <>{p.hidden && <Badge size="md" tone="muted">Hidden</Badge>}{own && !p.hidden && <Badge size="md" tone="dark">Yours</Badge>}{s.isEdited(p.id) && !p.hidden && <Badge size="md" tone="success">Edited</Badge>}{p.badge && !p.hidden && <Badge size="md" tone="muted" className="max-sm:hidden">{p.badge}</Badge>}</>,
    price: <><span className="tabular-nums text-type-0">{money(now)}</span>{now !== was && <s className="ml-1 text-12-r tabular-nums text-type-3">{money(was)}</s>}</>,
    toggle: <Switch checked={!p.hidden} onChange={(on) => { s.editProduct(p.id, { hidden: !on }); notify(on ? `${p.name} is back in the store` : `${p.name} hidden from the store`) }} label={`Show ${p.name} in the store`} />,
    quick: s.inQuickBuy(p),
  }
}

/**
 * A product's Quick buy toggle: a lightning IconButton, filled when the product is in the gallery's Buy
 * panel. Disabled (with why in its tooltip) when its category isn't on and LIMITS.quickBuy are. Products
 * made from more than one photo can't be listed, and nothing is picked while Quick buy is off: `fallback`
 * shows instead ("—" in the table, nothing on a card).
 */
function QuickBuyToggle({ p, s, fallback = null }) {
  if (s.quickBuyOff) {
    return fallback && <span className="text-13-r text-type-3">{fallback}<Tooltip title="Quick buy is off: the Buy panel lists every product made from one photo" /></span>
  }
  const block = s.quickBuyBlock(p)
  if (block === 'ineligible') {
    return fallback && <span className="text-13-r text-type-3">{fallback}<Tooltip title="Needs more than one photo, so it can’t be in quick buy" /></span>
  }
  const on = s.inQuickBuy(p)
  const cat = s.categories.find((c) => c.id === p.category)?.name
  const tip = on
    ? (p.hidden ? 'In quick buy, but hidden from the store, so clients don’t see it' : 'In the gallery’s Buy panel. Click to take it out')
    : block === 'full' ? `Quick buy holds up to ${LIMITS.quickBuy} categories. Turn off a product in another category to add ${cat}.`
      : 'Add to the gallery’s Buy panel'
  const toggle = () => {
    if (s.setProductQuickBuy(p, !on)) notify(on ? `${p.name} removed from quick buy` : `${p.name} added to quick buy`)
  }
  return (
    // The tooltip sits on the wrapper, so it still explains the limit while the button is disabled.
    <span className="inline-flex">
      <IconButton variant="outline" size="sm" pressed={on} disabled={!on && block === 'full'} onClick={toggle} aria-label={on ? `Remove ${p.name} from quick buy` : `Add ${p.name} to quick buy`} aria-description={tip} tooltip={false}>
        <Lightning size={16} weight={on ? 'fill' : 'regular'} />
      </IconButton>
      <Tooltip title={tip} />
    </span>
  )
}

/** The list's Discount cell: the discount, or "Set price" when the photographer fixed the price. */
const offLabel = (p) => (typeof p.price === 'number' ? 'Set price' : `${Math.round(p.discount * 100)}% off`)

function packageInfo(p, s) {
  const price = packagePrice(p)
  const value = packageValue(p)
  return {
    price, value,
    tags: <>{p.hidden && <Badge size="md" tone="muted">{p.slots.length ? 'Hidden' : 'Empty'}</Badge>}{s.isCustom(p.id) && !p.hidden && <Badge size="md" tone="dark">Yours</Badge>}{s.isPackageEdited(p.id) && !p.hidden && !s.isCustom(p.id) && <Badge size="md" tone="success">Edited</Badge>}{p.popular && !p.hidden && <Badge size="md" tone="dark" className="max-sm:hidden">Popular</Badge>}</>,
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
      tags={<>{i.tags}{i.quick && <Badge size="md" tone="dark" className="gap-1 md:hidden"><Lightning size={12} weight="fill" /> Quick buy</Badge>}</>}
      meta={<><span className="md:hidden">{i.category} · {i.sizes} · from {money(i.now)}</span><span className="max-md:hidden">{i.kind}</span></>}
      cells={[i.category, i.sizes, i.price]}
      extra={<QuickBuyToggle p={p} s={s} fallback="—" />}
      toggle={i.toggle}
    />
  )
}

function PackageRow({ p, s, onOpen, handle }) {
  const i = packageInfo(p, s)
  const items = plural(packageItemCount(p), 'item')
  const off = offLabel(p)
  return (
    <Row
      cols={PACKAGE_COLS.cols}
      hidden={p.hidden}
      onOpen={onOpen}
      handle={handle}
      thumb={<span className="grid h-full w-full place-items-center text-type-1"><PackageIcon size={24} /></span>}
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
              className={cn(
                'absolute left-2 top-2 z-10 grid h-8 w-8 cursor-grab touch-none place-items-center rounded-full bg-surface-1-90 text-type-1 shadow-[0_1px_3px_rgba(0,0,0,.12)] backdrop-blur-sm transition hover:text-type-0 active:cursor-grabbing',
                'opacity-0 group-hover:opacity-100 focus-visible:opacity-100 [@media(hover:none)]:opacity-100',
                drag?.id === id && 'opacity-100'
              )}
            >
              <DotsSixVertical size={16} weight="bold" />
              <Tooltip title="Hold and drag to reorder" />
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
function Card({ hidden, onOpen, handle, media, title, tags, meta, price, extra, toggle }) {
  return (
    <div className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-surface-1 transition hover:border-edge-3">
      {handle}
      {/* Pills over the image: the muted ones turn white so they read on the light mockup backdrop. */}
      <div className="pointer-events-none absolute right-2 top-2 z-[5] flex max-w-[calc(100%-56px)] flex-wrap justify-end gap-1 [&>span]:shadow-[0_1px_3px_rgba(0,0,0,.12)] [&>span.bg-surface-2]:bg-surface-1-90 [&>span.bg-surface-2]:text-type-1 [&>span.bg-surface-2]:backdrop-blur-sm">
        {tags}
      </div>
      <button onClick={onOpen} className="flex flex-1 flex-col text-left">
        <span className={cn('block overflow-hidden bg-surface-2 transition', hidden && 'opacity-40 grayscale')}>{media}</span>
      </button>
      <div className="flex items-center min-h-11 justify-between gap-2 px-3 pt-3">
        <button onClick={onOpen} tabIndex={-1} className={cn('min-w-0 truncate text-left text-20-m', hidden ? 'text-type-2' : 'text-type-0')}>{price}</button>
        <span className="flex shrink-0 items-center gap-2">{extra}{toggle}</span>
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
      price={<><span className="mr-1 text-12-r text-type-3 max-sm:hidden">from</span>{i.price}</>}
      extra={<QuickBuyToggle p={p} s={s} />}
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
          )) : <span className="grid place-items-center text-type-3"><PackageIcon size={24} /></span>}
          {p.slots.length > 4 && <span className="px-2.5 text-12-r text-type-3">+{p.slots.length - 4} more</span>}
        </span>
      )}
      title={p.name}
      tags={i.tags}
      meta={`${plural(packageItemCount(p), 'item')} · ${offLabel(p)}`}
      price={<><span className="tabular-nums text-type-0">{money(i.price)}</span>{i.value > i.price && <s className="ml-1 text-12-r tabular-nums text-type-3">{money(i.value)}</s>}</>}
      toggle={i.toggle}
    />
  )
}
