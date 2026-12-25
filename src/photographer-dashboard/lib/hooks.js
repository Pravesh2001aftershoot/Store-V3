import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

const match = (q) => typeof window !== 'undefined' && window.matchMedia(q).matches

/** True while the media query matches. */
export function useMedia(query) {
  const [on, setOn] = useState(() => match(query))
  useEffect(() => {
    const mq = window.matchMedia(query)
    const fn = () => setOn(mq.matches)
    fn()
    mq.addEventListener('change', fn)
    return () => mq.removeEventListener('change', fn)
  }, [query])
  return on
}

/**
 * Wide enough to dock an editor beside its preview (≥ 960px). Below that, editors open as the
 * gallery's bottom sheet over a full-width preview.
 */
export const DOCK_QUERY = '(min-width: 960px)'
export const useDocked = () => useMedia(DOCK_QUERY)

/** Phones (< 640px): the sidebar becomes a top bar with a drawer. Same breakpoint as the client gallery. */
export const usePhone = () => useMedia('(max-width: 639px)')

/** Sidebar layout: full (≥ 1024px), icon rail (640–1023px), or none on phones (top bar + drawer). */
export const useWideNav = () => useMedia('(min-width: 1024px)')

/** Height of the phone top bar, in px. Above phones there's no top bar: the sidebar is on the left. */
export const PHONE_BAR_H = 56
/** Space above the page content: workspaces size to the screen below it, sticky rows sit under it. */
export const useTopOffset = () => (usePhone() ? PHONE_BAR_H : 0)

/**
 * Holds in-app navigation while `dirty` (unsaved edits), so the page can ask first. A plain left click
 * on a same-origin link (the step rail, Back, the sidebar) is stopped in the capture phase before the
 * router sees it, and its destination is kept in `pending`. `leave()` goes there anyway; `stay()`
 * drops it. Closing or reloading the tab is covered by `useDraft`'s `beforeunload` warning.
 * (The app uses BrowserRouter, not a data router, so react-router's `useBlocker` isn't available.)
 */
export function useLeaveGuard(dirty) {
  const navigate = useNavigate()
  const [pending, setPending] = useState(null)
  useEffect(() => {
    if (!dirty) return
    const onClick = (e) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      const a = e.target.closest?.('a[href]')
      if (!a || (a.target && a.target !== '_self') || a.hasAttribute('download')) return
      const url = new URL(a.href, window.location.href)
      if (url.origin !== window.location.origin) return
      const to = url.pathname + url.search + url.hash
      if (url.pathname === window.location.pathname) return // same page (a hash or query change)
      e.preventDefault()
      e.stopPropagation()
      setPending(to)
    }
    document.addEventListener('click', onClick, true)
    return () => document.removeEventListener('click', onClick, true)
  }, [dirty])
  const stay = useCallback(() => setPending(null), [])
  const leave = useCallback(() => { const to = pending; setPending(null); if (to) navigate(to) }, [pending, navigate])
  return { pending, stay, leave }
}
