import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { motion, useScroll, useTransform } from 'framer-motion'
import { ArrowUpRight, Cursor, Crop, ImagesSquare, Sliders, ArrowRight } from '@phosphor-icons/react'
import { categories, packages, products } from '../data/catalog'
import { gallery, photos, getPhoto } from '../data/gallery'
import { Accordion, Button, Eyebrow, Reveal, SplitText } from '../components/ui'
import ProductMockup from '../components/ProductMockup'
import PhotographerLink from '../components/PhotographerLink'
import ProductCard from '../components/ProductCard'
import PackageCard from '../components/PackageCard'
import { packagePrice, packageSavePct } from '../lib/pricing'
import { heroImage, useStoreCopy, useStoreHomeOn } from '../data/storeConfig'

const ease = [0.22, 1, 0.36, 1]

/**
 * One of the hero's pictures: a photo (from the gallery, or the photographer's upload) or a product
 * mockup showing the chosen photo. `aspect` is the slot's shape for photos; `variant` dresses the
 * default framed print.
 */
function HeroPicture({ img, aspect, variant }) {
  if (img.kind === 'product') {
    return <ProductMockup product={img.product} variant={variant} items={img.photo ? [{ photoId: img.photo }] : undefined} className={aspect === 'aspect-[2/3]' || aspect === 'aspect-square' ? aspect : undefined} />
  }
  return <img src={img.upload?.src ?? getPhoto(img.photo).src} alt="" className={`${aspect} w-full object-cover`} />
}

/** Text with `{photographer}` shown as the photographer's name, linking to their portfolio. */
const withName = (text) => text.split('{photographer}').flatMap((part, i) => (i ? [<PhotographerLink key={i} className="hover:text-type-0" />, part] : [part]))

function Hero({ copy }) {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const y1 = useTransform(scrollYProgress, [0, 1], [0, -120])
  const y2 = useTransform(scrollYProgress, [0, 1], [0, -40])
  const y3 = useTransform(scrollYProgress, [0, 1], [0, -200])
  const pics = [getPhoto('p1027'), getPhoto('p1011'), getPhoto('p64')]
  const imgs = [0, 1, 2].map((i) => heroImage(i, copy.images[i], products))
  // The delivered top-right mockup is a dressed 16×20 framed print.
  const dressed = !imgs[1].custom && imgs[1].product?.id === products[0]?.id ? { size: '16x20', frame: 'natural-oak', mat: 'white', glazing: 'acrylic' } : undefined

  return (
    <section ref={ref} id="preview-hero" className="mx-auto max-w-[1360px] px-4 pb-5 pt-10 md:px-8 md:pb-16 md:pt-16">
      <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_1fr]">
        <div>
          {copy.badge && <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease }} className="mb-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-border bg-surface-1 py-1 pl-1 pr-3 text-12-r text-type-1">
              <span className="flex -space-x-1.5">
                {pics.map((p) => (
                  <img key={p.id} src={p.thumb} alt="" className="h-6 w-6 rounded-full object-cover ring-2 ring-static-white" />
                ))}
              </span>
              {photos.length} photos from {gallery.title}
            </span>
          </motion.div>}
          <SplitText
            text={copy.title}
            className="max-w-[640px] break-words text-48-sb text-type-0 sm:text-60-sb lg:text-72-sb"
            delay={0.1}
          />
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease, delay: 0.5 }}
            className="mt-6 max-w-[460px] text-16-r text-type-2"
          >
            {withName(copy.body)}
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease, delay: 0.62 }}
            className="mt-8 flex flex-wrap gap-3"
          >
            <Button as={Link} to="/shop" size="2xl" icon={ArrowRight} iconPosition="right" interaction="slide" className="w-full sm:w-auto">
              {copy.primary}
            </Button>
            {copy.showSecondary && (
              <Button as={Link} to="/packages" size="2xl" variant="outline" className="w-full sm:w-auto">
                {copy.secondary}
              </Button>
            )}
          </motion.div>
        </div>

        <div className="relative h-[460px] sm:h-[560px]">
          <motion.div
            style={{ y: y1 }}
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.2, ease, delay: 0.2 }}
            className="absolute left-0 top-6 w-[54%] overflow-hidden rounded-2xl shadow-[0_30px_60px_-25px_rgba(0,0,0,.35)]"
          >
            <HeroPicture img={imgs[0]} aspect="aspect-[2/3]" />
          </motion.div>
          <motion.div
            style={{ y: y2 }}
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.2, ease, delay: 0.35 }}
            className="absolute right-0 top-0 w-[52%] overflow-hidden rounded-2xl"
          >
            <HeroPicture img={imgs[1]} aspect="aspect-[4/5]" variant={dressed} />
          </motion.div>
          <motion.div
            style={{ y: y3 }}
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.2, ease, delay: 0.5 }}
            className="absolute bottom-0 right-[12%] w-[46%] overflow-hidden rounded-2xl border-4 border-surface-0"
          >
            <HeroPicture img={imgs[2]} aspect="aspect-square" />
          </motion.div>
          {copy.priceCard && packages.length > 0 && <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, ease, delay: 0.9 }}
            className="absolute bottom-16 left-2 rounded-2xl border border-border bg-surface-1-90 p-3 pr-5 shadow-xl backdrop-blur sm:left-6"
          >
            <p className="text-11-sb uppercase text-type-3">Packages from</p>
            <p className="text-24-m">${Math.min(...packages.map(packagePrice))}</p>
            <p className="text-12-r text-type-success">Save up to 22%</p>
          </motion.div>}
        </div>
      </div>
    </section>
  )
}

function Marquee() {
  const picks = photos.slice(0, 30)
  const row = [...picks, ...picks]
  return (
    <section className="overflow-hidden py-5 md:py-6">
      <div className="flex w-max animate-marquee gap-3 hover:[animation-play-state:paused]">
        {row.map((p, i) => (
          <img
            key={i}
            src={p.thumb}
            alt=""
            loading="lazy"
            className="h-40 rounded-xl object-cover grayscale-[30%] transition duration-500 hover:grayscale-0 md:h-52"
            style={{ aspectRatio: p.w / p.h }}
          />
        ))}
      </div>
    </section>
  )
}

function Categories({ copy }) {
  return (
    <section id="preview-categories" className="mx-auto max-w-[1360px] px-4 py-5 md:px-8 md:py-20">
      <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          {copy.eyebrow && <Eyebrow className="mb-4">{copy.eyebrow}</Eyebrow>}
          <SplitText as="h2" text={copy.title} className="max-w-[620px] break-words text-36-sb md:text-48-sb" />
        </div>
        <Button size="xl" as={Link} to="/shop" variant="outline" icon={ArrowRight} iconPosition="right" interaction="slide" className="max-sm:w-full">
          Shop all
        </Button>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        {categories.filter((c) => products.some((p) => p.category === c.id)).map((c, i) => {
          const items = products.filter((p) => p.category === c.id)
          return (
            <Reveal key={c.id} delay={(i % 2) * 0.1}>
              <Link to={`/shop/${c.id}`} className="group relative block overflow-hidden rounded-2xl">
                <div className="transition-transform duration-[1100ms] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-[1.04]">
                  <ProductMockup product={items[0]} className="aspect-[4/3] lg:aspect-[5/4]" />
                </div>
                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5 md:p-7">
                  <div className="rounded-xl bg-surface-1-90 px-4 py-3 backdrop-blur-md">
                    <p className="text-20-m md:text-24-m">{c.name}</p>
                    <p className="mt-0.5 max-w-[320px] text-13-r text-type-2">{c.blurb}</p>
                  </div>
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground transition-transform duration-500 group-hover:rotate-45">
                    <ArrowUpRight size={20} weight="bold" />
                  </span>
                </div>
                <span className="absolute left-5 top-5 rounded-full bg-surface-1-90 px-3 py-1 text-12-r text-type-1 backdrop-blur md:left-7 md:top-7">
                  0{i + 1} · {items.length} products
                </span>
              </Link>
            </Reveal>
          )
        })}
      </div>
    </section>
  )
}

function HowItWorks() {
  const steps = [
    { icon: Cursor, t: 'Pick a product', d: 'Browse wall art, albums, prints and gifts curated by your photographer.' },
    { icon: Sliders, t: 'Make it yours', d: 'Choose size, frame, paper and finish — the preview updates as you go.' },
    { icon: ImagesSquare, t: 'Choose your photos', d: 'Select one or many straight from your gallery. More photos, more prints.' },
    { icon: Crop, t: 'Perfect every crop', d: 'Drag and zoom each photo so it fits exactly how you want it printed.' },
  ]
  return (
    <section className="bg-surface-1 py-5 md:py-24">
      <div className="mx-auto grid max-w-[1360px] gap-12 px-4 md:px-8 lg:grid-cols-[1fr_1.3fr]">
        <div className="lg:sticky lg:top-32 lg:self-start">
          <Eyebrow>How it works</Eyebrow>
          <SplitText as="h2" text="From gallery to your hands in four steps." className="mt-4 max-w-[480px] text-36-sb md:text-48-sb" />
          <p className="mt-5 max-w-[420px] text-16-r-p text-type-2">
            Every order is reviewed by <PhotographerLink className="hover:text-type-0" /> before it goes to print, so colour and crop are exactly right.
          </p>
        </div>
        <div className="space-y-4">
          {steps.map((s, i) => (
            <Reveal key={s.t} className="group flex gap-5 rounded-2xl border border-border bg-surface-0 p-6 transition duration-500 hover:bg-surface-2 md:p-8">
              <span className="text-13-m tabular-nums text-type-3">0{i + 1}</span>
              <div className="flex-1">
                <p className="text-20-m md:text-24-m">{s.t}</p>
                <p className="mt-2 max-w-[440px] text-14-r-p text-type-2">{s.d}</p>
              </div>
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-surface-1 shadow-sm ring-1 ring-border transition-transform duration-500 group-hover:-rotate-12">
                <s.icon size={20} />
              </span>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

function useIsDesktop() {
  const query = '(min-width: 768px) and (pointer: fine)'
  const [match, setMatch] = useState(() => typeof window !== 'undefined' && window.matchMedia(query).matches)
  useEffect(() => {
    const mq = window.matchMedia(query)
    const onChange = () => setMatch(mq.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])
  return match
}

function Bestsellers({ copy }) {
  const ref = useRef(null)
  const isDesktop = useIsDesktop()
  return (
    <section id="preview-bestsellers" className="pb-5 md:pb-24">
      <div className="mx-auto max-w-[1360px] px-4 md:px-8">
        <div className="border-t-[0.5px] border-border" />
      </div>
      <div className="mx-auto mb-10 mt-5 flex md:mt-24 max-w-[1360px] items-end justify-between gap-4 px-4 md:px-8">
        <div>
          {copy.eyebrow && <Eyebrow className="mb-4">{copy.eyebrow}</Eyebrow>}
          <SplitText as="h2" text={copy.title} className="break-words text-36-sb md:text-48-sb" />
        </div>
        <p className="hidden text-13-r text-type-3 md:block">Drag to explore →</p>
      </div>
      {isDesktop ? (
        <div className="overflow-hidden">
          <div className="mx-auto max-w-[1360px] px-8">
            <div ref={ref}>
              <motion.div drag="x" dragConstraints={ref} dragElastic={0.08} className="flex w-max cursor-grab gap-5 active:cursor-grabbing">
                {products.map((p) => (
                  <div key={p.id} className="w-[340px] shrink-0">
                    <ProductCard product={p} />
                  </div>
                ))}
              </motion.div>
            </div>
          </div>
        </div>
      ) : (
        <div className="no-scrollbar flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto overscroll-x-contain px-4 md:scroll-px-8 md:px-8">
          {products.map((p) => (
            <div key={p.id} className="w-[72vw] shrink-0 snap-start sm:w-[340px]">
              <ProductCard product={p} />
            </div>
          ))}
        </div>
      )}
    </section>
  )
}

function PackagesTeaser({ copy }) {
  const maxSave = Math.max(...packages.map(packageSavePct))
  return (
    <section id="preview-packages" className="mx-2 rounded-[28px] bg-static-black py-4 text-static-white md:py-20 md:mx-4">
      <div className="mx-auto max-w-[1360px] px-4 md:px-8">
        <div className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            {copy.eyebrow && <Eyebrow className="mb-4 text-static-white-80">{copy.eyebrow}</Eyebrow>}
            <SplitText as="h2" text={copy.title.replaceAll('{save}', maxSave)} className="max-w-[640px] break-words text-36-sb md:text-48-sb" />
          </div>
          <Button size="xl" as={Link} to="/packages" variant="light" icon={ArrowRight} iconPosition="right" interaction="slide" className="max-sm:w-full">
            All packages
          </Button>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {packages.map((p, i) => (
            <Reveal key={p.id} delay={i * 0.08}>
              <PackageCard pkg={p} dark />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

function Faq({ copy, items }) {
  return (
    <section id="preview-faq" className="mx-auto grid max-w-[1360px] gap-10 px-4 pt-12 md:px-8 md:pt-24 lg:grid-cols-[1fr_1.4fr]">
      <div>
        {copy.eyebrow && <Eyebrow className="mb-4">{copy.eyebrow}</Eyebrow>}
        <h2 className="break-words text-36-sb md:text-48-sb">{copy.title}</h2>
      </div>
      <Accordion defaultOpen={0} items={items} />
    </section>
  )
}

/**
 * `/store`, where every Buy prints / Shop prints CTA goes. With the live catalog's store home page off
 * (`homePage`, the default) the client lands on Shop all instead, keeping the query (`?catalog=`).
 */
export default function StoreHome() {
  const on = useStoreHomeOn()
  const { search } = useLocation()
  return on ? <Home /> : <Navigate to={{ pathname: '/shop', search }} replace />
}

/**
 * The store's home page. Its words come from the live catalog (`useStoreCopy`); the dashboard's store
 * page editor passes its unsaved draft as `copy` instead (src/pages/StorePreview.jsx), and shows it
 * whether the home page is on or not.
 */
export function Home({ copy: draft }) {
  const live = useStoreCopy()
  const copy = draft ?? live
  const { sections: sec } = copy
  return (
    <>
      <Hero copy={copy.hero} />
      {/* <Marquee /> */}
      {/* <HowItWorks /> */}
      {/* The sections below the hero, in the catalog's order. */}
      {copy.order.map((id) => {
        if (!sec[id].show) return null
        if (id === 'categories') return <Categories key={id} copy={sec[id]} />
        if (id === 'bestsellers') return <Bestsellers key={id} copy={sec[id]} />
        if (id === 'packages') return packages.length > 0 && <PackagesTeaser key={id} copy={sec[id]} />
        return copy.faq.length > 0 && <Faq key={id} copy={sec[id]} items={copy.faq} />
      })}
    </>
  )
}
