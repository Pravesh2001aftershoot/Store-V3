import { useEffect, useMemo, useRef } from 'react'
import { MagnifyingGlass, X } from '@phosphor-icons/react'
import { Button, Chip, Eyebrow, Field, IconButton, Popover, Tag } from '../../components/ui'
import { galleryTags, joinQuery, parseQuery, queryText, splitQuery, suggestions, toggleTag } from '../lib/search'
import { FaceStack } from './FacePane'

/** "Try “flowers”, “dance” or “cake”" from what this gallery has; with fewer than two, the any-language example. */
function usePlaceholder(photos) {
  return useMemo(() => {
    const words = suggestions(photos, 3).map((s) => `“${s.query}”`)
    return words.length < 2 ? 'Try “flowers”, “novia” or “花嫁”' : `Try ${words.slice(0, -1).join(', ')} or ${words.at(-1)}`
  }, [photos])
}

/** What the words were understood as, and how many photos that is. Shown once something is typed. */
function SearchStatus({ q, matches, people }) {
  const { concepts, unknown } = parseQuery(q)
  if (!concepts.length) {
    return <p className="text-12-r text-type-2">No photos match “{queryText(q)}”. Try a simpler word, like “flowers” or “dance”, in any language.</p>
  }
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <span className="mr-1 text-12-r text-type-3">Looking for</span>
      {concepts.map((c) => (
        <Tag key={c.id} tone="muted" size="md">{c.label}</Tag>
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
 * `people` the number of people chosen. `onPeople` (face search on) adds "Find people" with `faces` at the end,
 * which closes this and opens the people panel. className is for layout only (on the trigger's wrapper).
 */
export function SearchBox({ photos, q, onQ, matches, people = 0, faces = [], onPeople, open, onOpenChange, trigger, width = 440, className }) {
  const input = useRef(null)
  const placeholder = usePlaceholder(photos)
  const tags = useMemo(() => galleryTags(photos), [photos])
  const chosen = new Set(parseQuery(q).concepts.map((c) => c.id))
  const typed = q.trim().length > 0
  const { chips, draft } = splitQuery(q)

  // The pop-over opened from outside (the dock): put the cursor in the field.
  useEffect(() => { if (open) input.current?.focus({ preventScroll: true }) }, [open])
  // The pop-over closed with words still being typed: they become a chip.
  const latest = useRef(q)
  latest.current = q
  useEffect(() => {
    if (open) return
    const { chips: c, draft: d } = splitQuery(latest.current)
    if (d.trim()) onQ(joinQuery([...c, d.trim()]))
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
      trailing={typed ? <IconButton variant="ghost" size="sm" icon={X} label="Clear search" onClick={() => { onQ(''); focus() }} /> : undefined}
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
          {typed && (
            <div aria-live="polite">
              <SearchStatus q={q} matches={matches} people={people} />
            </div>
          )}
          {tags.length > 0 && (
            <div>
              <Eyebrow as="h3" tone="subtle" className="mb-2.5">In these photos</Eyebrow>
              <div className="flex flex-wrap gap-2">
                {tags.map((t) => (
                  <Chip key={t.id} size="md" selected={chosen.has(t.id)} onClick={() => { onQ(toggleTag(q, t.id)); if (!sheet) input.current?.focus() }}>
                    {t.label}
                  </Chip>
                ))}
              </div>
            </div>
          )}
          {onPeople && (
            <div className="-mx-4 border-t border-border px-2 pt-2">
              <Button variant="ghost" size="lg" onClick={() => { shut(); onPeople() }} className="w-full justify-start">
                Find people
                {faces.length > 0 && <span className="ml-2 inline-flex align-middle"><FaceStack ids={faces} size="xs" /></span>}
              </Button>
            </div>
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
