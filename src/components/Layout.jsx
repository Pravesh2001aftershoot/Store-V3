import { Fragment, useEffect, useState } from 'react'
import { Link, NavLink, useOutlet, useLocation } from 'react-router-dom'
import { motion, AnimatePresence, useMotionValueEvent, useScroll } from 'framer-motion'
import { ArrowLeft, ArrowUpRight, Handbag, List, X, Images } from '@phosphor-icons/react'
import { categories } from '../data/catalog'
import { useCatalogVersion } from '../data/storeConfig'
import { gallery } from '../data/gallery'
import { galleryPath, useActiveGallery } from '../data/galleries'
import { useStore } from '../state/store'
import { cn } from '../lib/utils'
import CartDrawer from './CartDrawer'
import PhotographerLink from './PhotographerLink'
import { CampaignBanner, useCampaignBanners, useDismissed } from './CampaignBanner'
import { Button, IconButton, useIsPhone } from './ui'
import { useStayOnPage } from '../lib/embed'

const ease = [0.22, 1, 0.36, 1]

/** The store footer's oversized studio name ("aftershoot") is hidden for now. Set to true to show it. */
const SHOW_FOOTER_WORDMARK = false

/** Photographer branding — swap `gallery.logo` for the photographer's own logo. */
export function Wordmark({ className, inverted = false }) {
  return (
    <Link to="/store" className={cn('flex min-h-10 shrink-0 items-center', className)} aria-label={`${gallery.studio} home`}>
      <img
        src={gallery.logo}
        alt={gallery.studio}
        className={cn('h-7 w-auto select-none md:h-8', inverted && 'brightness-0 invert')}
        draggable={false}
      />
    </Link>
  )
}

function CartButton() {
  const { totals, setDrawer } = useStore()
  // Phones: the bag and the count only (`showText` off); the name still says "Open cart, N items".
  const phone = useIsPhone()
  return (
    <Button size="xl" icon={Handbag} iconPosition="left" count={totals.itemCount} countMax={999} showText={!phone} onClick={() => setDrawer(true)} aria-label={`Open cart, ${totals.itemCount} ${totals.itemCount === 1 ? 'item' : 'items'}`}>
      Cart
    </Button>
  )
}

function Header() {
  const { scrollY } = useScroll()
  const [hidden, setHidden] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [menu, setMenu] = useState(false)
  const loc = useLocation()

  useEffect(() => { setMenu(false) }, [loc.pathname])
  useMotionValueEvent(scrollY, 'change', (y) => {
    const prev = scrollY.getPrevious() ?? 0
    setHidden(y > prev && y > 240)
    setScrolled(y > 12)
  })

  // The gallery the client came from: its name in the banner, and where "Back to gallery" goes.
  const active = useActiveGallery()
  const back = galleryPath(active.id)
  const closed = useDismissed()
  const strip = useCampaignBanners('store', active.id).find((b) => b.banner.type === 'strip' && !closed.is(b))

  const links = [
    { to: '/shop', label: 'Shop all' },
    ...categories.map((c) => ({ to: `/shop/${c.id}`, label: c.name })),
    { to: '/packages', label: 'Packages' },
  ]

  return (
    <>
      <motion.header
        animate={{ y: hidden && !menu ? '-100%' : 0 }}
        transition={{ duration: 0.45, ease }}
        className="fixed inset-x-0 top-0 z-40"
      >
        {/* A campaign's top strip (dashboard → Campaigns) takes this bar's place; the 40px height is what the page's top padding counts on. */}
        {strip ? (
          <CampaignBanner item={strip} galleryId={active.id} onDismiss={() => closed.dismiss(strip)} className="h-10 min-h-0 py-0" />
        ) : (
          <div className="truncate bg-static-black px-4 py-2 text-center text-12-r text-static-white-80">
            <span className="max-sm:hidden">Ordering from <span className="font-medium text-static-white">{active.title}</span> · </span>Use code{' '}
            <span className="font-mono font-medium text-static-white">LEXIE10</span> for 10% off
          </div>
        )}
        <div
          className={cn(
            'border-b bg-surface-0 transition-colors duration-500',
            scrolled || menu ? 'border-border' : 'border-transparent'
          )}
        >
          <div className="mx-auto flex h-16 max-w-[1360px] items-center justify-between gap-4 px-4 md:px-8">
            <div className="flex h-full items-center gap-8">
              <Wordmark />
              <nav className="hidden items-center gap-6 lg:flex">
                {links.map((l) => (
                  <NavLink
                    key={l.to}
                    to={l.to}
                    end={l.to === '/shop'}
                    className={({ isActive }) =>
                      cn(
                        'relative py-1.5 text-14-r text-type-2 transition hover:text-type-0',
                        isActive && 'text-type-0'
                      )
                    }
                  >
                    {({ isActive }) => (
                      <>
                        {isActive && (
                          <motion.span layoutId="nav-underline" className="absolute inset-x-0 bottom-0 h-0.5 bg-type-0" transition={{ duration: 0.4, ease }} />
                        )}
                        <span className="relative">{l.label}</span>
                      </>
                    )}
                  </NavLink>
                ))}
              </nav>
            </div>
            <div className="flex items-center gap-2">
              <Button as={Link} to={back} variant="ghost" size="lg" icon={ArrowLeft} className="max-md:hidden">
                Back to gallery
              </Button>
              <CartButton />
              <IconButton
                onClick={() => setMenu((m) => !m)}
                size="lg" className="lg:hidden"
                aria-label="Menu"
              >
                {menu ? <X size={20} /> : <List size={20} />}
              </IconButton>
            </div>
          </div>
        </div>
      </motion.header>

      <AnimatePresence>
        {menu && (
          <motion.div
            initial={{ clipPath: 'inset(0 0 100% 0)' }}
            animate={{ clipPath: 'inset(0 0 0% 0)' }}
            exit={{ clipPath: 'inset(0 0 100% 0)' }}
            transition={{ duration: 0.6, ease }}
            className="fixed inset-0 z-30 flex flex-col bg-surface-0 px-4 pb-8 pt-32 lg:hidden"
          >
            <nav className="flex flex-col">
              {links.map((l, i) => (
                <motion.div
                  key={l.to}
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15 + i * 0.05, duration: 0.6, ease }}
                >
                  <Link to={l.to} className="flex items-center justify-between border-b border-border py-4 text-30-m">
                    {l.label}
                    <ArrowUpRight size={24} className="text-type-3" />
                  </Link>
                </motion.div>
              ))}
            </nav>
            <Link to={back} className="mt-auto flex min-h-10 items-center gap-2 text-14-r text-type-2">
              <Images size={16} /> Back to {active.client} gallery
            </Link>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

function Footer() {
  // The gallery the client came from, the same one the header's "Back to gallery" opens.
  const active = useActiveGallery()
  const columns = [
    ['Shop', categories.map((c) => [c.name, `/shop/${c.id}`])],
    ['Gallery', [[`${active.client} gallery`, galleryPath(active.id)]]],
  ]
  return (
    <footer className="mt-24 bg-static-black text-static-white">
      <div className="mx-auto max-w-[1360px] px-4 pb-10 pt-16 md:px-8">
        <div className="grid gap-10 md:grid-cols-[2fr_1fr_1fr]">
          <div>
            <Wordmark inverted className="mb-6" />
            <p className="max-w-sm text-24-m text-static-white-90">
              Printed with care for the people in the photographs.
            </p>
            <p className="mt-4 text-14-r text-static-white-60">
              {gallery.studio} · <PhotographerLink className="hover:text-static-white" />
            </p>
          </div>
          {columns.map(([h, ls]) => (
            <div key={h}>
              <p className="mb-4 text-12-sb uppercase text-static-white-40">{h}</p>
              <ul className="space-y-2.5 max-sm:space-y-0">
                {ls.map(([t, to]) => (
                  <li key={to}>
                    <Link to={to} className="inline-flex items-center text-14-r text-static-white-80 transition hover:text-static-white max-sm:min-h-10">
                      {t}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        {/* The oversized studio name ("aftershoot") is hidden for now: SHOW_FOOTER_WORDMARK. */}
        {SHOW_FOOTER_WORDMARK && <div className="mt-16 overflow-hidden">
          <p className="select-none whitespace-nowrap text-[18vw] font-semibold leading-[0.8] tracking-[-0.06em] text-static-white-10 md:text-[15vw]">
            {gallery.studio.toLowerCase()}
          </p>
        </div>}
        <div className={cn('flex flex-col justify-between gap-2 border-t border-static-white-10 pt-6 text-12-r text-static-white-40 sm:flex-row', SHOW_FOOTER_WORDMARK ? 'mt-6' : 'mt-16')}>
          <span>© 2026 {gallery.studio}. Prototype store.</span>
          <span>Powered by your photographer’s gallery</span>
        </div>
      </div>
    </footer>
  )
}

export default function Layout() {
  const loc = useLocation()
  useStayOnPage() // in the dashboard's preview, links don't leave the page being edited
  const active = useActiveGallery()
  // A campaign's home banner sits at the top of the store home and Shop all.
  const hero = useCampaignBanners('store', active.id).find((b) => b.banner.type === 'hero')
  const heroPage = loc.pathname === '/store' || loc.pathname === '/shop'
  const outlet = useOutlet()
  // Store edits (dashboard) change the catalog in place; re-mount the page so it re-reads it.
  const catalog = useCatalogVersion()
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }) }, [loc.pathname])
  return (
    <div className="min-h-screen">
      <Header />
      {/* The footer fades in and out with the page, so it never shows before the page does. */}
      <AnimatePresence mode="wait">
        <motion.div
          key={loc.pathname}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5, ease }}
        >
          <motion.main
            initial={{ y: 12 }}
            animate={{ y: 0 }}
            transition={{ duration: 0.5, ease }}
            className="pt-[104px]"
          >
            {hero && heroPage && <CampaignBanner item={hero} galleryId={active.id} />}
            <Fragment key={catalog}>{outlet}</Fragment>
          </motion.main>
          <Footer />
        </motion.div>
      </AnimatePresence>
      <CartDrawer />
    </div>
  )
}
