import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { CaretLeft, CheckCircle, DownloadSimple, EyeSlash, Handbag, Heart, MagnifyingGlass, Plus, SignOut, Stack, UserCircle, UserFocus, X } from '@phosphor-icons/react'
import { cn } from '../../lib/utils'
import { useBreakpoint } from '../lib/hooks'
import { MATCH } from './FacePane'
import { personById } from '../data/faces'
import { SearchBox } from './SearchBox'
import { STICKY_TOP_VAR, stickyTop } from './SampleBanner'
import { Avatar, Button, Chip, CountBadge, IconButton, Menu, Tab, Tooltip } from '../../components/ui'
import { roleLabel } from '../../photographer-dashboard/gallery/access'

const ease = [0.22, 1, 0.36, 1]

/**
 * A top-bar action, icon only at every width: an `IconButton`, or, with a `count`, a ghost `Button` showing the
 * icon and the number. `label` names it for screen readers and the tooltip. `active` holds its pressed look.
 */
function BarButton({ icon, label, count, title, active, ...props }) {
  if (count == null) {
    return <IconButton variant="ghost" size="lg" icon={icon} label={props['aria-label'] ?? label} title={title ?? label} active={active} {...props} />
  }
  return (
    <Button variant="ghost" size="xl" icon={icon} title={title ?? label} active={active} {...props}>
      {count}
    </Button>
  )
}

/**
 * Who's signed in, and Sign out: a `Menu` from an icon button in the top bar (a popover on tablet / desktop,
 * a bottom sheet on phones). Only shown after a sign-in (`account` from the gallery).
 */
function AccountMenu({ account }) {
  const who = account.email || 'Signed in'
  const role = account.role ? roleLabel(account.role) : null
  return (
    <Menu
      title="Your account"
      align="end"
      header={
        <div className="flex items-center gap-3">
          <Avatar initials={account.email ? account.email[0].toUpperCase() : <UserCircle size={20} />} />
          <div className="min-w-0">
            <p className="truncate text-14-m text-type-0">{who}</p>
            <p className="text-12-r text-type-2">{role ? `Viewing as ${role.toLowerCase()}` : 'Signed in to this gallery'}</p>
          </div>
        </div>
      }
      items={[{ id: 'sign-out', label: 'Sign out', icon: SignOut, onSelect: account.onSignOut }]}
      trigger={({ open, toggle }) => (
        <IconButton
          onClick={toggle}
          aria-expanded={open}
          aria-haspopup="menu"
          label="Your account"
          title={who}
          variant="ghost"
          size="lg"
          active={open}
          icon={UserCircle}
        />
      )}
    />
  )
}

/** One phone-dock action: icon over a label, with an optional count badge. 56px tall, fills its share of the dock. */
function DockButton({ icon, label, count, active, className, ...props }) {
  return (
    <button
      {...props}
      className={cn(
        'relative flex h-14 min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-full text-11-m text-type-2 transition active:scale-[.96]',
        active ? 'bg-surface-2 text-type-0' : 'hover:text-type-0',
        className
      )}
    >
      <span className="relative">
        {icon}
        {count > 0 && (
          <CountBadge count={count} max={99} size="md" className="absolute -right-2.5 -top-1.5" />
        )}
      </span>
      <span className="max-w-full truncate px-0.5">{label}</span>
    </button>
  )
}

/**
 * Phones: true while the gallery grid fills the screen — the nav has stuck to the top and the footer
 * hasn't taken over yet. Keeps the dock off the cover and out of the footer.
 */
function useDockVisible(navRef, enabled) {
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    if (!enabled) return setVisible(false)
    const check = () => {
      const nav = navRef.current
      const area = nav?.parentElement
      if (!nav || !area) return
      const stuck = area.getBoundingClientRect().top <= stickyTop() + 1
      const gridLeft = area.getBoundingClientRect().bottom > window.innerHeight * 0.6
      setVisible(stuck && gridLeft)
    }
    check()
    window.addEventListener('scroll', check, { passive: true })
    window.addEventListener('resize', check)
    return () => {
      window.removeEventListener('scroll', check)
      window.removeEventListener('resize', check)
    }
  }, [navRef, enabled])
  return visible
}

/**
 * Sticky gallery nav: title, collections (+ the client's sets), select, layout, the favourites / hidden
 * buckets, and the entry to the store. A set opens like a bucket: `view` is `set:<id>`.
 * Search by words (`find`: `{ photos, q, onQ, matches }`, left out when the photos aren't labelled) is a
 * `SearchBox`: the field itself on desktop, a magnifier on tablet, Search in the phone dock; it filters the grid
 * as you type. People (`onPeople`, left out when face search is off) opens the people panel: from the faces at the
 * end of the search field (the chosen people, else `searchFaces`, the key faces), or its own button when there's no word search.
 * Results open like a bucket (`view` is `search`), described by `search` ({ q, ids, mode }).
 * Download (`onDownload(initial?)`, left out when the photographer has turned downloads off) opens the download
 * pane, on `initial` when given. The search pop-over also offers Favourites, Hidden and Download when the words
 * name them (`shortcuts`).
 */
export default function NavBar({ navRef, collections, collection, onCollection, gallery, counts,  favCount, hiddenCount, sets = [], onDeleteSet, view, onView, selecting, onSelecting, find, onPeople, peopleOpen = false, search, searchFaces = [], onPeopleChange, onDownload, downloadOpen, canFavorite = true, canHide = true, account, onDockChange, dockOff = false }) {
  // Keep the active tab in view when it changes (the tab row scrolls sideways on small screens).
  const tabsRef = useRef(null)
  const bp = useBreakpoint()
  const isPhone = bp === 'mobile'
  const wide = bp === 'desktop'
  const [findOpen, setFindOpen] = useState(false) // the search pop-over (phones: sheet)
  // Actions the search can jump to ("fav", "hidden", "download"), only the ones the photographer allows. `rest` is
  // the search left once the action's words are out: Download opens on it, or on the whole gallery when it's empty.
  const shortcuts = [
    canFavorite && { id: 'favs', label: 'Favourites', icon: Heart, count: favCount, onSelect: () => onView('favs') },
    canHide && { id: 'hidden', label: 'Hidden photos', icon: EyeSlash, count: hiddenCount, onSelect: () => onView('hidden') },
    onDownload && { id: 'download', label: 'Download photos', icon: DownloadSimple, onSelect: (rest) => onDownload(rest.trim() || search?.ids?.length ? 'search' : 'all') },
  ].filter(Boolean)
  // Set names the search pop-over offers: the collections (jump to it in the grid), then the client's own sets.
  const places = [
    ...collections.map((c) => ({ id: `c:${c}`, label: c, onSelect: () => onCollection(c) })),
    ...sets.map((x) => ({ id: `set:${x.id}`, label: x.name, icon: Stack, onSelect: () => onView(`set:${x.id}`) })),
  ]
  // The selection bar takes the dock's place while selecting.
  const dockVisible = useDockVisible(navRef, isPhone) && !selecting && !dockOff
  // Tells the page when the dock shows, so the sample tour's bottom bar can step aside for it.
  useEffect(() => { onDockChange?.(dockVisible) }, [dockVisible, onDockChange])
  useEffect(() => {
    const row = tabsRef.current
    const btn = row?.querySelector('[aria-current="true"]')
    if (!row || !btn) return
    const r = row.getBoundingClientRect()
    const b = btn.getBoundingClientRect()
    const left = row.scrollLeft + (b.left - r.left) - (r.width - b.width) / 2
    row.scrollTo({ left, behavior: 'smooth' })
  }, [collection, view, isPhone])

  const showFavs = view === 'favs'
  const showHidden = view === 'hidden'
  const showSearch = view === 'search'
  const openSet = view.startsWith('set:') ? sets.find((x) => `set:${x.id}` === view) : null
  const people = search?.ids.length ?? 0
  const peopleLabel = people === 1 ? '1 person' : `${people} people${search?.mode === 'all' ? ' together' : ''}`
  const bucket = showSearch
    ? people > 0
      ? {
          // People in the search: a removable chip per face, then "Add faces" and (2+ faces) "Clear all".
          // The words aren't repeated here: they sit in the search field as chips.
          faces: search.ids,
          title: people > 1 ? MATCH.find((m) => m.id === search.mode)?.hint : peopleLabel,
        }
      // Words alone: just the way back. The words are chips in the search field; "‹ All photos" empties it.
      : { bare: true }
    : openSet
    // The set's name is the heading above the grid, so the nav keeps just the way back and Delete set.
    ? { bare: true, count: openSet.count, action: 'Delete set', confirm: `Delete the set “${openSet.name}”? The photos stay in the gallery.`, run: () => onDeleteSet(openSet.id) }
    : showFavs || showHidden
      // Just the way back: the heading above the grid already names the view and counts its photos.
      ? { bare: true }
      : null

  const tabs = bucket ? (
      <div className="flex min-w-0 items-center gap-2">
        <Button variant="ghost" size="lg" icon={CaretLeft} onClick={() => onView(view)} className="shrink-0">
          All photos
        </Button>
        {bucket.faces ? (
          <>
            <span className="h-4 w-px shrink-0 bg-border" />
            {/* One chip per face: the whole chip removes that person from the search. */}
            <div role="group" aria-label={`People: ${peopleLabel}`} title={bucket.title} className="no-scrollbar flex min-w-0 items-center gap-1.5 overflow-x-auto">
              {bucket.faces.map((id) => {
                const p = personById[id]
                if (!p) return null
                return (
                  <Chip
                    key={id}
                    size="sm"
                    icon={X}
                    iconPosition="right"
                    aria-pressed={undefined}
                    aria-label={`Remove ${p.label} from the search`}
                    onClick={() => onPeopleChange?.(search.ids.filter((x) => x !== id))}
                    className="pl-1"
                  >
                    <Avatar face={p} size="xs" />
                  </Chip>
                )
              })}
            </div>
            {onPeople && (isPhone ? (
              <IconButton variant="ghost" size="sm" icon={Plus} label="Add faces" onClick={onPeople} className="shrink-0" />
            ) : (
              <Button variant="ghost" size="md" icon={Plus} onClick={onPeople} className="shrink-0">
                Add faces
              </Button>
            ))}
            {bucket.faces.length > 1 && (
              <Button variant="ghost" size="md" onClick={() => onPeopleChange?.([])} className="shrink-0">
                Clear all
              </Button>
            )}
          </>
        ) : null}
        {bucket.action && bucket.count > 0 && (
          <Button variant="ghost" size="md" onClick={() => (!bucket.confirm || window.confirm(bucket.confirm)) && bucket.run()} className="shrink-0">
            {bucket.action}
          </Button>
        )}
      </div>
    ) : (
      <nav ref={tabsRef} aria-label="Collections" className="no-scrollbar flex h-full min-w-0 gap-6 overflow-x-auto">
        {collections.map((c) => (
          <Tab key={c} group="collection-underline" selected={collection === c && !bucket} aria-current={collection === c && !bucket} onClick={() => onCollection(c)}>
            {c}
          </Tab>
        ))}
        {sets.length > 0 && <span aria-hidden className="my-auto h-4 w-px shrink-0 bg-border" />}
        {sets.map((x) => (
          <Tab key={x.id} icon={Stack} title={`Open the set “${x.name}”`} onClick={() => onView(`set:${x.id}`)}>
            <span className="block max-w-[160px] truncate">{x.name}</span>
          </Tab>
        ))}
      </nav>
    )

  // Phone actions live in a floating dock at the bottom, in thumb reach. On tablet/desktop selection
  // starts from a photo's hover check, so only the dock has Select. A client's own set has no multi-select.
  const canSelect = !view?.startsWith('set:')
  const dock = isPhone && createPortal(
    <AnimatePresence>
      {dockVisible && (
        <motion.nav
          aria-label="Gallery actions"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 24 }}
          transition={{ duration: 0.3, ease }}
          className="fixed inset-x-3 bottom-[calc(12px+var(--bottom-cta-h,env(safe-area-inset-bottom)))] z-40 flex items-stretch gap-0.5 rounded-full border border-border bg-surface-1-95 p-1.5 shadow-[0_20px_50px_-15px_rgba(0,0,0,.3)] backdrop-blur-xl"
        >
          {(find || onPeople) && (
            <DockButton
              onClick={find ? () => setFindOpen(true) : onPeople}
              aria-haspopup="dialog"
              aria-expanded={find ? findOpen : peopleOpen}
              active={showSearch || findOpen || peopleOpen}
              icon={find ? <MagnifyingGlass size={24} weight={showSearch ? 'bold' : 'regular'} /> : <UserFocus size={24} weight={showSearch ? 'bold' : 'regular'} />}
              label={find ? 'Search' : 'People'}
            />
          )}
          {canFavorite && <DockButton
            onClick={() => onView('favs')}
            aria-pressed={showFavs}
            aria-label={`Favourites, ${favCount}`}
            active={showFavs}
            icon={<Heart size={24} weight={showFavs || favCount ? 'fill' : 'regular'} className={showFavs || favCount ? 'text-destructive' : undefined} />}
            count={favCount}
            label="Favourites"
          />}
          {canHide && <DockButton
            onClick={() => onView('hidden')}
            aria-pressed={showHidden}
            aria-label={`Hidden, ${hiddenCount}`}
            active={showHidden}
            icon={<EyeSlash size={24} weight={showHidden ? 'bold' : 'regular'} />}
            count={hiddenCount}
            label="Hidden"
          />}
          {canSelect && (
            <DockButton onClick={onSelecting} aria-pressed={selecting} icon={<CheckCircle size={24} />} label="Select" />
          )}
        </motion.nav>
      )}
    </AnimatePresence>,
    document.body
  )

  return (
    <div ref={navRef} className="sticky z-40 border-b border-border bg-surface-0" style={{ top: `var(${STICKY_TOP_VAR}, 0px)` }}>
      <div className="mx-auto flex h-16 max-w-[1800px] items-center gap-3 px-4 md:gap-6 md:px-8">
        <div className={cn('min-w-0', isPhone ? 'flex-1' : 'max-w-[40%] shrink-0 md:max-w-[240px]')}>
          <p className="truncate text-16-sb text-type-0">{gallery.client}</p>
          <Link
            to="/portfolio"
            className="block truncate text-12-r text-type-2 underline-offset-2 transition hover:text-type-0 hover:underline"
          >
            {gallery.photographer}
            <Tooltip title={`View ${gallery.photographer}’s portfolio`} />
          </Link>
        </div>

        {!isPhone && <span className="h-6 w-px shrink-0 bg-border" />}

        {!isPhone && <div className="flex h-full min-w-0 flex-1 items-center">{tabs}</div>}

        <div className="flex shrink-0 items-center gap-1">
          {!isPhone && (
            <>
              {find ? (
                // Desktop: the field itself. Tablet: a magnifier, so the tabs keep their room; the field opens in the pop-over.
                <SearchBox
                  {...find}
                  people={people}
                  faces={people ? search.ids : searchFaces}
                  shortcuts={shortcuts}
                  places={places}
                  onPeople={onPeople}
                  open={findOpen}
                  onOpenChange={setFindOpen}
                  className={cn('mr-1', wide && 'w-[240px] xl:w-[280px]')}
                  trigger={wide ? undefined : ({ open, toggle }) => (
                    <IconButton variant="ghost" size="lg" icon={MagnifyingGlass} label="Search photos" active={open || showSearch} aria-haspopup="dialog" aria-expanded={open} onClick={toggle} />
                  )}
                />
              ) : null}
              {onPeople && !find && (
                // Face search alone (no word search): its own button. With word search, it's the faces at the end
                // of the search field instead.
                <BarButton onClick={onPeople} aria-haspopup="dialog" aria-expanded={peopleOpen} active={peopleOpen || showSearch} icon={UserFocus} label="Find people" />
              )}
              {canHide && (
                <BarButton
                  onClick={() => onView('hidden')}
                  aria-pressed={showHidden}
                  aria-label={showHidden ? 'Show all photos' : 'Show hidden photos'}
                  title={showHidden ? 'Show all photos' : 'Show hidden photos'}
                  active={showHidden}
                  icon={<EyeSlash weight={showHidden ? 'bold' : 'regular'} />}
                  label="Hidden"
                  count={hiddenCount}
                />
              )}
              {canFavorite && (
                <BarButton
                  onClick={() => onView('favs')}
                  aria-pressed={showFavs}
                  aria-label={showFavs ? 'Show all photos' : 'Show favourites'}
                  title={showFavs ? 'Show all photos' : 'Show favourites'}
                  active={showFavs}
                  icon={<Heart weight={showFavs || favCount ? 'fill' : 'regular'} className={showFavs || favCount ? 'text-destructive' : undefined} />}
                  label="Favourites"
                  count={favCount}
                />
              )}
            </>
          )}
          {onDownload && (
            // On phones it sits beside Shop (the dock is full).
            <BarButton
              onClick={() => onDownload()}
              aria-haspopup="dialog"
              aria-expanded={downloadOpen}
              aria-label="Download photos"
              title="Download photos"
              active={downloadOpen}
              icon={DownloadSimple}
              label="Download"
            />
          )}
          {account && <AccountMenu account={account} />}
          {/* A 40px icon circle at every width. */}
          <Button
            as={Link}
            to="/store"
            size="xl"
            icon={Handbag}
            aria-label="Shop prints"
            title="Shop prints"
            className="ml-1 w-10 px-0"
          />
        </div>
      </div>

      {/* Phone: collections get their own row under the bar. */}
      {isPhone && (
        <div className="flex h-11 items-center border-t border-border px-4">
          <div className="flex h-full min-w-0 flex-1 items-center">{tabs}</div>
        </div>
      )}
      {dock}
      {/* Phones: the search sheet, opened from the dock. */}
      {isPhone && find && (
        <SearchBox {...find} people={people} faces={people ? search.ids : searchFaces} shortcuts={shortcuts} places={places} onPeople={onPeople} open={findOpen} onOpenChange={setFindOpen} trigger={() => null} />
      )}
    </div>
  )
}
