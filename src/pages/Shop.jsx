import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Package as PackageIcon, ArrowRight } from '@phosphor-icons/react'
import { categories, packages, products } from '../data/catalog'
import { fromPrice, packagePrice } from '../lib/pricing'
import { Eyebrow, SplitText, Select } from '../components/ui'
import ProductCard from '../components/ProductCard'
import PackageCard from '../components/PackageCard'
import { useStoreHomeOn } from '../data/storeConfig'

const ease = [0.22, 1, 0.36, 1]

export default function Shop() {
  const { categoryId } = useParams()
  const [sort, setSort] = useState('featured')
  const cat = categories.find((c) => c.id === categoryId)
  // With no store home page, Shop all is the store's front door: its trail has no "Store" to go back to.
  const homeOn = useStoreHomeOn()

  const list = useMemo(() => {
    const l = products.filter((p) => !cat || p.category === cat.id)
    if (sort === 'low') return [...l].sort((a, b) => fromPrice(a) - fromPrice(b))
    if (sort === 'high') return [...l].sort((a, b) => fromPrice(b) - fromPrice(a))
    return l
  }, [cat, sort])

  // Shop all lists everything the store sells: every category's products, then the packages.
  const pkgs = useMemo(() => {
    if (cat) return []
    if (sort === 'low') return [...packages].sort((a, b) => packagePrice(a) - packagePrice(b))
    if (sort === 'high') return [...packages].sort((a, b) => packagePrice(b) - packagePrice(a))
    return packages
  }, [cat, sort])

  return (
    <div className="mx-auto max-w-[1360px] px-4 pt-10 md:px-8 md:pt-14">
      {/* With no store home, Shop all's trail would only repeat its title, so it's left out. */}
      {(homeOn || cat) && <nav className="text-13-r text-type-3 mb-6">
        <><Link to={homeOn ? '/store' : '/shop'} className="inline-flex items-center justify-center hover:text-type-0 max-sm:min-h-10 max-sm:min-w-10">{homeOn ? 'Store' : 'Shop all'}</Link> <span className="mx-1.5">/</span></>
        <span className="text-type-1">{cat ? cat.name : 'Shop all'}</span>
      </nav>}
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div>
          <Eyebrow>{list.length} products{pkgs.length > 0 && ` · ${pkgs.length} packages`}</Eyebrow>
          <SplitText key={cat?.id || 'all'} text={cat ? cat.name : 'Shop all'} className="mt-4 text-48-sb md:text-72-sb" />
          <p className="mt-4 max-w-[480px] text-16-r text-type-2">
            {cat ? cat.blurb : 'Everything your photographer offers, made from the photos in your gallery.'}
          </p>
        </div>
        <Select
          label="Sort by"
          className="w-full md:w-auto"
          value={sort}
          onChange={setSort}
          options={[
            { value: 'featured', label: 'Featured' },
            { value: 'low', label: 'Price: low to high' },
            { value: 'high', label: 'Price: high to low' },
          ]}
        />
      </div>

      <motion.div layout className="mt-10 grid gap-x-5 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout">
          {list.map((p, i) => (
            <motion.div
              key={p.id}
              layout
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.7, ease, delay: i * 0.05 }}
            >
              <ProductCard product={p} />
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>

      {pkgs.length > 0 && (
        <section className="mt-20">
          <h2 className="text-30-m">Packages</h2>
          <p className="mt-2 max-w-[480px] text-16-r text-type-2">Albums, wall art and prints bundled for less than buying them separately.</p>
          <motion.div layout className="mt-8 grid gap-5 md:grid-cols-2">
            <AnimatePresence mode="popLayout">
              {pkgs.map((p, i) => (
                <motion.div
                  key={p.id}
                  layout
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.7, ease, delay: (i % 2) * 0.05 }}
                >
                  <PackageCard pkg={p} />
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        </section>
      )}

      {cat && <Link
        to="/packages"
        className="group mt-20 flex flex-col items-start justify-between gap-4 rounded-2xl bg-surface-2 p-6 transition hover:bg-surface-3 md:flex-row md:items-center md:p-8"
      >
        <div className="flex items-center gap-4">
          <span className="grid h-12 w-12 place-items-center rounded-full bg-surface-1 ring-1 ring-border">
            <PackageIcon size={20} />
          </span>
          <div>
            <p className="text-20-m">Buying more than one piece?</p>
            <p className="text-14-r text-type-2">Packages bundle albums, wall art and prints for up to 22% less.</p>
          </div>
        </div>
        <span className="inline-flex items-center gap-2 text-14-m">
          Explore packages <ArrowRight size={16} className="transition group-hover:translate-x-1" />
        </span>
      </Link>}
    </div>
  )
}
