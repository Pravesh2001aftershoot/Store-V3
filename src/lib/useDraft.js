import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

/** Deep equality for plain JSON data (settings, catalogs). */
export const same = (a, b) => a === b || JSON.stringify(a) === JSON.stringify(b)

/**
 * An edit buffer over a saved value: edits go to `draft` and stay there until the caller writes the
 * draft to wherever `saved` comes from (that write is the caller's "save"; this hook doesn't know where).
 *
 *   clean ──setDraft (a real change)──▶ dirty
 *     ▲                                   │
 *     └──── reset() · or the caller saves ┘  (saved catches up with the draft)
 *
 * - **Clean** (`draft` equals `saved`): follows `saved` when it changes somewhere else (another tab).
 * - **Dirty**: keeps the draft whatever happens to `saved`, and warns before the tab is closed or
 *   reloaded (`beforeunload`) unless `{ warnOnLeave: false }`.
 * `dirty` compares by value, so undoing an edit by hand makes it clean again. A `null` draft (nothing
 * to edit) is never dirty.
 *
 * Returns `{ draft, setDraft, dirty, reset }`; `reset()` drops the draft back to `saved`.
 */
export function useDraft(saved, { warnOnLeave = true } = {}) {
  const [draft, setDraft] = useState(saved)

  // Saved changed: a clean draft follows it, a dirty one is kept. `prev` is read before the ref moves on:
  // the updater runs later (on the next render), when `last.current` already holds the new value.
  const last = useRef(saved)
  useEffect(() => {
    const prev = last.current
    last.current = saved
    setDraft((d) => (same(d, prev) ? saved : d))
  }, [saved])

  const dirty = useMemo(() => draft != null && !same(draft, saved), [draft, saved])

  useEffect(() => {
    if (!warnOnLeave || !dirty) return
    const warn = (e) => { e.preventDefault(); e.returnValue = '' }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [warnOnLeave, dirty])

  const reset = useCallback(() => setDraft(saved), [saved])

  return { draft, setDraft, dirty, reset }
}
