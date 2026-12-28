import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { CaretLeft, CheckCircle, DownloadSimple, EyeSlash, Handbag, Heart, MagnifyingGlass, PencilSimple, SignOut, Stack, UserCircle } from '@phosphor-icons/react'
import { cn } from '../../lib/utils'
import { useBreakpoint } from '../lib/hooks'
import { FaceStack, MATCH } from './FacePane'
import { SearchPill } from './SearchPill'
import { STICKY_TOP_VAR, stickyTop } from './SampleBanner'
import { Avatar, Button, CountBadge, IconButton, Menu, Tab, Tooltip } from '../../components/ui'
import { roleLabel } from '../../photographer-dashboard/gallery/access'

const ease = [0.22, 1, 0.36, 1]

/**
 * A top-bar action: an icon and its label on desktop; the icon alone on tablet and phone (an `IconButton`),
 * unless it has a `count`, which stays beside the icon. `active` holds its pressed look (toggle on, panel open).
 */
function BarButton({ wide, icon, label, count, title, active, ...props }) {
  if (!wide && count == null) {
    return <IconButton variant="ghost" size="lg" icon={icon} label={props['aria-label'] ?? label} title={title} active={active} {...props} />
  }
  const text = [wide && label, count].filter((x) => x != null && x !== false).join(' ')
  return (
    <Button variant="ghost" size="xl" icon={icon} title={title} active={active} {...props}>
      {text}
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
 * Search (`onSearch`, left out when the gallery has neither labelled photos nor key faces) opens the search
 * pane: the Search gallery pill on tablet / desktop (with `searchFaces`, the key faces, at its end), Search in
 * the phone dock. Its results open like a bucket too (`view` is `search`), described by `search` ({ q, ids, mode }).
 * Download (`onDownload`, left out when the photographer has turned downloads off) opens the download pane.
 */
export default function NavBar({ navRef, collections, collection, onCollection, gallery, counts,  favCount, hiddenCount, sets = [], onDeleteSet, view, onView, onClearFavs, onUnhideAll, selecting, onSelecting, onSearch, searchOpen, search, searchFaces = [], searchCount, onClearSearch, onDownload, downloadOpen, canFavorite = true, canHide = true, account, onDockChange, dockOff = false }) {
  // Keep the active tab in view when it changes (the tab row scrolls sideways on small screens).
  const tabsRef = useRef(null)
  const bp = useBreakpoint()
  const isPhone = bp === 'mobile'
  const wide = bp === 'desktop'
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
    ? {
        // "“flowers” · 2 people", "“flowers”" or "2 people together".
        label: [search.q && `“${search.q}”`, people > 0 && peopleLabel].filter(Boolean).join(' · '),
        title: people > 1 ? MATCH.find((m) => m.id === search.mode)?.hint : undefined,
        icon: people ? <FaceStack ids={search.ids} /> : <MagnifyingGlass size={16} aria-hidden className="shrink-0 text-type-2" />,
        // Faces say who it is, so phones drop the words for room; a search alone keeps its words.
        compact: people > 0 && !search.q,
        count: searchCount,
        edit: onSearch,
        editLabel: 'Change search',
        action: 'Clear',
        run: onClearSearch,
      }
    : openSet
    ? { label: openSet.name, count: openSet.count, action: 'Delete set', confirm: `Delete the set “${openSet.name}”? The photos stay in the gallery.`, run: () => onDeleteSet(openSet.id) }
    : showFavs
    ? { label: 'Favourites', count: favCount, action: 'Clear all', confirm: `Remove all ${favCount} favourites?`, run: onClearFavs }
    : showHidden
      ? { label: 'Hidden', count: hiddenCount, action: 'Unhide all', confirm: `Show all ${hiddenCount} hidden photos in the gallery again?`, run: onUnhideAll }
      : null

  const tabs = bucket ? (
      <div className="flex min-w-0 items-center gap-2">
        <Button variant="ghost" size="lg" icon={CaretLeft} onClick={() => onView(view)} className="shrink-0">
          All photos
        </Button>
        <span className="h-4 w-px bg-border" />
        {bucket.icon}
        <p className={cn('flex min-w-0 items-baseline gap-1 text-14-m text-type-0', bucket.compact && 'max-sm:shrink-0')} title={bucket.title ?? bucket.label}>
          {/* With faces to show who it is, phones drop the words for room: avatars + count. The count never truncates. */}
          <span className={cn('min-w-0 truncate', bucket.compact && 'hidden sm:inline')}>{bucket.label}</span>
          <span className="shrink-0 tabular-nums text-type-3">{bucket.count}</span>
        </p>
        {bucket.edit && (isPhone ? (
          <IconButton variant="ghost" size="sm" icon={PencilSimple} label={bucket.editLabel} onClick={bucket.edit} className="shrink-0" />
        ) : (
          <Button variant="ghost" size="md" icon={PencilSimple} title={bucket.editLabel} aria-label={bucket.editLabel} onClick={bucket.edit} className="shrink-0">
            Change
          </Button>
        ))}
        {bucket.count > 0 && (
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
          <Tab key={x.id} icon={Stack} count={x.count} title={`Open the set “${x.name}”`} onClick={() => onView(`set:${x.id}`)}>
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
          {onSearch && (
            <DockButton
              onClick={onSearch}
              aria-haspopup="dialog"
              aria-expanded={searchOpen}
              active={showSearch || searchOpen}
              icon={<MagnifyingGlass size={24} weight={showSearch ? 'bold' : 'regular'} />}
              label="Search"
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
              {onSearch && (
                // Desktop: the full pill. Tablet: magnifier and faces only, so the tabs keep their room.
                <SearchPill
                  onClick={onSearch}
                  active={searchOpen}
                  query={showSearch ? search.q : undefined}
                  faces={searchFaces}
                  compact={!wide}
                  className={cn('mr-1', wide && 'w-[240px] xl:w-[280px]')}
                />
              )}
              {canHide && (
                <BarButton
                  wide={wide}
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
                  wide={wide}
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
            // Phone: an icon button beside Shop (the dock is full). Tablet: icon only. Desktop: labelled.
            <BarButton
              wide={wide}
              onClick={onDownload}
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
          {/* Tablet: icon only, so the top bar keeps room for the name and tabs. Phone + desktop: labelled. */}
          <Button
            as={Link}
            to="/store"
            size="xl"
            icon={Handbag}
            aria-label="Shop prints"
            title="Shop prints"
            className={cn('ml-1', bp === 'tablet' && 'w-10 px-0')}
          >
            {bp === 'tablet' ? null : isPhone ? 'Shop' : 'Shop prints'}
          </Button>
        </div>
      </div>

      {/* Phone: collections get their own row under the bar. */}
      {isPhone && (
        <div className="flex h-11 items-center border-t border-border px-4">
          <div className="flex h-full min-w-0 flex-1 items-center">{tabs}</div>
        </div>
      )}
      {dock}
    </div>
  )
}
