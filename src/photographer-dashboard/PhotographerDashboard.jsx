import { useEffect, useState } from 'react'
import { Link, NavLink, Navigate, Route, Routes, matchPath, useLocation, useNavigate, useParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { AddressBook, ArrowSquareOut, BookOpen, CaretDown, CaretUpDown, CreditCard, UserCircleGear, Globe, Images, List, Receipt, Storefront, UserCircle, X } from '@phosphor-icons/react'
import { gallery as brand } from '../data/gallery'
import { DEFAULT_GALLERY, useGalleries } from '../data/galleries'
import { useCatalogs } from '../data/storeConfig'
import { useAlbums } from '../data/albums'
import { cn } from '../lib/utils'
import Toaster from '../gallery/components/Toaster'
import { usePortfolio } from '../portfolio/data/config'
import { IconButton } from '../components/ui'
import { Avatar, Menu, ease } from './components/ui'
import { PHONE_BAR_H, usePhone, useWideNav } from './lib/hooks'
import GalleriesPage from './galleries/GalleriesPage'
import WithGallery, { CoverImage } from './galleries/GalleryCover'
import GalleryTab from './gallery/GalleryTab'
import PortfolioTab from './portfolio/PortfolioTab'
import CatalogsPage from './store/CatalogsPage'
import StoreTab from './store/StoreTab'
import ItemScreen from './store/ItemScreen'
import StorePageScreen from './store/StorePageScreen'
import OrdersPage from './store/OrdersPage'
import OrderScreen from './store/OrderScreen'
import { useOrders } from './store/orders'
import WebsiteTab from './website/WebsiteTab'
import AlbumsPage from './albums/AlbumsPage'
import AlbumDesigner from './albums/AlbumDesigner'
import ContactsPage from './contacts/ContactsPage'
import AccountPage, { accountPath } from './account/AccountPage'
import { accountEmail } from './account/account'
import { useContacts } from './contacts/contacts'

const RECENT = 5

/**
 * Photographer dashboard — where the photographer sets up what clients see:
 *   Galleries — one per client: photos, then the cover, grid, collection headings and footer
 *   Portfolio — profile, intro, which work is shown, contact
 *   Website   — a static site (/site): hero, about, portfolio teaser, pricing, FAQ, contact
 *   Store     — Catalogs: products, packages and prices (each gallery sells from one); Orders: every
 *               order clients have placed, with its items, delivery, customer and tracking
 *   Album designer — albums laid out spread by spread from a gallery's photos, proofed by the client, sent to the lab
 *   Contacts  — everyone the photographer works with: added, imported from a CSV, or on a gallery's approved list
 * Every change saves as it's made and shows on the client pages straight away.
 *
 * Layout: a sidebar on the left (full from 1024px, an icon rail from 640px); on phones a top bar
 * with a menu that opens the same sidebar as a drawer. Inside a gallery the sidebar is hidden so the
 * editor gets the full width; its breadcrumb leads back to Galleries. The album designer and a
 * catalog's product / package screens do the same.
 */
export default function PhotographerDashboard() {
  const phone = usePhone()
  const wide = useWideNav()
  const [drawer, setDrawer] = useState(false)
  const { pathname } = useLocation()
  useEffect(() => { setDrawer(false) }, [pathname])
  const inGallery = !!matchPath('/dashboard/galleries/:galleryId/*', pathname) || !!matchPath('/dashboard/albums/:albumId', pathname) || !!matchPath('/dashboard/store/:catalogId/:kind/:itemId', pathname) || !!matchPath('/dashboard/store/:catalogId/page', pathname)

  const nav = (full) => <Sidebar full={full} />

  return (
    <div className="flex min-h-svh bg-surface-0">
      {!phone && !inGallery && (
        <aside className={cn('sticky top-0 h-svh shrink-0 border-r border-border bg-surface-1', wide ? 'w-[248px]' : 'w-[72px]')}>
          {nav(wide)}
        </aside>
      )}

      <div className="min-w-0 flex-1">
        {phone && <PhoneBar onMenu={() => setDrawer(true)} />}
        <Routes>
          <Route index element={<Navigate to="galleries" replace />} />
          <Route path="galleries" element={<GalleriesPage />} />
          <Route path="galleries/:galleryId/:step?" element={<GalleryTab />} />
          <Route path="portfolio" element={<PortfolioTab />} />
          <Route path="website" element={<WebsiteTab />} />
          <Route path="store" element={<CatalogsPage />} />
          {/* Static segments rank above :catalogId, and catalog ids are generated (`cat…`), so they never clash. */}
          <Route path="store/orders" element={<OrdersPage />} />
          <Route path="store/orders/:orderId" element={<OrderScreen />} />
          <Route path="store/:catalogId" element={<StoreTab />} />
          <Route path="store/:catalogId/products/:itemId" element={<ItemScreen kind="products" />} />
          <Route path="store/:catalogId/packages/:itemId" element={<ItemScreen kind="packages" />} />
          <Route path="store/:catalogId/page" element={<StorePageScreen />} />
          <Route path="albums" element={<AlbumsPage />} />
          <Route path="albums/:albumId" element={<AlbumDesigner />} />
          <Route path="contacts" element={<ContactsPage />} />
          <Route path="account/:tab?" element={<AccountPage />} />
          {/* Before galleries: the one gallery lived at /dashboard/gallery. */}
          <Route path="gallery/:step?" element={<LegacyGallery />} />
          <Route path="*" element={<Navigate to="galleries" replace />} />
        </Routes>
      </div>

      {phone && (
        <AnimatePresence>
          {drawer && (
            <>
              <motion.div className="fixed inset-0 z-50 bg-black/40" onClick={() => setDrawer(false)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} />
              <motion.aside
                role="dialog"
                aria-label="Menu"
                className="fixed inset-y-0 left-0 z-50 w-[min(300px,86vw)] bg-surface-1 shadow-[20px_0_60px_-20px_rgba(0,0,0,.4)]"
                initial={{ x: '-100%' }}
                animate={{ x: 0 }}
                exit={{ x: '-100%' }}
                transition={{ duration: 0.4, ease }}
              >
                <button onClick={() => setDrawer(false)} aria-label="Close menu" className="absolute right-3 top-3 z-10 grid h-9 w-9 place-items-center rounded-full text-type-1 hover:bg-surface-2">
                  <X size={18} />
                </button>
                {nav(true)}
              </motion.aside>
            </>
          )}
        </AnimatePresence>
      )}

      <Toaster />
    </div>
  )
}

function LegacyGallery() {
  const { step } = useParams()
  return <Navigate to={`/dashboard/galleries/${DEFAULT_GALLERY}${step ? `/${step}` : ''}`} replace />
}

/** Phones: logo, the section's name and the menu. */
function PhoneBar({ onMenu }) {
  const { pathname } = useLocation()
  const section = SECTIONS.find((s) => pathname.startsWith(s.to))
  const child = section?.children?.find((c) => childActive(c, pathname))
  return (
    <header className="sticky top-0 z-40 flex items-center gap-2 border-b border-border bg-surface-0/90 px-2 backdrop-blur-md" style={{ height: PHONE_BAR_H }}>
      <button onClick={onMenu} aria-label="Open menu" className="grid h-10 w-10 place-items-center rounded-full text-type-0 hover:bg-surface-2">
        <List size={20} />
      </button>
      <img src={brand.logo} alt={brand.studio} className="h-5 w-auto select-none" draggable={false} />
      <span className="h-4 w-px bg-border" />
      <span className="truncate text-14-m text-type-0">{(child && child !== section.children[0] ? child.label : section?.label) ?? (pathname.startsWith('/dashboard/account') ? 'Account' : 'Dashboard')}</span>
    </header>
  )
}

const SECTIONS = [
  { to: '/dashboard/galleries', label: 'Galleries', icon: Images },
  { to: '/dashboard/portfolio', label: 'Portfolio', icon: UserCircle },
  { to: '/dashboard/website', label: 'Website', icon: Globe },
  {
    to: '/dashboard/store',
    label: 'Store',
    icon: Storefront,
    // Nested pages. The first is the section's own page; on the icon rail it's the section's icon.
    children: [
      { to: '/dashboard/store', label: 'Catalogs', icon: Storefront },
      { to: '/dashboard/store/orders', label: 'Orders', icon: Receipt },
    ],
  },
  { to: '/dashboard/albums', label: 'Album designer', icon: BookOpen },
  { to: '/dashboard/contacts', label: 'Contacts', icon: AddressBook },
]

/** Whether a nested page is the open one: the deepest `to` that the path starts with wins. */
const childActive = (c, pathname) => {
  const section = SECTIONS.find((s) => s.children?.includes(c))
  const match = section.children.filter((x) => pathname.startsWith(x.to)).sort((a, b) => b.to.length - a.to.length)[0]
  return match === c
}

/** Logo, the six sections (with counts), recent galleries and the profile row (opens the account menu). */
function Sidebar({ full }) {
  const { galleries } = useGalleries()
  const { catalogs } = useCatalogs()
  const { albums } = useAlbums()
  const { contacts } = useContacts()
  const { orders } = useOrders()
  const { profile } = usePortfolio()
  const counts = { '/dashboard/galleries': galleries.length, '/dashboard/store': catalogs.length, '/dashboard/store/orders': orders.length, '/dashboard/albums': albums.length, '/dashboard/contacts': contacts.length }
  const initials = profile.name.split(' ').map((w) => w[0]).slice(0, 2).join('')

  return (
    <div className="flex h-full flex-col">
      <Link to="/dashboard" className={cn('flex h-16 shrink-0 items-center gap-2.5', full ? 'px-5' : 'justify-center')} aria-label="Dashboard home">
        {/* The rail shows only the mark (the logo's first ~22px). */}
        <span className={cn('block overflow-hidden', !full && 'w-[22px]')}>
          <img src={brand.logo} alt={brand.studio} className="h-6 w-auto max-w-none select-none" draggable={false} />
        </span>
        {full && <span className="text-11-sb uppercase text-type-3">Studio</span>}
      </Link>

      <nav aria-label="Dashboard" className="space-y-0.5 px-3">
        {SECTIONS.map((s) => s.children ? <NavGroup key={s.to} s={s} full={full} counts={counts} /> : (
          <NavLink
            key={s.to}
            to={s.to}
            title={full ? undefined : s.label}
            className={({ isActive }) => cn(
              'relative flex h-10 items-center gap-3 rounded-lg text-13-m transition',
              full ? 'px-3' : 'justify-center',
              isActive ? 'text-type-0' : 'text-type-2 hover:bg-surface-2/60 hover:text-type-0'
            )}
          >
            {({ isActive }) => (
              <>
                {isActive && <motion.span layoutId={`dash-nav-${full}`} className="absolute inset-0 rounded-lg bg-surface-2" transition={{ duration: 0.3, ease }} />}
                <s.icon size={18} weight={isActive ? 'fill' : 'regular'} className="relative shrink-0" />
                {full && <span className="relative flex-1">{s.label}</span>}
                {full && counts[s.to] != null && <span className="relative text-12-r tabular-nums text-type-3">{counts[s.to]}</span>}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {full && (
        <div className="mt-6 min-h-0 flex-1 overflow-y-auto px-3">
          <p className="px-3 text-11-sb uppercase text-type-3">Recent galleries</p>
          <ul className="mt-2 space-y-0.5">
            {galleries.slice(0, RECENT).map((g) => (
              <li key={g.id}>
                <NavLink
                  to={`/dashboard/galleries/${g.id}`}
                  className={({ isActive }) => cn('flex h-10 items-center gap-2.5 rounded-lg px-2 text-13-r transition', isActive ? 'bg-surface-2 text-type-0' : 'text-type-1 hover:bg-surface-2/60 hover:text-type-0')}
                >
                  <WithGallery id={g.id}>
                    {({ photo, empty }) => (
                      <span className="h-7 w-7 shrink-0 overflow-hidden rounded-md bg-surface-2">
                        {empty ? <Images size={14} className="m-auto mt-[7px] text-type-3" /> : <CoverImage photo={photo} className="h-full w-full object-cover" />}
                      </span>
                    )}
                  </WithGallery>
                  <span className="truncate">{g.title}</span>
                </NavLink>
              </li>
            ))}
          </ul>
          {galleries.length > RECENT && (
            <Link to="/dashboard/galleries" className="mt-1 block px-3 py-2 text-12-m text-type-2 hover:text-type-0">
              All {galleries.length} galleries
            </Link>
          )}
        </div>
      )}

      {/* The profile row opens Account (settings and billing); the icon beside it opens the live portfolio. */}
      <div className={cn('mt-auto flex shrink-0 items-center gap-1 border-t border-border p-3', !full && 'justify-center')}>
        <AccountMenu full={full} name={profile.name} initials={initials} />
        {full && (
          <IconButton variant="ghost" size="sm" aria-label="View your portfolio" title="View your portfolio" onClick={() => window.open('/portfolio', '_blank', 'noreferrer')}>
            <ArrowSquareOut size={14} />
          </IconButton>
        )}
      </div>
    </div>
  )
}

/**
 * A section with nested pages (Store: Catalogs, Orders). Full sidebar: the section's row toggles the
 * list under it (a caret turns), which opens by itself whenever you're in the section; the nested
 * rows sit on a hairline under the icon. Icon rail: the section's icon opens its first page, and
 * while you're in the section the other pages' icons show under it.
 */
function NavGroup({ s, full, counts }) {
  const { pathname } = useLocation()
  const inSection = pathname.startsWith(s.to)
  const [open, setOpen] = useState(inSection)
  useEffect(() => { if (inSection) setOpen(true) }, [inSection])
  const pill = <motion.span layoutId={`dash-nav-${full}`} className="absolute inset-0 rounded-lg bg-surface-2" transition={{ duration: 0.3, ease }} />
  const row = 'relative flex items-center rounded-lg text-13-m transition'

  if (!full) {
    return (
      <>
        {s.children.map((c, i) => {
          if (i > 0 && !inSection) return null
          const on = childActive(c, pathname)
          const Icon = i === 0 ? s.icon : c.icon
          return (
            <Link key={c.to} to={c.to} title={i === 0 ? s.label : c.label} aria-current={on ? 'page' : undefined} className={cn(row, 'justify-center', i === 0 ? 'h-10' : 'h-9', on ? 'text-type-0' : 'text-type-2 hover:bg-surface-2/60 hover:text-type-0')}>
              {on && pill}
              <Icon size={i === 0 ? 18 : 16} weight={on ? 'fill' : 'regular'} className="relative shrink-0" />
            </Link>
          )
        })}
      </>
    )
  }

  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className={cn(row, 'h-10 w-full gap-3 px-3 text-left', inSection ? 'text-type-0' : 'text-type-2 hover:bg-surface-2/60 hover:text-type-0')}
      >
        {inSection && !open && pill}
        <s.icon size={18} weight={inSection ? 'fill' : 'regular'} className="relative shrink-0" />
        <span className="relative flex-1">{s.label}</span>
        <CaretDown size={14} className={cn('relative shrink-0 text-type-3 transition-transform duration-300', open && 'rotate-180')} />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3, ease }} className="overflow-hidden">
            <div className="ml-[21px] space-y-0.5 border-l border-border py-0.5 pl-2">
              {s.children.map((c) => {
                const on = childActive(c, pathname)
                return (
                  <Link key={c.to} to={c.to} aria-current={on ? 'page' : undefined} className={cn(row, 'h-9 gap-3 px-3', on ? 'text-type-0' : 'text-type-2 hover:bg-surface-2/60 hover:text-type-0')}>
                    {on && pill}
                    <span className="relative flex-1">{c.label}</span>
                    {counts[c.to] != null && <span className="relative text-12-r tabular-nums text-type-3">{counts[c.to]}</span>}
                  </Link>
                )
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

const ACCOUNT_ITEMS = [
  { label: 'Profile settings', icon: UserCircleGear, tab: 'profile' },
  { label: 'Store', icon: Storefront, tab: 'store' },
  { label: 'Billing', icon: CreditCard, tab: 'billing' },
]

/**
 * The profile row at the foot of the sidebar (just the avatar on the icon rail). Clicking it opens
 * the account menu: avatar, name and sign-in email on top, then Profile settings, Store and
 * Billing, each opening that tab of Account. It opens upwards from the row; on phones it's a bottom sheet.
 */
function AccountMenu({ full, name, initials }) {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const here = pathname.startsWith('/dashboard/account')
  const email = accountEmail(name)
  return (
    <Menu
      label="Account"
      className={full ? 'min-w-0 flex-1' : undefined}
      side="top"
      align="left"
      header={
        <div className="flex flex-col items-start gap-2.5">
          <Avatar initials={initials} size="lg" />
          <div className="w-full min-w-0">
            <p className="truncate text-14-m text-type-0">{name}</p>
            <p className="truncate text-12-r text-type-2">{email}</p>
          </div>
        </div>
      }
      items={ACCOUNT_ITEMS.map((it) => ({ label: it.label, icon: it.icon, onClick: () => navigate(accountPath(it.tab)) }))}
      trigger={({ open, toggle }) => (
        <button
          type="button"
          onClick={toggle}
          aria-haspopup="menu"
          aria-expanded={open}
          title={full ? undefined : `${name} — account`}
          className={cn(
            'flex w-full min-w-0 items-center gap-2.5 rounded-lg text-left transition',
            full ? 'p-2' : 'p-1',
            open || here ? 'bg-surface-2' : 'hover:bg-surface-2/60'
          )}
        >
          <Avatar initials={initials} />
          {full && (
            <>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-13-m text-type-0">{name}</span>
                <span className="block truncate text-12-r text-type-3">{email}</span>
              </span>
              <CaretUpDown size={14} className="shrink-0 text-type-3" />
            </>
          )}
        </button>
      )}
    />
  )
}
