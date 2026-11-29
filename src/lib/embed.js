import { useEffect, useRef, useSyncExternalStore } from 'react'

// Client pages rendered inside the photographer dashboard's preview frame.
//
// The dashboard loads a page with `?embed=1`. Embedded pages hide their own edit buttons (the
// dashboard is where editing happens) and accept "show this part" messages from the dashboard, so
// the preview scrolls to whatever is being edited.

export const PREVIEW_MESSAGE = 'store-v3:preview'

/** True when this page was opened as a dashboard preview. */
export const isEmbedded = () => typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('embed')

/** Calls `onTarget(target)` when the dashboard asks the preview to show `target`. */
export function usePreviewTarget(onTarget) {
  const fn = useRef(onTarget)
  fn.current = onTarget
  useEffect(() => {
    if (!isEmbedded()) return
    const on = (e) => {
      if (e.origin !== window.location.origin || e.data?.type !== PREVIEW_MESSAGE) return
      fn.current(e.data.target)
    }
    window.addEventListener('message', on)
    return () => window.removeEventListener('message', on)
  }, [])
}

/** Scrolls an element into view at the top of the page (used by embedded pages). */
export const scrollToEl = (el, offset = 0) => {
  if (!el) return
  window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - offset, behavior: 'smooth' })
}

// ── Unsaved data for the preview ────────────────────────────────────────────
//
// Most editors save as they type, so the preview follows through localStorage. The store's product
// and package screens edit a draft that only saves on Save, so `PreviewFrame` posts the draft to the
// page instead (`{ type: PREVIEW_DATA, data }`). The page says when it's listening (PREVIEW_READY), and
// the frame answers with the latest draft. The value lives at module level so a page that re-mounts
// (the store re-mounts on catalog changes) keeps it.

export const PREVIEW_DATA = 'store-v3:preview-data'
export const PREVIEW_READY = 'store-v3:preview-ready'

let previewData = null
const dataSubs = new Set()
let listening = false

const listen = () => {
  if (listening || !isEmbedded()) return
  listening = true
  window.addEventListener('message', (e) => {
    if (e.origin !== window.location.origin || e.data?.type !== PREVIEW_DATA) return
    previewData = e.data.data ?? null
    dataSubs.forEach((fn) => fn())
  })
}

const subscribeData = (fn) => {
  listen()
  dataSubs.add(fn)
  return () => dataSubs.delete(fn)
}

/** The latest data the dashboard sent (null until it does). Asks for it on mount. */
export function usePreviewData() {
  const data = useSyncExternalStore(subscribeData, () => previewData, () => null)
  useEffect(() => {
    if (isEmbedded()) window.parent?.postMessage({ type: PREVIEW_READY }, window.location.origin)
  }, [])
  return data
}

/**
 * Embedded pages only: links and buttons that leave the page do nothing, so the preview stays on the
 * page being edited. Runs in the capture phase, before React Router's links see the click.
 */
export function useStayOnPage() {
  useEffect(() => {
    if (!isEmbedded()) return
    const stop = (e) => { if (e.target.closest?.('a[href]')) e.preventDefault() }
    document.addEventListener('click', stop, true)
    return () => document.removeEventListener('click', stop, true)
  }, [])
}
