import { Link, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Handbag, PencilSimple, Copy, Trash, Package as PackageIcon, ShieldCheck, Truck, DownloadSimple, ArrowRight } from '@phosphor-icons/react'
import { useStore } from '../state/store'
import { lineCompareAt, lineQtyEditable, lineSubtotal, unitPrice, sizeOf, MAX_LINE_QTY } from '../lib/pricing'
import { money, plural } from '../lib/utils'
import { Badge, BottomCTA, Button, SplitText, Stepper, useIsPhone } from '../components/ui'
import { sizeLabel, sizeUnitPref } from '../lib/units'
import { LineThumb, lineDuplicable, lineEditLabel, lineEditable, lineParts, lineTitle, PartSummary, PhotoStrip, partVariantText } from '../components/CartBits'
import { PromoField, Totals } from '../components/OrderSummary'

const ease = [0.22, 1, 0.36, 1]

function CartLine({ line }) {
  const { dispatch } = useStore()
  // Phones: 40px line actions.
  const phone = useIsPhone()
  const act = phone ? 'xl' : 'md'
  const [unit] = sizeUnitPref.use()
  const nav = useNavigate()
  const parts = lineParts(line)
  const pkg = line.kind === 'package'
  const compare = lineCompareAt(line)

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -40, transition: { duration: 0.3 } }}
      transition={{ duration: 0.5, ease }}
      className="rounded-2xl border border-border bg-surface-1 p-4"
    >
      <div className="flex gap-4">
        <LineThumb line={line} className="w-24 shrink-0 overflow-hidden rounded-xl sm:w-32" />
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-16-sb">{lineTitle(line)}</p>
                {pkg && (
                  <Badge tone="success">
                    <PackageIcon size={12} /> Package
                  </Badge>
                )}
              </div>
              {!pkg && (
                <p className="mt-0.5 text-13-r text-type-2">
                  {parts[0].product.digital
                    ? `${sizeOf(parts[0].product, parts[0].variant).label} · ${sizeOf(parts[0].product, parts[0].variant).note ?? 'No watermark'} · Instant download`
                    : `${sizeLabel(sizeOf(parts[0].product, parts[0].variant), unit)} · ${partVariantText(parts[0], unit)}`}
                </p>
              )}
            </div>
            <div className="shrink-0 text-right">
              <p className="text-16-sb">{money(lineSubtotal(line))}</p>
              {compare && <p className="text-13-r text-type-3 line-through">{money(compare)}</p>}
            </div>
          </div>

          {!pkg && parts[0].product.mode === 'gallery' ? (
            <p className="mt-3 text-13-r text-type-1">Every photo in your gallery, including any added later</p>
          ) : lineQtyEditable(line) ? (
            // One image per line: its quantity is the number of copies.
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <Stepper
                size={phone ? 'xl' : 'sm'}
                value={parts[0].photos.length}
                onChange={(qty) => dispatch({ type: 'qty', id: line.id, qty })}
                min={1}
                max={MAX_LINE_QTY}
                label={`Quantity of ${lineTitle(line)}`}
              />
              <span className="text-13-r text-type-3">{money(unitPrice(parts[0].product, parts[0].variant))} each</span>
            </div>
          ) : !pkg ? (
            <div className="mt-3 space-y-2">
              <p className="text-13-r text-type-1">
                <span className="font-medium">Qty {parts[0].product.mode === 'book' ? 1 : parts[0].product.mode === 'set' ? parts[0].photos.length / parts[0].product.setSize : parts[0].photos.length}</span>
                <span className="text-type-3">
                  {' '}· {plural(parts[0].photos.length, 'photo')}
                  {parts[0].product.mode === 'unit' && ` · ${money(unitPrice(parts[0].product, parts[0].variant))} each`}
                </span>
              </p>
              <PhotoStrip part={parts[0]} max={10} />
            </div>
          ) : (
            <div className="mt-3 space-y-3">
              {parts.map((p, i) => (
                <div key={i} className="border-l-2 border-border pl-3">
                  <p className="text-13-m text-type-1">
                    <PartSummary part={p} />
                  </p>
                  <p className="mb-1.5 text-12-r text-type-3">{partVariantText(p, unit)}</p>
                  <PhotoStrip part={p} max={8} size="h-8" />
                </div>
              ))}
            </div>
          )}

          <div className="mt-4 flex flex-wrap gap-1">
            {lineEditable(line) && (
              <Button variant="ghost" size={act} onClick={() => nav(`/build/edit/${line.id}`)} icon={PencilSimple}>
                {lineEditLabel(line)}
              </Button>
            )}
            {lineDuplicable(line) && (
              <Button variant="ghost" size={act} onClick={() => dispatch({ type: 'duplicate', id: line.id })} icon={Copy}>
                Duplicate
              </Button>
            )}
            <Button variant="negative-outline" size={act} onClick={() => dispatch({ type: 'remove', id: line.id })} icon={Trash}>
              Remove
            </Button>
          </div>
        </div>
      </div>
    </motion.div>
  )
}

export default function Cart() {
  const { lines, totals, shipped } = useStore()
  const nav = useNavigate()
  const phone = useIsPhone()
  const hasPrints = lines.some((l) => !lineParts(l).every((p) => p.product.digital))
  const hasFiles = lines.some((l) => lineParts(l).every((p) => p.product.digital))

  if (!lines.length)
    return (
      <div className="mx-auto flex max-w-[560px] flex-col items-center px-4 py-28 text-center">
        <div className="grid h-16 w-16 place-items-center rounded-full bg-surface-2">
          <Handbag size={24} />
        </div>
        <h1 className="mt-6 text-30-m">Your cart is empty</h1>
        <p className="mt-2 text-type-2">Pick a product, choose your favourite photos and we’ll take care of the rest.</p>
        <div className="mt-8 flex gap-3 max-sm:hidden">
          <Button as={Link} to="/shop" size="2xl" icon={ArrowRight} iconPosition="right" interaction="slide">
            Shop products
          </Button>
          <Button as={Link} to="/packages" size="2xl" variant="outline">
            See packages
          </Button>
        </div>
        {/* Phones: both actions in the fixed bottom bar, primary on top. */}
        <BottomCTA portal>
          <Button as={Link} to="/packages" size="2xl" variant="outline">
            See packages
          </Button>
          <Button as={Link} to="/shop" size="2xl" icon={ArrowRight} iconPosition="right" interaction="slide">
            Shop products
          </Button>
        </BottomCTA>
      </div>
    )

  const checkoutButton = (
    <Button size="2xl" className="h-13 w-full" onClick={() => nav('/checkout')} icon={ArrowRight} iconPosition="right" interaction="slide">
      Checkout
    </Button>
  )

  return (
    <div className="mx-auto max-w-[1360px] px-4 pt-10 md:px-8 md:pt-14">
      <SplitText text="Your cart" className="text-48-sb md:text-60-sb" />
      <p className="mt-3 text-type-2">{plural(totals.itemCount, 'item')} · {plural(lines.length, 'line')}</p>

      <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="space-y-3">
          <AnimatePresence initial={false}>
            {lines.map((l) => (
              <CartLine key={l.id} line={l} />
            ))}
          </AnimatePresence>
          <Link to="/shop" className="inline-flex items-center pt-2 text-14-m max-sm:min-h-10 max-sm:pt-0 text-type-1 underline-offset-4 hover:underline">
            ← Continue shopping
          </Link>
        </div>

        <aside className="lg:sticky lg:top-28 lg:self-start">
          <div className="space-y-5 rounded-2xl border border-border bg-surface-1 p-5">
            <p className="text-16-sb">Summary</p>
            <PromoField />
            <Totals showShipping={false} />
            {!phone && checkoutButton}
            <div className="space-y-2 border-t border-border pt-4 text-12-r text-type-2">
              {hasPrints && <p className="flex items-center gap-2"><ShieldCheck size={16} /> Every crop reviewed by your photographer</p>}
              {shipped && <p className="flex items-center gap-2"><Truck size={16} /> Tracked & insured shipping</p>}
              {hasFiles && <p className="flex items-center gap-2"><DownloadSimple size={16} /> Downloads unlock as soon as you pay</p>}
            </div>
          </div>
        </aside>
      </div>
      <BottomCTA portal>{checkoutButton}</BottomCTA>
    </div>
  )
}
