import { sizeLabel, sizeUnitPref } from '../lib/units'
import { Link } from 'react-router-dom'
import { Check, ArrowUpRight } from '@phosphor-icons/react'
import { productById } from '../data/catalog'
import { defaultVariant, packagePrice, packageSavePct, packageValue, SHOW_PACKAGE_SAVE_BADGE, sizeOf } from '../lib/pricing'
import { cn, money } from '../lib/utils'
import ProductMockup from './ProductMockup'
import { Badge } from './ui'

/** The card's "Most loved" badge and its collage's "× N" badges are hidden for now. Set to true to show them. */
const SHOW_BADGES = false

/** Up to 3 of the package's products, the first one tall. `counts` (default true) shows "× N" on slots with N > 1. */
export function PackageCollage({ pkg, counts = true, className }) {
  const slots = pkg.slots.slice(0, 3)
  return (
    <div className={cn('grid aspect-[4/3] grid-cols-2 grid-rows-2 gap-1.5 overflow-hidden', className)}>
      {slots.map((s, i) => {
        const product = productById[s.productId]
        return (
          <div key={s.id} className={cn('relative overflow-hidden', i === 0 && 'row-span-2')}>
            <ProductMockup product={product} variant={defaultVariant(product, s.variant)} className="!aspect-auto h-full" />
            {counts && s.qty > 1 && <Badge tone="overlay" className="absolute bottom-2 left-2">× {s.qty}</Badge>}
          </div>
        )
      })}
    </div>
  )
}

export default function PackageCard({ pkg, dark = false }) {
  const [unit] = sizeUnitPref.use()
  const value = packageValue(pkg)
  const price = packagePrice(pkg)
  return (
    <Link
      to={`/packages/${pkg.id}`}
      className={cn(
        'group flex h-full flex-col overflow-hidden rounded-2xl p-2 transition-all duration-500',
        dark ? 'bg-static-white-10 hover:bg-static-white-10' : 'border border-border bg-surface-1 hover:shadow-[0_20px_50px_-20px_rgba(0,0,0,.18)]'
      )}
    >
      <div className="relative overflow-hidden rounded-xl">
        <div className="transition-transform duration-[900ms] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-[1.04]">
          <PackageCollage pkg={pkg} counts={SHOW_BADGES} />
        </div>
        {SHOW_PACKAGE_SAVE_BADGE && packageSavePct(pkg) > 0 && (
          <Badge tone="success" className="absolute right-3 top-3 border-0">
            Save {packageSavePct(pkg)}%
          </Badge>
        )}
        {SHOW_BADGES && pkg.popular && (
          <Badge tone="dark" className="absolute left-3 top-3">
            Most loved
          </Badge>
        )}
      </div>
      <div className="flex flex-1 flex-col p-3 pt-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className={cn('text-20-m', dark ? 'text-static-white' : 'text-type-0')}>{pkg.name}</p>
            <p className={cn('mt-0.5 text-13-r', dark ? 'text-static-white-60' : 'text-type-2')}>{pkg.tagline}</p>
          </div>
          <span
            className={cn(
              'grid h-9 w-9 shrink-0 place-items-center rounded-full transition-all duration-500 group-hover:rotate-45',
              dark ? 'bg-static-white text-static-black' : 'bg-primary text-primary-foreground'
            )}
          >
            <ArrowUpRight size={16} weight="bold" />
          </span>
        </div>
        <ul className={cn('mt-4 space-y-1.5 text-13-r', dark ? 'text-static-white-80' : 'text-type-1')}>
          {pkg.slots.map((s) => {
            const p = productById[s.productId]
            return (
              <li key={s.id} className="flex items-center gap-2">
                <Check size={12} weight="bold" className={dark ? 'text-static-white-40' : 'text-type-3'} />
                {s.qty} × {p.name} · {sizeLabel(sizeOf(p, defaultVariant(p, s.variant)), unit)}
              </li>
            )
          })}
        </ul>
        <div className="mt-auto flex items-baseline gap-2 pt-5">
          <span className={cn('text-24-m', dark ? 'text-static-white' : 'text-type-0')}>{money(price)}</span>
          {value > price && <span className={cn('text-14-r line-through', dark ? 'text-static-white-35' : 'text-type-3')}>{money(value)}</span>}
        </div>
      </div>
    </Link>
  )
}
