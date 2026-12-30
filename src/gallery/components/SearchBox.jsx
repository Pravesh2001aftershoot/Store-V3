import { useEffect, useMemo, useRef } from 'react'
import { Link } from 'react-router-dom'
import { ClockCounterClockwise, MagnifyingGlass, Storefront, UserFocus, X } from '@phosphor-icons/react'
import { Button, Chip, Eyebrow, Field, IconButton, Popover, Badge } from '../../components/ui'
import { galleryTags, isShortcutWord, joinQuery, matchProducts, matchShortcuts, normalise, parseQuery, queryText, splitQuery, suggestions, toggleTag, withoutShortcut } from '../lib/search'
import { FaceStack } from './FacePane'

/** "Try “flowers”, “dance” or “cake”" from what this gallery has; with fewer than two, the any-language example. */
function usePlaceholder(photos) {
  return useMemo(() => {
    const words = suggestions(photos, 3).map((s) => `“${s.query}”`)
    return words.length < 2 ? 'Try “flowers”, “novia” or “花嫁”' : `Try ${words.slice(0, -1).join(', ')} or ${words.at(-1)}`
  }, [photos])
}

/** A group of rows under a heading: "Go to" (actions) or "In the store" (products). */
function RowGroup({ title, children }) {
  return (
    <div>
      <Eyebrow as="h3" tone="subtle" className="mb-1">{title}</Eyebrow>
      <div className="-mx-2">{children}</div>
    </div>
  )
}

/** A group of chips under a heading (Recent, Suggested, Sets); `aside` sits at the heading's right (Clear). */
function ChipGroup({ title, aside, children }) {
  return (
    <div>
      <div className="mb-2.5 flex min-h-5 items-center justify-between gap-3">
        <Eyebrow as="h3" tone="subtle">{title}</Eyebrow>
        {aside}
      </div>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  )
}

const SUGGESTED = 2 // tags shown before anything is typed: a light start, not the whole list
const PLACES_MAX = 6 // set names shown before anything is typed

/** Sets whose names hold a typed word (3+ letters, or the whole word), in their own order. */
function matchPlaces(places, q) {
  const words = normalise(queryText(q)).split(/\s+/).filter(Boolean)
  return places.filter((p) => {
    const name = normalise(p.label)
    return words.some((w) => (w.length >= 3 ? name.includes(w) : name.split(' ').includes(w)))
  })
}

/** What the words were understood as, and how many photos that is. Shown once something is typed. */
function SearchStatus({ q, matches, people, shortcuts }) {
  const { concepts, unknown: words } = parseQuery(q)
  // Words that named an action or a product aren't "skipped": they have their own rows.
  const unknown = words.filter((w) => !isShortcutWord(w))
  if (!concepts.length) {
    if (shortcuts) return null
    return <p className="text-12-r text-type-2">No photos match “{queryText(q)}”. Try a simpler word, like “flowers” or “dance”, in any language.</p>
  }
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <span className="mr-1 text-12-r text-type-3">Looking for</span>
      {concepts.map((c) => (
        <Badge key={c.id} tone="muted" size="md">{c.label}</Badge>
      ))}
      <span className="ml-auto text-12-r tabular-nums text-type-2">
        {matches === 0 ? (people ? 'None with these people' : 'No photos') : `${matches} photo${matches === 1 ? '' : 's'}`}
      </span>
      {unknown.length > 0 && <p className="w-full pt-1 text-12-r text-type-3">Skipped {unknown.map((w) => `“${w}”`).join(', ')}.</p>}
    </div>
  )
}

/**
 * The gallery's search: a search field and, while it's in use, a pop-over of the things this gallery has as tags
 * ("Flowers", "Dancing & party", "Cake", …, each in 3+ photos). Typing or tapping a tag changes `q` at once, so
 * the grid behind filters as you go; a selected tag is one the words already ask for, and tapping it takes those
 * words out. Keywords sit in the field as chips (see `splitQuery`): a tapped tag adds one, and the typed words
 * become one on Enter, a comma, or when the pop-over closes. A chip's ✕ takes it out; Backspace in an empty
 * field takes the last one. Enter (or "Show N photos" in the phone sheet) closes it and keeps the result.
 *
 * Built on the Foundations `Popover`: a pop-over under the trigger on tablet and desktop, a `BottomSheet` on phones.
 * - No `trigger` (desktop): the field is the trigger and the pop-over opens when it takes focus.
 * - `trigger({ open, toggle })` (tablet: an `IconButton`; phones: `() => null`, opened from the dock with `open`):
 *   the field sits at the top of the pop-over or sheet instead, focused as it opens.
 * `open` / `onOpenChange` hold it from outside (the nav). `matches` is the number of photos the search finds,
 * `people` the number of people chosen. `shortcuts` (`[{ id: 'favs' | 'hidden' | 'download', label, icon, count,
 * onSelect }]`, only the actions the photographer allows) adds a "Go to" row for each the words name ("fav",
 * "hidden", "download"); tapping one closes this, takes those words out of the search and calls
 * `onSelect(restOfQ)`. Product words ("canvas", "album") add "In the store" rows that open the product page.
 * `recent` (the visitor's last searches here, newest first) shows as Recent chips while the field is empty;
 * `onRecent(text)` is called when the pop-over closes on words that found photos, `onClearRecent` empties the list.
 * Tags start light: the first two of the gallery's things (Suggested), plus any the words already ask for.
 * `places` (`[{ id, label, icon?, onSelect }]`: the collections, then the client's sets with `Stack`) shows as Sets chips (the
 * first six while empty, the ones whose names hold a typed word once typing); tapping one empties the search,
 * closes this and opens it.
 * `onPeople` (face search on) puts "Find people" at the end of the field: `faces` (the chosen people, else the
 * key faces) as a stack of avatars, lit while `people` > 0; it closes this and opens the people panel. className is for layout only (on the trigger's wrapper).
 */
export function SearchBox({ photos, q, onQ, matches, people = 0, faces = [], shortcuts = [], recent = [], onRecent, onClearRecent, places = [], onPeople, open, onOpenChange, trigger, width = 440, className }) {
  const input = useRef(null)
  const placeholder = usePlaceholder(photos)
  const tags = useMemo(() => galleryTags(photos), [photos])
  const chosen = new Set(parseQuery(q).concepts.map((c) => c.id))
  const typed = q.trim().length > 0
  const { chips, draft } = splitQuery(q)
  const named = new Set(matchShortcuts(q, shortcuts.map((s) => s.id)))
  const actions = typed ? shortcuts.filter((s) => named.has(s.id)) : []
  const shop = useMemo(() => (typed ? matchProducts(q) : []), [q, typed])
  const suggested = tags.filter((t, i) => i < SUGGESTED || chosen.has(t.id))
  const shownPlaces = typed ? matchPlaces(places, q) : places.slice(0, PLACES_MAX)

  // The pop-over opened from outside (the dock): put the cursor in the field.
  useEffect(() => { if (open) input.current?.focus({ preventScroll: true }) }, [open])
  // The pop-over closed with words still being typed: they become a chip.
  // Words that found photos are kept as a recent search.
  const latest = useRef(q)
  latest.current = q
  const found = useRef(matches)
  found.current = matches
  useEffect(() => {
    if (open) return
    const { chips: c, draft: d } = splitQuery(latest.current)
    if (d.trim()) onQ(joinQuery([...c, d.trim()]))
    const text = queryText(latest.current)
    if (text && found.current > 0) onRecent?.(text)
  }, [open]) // eslint-disable-line react-hooks/exhaustive-deps

  const focus = () => input.current?.focus({ preventScroll: true })
  const chipNodes = chips.map((c, i) => (
    <Chip
      key={`${i}-${c}`}
      size="sm"
      selected
      icon={X}
      iconPosition="right"
      aria-pressed={undefined}
      aria-label={`Remove “${c}” from the search`}
      onClick={(e) => { e.preventDefault(); onQ(joinQuery(chips.filter((_, j) => j !== i), draft)); focus() }}
      className="max-w-[160px]"
    >
      <span className="truncate">{c}</span>
    </Chip>
  ))

  // Face search's entry, at the end of the field: the faces (the chosen people, else the key faces), or a
  // UserFocus icon when there are none. It closes this and opens the people panel.
  const people_ = (close) => faces.length > 0 ? (
    <Button variant="ghost" size="md" active={people > 0} aria-label="Find people" title="Find people" aria-haspopup="dialog" onMouseDown={(e) => e.preventDefault()} onClick={() => { close(); onPeople() }} className="px-1">
      <FaceStack ids={faces} size="xs" />
    </Button>
  ) : (
    <IconButton variant="ghost" size="sm" icon={UserFocus} label="Find people" active={people > 0} aria-haspopup="dialog" onMouseDown={(e) => e.preventDefault()} onClick={() => { close(); onPeople() }} />
  )

  const field = ({ close, ...props }) => (
    <Field
      ref={input}
      type="search"
      enterKeyHint="search"
      corner="pill"
      variant="muted"
      icon={MagnifyingGlass}
      aria-label="Search photos"
      placeholder={chips.length ? undefined : placeholder}
      chips={chipNodes}
      value={draft}
      // A comma in the typed words ends a keyword: joined back, the part before it reads as a chip.
      onChange={(e) => { onQ(joinQuery(chips, e.target.value)); onOpenChange(true) }}
      trailing={typed || onPeople ? (
        <span className="flex items-center gap-0.5">
          {typed && <IconButton variant="ghost" size="sm" icon={X} label="Clear search" onClick={() => { onQ(''); focus() }} />}
          {onPeople && people_(close)}
        </span>
      ) : undefined}
      onKeyDown={(e) => {
        if (e.key === 'Enter') { e.preventDefault(); if (draft.trim()) onQ(joinQuery([...chips, draft.trim()])); close(); input.current?.blur() }
        if (e.key === 'Escape') input.current?.blur()
        if (e.key === 'Backspace' && !draft && chips.length) { e.preventDefault(); onQ(joinQuery(chips.slice(0, -1))) }
      }}
      autoComplete="off"
      {...props}
    />
  )
  const close = () => onOpenChange(false)

  return (
    <Popover
      label="Search"
      open={open}
      onOpenChange={onOpenChange}
      padded
      width={width}
      align="end"
      className={className}
      trigger={(t) => (trigger ? trigger(t) : field({ close, size: 'lg', className: 'w-full', onFocus: () => onOpenChange(true), 'aria-expanded': t.open, 'aria-controls': t.id }))}
    >
      {({ close: shut, sheet }) => (
        <div className="space-y-4">
          {trigger && field({ close: shut, size: 'xl', autoFocus: true })}
          {typed && (parseQuery(q).concepts.length > 0 || actions.length + shop.length === 0) && (
            <div aria-live="polite">
              <SearchStatus q={q} matches={matches} people={people} shortcuts={actions.length + shop.length > 0} />
            </div>
          )}
          {actions.length > 0 && (
            <RowGroup title="Go to">
              {actions.map((a) => (
                <Button key={a.id} variant="ghost" size="lg" icon={a.icon} onClick={() => { const rest = withoutShortcut(q, a.id); shut(); onQ(rest); a.onSelect(rest) }} className="w-full justify-start">
                  {a.label}
                  {a.count != null && <span className="ml-2 tabular-nums text-type-3">{a.count}</span>}
                </Button>
              ))}
            </RowGroup>
          )}
          {shop.length > 0 && (
            <RowGroup title="In the store">
              {shop.map((p) => (
                <Button key={p.id} as={Link} to={`/product/${p.id}`} variant="ghost" size="lg" icon={Storefront} onClick={shut} className="w-full justify-start">
                  {p.name}
                  {p.category && <span className="ml-2 text-type-3">{p.category}</span>}
                </Button>
              ))}
            </RowGroup>
          )}
          {!typed && recent.length > 0 && (
            <ChipGroup title="Recent" aside={onClearRecent && <Button variant="link" size="sm" onClick={onClearRecent}>Clear</Button>}>
              {recent.map((r) => (
                <Chip key={r} size="md" icon={ClockCounterClockwise} onClick={() => { onQ(joinQuery(r.split(',').map((w) => w.trim()).filter(Boolean))); if (!sheet) focus() }} className="max-w-full">
                  <span className="truncate">{r}</span>
                </Chip>
              ))}
            </ChipGroup>
          )}
          {suggested.length > 0 && (
            <ChipGroup title="Suggested">
              {suggested.map((t) => (
                <Chip key={t.id} size="md" selected={chosen.has(t.id)} onClick={() => { onQ(toggleTag(q, t.id)); if (!sheet) focus() }}>
                  {t.label}
                </Chip>
              ))}
            </ChipGroup>
          )}
          {shownPlaces.length > 0 && (
            <ChipGroup title="Sets">
              {shownPlaces.map((p) => (
                <Chip key={p.id} size="md" icon={p.icon} onClick={() => { shut(); onQ(''); p.onSelect() }} className="max-w-full">
                  <span className="truncate">{p.label}</span>
                </Chip>
              ))}
            </ChipGroup>
          )}
          {sheet && (
            <Button size="xl" className="w-full" onClick={shut}>
              {!typed ? 'Done' : matches ? `Show ${matches} photo${matches === 1 ? '' : 's'}` : 'Close'}
            </Button>
          )}
        </div>
      )}
    </Popover>
  )
}

export default SearchBox
