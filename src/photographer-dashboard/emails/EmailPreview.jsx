import { useEffect, useMemo, useRef, useState } from 'react'
import { cn } from '../../lib/utils'
import { renderEmail } from './core/render'

/**
 * The email in an iframe. The document is rewritten in place (`document.open / write / close`, no `srcdoc`
 * reload), so the scroll position survives every keystroke. The frame is as tall as the email, so the stage
 * around it scrolls. `bare` drops the canvas around the card (transparent, no padding). Clicking a block calls `onSelect(blockId)`; links don't navigate.
 */
export function EmailFrame({ doc, brand, selectedId, onSelect, width, bare = false, className }) {
  const ref = useRef(null)
  const [height, setHeight] = useState(640)
  const html = useMemo(() => renderEmail(doc, brand, { mode: 'preview', selectedId, bare }), [doc, brand, selectedId, bare])
  const select = useRef(onSelect)
  select.current = onSelect

  useEffect(() => {
    const d = ref.current?.contentDocument
    if (!d) return
    d.open()
    d.write(html)
    d.close()
    const click = (e) => {
      const a = e.target.closest('a')
      if (a) e.preventDefault()
      const el = e.target.closest('[data-block]')
      if (el) select.current?.(el.getAttribute('data-block'))
    }
    d.addEventListener('click', click)
    const fit = () => setHeight(Math.ceil(d.documentElement.scrollHeight))
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(d.documentElement)
    return () => { ro.disconnect(); d.removeEventListener('click', click) }
  }, [html])

  return <iframe ref={ref} title="Email preview" style={{ width, height }} className={cn('block border-0', className)} />
}

/**
 * A scaled, non-interactive thumbnail of an email: the top of it at the card's width. Rendered only once it's on
 * screen (36 templates would otherwise all mount at once). `ratio` is the frame's height ÷ width.
 */
export function EmailThumb({ doc, brand, ratio = 1.25, className }) {
  const box = useRef(null)
  const [w, setW] = useState(0)
  const [seen, setSeen] = useState(false)
  const html = useMemo(() => (seen ? renderEmail(doc, brand, { mode: 'export' }) : ''), [seen, doc, brand])

  useEffect(() => {
    const el = box.current
    const ro = new ResizeObserver(() => setW(el.clientWidth))
    ro.observe(el)
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect() } }, { rootMargin: '200px' })
    io.observe(el)
    setW(el.clientWidth)
    return () => { ro.disconnect(); io.disconnect() }
  }, [])

  const FULL = 664 // the email's own width plus its 32px canvas margin
  const scale = w ? w / FULL : 0
  return (
    <div ref={box} className={cn('relative w-full overflow-hidden', className)} style={{ aspectRatio: `1 / ${ratio}` }} aria-hidden>
      {seen && scale > 0 && (
        <iframe
          title=""
          tabIndex={-1}
          srcDoc={html}
          scrolling="no"
          className="pointer-events-none absolute left-0 top-0 origin-top-left border-0"
          style={{ width: FULL, height: (w * ratio) / scale, transform: `scale(${scale})` }}
        />
      )}
    </div>
  )
}
