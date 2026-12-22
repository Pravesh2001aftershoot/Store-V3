import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ArrowClockwise, ArrowSquareOut, DesktopTower, DeviceMobile, DeviceTablet } from '@phosphor-icons/react'
import { cn } from '../../lib/utils'
import { PREVIEW_DATA, PREVIEW_MESSAGE, PREVIEW_READY } from '../../lib/embed'
import { Segmented } from '../../gallery/templates/cover/controls'
import { IconButton } from '../../components/ui'

/** Device widths the preview renders at. The page is then scaled to fit, so breakpoints are true. */
const DEVICES = [
  { id: 'desktop', label: 'Desktop', icon: DesktopTower, width: 1280 },
  { id: 'tablet', label: 'Tablet', icon: DeviceTablet, width: 820, maxHeight: 1180 },
  { id: 'phone', label: 'Phone', icon: DeviceMobile, width: 390, maxHeight: 844 },
]

/**
 * The preview's own controls (device switch, reload, Open), for screens that put them in their own
 * header and render `PreviewFrame` with `toolbar={false}`. `fit` drops the device switch;
 * `switchClassName` styles its wrapper (e.g. to hide it on narrow headers).
 */
export function PreviewTools({ device, onDevice, onReload, href, fit = false, switchClassName }) {
  return (
    <>
      {!fit && (
        <div className={cn('w-[132px] shrink-0', switchClassName)}>
          <Segmented options={DEVICES.map((d) => ({ id: d.id, label: d.label, icon: d.icon }))} value={device} onChange={onDevice} />
        </div>
      )}
      <IconButton variant="clear" size="sm" label="Reload preview" onClick={onReload}>
        <ArrowClockwise size={16} />
      </IconButton>
      <IconButton variant="clear" size="sm" label="Open in a new tab" onClick={() => window.open(href, '_blank', 'noopener')}>
        <ArrowSquareOut size={16} />
      </IconButton>
    </>
  )
}

const withEmbed = (src) => `${src}${src.includes('?') ? '&' : '?'}embed=1`

/**
 * Live preview of a client page in an iframe. Edits reach it through localStorage `storage` events
 * (see lib/persisted.js), so it updates as you type without reloading. Unsaved edits (a draft) go as
 * `data` instead: posted to the page when it says it's ready and whenever `data` changes.
 *
 * `src` — the client page (e.g. "/", "/portfolio"); `href` — what Open loads (defaults to `src`);
 * `target` — the part to show, sent to the page (see lib/embed.js) on load and whenever it changes. `fit` (phones) drops the device switch and
 * renders at the frame's own width. `heading` replaces the live dot + label on the left of the
 * toolbar (the gallery editor puts its image panel toggle there); `actions` sit after Open.
 * `toolbar={false}` hides the toolbar: the screen shows `PreviewTools` itself and passes `device`
 * and `reloadKey` (bump it to reload) down. `children` replace the iframe with the screen's own content (the campaign
 * editor's email), in a scrolling page at the device's width; `widths` (`{ desktop, tablet, phone }`, px) overrides the device widths; `bare` drops the page card (background, ring, shadow) so `children` sit straight on the stage, centred both ways (scrolling once taller than the frame).
 */
export default function PreviewFrame({ src, href = src, target, data, fit = false, label = 'Live preview', heading, actions, toolbar = true, device: deviceProp, reloadKey = 0, widths, bare = false, children, className }) {
  const [ownDevice, setDevice] = useState('desktop')
  const device = deviceProp ?? ownDevice
  const [box, setBox] = useState({ w: 0, h: 0 })
  const [ownKey, setKey] = useState(0) // bump to reload
  const key = `${ownKey}-${reloadKey}`
  const stage = useRef(null)
  const frame = useRef(null)

  useLayoutEffect(() => {
    const el = stage.current
    const ro = new ResizeObserver(() => setBox({ w: el.clientWidth, h: el.clientHeight }))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const send = useCallback(() => {
    if (!target) return
    frame.current?.contentWindow?.postMessage({ type: PREVIEW_MESSAGE, target }, window.location.origin)
  }, [target])
  useEffect(() => { send() }, [send])

  const sendData = useCallback(() => {
    if (data === undefined) return
    frame.current?.contentWindow?.postMessage({ type: PREVIEW_DATA, data }, window.location.origin)
  }, [data])
  useEffect(() => { sendData() }, [sendData])
  // The page asks for the draft once it's listening (on load, and again if it re-mounts).
  useEffect(() => {
    const on = (e) => {
      if (e.origin !== window.location.origin || e.source !== frame.current?.contentWindow || e.data?.type !== PREVIEW_READY) return
      sendData()
      send()
    }
    window.addEventListener('message', on)
    return () => window.removeEventListener('message', on)
  }, [sendData, send])

  const pad = fit ? 0 : 24
  const width = fit ? box.w : widths?.[device] ?? DEVICES.find((d) => d.id === device).width
  const scale = width ? Math.min(1, (box.w - pad * 2) / width) : 1
  // A tablet or phone is only so tall: the page inside (the cover is 100svh) keeps a real device's height instead of stretching to the frame.
  const maxHeight = fit || children ? undefined : DEVICES.find((d) => d.id === device)?.maxHeight
  const height = Math.min(Math.max(0, (box.h - pad * 2) / scale), maxHeight ?? Infinity)
  const top = Math.max(pad, (box.h - height * scale) / 2) // a capped (tablet / phone) card sits in the middle of the stage
  const url = withEmbed(src)

  return (
    <div className={cn('flex min-h-0 min-w-0 flex-col bg-(--ui--surface-dash-preview)', className)}>
      {toolbar && (
        <div className="flex h-14 shrink-0 items-center gap-2 border-b-(length:--stroke) border-(color:--ui--border-dash-preview-toolbar) bg-(--ui--surface-dash-preview-toolbar) px-3">
          {heading ? (
            <div className="min-w-0 flex-1 pl-1">{heading}</div>
          ) : (
            <>
              <span className="flex min-w-0 items-center gap-2 pl-1">
                <span className="relative flex h-2 w-2 shrink-0">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-(--ui--surface-dash-preview-live) opacity-40" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-(--ui--surface-dash-preview-live)" />
                </span>
                <span className="truncate text-13-m text-(--ui--text-dash-preview-label)">{label}</span>
              </span>
              <span className="flex-1" />
            </>
          )}
          <PreviewTools device={device} onDevice={setDevice} onReload={() => setKey((k) => k + 1)} href={href} fit={fit} />
          {actions}
        </div>
      )}

      <div ref={stage} className="relative min-h-0 flex-1 overflow-hidden">
        {box.w > 0 && (
          <div
            className={cn('absolute left-1/2 top-0 origin-top overflow-hidden', !bare && 'bg-(--ui--surface-dash-preview-page)', !fit && !bare && 'rounded-xl shadow-[0_1px_2px_rgba(0,0,0,.06),0_24px_60px_-30px_rgba(0,0,0,.35)] ring-(length:--stroke) ring-(color:--ui--ring-dash-preview-page)')}
            style={{ width, height, transform: `translateX(-50%) translateY(${top}px) scale(${scale})` }}
          >
            {children ? (
              <div className={cn('h-full w-full overflow-y-auto', bare && 'flex flex-col')}>
                {bare ? <div className="my-auto">{children}</div> : children}
              </div>
            ) : (
              <iframe
                key={key}
                ref={frame}
                src={url}
                title={label}
                onLoad={() => setTimeout(send, 400)} // let the page mount before asking it to scroll
                className="h-full w-full border-0"
              />
            )}
          </div>
        )}
      </div>
    </div>
  )
}
