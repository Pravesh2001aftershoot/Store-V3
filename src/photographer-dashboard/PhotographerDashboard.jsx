import { Suspense, lazy, useEffect, useId, useState } from 'react'
import { Link, NavLink, Navigate, Route, Routes, matchPath, useLocation, useNavigate, useParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { AddressBook, Aperture, ClipboardText, Funnel, Megaphone, ArrowSquareOut, BookOpen, Palette, Layout, CaretDown, CreditCard, EnvelopeSimple, SidebarSimple, UserCircleGear, Globe, Images, List, Receipt, SignOut, Storefront, UserCircle, X } from '@phosphor-icons/react'
import { gallery as brand } from '../data/gallery'
import { DEFAULT_GALLERY, useGalleries } from '../data/galleries'
import { useCatalogs } from '../data/storeConfig'
import { useAlbums } from '../data/albums'
import { cn } from '../lib/utils'
import { persisted, readJSON } from '../lib/persisted'
import Toaster from '../gallery/components/Toaster'
import { usePortfolio } from '../portfolio/data/config'
import { Dialog, Eyebrow, IconButton, Menu, Tooltip } from '../components/ui'
import { ease } from './components/ui'
import { AccountButton, Avatar } from '../components/ui'
import { PHONE_BAR_H, usePhone, useWideNav } from './lib/hooks'
import GalleriesPage from './galleries/GalleriesPage'
import GalleryTab from './gallery/GalleryTab'
import CatalogsPage from './store/CatalogsPage'
import StoreTab from './store/StoreTab'
import ItemScreen from './store/ItemScreen'
import StorePageScreen from './store/StorePageScreen'
import OrdersPage from './store/OrdersPage'
import OrderScreen from './store/OrderScreen'
import { useOrders } from './store/orders'
import WebsiteTab from './website/WebsiteTab'
import BrandKitsPage from './brand/BrandKitsPage'
import BrandKitTab from './brand/BrandKitTab'
import { useBrandKits } from '../data/brandKits'
import TemplatesPage from './templates/TemplatesPage'
import TemplateEditor from './templates/TemplateEditor'
import { useGalleryTemplates } from '../data/galleryTemplates'
import AlbumsPage from './albums/AlbumsPage'
import AlbumDesigner from './albums/AlbumDesigner'
import ContactsPage from './contacts/ContactsPage'
import FormsPage from './contacts/FormsPage'
import FormBuilder from './contacts/FormBuilder'
import CampaignsPage from './campaigns/CampaignsPage'
import CampaignEditor from './campaigns/CampaignEditor'
// The email editor carries its illustration library (SVGs), so it loads on its own when opened.
const EmailsPage = lazy(() => import('./emails/EmailsPage'))
const EmailEditor = lazy(() => import('./emails/EmailEditor'))
import { useEmailDrafts } from './emails/emails'
import AccountPage, { accountPath } from './account/AccountPage'
import { PLAN } from './account/account'
import { signOut, useSession } from './auth/auth'
import StorageCard from './components/StorageCard'
import AftershootAlbumsPage from './aftershoot/AftershootAlbumsPage'
import AftershootAlbumPage from './aftershoot/AftershootAlbumPage'
import { ALBUMS_PATH, useAftershootAlbums } from './aftershoot/albums'
import { useContacts } from './contacts/contacts'
import { useForms } from './contacts/forms'
import { FORMS_PATH, LEADS_PATH } from './contacts/paths'
import { useCampaigns } from '../data/campaigns'
import FeatureTour, { useTourMenuOpen } from './components/FeatureTour'

/**
 * The sidebar's collapse toggle: 'full' (248px) or 'rail' (72px icons). Unset until the photographer
 * toggles it, and then the width decides: full from 1024px, rail from 640px.
 */
const sidebarPref = persisted('store-v3:dash-sidebar', (k) => { const v = readJSON(k); return v === 'full' || v === 'rail' ? v : null })

/**
 * Photographer dashboard — where the photographer sets up what clients see:
 *   Galleries — one per client: photos, then the cover, grid, collection headings and footer
 *   Brand kit — logo, watermark and terms & conditions, shared by galleries
 *   Templates — whole gallery looks (cover, grid, headings, footer, colour, fonts): prebuilt, premium and your own; picked per gallery in Gallery info
 *   Website   — every public page in one tab: Home (the static site at /site: hero, about, portfolio
 *               teaser, pricing, FAQ, contact) and Portfolio (/portfolio: profile, intro, which work is shown, contact)
 *   Store     — Catalogs: products, packages and prices (each gallery sells from one); Orders: every
 *               order clients have placed, with its items, delivery, customer and tracking
 *   Album designer (Monetization) — albums laid out spread by spread from a gallery's photos, proofed by the client, sent to the lab
 *   Campaigns — marketing: campaigns (dates, a discount or a message) and automations (sent when a client leaves a cart, a gallery is about to expire…), each with an email, a gallery banner and a store banner
 *   Contacts  — (Marketing) clients, guests and vendors (added, imported from a CSV, or on a gallery's approved list), one contact per email
 *   CRM       — Leads: the people who sent a lead form (or were added as leads), until marked as clients; Lead forms: forms to share or embed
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
  const [pref, setPref] = sidebarPref.use()
  const full = pref ? pref === 'full' : wide
  // Clipped only while the width animates, so the account menu can open over the page.
  const [sliding, setSliding] = useState(false)
  const [drawer, setDrawer] = useState(false)
  const { pathname } = useLocation()
  useEffect(() => { setDrawer(false) }, [pathname])
  // Galleries › Aftershoot albums (`/dashboard/galleries/aftershoot/…`) keeps the sidebar: it's a list page, not a gallery.
  const inGallery = (!!matchPath('/dashboard/galleries/:galleryId/*', pathname) && !pathname.startsWith(ALBUMS_PATH)) || !!matchPath('/dashboard/albums/:albumId', pathname) || !!matchPath('/dashboard/emails/:emailId', pathname) || !!matchPath('/dashboard/brand-kit/:kitId', pathname) || !!matchPath('/dashboard/templates/:templateId', pathname) || !!matchPath('/dashboard/campaigns/:id', pathname) || !!matchPath('/dashboard/store/:catalogId/:kind/:itemId', pathname) || !!matchPath('/dashboard/store/:catalogId/page', pathname)


  return (
    <div className="flex min-h-svh bg-surface-0">
      {!phone && !inGallery && (
        <motion.aside
          initial={false}
          animate={{ width: full ? 248 : 72 }}
          transition={{ duration: 0.3, ease }}
          onAnimationStart={() => setSliding(true)}
          onAnimationComplete={() => setSliding(false)}
          className={cn('sticky top-0 z-40 h-svh shrink-0 border-r border-border bg-surface-1', sliding && 'overflow-hidden')}
        >
          <Sidebar full={full} onToggle={() => setPref(full ? 'rail' : 'full')} onExpand={() => setPref('full')} />
        </motion.aside>
      )}

      <div className="min-w-0 flex-1">
        {phone && <PhoneBar onMenu={() => setDrawer(true)} />}
        <Routes>
          <Route index element={<Navigate to="galleries" replace />} />
          <Route path="galleries" element={<GalleriesPage />} />
          <Route path="galleries/aftershoot" element={<AftershootAlbumsPage />} />
          <Route path="galleries/aftershoot/:albumId" element={<AftershootAlbumPage />} />
          <Route path="galleries/:galleryId/:step?" element={<GalleryTab />} />
          {/* Portfolio is a page of the Website tab now; old links land on it. */}
          <Route path="portfolio" element={<Navigate to="/dashboard/website?page=portfolio" replace />} />
          <Route path="website" element={<WebsiteTab />} />
          <Route path="brand-kit" element={<BrandKitsPage />} />
          <Route path="brand-kit/:kitId" element={<BrandKitTab />} />
          <Route path="templates" element={<TemplatesPage />} />
          <Route path="templates/:templateId" element={<TemplateEditor />} />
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
          <Route path="emails" element={<Suspense fallback={null}><EmailsPage /></Suspense>} />
          <Route path="emails/:id" element={<Suspense fallback={null}><EmailEditor /></Suspense>} />
          <Route path="campaigns" element={<CampaignsPage />} />
          <Route path="campaigns/:id" element={<CampaignEditor />} />
          <Route path="contacts" element={<ContactsPage />} />
          <Route path="crm" element={<Navigate to={LEADS_PATH} replace />} />
          <Route path="crm/leads" element={<ContactsPage key="leads" leads />} />
          <Route path="crm/forms" element={<FormsPage />} />
          <Route path="crm/forms/:formId" element={<FormBuilder />} />
          {/* Lead forms lived under Contacts before CRM; old links land on them. */}
          <Route path="contacts/forms" element={<Navigate to={FORMS_PATH} replace />} />
          <Route path="contacts/forms/:formId" element={<LegacyForm />} />
          <Route path="account/:tab?" element={<AccountPage />} />
          {/* Before galleries: the one gallery lived at /dashboard/gallery. */}
          <Route path="gallery/:step?" element={<LegacyGallery />} />
          <Route path="*" element={<Navigate to="galleries" replace />} />
        </Routes>
      </div>

      {phone && (
        <Dialog open={drawer} onClose={() => setDrawer(false)} variant="panel" side="left" size="sm" label="Menu">
          <Sidebar full onClose={() => setDrawer(false)} />
        </Dialog>
      )}

      <FeatureTour />
      <Toaster />
    </div>
  )
}

function LegacyGallery() {
  const { step } = useParams()
  return <Navigate to={`/dashboard/galleries/${DEFAULT_GALLERY}${step ? `/${step}` : ''}`} replace />
}

/** `/dashboard/contacts/forms/:formId`, from before lead forms moved to CRM. */
function LegacyForm() {
  const { formId } = useParams()
  return <Navigate to={`${FORMS_PATH}/${formId}`} replace />
}

/** Phones: logo, the section's name and the menu. */
function PhoneBar({ onMenu }) {
  const { pathname } = useLocation()
  const section = SECTIONS.find((s) => pathname.startsWith(s.to))
  const child = section?.children?.find((c) => childActive(c, pathname))
  return (
    <header className="sticky top-0 z-40 flex items-center gap-2 border-b border-border bg-surface-0-90 px-2 backdrop-blur-md" style={{ height: PHONE_BAR_H }}>
      <button onClick={onMenu} aria-label="Open menu" className="grid h-10 w-10 place-items-center rounded-full text-type-0 hover:bg-surface-2">
        <List size={20} />
      </button>
      <img src={brand.logo} alt={brand.studio} className="h-5 w-auto select-none" draggable={false} />
      <span className="h-4 w-px bg-border" />
      <span data-tour="phone-section" className="truncate text-14-m text-type-0">{(child && child !== section.children[0] ? child.label : section?.label) ?? (pathname.startsWith('/dashboard/account') ? 'Account' : 'Dashboard')}</span>
    </header>
  )
}

/**
 * The sidebar's sections, in five groups by what they're for. Full sidebar: each group is an
 * eyebrow heading that folds its rows away, each on its own (see NavSection); icon rail: a hairline between groups.
 */
const GROUPS = [
  {
    label: 'Galleries',
    sections: [
      {
        to: '/dashboard/galleries',
        label: 'Galleries',
        icon: Images,
        children: [
          { to: '/dashboard/galleries', label: 'All galleries', icon: Images },
          { to: ALBUMS_PATH, label: 'Aftershoot albums', icon: Aperture },
        ],
      },
      { to: '/dashboard/templates', label: 'Templates', icon: Layout },
    ],
  },
  {
    label: 'Brand & website',
    sections: [
      { to: '/dashboard/website', label: 'Website', icon: Globe },
      { to: '/dashboard/brand-kit', label: 'Brand kit', icon: Palette },
    ],
  },
  {
    label: 'Monetization',
    sections: [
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
    ],
  },
  {
    label: 'Marketing',
    sections: [
      { to: '/dashboard/campaigns', label: 'Campaigns', icon: Megaphone },
      { to: '/dashboard/emails', label: 'Email editor', icon: EnvelopeSimple },
      { to: '/dashboard/contacts', label: 'Contacts', icon: AddressBook },
    ],
  },
  {
    label: 'CRM',
    sections: [
      { to: LEADS_PATH, label: 'Leads', icon: Funnel },
      { to: FORMS_PATH, label: 'Lead forms', icon: ClipboardText },
    ],
  },
]

const SECTIONS = GROUPS.flatMap((g) => g.sections)

/** Whether the path is in a section (its own page or any nested one). */
const pathInSection = (pathname, s) => [s.to, ...(s.children ?? []).map((c) => c.to)].some((to) => pathname.startsWith(to))

/** The groups folded away in the full sidebar, by label. Empty (all open) at first. */
const collapsedGroups = persisted('store-v3:dash-nav-collapsed', (k) => { const v = readJSON(k); return Array.isArray(v) ? v.filter((x) => typeof x === 'string') : [] })

/**
 * One group of the sidebar. Full sidebar: the group's `Eyebrow` is a button with a 12px caret
 * (turns 180° while open) that folds its rows away or shows them again (height, 0.3s, app curve).
 * Each group folds on its own, so any number can be open; all start open, the folded ones are
 * remembered, and the group holding the open page opens by itself when you arrive on it. A 0.5px
 * hairline between groups (4px above and below it). Icon rail: icons only, no heading, the same
 * hairline between groups, never folded.
 */
function NavSection({ label, first, full, active, children }) {
  const [collapsed, setCollapsed] = collapsedGroups.use()
  const open = !collapsed.includes(label)
  const id = useId()
  useEffect(() => {
    if (active) setCollapsed((c) => (c.includes(label) ? c.filter((x) => x !== label) : c))
  }, [active, label, setCollapsed])
  const toggle = () => setCollapsed((c) => (open ? [...c, label] : c.filter((x) => x !== label)))

  if (!full) {
    return (
      <div role="group" aria-label={label} className={cn(!first && 'mt-3 border-t-(length:--stroke) border-edge-5 pt-3')}>
        <div className="space-y-0.5">{children}</div>
      </div>
    )
  }

  return (
    <div role="group" aria-label={label} className={cn(!first && 'mt-1 border-t-(length:--stroke) border-edge-5 pt-1')}>
      <button
        type="button"
        onClick={toggle}
        aria-expanded={open}
        aria-controls={id}
        className="flex h-10 w-full items-center gap-2 rounded-lg px-3 text-left outline-none transition hover:bg-surface-2-60 focus-visible:ring-2 focus-visible:ring-ring"
      >
        <Eyebrow as="span" tone="subtle" className="flex-1">{label}</Eyebrow>
        <CaretDown size={12} weight="bold" className={cn('shrink-0 text-type-3 transition-transform duration-300', open && 'rotate-180')} />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div id={id} initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3, ease }} className="overflow-hidden">
            <div className="space-y-0.5 pt-1 pb-1">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

/** Whether a nested page is the open one: the deepest `to` that the path starts with wins. */
const childActive = (c, pathname) => {
  const section = SECTIONS.find((s) => s.children?.includes(c))
  const match = section.children.filter((x) => pathname.startsWith(x.to)).sort((a, b) => b.to.length - a.to.length)[0]
  return match === c
}

/**
 * Top to bottom: the profile row (opens the account menu) over a divider, the sections in five
 * groups (Galleries, Brand & website, Monetization, Marketing, CRM; each folds away under its heading; with counts; Galleries and Store
 * open to their nested pages; the list scrolls if it outgrows the height), and at the foot the storage card and the collapse / expand toggle. `onToggle` switches between
 * full and the icon rail; the phone drawer passes `onClose` instead (✕ in the top row, no toggle).
 * On the rail, clicking any link or button in it also calls `onExpand`, so the sidebar opens out
 * while the click still does its own job (navigates, opens the account menu).
 */
function Sidebar({ full, onToggle, onExpand, onClose }) {
  const { pathname } = useLocation()
  const { galleries } = useGalleries()
  const { catalogs } = useCatalogs()
  const { albums } = useAlbums()
  const { contacts } = useContacts()
  const { forms } = useForms()
  const { kits } = useBrandKits()
  const { usable: templates } = useGalleryTemplates()
  const { campaigns } = useCampaigns()
  const { orders } = useOrders()
  const { drafts: emails } = useEmailDrafts()
  const aftershootAlbums = useAftershootAlbums()
  const { profile } = usePortfolio()
  const counts = { '/dashboard/galleries': galleries.length, [ALBUMS_PATH]: aftershootAlbums.length, '/dashboard/store': catalogs.length, '/dashboard/store/orders': orders.length, '/dashboard/albums': albums.length, '/dashboard/emails': emails.length, '/dashboard/contacts': contacts.filter((c) => c.type !== 'lead').length, [LEADS_PATH]: contacts.filter((c) => c.type === 'lead').length, [FORMS_PATH]: forms.length, '/dashboard/brand-kit': kits.length, '/dashboard/templates': templates.length, '/dashboard/campaigns': campaigns.length }
  const initials = profile.name.split(' ').map((w) => w[0]).slice(0, 2).join('')

  // Capture phase, so it runs before the item's own handler. The toggle is left to its own onClick.
  const expandOnClick = !full && onExpand
    ? (e) => { const el = e.target.closest('a, button'); if (el && !el.hasAttribute('data-sidebar-toggle')) onExpand() }
    : undefined

  return (
    <div className="flex h-full flex-col" onClickCapture={expandOnClick}>
      <div className={cn('flex h-16 shrink-0 items-center gap-1', full ? 'px-3' : 'justify-center')}>
        <AccountMenu full={full} name={profile.name} initials={initials} />
        {full && (
          <IconButton variant="ghost" size="sm" aria-label="View your portfolio" title="View your portfolio" onClick={() => window.open('/portfolio', '_blank', 'noreferrer')}>
            <ArrowSquareOut size={16} />
          </IconButton>
        )}
        {onClose && (
          <IconButton variant="ghost" aria-label="Close menu" onClick={onClose}>
            <X size={20} />
          </IconButton>
        )}
      </div>

      <nav aria-label="Dashboard" className="min-h-0 flex-1 overflow-y-auto px-3 pb-2">
        {GROUPS.map((g, gi) => (
          <NavSection key={g.label} label={g.label} first={gi === 0} full={full} active={g.sections.some((s) => pathInSection(pathname, s))}>
            {g.sections.map((s) => s.children ? <NavGroup key={s.to} s={s} full={full} counts={counts} /> : (
              <NavLink
                key={s.to}
                to={s.to}
                data-tour={`nav-${s.to.replace('/dashboard/', '')}`}
                aria-label={full ? undefined : s.label}
                className={({ isActive }) => cn(
                  'group relative flex h-10 items-center gap-3 rounded-lg text-13-m transition',
                  full ? 'px-3' : 'justify-center',
                  isActive ? 'text-type-0' : 'text-type-2 hover:bg-surface-2-60 hover:text-type-0'
                )}
              >
                {({ isActive }) => (
                  <>
                    {isActive && <motion.span layoutId={`dash-nav-${full}`} className="absolute inset-0 rounded-lg bg-surface-2" transition={{ duration: 0.3, ease }} />}
                    <s.icon size={20} weight={isActive ? 'fill' : 'regular'} className="relative shrink-0" />
                    {full && <span className="relative flex-1">{s.label}</span>}
                    {full && counts[s.to] != null && <span className="relative text-12-r tabular-nums text-type-3">{counts[s.to]}</span>}
                    {!full && <Tooltip side="right" title={s.label} detail={counts[s.to] != null ? String(counts[s.to]) : undefined} />}
                  </>
                )}
              </NavLink>
            ))}
          </NavSection>
        ))}
      </nav>


      {/* The foot: the plan's storage, then (beside the page) the collapse / expand toggle. */}
      <div className="mt-auto shrink-0 px-2 py-3">
        <StorageCard plan={PLAN.name} used={PLAN.storage.used} total={PLAN.storage.total} to={accountPath('billing')} compact={!full} />
      </div>
      {onToggle && (
        <div className={cn('flex shrink-0 px-3 pb-3', !full && 'justify-center')}>
          <IconButton variant="ghost" label={full ? 'Collapse sidebar' : 'Expand sidebar'} tooltip={full ? 'top' : 'right'} aria-expanded={full} onClick={onToggle} data-sidebar-toggle>
            <SidebarSimple size={20} />
          </IconButton>
        </div>
      )}
    </div>
  )
}

/**
 * A section with nested pages (Galleries: All galleries, Aftershoot albums; Store: Catalogs, Orders). Full sidebar: the section's row toggles the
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
            <Link key={c.to} to={c.to} data-tour={i === 0 ? `nav-${s.to.replace('/dashboard/', '')}` : undefined} aria-label={i === 0 ? s.label : c.label} aria-current={on ? 'page' : undefined} className={cn(row, 'group justify-center', i === 0 ? 'h-10' : 'h-9', on ? 'text-type-0' : 'text-type-2 hover:bg-surface-2-60 hover:text-type-0')}>
              {on && pill}
              <Icon size={i === 0 ? 20 : 16} weight={on ? 'fill' : 'regular'} className="relative shrink-0" />
              <Tooltip side="right" title={i === 0 ? s.label : c.label} detail={counts[c.to] != null ? String(counts[c.to]) : undefined} />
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
        className={cn(row, 'h-10 w-full gap-3 px-3 text-left', inSection ? 'text-type-0' : 'text-type-2 hover:bg-surface-2-60 hover:text-type-0')}
      >
        {inSection && !open && pill}
        <s.icon size={20} weight={inSection ? 'fill' : 'regular'} className="relative shrink-0" />
        <span className="relative flex-1">{s.label}</span>
        <CaretDown size={16} className={cn('relative shrink-0 text-type-3 transition-transform duration-300', open && 'rotate-180')} />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3, ease }} className="overflow-hidden">
            <div className="ml-[21px] space-y-0.5 border-l border-border py-0.5 pl-2">
              {s.children.map((c, i) => {
                const on = childActive(c, pathname)
                return (
                  <Link key={c.to} to={c.to} data-tour={i === 0 ? `nav-${s.to.replace('/dashboard/', '')}` : undefined} aria-current={on ? 'page' : undefined} className={cn(row, 'h-9 gap-3 px-3', on ? 'text-type-0' : 'text-type-2 hover:bg-surface-2-60 hover:text-type-0')}>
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
 * The profile row at the top of the sidebar: avatar, name and a caret (just the avatar on the icon
 * rail). Clicking it opens the account menu: avatar, name and the signed-in email on top, then Profile
 * settings, Store and Billing, each opening that tab of Account, and under a divider Sign out (back to
 * /sign-in). It opens downwards from the row; on
 * phones it's a bottom sheet.
 */
function AccountMenu({ full, name, initials }) {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const here = pathname.startsWith('/dashboard/account')
  const email = useSession()?.email
  const tourOpen = useTourMenuOpen() // the feature tour's "Account settings" step holds it open
  return (
    <Menu
      title="Account"
      open={tourOpen || undefined}
      className={full ? 'min-w-0 flex-1' : undefined}
      side="bottom"
      header={
        <div className="flex flex-col items-start gap-2.5">
          <Avatar initials={initials} size="lg" tone="dark" />
          <div className="w-full min-w-0">
            <p className="truncate text-14-m text-type-0">{name}</p>
            <p className="truncate text-12-r text-type-2">{email}</p>
          </div>
        </div>
      }
      items={[
        ...ACCOUNT_ITEMS.map((it) => ({ label: it.label, icon: it.icon, onSelect: () => navigate(accountPath(it.tab)) })),
        null,
        { label: 'Sign out', icon: SignOut, onSelect: signOut },
      ]}
      trigger={({ open, toggle }) => (
        <AccountButton
          name={name}
          initials={initials}
          compact={!full}
          open={open}
          current={here}
          onClick={toggle}
          data-tour="account-button"
          aria-haspopup="menu"
          aria-expanded={open}
        />
      )}
    />
  )
}
