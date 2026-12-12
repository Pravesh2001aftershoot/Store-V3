import { useCallback, useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { DownloadSimple, EyeSlash, Heart, ShareNetwork, StackPlus, X } from '@phosphor-icons/react'
import { cn } from '../../lib/utils'
import { MAX_SETS } from '../lib/actions'
import { useBreakpoint } from '../lib/hooks'
import { BottomSheet, Button, IconButton, Menu } from '../../components/ui'

const ease = [0.22, 1, 0.36, 1]

/** The new set's name field + buttons. Enter creates it; an empty name falls back to the default. */
function NameForm({ defaultName, count, onCreate, onCancel, sheet }) {
  const [name, setName] = useState(defaultName)
  const input = useRef(null)
  useEffect(() => { input.current?.select() }, [])
  const submit = (e) => {
    e.preventDefault()
    onCreate(name.trim() || defaultName)
  }
  return (
    <form onSubmit={submit}>
      {!sheet && <p className="text-14-sb text-type-0">New set</p>}
      <p className={cn('text-type-2', sheet ? 'text-14-r' : 'mt-0.5 text-12-r')}>
        {count} photo{count === 1 ? '' : 's'} · you can keep up to {MAX_SETS} sets
      </p>
      <input
        ref={input}
        value={name}
        onChange={(e) => setName(e.target.value)}
        maxLength={40}
        aria-label="Set name"
        placeholder={defaultName}
        enterKeyHint="done"
        // 16px on phones so iOS doesn't zoom the page when the field takes focus.
        className={cn(
          'mt-3 w-full rounded-lg border border-input bg-surface-1 px-3 text-type-0 outline-none transition focus:border-type-0',
          sheet ? 'h-12 text-16-r' : 'h-10 text-14-r'
        )}
      />
      <div className={cn('flex gap-2', sheet ? 'mt-4 flex-col' : 'mt-3 justify-end')}>
        {/* The sheet closes from its X, the backdrop or a drag down, so it only needs the primary action. */}
        {!sheet && <Button type="button" variant="ghost" size="md" onClick={onCancel}>Cancel</Button>}
        <Button type="submit" size={sheet ? '2xl' : 'md'} className={sheet ? 'w-full' : undefined}>Create set</Button>
      </div>
    </form>
  )
}

/** Desktop / tablet: the name form floats just above the tray, at its right edge (under "Add to"). */
function NamePanel(props) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 8, scale: 0.98 }}
      transition={{ duration: 0.2, ease }}
      className="pointer-events-auto mb-2 w-full max-w-[360px] self-end rounded-2xl border border-border bg-surface-1 p-4 shadow-[0_20px_50px_-20px_rgba(0,0,0,.35)]"
    >
      <NameForm {...props} />
    </motion.div>
  )
}

/**
 * The tray's film strip: every selected photo as a thumbnail, in gallery order, each with a ✕ to drop it.
 * Scrolls sideways; a newly picked photo scrolls into view.
 */
function Strip({ photos, onDeselect }) {
  const rail = useRef(null)
  const prev = useRef(new Set(photos.map((p) => p.id)))

  useEffect(() => {
    const added = photos.find((p) => !prev.current.has(p.id))
    prev.current = new Set(photos.map((p) => p.id))
    const el = added && rail.current?.querySelector(`[data-id="${CSS.escape(String(added.id))}"]`)
    if (!el) return
    const r = rail.current
    const left = el.offsetLeft - r.offsetLeft
    if (left < r.scrollLeft || left + el.offsetWidth > r.scrollLeft + r.clientWidth) {
      r.scrollTo({ left: left - (r.clientWidth - el.offsetWidth) / 2, behavior: 'smooth' })
    }
  }, [photos])

  if (!photos.length) {
    return (
      <div className="grid h-24 place-items-center rounded-lg border border-dashed border-input px-4 text-center text-13-r text-type-2 sm:h-20">
        Tap photos to add them here
      </div>
    )
  }

  return (
    <div ref={rail} aria-label="Selected photos" role="list" className="no-scrollbar -mx-1 overflow-x-auto px-1 py-1">
      <div className="flex w-max gap-2">
        <AnimatePresence initial={false}>
          {photos.map((p) => (
            <motion.div
              key={p.id}
              data-id={p.id}
              role="listitem"
              layout
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.2, ease }}
              className="group relative shrink-0 overflow-hidden bg-surface-2"
            >
              <img
                src={p.thumb || p.src}
                alt={p.name ?? ''}
                loading="lazy"
                draggable={false}
                className="block h-24 w-auto max-w-none select-none object-cover sm:h-20"
              />
              <IconButton
                variant="photo"
                size="sm"
                onClick={() => onDeselect(p.id)}
                aria-label={`Remove ${p.name ?? 'photo'} from the selection`}
                title="Remove from selection"
                className="absolute right-1 top-1 opacity-0 transition group-hover:opacity-100 focus-visible:opacity-100 [@media(hover:none)]:opacity-100"
              >
                <X size={16} />
              </IconButton>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  )
}

/**
 * Bottom tray shown while multi-selecting photos: the count, Select all / Clear selection, the bulk actions
 * (Hide, Download, Share, and Add to → Favourites / New set) and a film strip of every selected photo.
 * Esc closes the naming panel or the Add to menu if open, otherwise leaves selection; ⌘/Ctrl+A selects everything in view.
 */
export default function SelectionBar({ open, photos = [], total, allFavorite, setCount, onSelectAll, onSelectNone, onDeselect, onShare, onFavorite, onHide, onDownload, onCreateSet, onSetLimit, onExit }) {
  const [naming, setNaming] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const count = photos.length
  const none = count === 0
  const atLimit = setCount >= MAX_SETS
  const isPhone = useBreakpoint() === 'mobile'
  const closeNaming = useCallback(() => setNaming(false), [])
  const nameProps = {
    defaultName: `Set ${setCount + 1}`,
    count,
    onCancel: closeNaming,
    onCreate: (name) => { setNaming(false); onCreateSet(name) },
  }

  useEffect(() => { if (!open || none) setNaming(false) }, [open, none])

  useEffect(() => {
    if (!open) return
    const onKey = (e) => {
      if (e.key === 'Escape') {
        if (menuOpen) return // the menu closes itself
        e.preventDefault()
        naming ? setNaming(false) : onExit()
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'a' && !naming && !/INPUT|TEXTAREA/.test(e.target.tagName)) {
        e.preventDefault()
        onSelectAll()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open, naming, menuOpen, onExit, onSelectAll])

  const newSet = () => (atLimit ? onSetLimit() : setNaming(true))
  const unfav = allFavorite && !none

  const addTo = [
    onFavorite && {
      id: 'favourites',
      icon: Heart,
      label: unfav ? 'Remove from favourites' : 'Favourites',
      active: unfav,
      onSelect: onFavorite,
    },
    {
      id: 'set',
      icon: StackPlus,
      label: 'New set',
      hint: atLimit ? `You already have ${MAX_SETS} sets` : `${setCount} of ${MAX_SETS} sets`,
      title: atLimit ? `You already have ${MAX_SETS} sets — delete one to make another` : 'Create a new set from the selection',
      onSelect: newSet,
    },
  ].filter(Boolean)

  const fileIcons = (
    <>
      {onHide && (
        <>
          <IconButton variant="ghost" size="lg" onClick={onHide} disabled={none} aria-label="Hide" title="Hide the selected photos">
            <EyeSlash size={20} />
          </IconButton>
          <span aria-hidden className="mx-1 h-6 w-px shrink-0 bg-border" />
        </>
      )}
      {onDownload && (
        <IconButton variant="ghost" size="lg" onClick={onDownload} disabled={none} aria-label="Download" title="Download">
          <DownloadSimple size={20} />
        </IconButton>
      )}
      {onShare && (
        <IconButton variant="ghost" size="lg" onClick={onShare} disabled={none} aria-label="Share" title="Share">
          <ShareNetwork size={20} />
        </IconButton>
      )}
    </>
  )

  const close = (
    <IconButton variant="ghost" size="lg" onClick={onExit} aria-label="Cancel selection" title="Cancel (Esc)">
      <X size={20} />
    </IconButton>
  )

  return (
    <>
    {isPhone && (
      <BottomSheet open={open && naming} onClose={closeNaming} title="New set">
        <NameForm {...nameProps} sheet />
      </BottomSheet>
    )}
    {/* Phones: the actions take over the top bar (over the nav's 64px name row); the tray below only holds the photos. */}
    <AnimatePresence>
      {open && isPhone && (
        <motion.div
          role="toolbar"
          aria-label="Selection actions"
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.3, ease }}
          className="fixed inset-x-0 top-0 z-50 flex h-[calc(64px+env(safe-area-inset-top))] items-center gap-2 border-b border-border bg-surface-0 px-4 pt-[env(safe-area-inset-top)]"
        >
          <div className="-ml-2 flex min-w-0 flex-1 items-center gap-1">
            {close}
            <Button variant="outline" size="xl" onClick={newSet} disabled={none} title={addTo.at(-1).title}>New set</Button>
          </div>
          <div className="-mr-2 flex shrink-0 items-center">
            {onFavorite && (
              <IconButton variant="ghost" size="lg" onClick={onFavorite} disabled={none} aria-label={unfav ? 'Remove from favourites' : 'Add to favourites'} aria-pressed={unfav} title={unfav ? 'Remove from favourites' : 'Add to favourites'}>
                <Heart size={20} weight={unfav ? 'fill' : 'regular'} className={unfav ? 'text-destructive' : undefined} />
              </IconButton>
            )}
            {fileIcons}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 24 }}
          transition={{ duration: 0.3, ease }}
          className="pointer-events-none fixed inset-x-0 bottom-[calc(12px+env(safe-area-inset-bottom))] z-50 flex justify-center px-3 sm:bottom-[calc(16px+env(safe-area-inset-bottom))] sm:px-4"
        >
          <div className="flex w-full max-w-[1040px] flex-col">
            {/* Phones get the name form as a bottom sheet instead. */}
            <AnimatePresence>{naming && !isPhone && <NamePanel {...nameProps} />}</AnimatePresence>

            <section
              role={isPhone ? 'region' : 'toolbar'}
              aria-label="Selected photos"
              className="pointer-events-auto rounded-2xl border border-border bg-surface-1 p-3 text-type-0 shadow-[0_20px_50px_-15px_rgba(0,0,0,.3)] sm:px-5 sm:pb-4 sm:pt-3"
            >
              <div className="flex items-center gap-2">
                <div className={cn('flex min-w-0 flex-1 items-center gap-1 sm:gap-2', isPhone && 'justify-between')}>
                  <span aria-live="polite" className="whitespace-nowrap pl-1 text-16-m tabular-nums sm:pl-0">
                    {count} selected
                  </span>
                  {isPhone ? (
                    // One link on phones: Clear selection, or Select all once nothing is picked.
                    none
                      ? <Button variant="link" size="md" onClick={onSelectAll}>Select all {total}</Button>
                      : <Button variant="link" size="md" onClick={onSelectNone}>Clear selection</Button>
                  ) : (
                    <>
                      {count < total && <Button variant="link" size="md" onClick={onSelectAll}>Select all {total}</Button>}
                      {!none && <Button variant="link" size="md" onClick={onSelectNone}>Clear selection</Button>}
                    </>
                  )}
                </div>
                {!isPhone && (
                  <>
                    <div className="flex shrink-0 items-center">
                      {fileIcons}
                      <Menu label="Add to" title="Add to" items={addTo} side="top" align="end" disabled={none} onOpenChange={setMenuOpen} className="ml-1 shrink-0" />
                    </div>
                    <span aria-hidden className="mx-1 h-6 w-px shrink-0 bg-border" />
                    {close}
                  </>
                )}
              </div>

              <div className="mt-2">
                <Strip photos={photos} onDeselect={onDeselect} />
              </div>
            </section>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
    </>
  )
}
