import { Package as PackageIcon } from '@phosphor-icons/react'
import { ProductImage } from '../../components/ProductMockup'
import { productById } from '../../data/catalog'
import { fromPrice, packageItemCount, packagePrice, packageValue } from '../../lib/pricing'
import { cn, money, plural } from '../../lib/utils'
import { Tag } from '../components/ui'

/**
 * The right-hand column of the product and package screens (1024px and up): roughly how the card
 * reads in the store with the unsaved changes applied.
 */
function Card({ hidden, media, title, tagline, tags, price, foot }) {
  return (
    <div>
      <p className="mb-2 text-11-sb uppercase text-type-3">Store card</p>
      <div className="overflow-hidden rounded-2xl border border-border bg-surface-1">
        <div className={cn('transition', hidden && 'opacity-40 grayscale')}>{media}</div>
        <div className="space-y-1 p-4">
          <div className="flex min-w-0 items-center gap-1.5">
            <p className="truncate text-16-m text-type-0">{title}</p>
            {tags}
          </div>
          {tagline && <p className="line-clamp-2 text-13-r text-type-2">{tagline}</p>}
          <div className="pt-1">{price}</div>
        </div>
      </div>
      <p className="mt-2 text-12-r text-type-3">{hidden ? 'Hidden: clients can’t see it.' : foot}</p>
    </div>
  )
}

export function ProductPreview({ product }) {
  const sizes = product.options.find((o) => o.id === 'size').values.length
  return (
    <Card
      hidden={product.hidden}
      media={<ProductImage product={product} />}
      title={product.name}
      tagline={product.tagline}
      tags={product.badge && <Tag>{product.badge}</Tag>}
      price={<p className="text-13-r text-type-2">from <span className="text-14-m tabular-nums text-type-0">{money(fromPrice(product))}</span></p>}
      foot={`In the store · ${plural(sizes, product.digital ? 'file' : 'size')}`}
    />
  )
}

export function PackagePreview({ pkg }) {
  const price = packagePrice(pkg)
  const value = packageValue(pkg)
  return (
    <Card
      hidden={pkg.hidden}
      media={(
        <div className="flex aspect-[4/3] flex-col justify-center bg-surface-2 p-4">
          {pkg.slots.length ? (
            <ul className="space-y-1.5">
              {pkg.slots.slice(0, 5).map((s) => (
                <li key={s.id} className="flex items-center gap-2 rounded-lg bg-surface-1 px-2.5 py-1.5 text-12-m text-type-1">
                  <span className="tabular-nums text-type-3">{s.qty}×</span>
                  <span className="truncate">{productById[s.productId]?.name}</span>
                </li>
              ))}
              {pkg.slots.length > 5 && <li className="px-2.5 text-12-r text-type-3">+{pkg.slots.length - 5} more</li>}
            </ul>
          ) : (
            <span className="grid h-full place-items-center text-type-3"><PackageIcon size={32} /></span>
          )}
        </div>
      )}
      title={pkg.name}
      tagline={pkg.tagline}
      tags={pkg.popular && <Tag tone="dark">Popular</Tag>}
      price={(
        <p className="flex items-baseline gap-1.5">
          <span className="text-14-m tabular-nums text-type-0">{money(price)}</span>
          {value > price && <s className="text-12-r tabular-nums text-type-3">{money(value)}</s>}
          <span className="text-12-r text-type-3">· {plural(packageItemCount(pkg), 'item')}</span>
        </p>
      )}
      foot={pkg.slots.length ? `In the store · ${Math.round(pkg.discount * 100)}% off` : 'Empty packages stay hidden.'}
    />
  )
}
