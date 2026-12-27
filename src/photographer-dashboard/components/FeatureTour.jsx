import { useEffect, useState, useSyncExternalStore } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { BookOpen, Compass, Globe, Storefront, UserCircle, UserCircleGear, X } from '@phosphor-icons/react'
import { Button, Carousel, Coachmark, Dialog, Eyebrow, IconButton, useIsPhone } from '../../components/ui'
import { notify } from '../../gallery/lib/actions'
import { photos } from '../../data/gallery'

// The dashboard's feature tour, opened by `?tour=features` on any dashboard URL (the sample banner's
// "Explore other features" used to link here; it was replaced by "Use this as a template"). First an intro modal: feature cards in a carousel on the left, and on the right a call-out
// to take the guided tour. Start the tour walks Website (home page and portfolio), Store › Catalogs and Album designer, then
// the way into Account (the avatar, then its menu, opened by the tour) and the three Account tabs, one
// `Coachmark` each. The modal and every step can be skipped. Nothing is saved:
// it runs again whenever the link is followed.

/** The query that opens it: `/dashboard/galleries?tour=features`. */
export const FEATURE_TOUR_PARAM = 'tour'
export const FEATURE_TOUR_VALUE = 'features'

/** The carousel's feature cards. `photo`: an index into the sample photos. */
const FEATURES = [
  { icon: UserCircle, title: 'Portfolio', body: 'Show your best work on a public portfolio, with projects, your story and a way to get in touch.', photo: 2 },
  { icon: Globe, title: 'Website', body: 'A one-page website for your studio: services, about, reviews and contact, ready in minutes.', photo: 7 },
  { icon: Storefront, title: 'Print store', body: 'Sell prints, frames and downloads from every gallery, priced from your own catalogs.', photo: 12 },
  { icon: BookOpen, title: 'Album designer', body: 'Lay out albums spread by spread from your gallery photos.', photo: 18 },
  { icon: UserCircleGear, title: 'Your account', body: 'Your profile, how your store gets paid, and your plan and billing in one place.', photo: 24 },
]

/**
 * The tour's steps, in order. `path`: the page it opens. `nav`: the sidebar item it points at (`data-tour="nav-…"`);
 * on phones, where the sidebar is a drawer, the section's name in the top bar (`data-tour="phone-section"`).
 * `account`: points at the Account page's open tab instead. `menu`: points at the sidebar's account button
 * (`'button'`), or opens the account menu and points at it (`'open'`); no `path`, so the page stays put.
 * The `menu` steps are left out on phones, where the account button is inside the menu drawer.
 */
export const FEATURE_TOUR = [
  { path: '/dashboard/website', nav: 'website', title: 'Your website', body: 'Your home page and portfolio in one place. Switch between pages at the top and edit each part from the rail.' },
  { path: '/dashboard/store', nav: 'store', title: 'Store › Catalogs', body: 'A catalog holds your products, packages and prices. Each gallery uses one, so clients can order prints right from it.' },
  { path: '/dashboard/albums', nav: 'albums', title: 'Album designer', body: 'Design albums spread by spread with photos from your galleries.' },
  { menu: 'button', title: 'Your account', body: 'Your profile, store and billing settings are in the menu under your name.' },
  { menu: 'open', title: 'Account settings', body: 'Profile settings, Store and Billing each open a tab of your account. Sign out is here too.' },
  { path: '/dashboard/account', account: true, title: 'Account › Profile', body: 'Your name, studio and contact details, and what your public pages show.' },
  { path: '/dashboard/account/store', account: true, title: 'Account › Store', body: 'How your store gets paid, its currency and taxes, and how orders are handled.' },
  { path: '/dashboard/account/billing', account: true, title: 'Account › Billing', body: 'Your plan, storage, payment card and invoices.' },
]

const targetOf = (s) => {
  if (s.menu === 'button') return '[data-tour="account-button"]'
  if (s.menu === 'open') return '[role="menu"][aria-label="Account"]'
  if (s.account) return '[data-tour="account-tabs"] [role="tab"][aria-selected="true"]'
  return `[data-tour="nav-${s.nav}"], [data-tour="phone-section"]`
}

// Whether the tour is holding the sidebar's account menu open (read by AccountMenu in PhotographerDashboard).
let menuOpen = false
const menuSubs = new Set()
const setMenuOpen = (v) => { if (menuOpen !== v) { menuOpen = v; menuSubs.forEach((fn) => fn()) } }
/** True while the feature tour shows the account menu: pass it to the menu's `open` (as `open || undefined`). */
export const useTourMenuOpen = () => useSyncExternalStore((fn) => { menuSubs.add(fn); return () => menuSubs.delete(fn) }, () => menuOpen, () => false)

/** Mounted once in the dashboard shell. Opens on `?tour=features`, then removes it from the URL. */
export default function FeatureTour() {
  const { pathname, search } = useLocation()
  const navigate = useNavigate()
  const [intro, setIntro] = useState(false)
  const [at, setAt] = useState(null) // the open step's index, or null
  const phone = useIsPhone()
  const steps = phone ? FEATURE_TOUR.filter((s) => !s.menu) : FEATURE_TOUR

  useEffect(() => {
    const q = new URLSearchParams(search)
    if (q.get(FEATURE_TOUR_PARAM) !== FEATURE_TOUR_VALUE) return
    q.delete(FEATURE_TOUR_PARAM)
    navigate({ pathname, search: q.toString() ? `?${q}` : '' }, { replace: true })
    setAt(null)
    setIntro(true)
  }, [search]) // eslint-disable-line react-hooks/exhaustive-deps

  const go = (i) => {
    if (steps[i].path) navigate(steps[i].path)
    setMenuOpen(steps[i].menu === 'open')
    setAt(i)
  }
  const stop = () => { setMenuOpen(false); setAt(null) }
  const start = () => { setIntro(false); go(0) }
  const finish = () => {
    stop()
    navigate('/dashboard/galleries')
    notify('That’s the tour. Create a gallery when you’re ready')
  }
  // Closing the tour any other way (leaving the dashboard) lets go of the menu.
  useEffect(() => () => setMenuOpen(false), [])
  const s = at === null ? null : steps[at]

  return (
    <>
      <FeatureIntro open={intro} onStart={start} onClose={() => setIntro(false)} />
      <Coachmark
        open={!!s}
        target={s && targetOf(s)}
        side={s?.account ? 'bottom' : 'right'}
        step={at + 1}
        total={steps.length}
        title={s?.title}
        onNext={() => (at + 1 < steps.length ? go(at + 1) : finish())}
        onBack={() => at > 0 && go(at - 1)}
        onSkip={stop}
      >
        {s?.body}
      </Coachmark>
    </>
  )
}

/**
 * The intro modal: a `Dialog` `lg` (880px). Left, the feature cards in a `Carousel` (5s each); right, the
 * call-out: "New here?", "Take a guided tour", a line on what it covers, **Start the tour** and
 * **Explore on my own**. Stacked on phones (the Dialog is a bottom sheet there), call-out first.
 */
export function FeatureIntro({ open, onStart, onClose }) {
  return (
    <Dialog open={open} onClose={onClose} size="lg" label="Take a guided tour">
      <div className="relative grid gap-6 overflow-y-auto p-5 sm:grid-cols-[minmax(0,1fr)_280px] sm:gap-8 sm:p-6">
        <IconButton variant="ghost" size="sm" icon={X} label="Close" tooltip={false} onClick={onClose} className="absolute right-3 top-3 z-10" />
        <Carousel label="What you can do" items={FEATURES.map((f) => <FeatureCard key={f.title} feature={f} />)} className="max-sm:order-2" />
        <div className="flex flex-col justify-center max-sm:order-1 max-sm:pr-8">
          <Eyebrow>New here?</Eyebrow>
          <h2 className="mt-2 text-30-m text-(--ui--text-dash-feature-intro-title) max-sm:text-24-m">Take a guided tour</h2>
          <p className="mt-2 text-14-r-p text-(--ui--text-dash-feature-intro-body)">
            A quick walk through your portfolio, website, print store, album designer and account. It takes about a minute, and you can skip it any time.
          </p>
          <div className="mt-6 flex flex-col gap-2 max-sm:hidden">
            <Button size="xl" icon={Compass} onClick={onStart}>Start the tour</Button>
            <Button variant="ghost" size="xl" onClick={onClose}>Explore on my own</Button>
          </div>
        </div>
        {/* Phones: the actions at the bottom of the sheet, under the cards, primary on top. */}
        <div className="order-3 flex flex-col gap-2 sm:hidden">
          <Button size="2xl" icon={Compass} onClick={onStart}>Start the tour</Button>
          <Button variant="outline" size="2xl" onClick={onClose}>Explore on my own</Button>
        </div>
      </div>
    </Dialog>
  )
}

/** One feature card in the intro's carousel: a sample photo with the feature's icon, its name and a line. */
function FeatureCard({ feature: f }) {
  const photo = photos[f.photo % photos.length]
  const Icon = f.icon
  return (
    <div>
      <div className="relative aspect-[16/10] overflow-hidden rounded-xl bg-(--ui--surface-dash-feature-card-photo)">
        <img src={photo.thumb ?? photo.src} alt="" draggable={false} className="h-full w-full object-cover" />
        <span className="absolute left-3 top-3 grid h-10 w-10 place-items-center rounded-full bg-(--ui--surface-dash-feature-card-icon) text-(--ui--text-dash-feature-card-icon)">
          <Icon size={20} />
        </span>
      </div>
      <p className="mt-4 text-18-m text-(--ui--text-dash-feature-card-title)">{f.title}</p>
      <p className="mt-1 text-14-r-p text-(--ui--text-dash-feature-card-body)">{f.body}</p>
    </div>
  )
}
