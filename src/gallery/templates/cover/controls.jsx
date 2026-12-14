import { useRef } from 'react'
import { cn } from '../../../lib/utils'
import { POSITIONS } from './config'
import { Field, Label, Switch, Tabs } from '../../../components/ui'

/**
 * A labelled single choice for editor settings: `Tabs variant="fill" size="sm"` as a radiogroup, with a `Label`
 * (and its ⓘ) above and the chosen option's `hint` under it. `options`: [{ id, label, icon?, hint? }]; an option
 * with an `icon` shows only the icon (its label names it).
 */
export function Segmented({ label, info, options, value, onChange }) {
  const current = options.find((o) => o.id === value)
  return (
    <div>
      {label && <Label info={info}>{label}</Label>}
      <Tabs
        variant="fill"
        size="sm"
        role="radiogroup"
        label={label}
        items={options.map((o) => ({ ...o, iconOnly: !!o.icon }))}
        value={value}
        onChange={onChange}
      />
      {current?.hint && <p className="mt-1.5 text-12-r text-type-3">{current.hint}</p>}
    </div>
  )
}

/** 3 × 3 grid on a mini cover: tap a cell to move the text block there. */
export function PositionGrid({ value, onChange, photo }) {
  return (
    <div className="relative aspect-[16/9] overflow-hidden rounded-xl bg-static-black">
      {photo && <img src={photo.thumb ?? photo.src} alt="" className="absolute inset-0 h-full w-full object-cover opacity-60" draggable={false} />}
      <div role="radiogroup" aria-label="Text position" className="absolute inset-0 grid grid-cols-3 grid-rows-3 gap-1 p-1.5">
        {POSITIONS.map((p) => {
          const active = p === value
          const [v, h] = p.split('-')
          return (
            <button
              key={p}
              role="radio"
              aria-checked={active}
              aria-label={`${v} ${h}`}
              onClick={() => onChange(p)}
              className={cn(
                'group relative flex rounded-md p-1.5 transition',
                { top: 'items-start', middle: 'items-center', bottom: 'items-end' }[v],
                { left: 'justify-start', center: 'justify-center', right: 'justify-end' }[h],
                active ? 'bg-static-white-20 ring-1 ring-static-white' : 'hover:bg-static-white-10'
              )}
            >
              <span className={cn('flex flex-col gap-1', { left: 'items-start', center: 'items-center', right: 'items-end' }[h])}>
                <span className={cn('h-1.5 rounded-full transition', active ? 'w-8 bg-static-white' : 'w-6 bg-static-white-40 group-hover:bg-static-white-80')} />
                <span className={cn('h-1 rounded-full transition', active ? 'w-5 bg-static-white-80' : 'w-4 bg-static-white-35 group-hover:bg-static-white-60')} />
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

/**
 * The editors' text setting: the Foundations `Field` (`size="md"`, with `limit`) plus the editor conventions.
 * `onChange` gets the string. `onToggle` puts a show / hide `Switch` on the label row; while `enabled` is false
 * the field is disabled and fades to 60%. `required` shows "Required — the client’s name is shown instead"
 * (and a red edge) while the value is blank.
 */
export function TextField({ label, hint, value, onChange, limit, multiline, required, error, enabled = true, onToggle, placeholder, type }) {
  const empty = required && !value.trim()
  const problem = enabled && (error || (empty ? 'Required — the client’s name is shown instead' : null))
  return (
    <Field
      size="md"
      label={label}
      labelAside={onToggle && <Switch checked={enabled} onChange={onToggle} label={`Show ${label.toLowerCase()}`} />}
      hint={hint}
      error={problem || undefined}
      value={value}
      onChange={(e) => onChange(e.target.value.slice(0, limit))}
      limit={limit}
      multiline={multiline}
      type={multiline ? undefined : type}
      placeholder={placeholder}
      disabled={!enabled}
      className={cn('transition-opacity', !enabled && 'opacity-60')}
    />
  )
}

const clamp = (n) => Math.round(Math.min(100, Math.max(0, n)))

/**
 * The whole photo with a draggable focal point. The point (in % across and down) is what stays
 * in view when the cover crops the photo to its frame. Click, drag or use the arrow keys.
 */
export function FocalPoint({ photo, value, onChange }) {
  const box = useRef(null)
  const ratio = photo.w && photo.h ? photo.w / photo.h : 3 / 2
  const at = (e) => {
    const r = box.current.getBoundingClientRect()
    onChange({ x: clamp(((e.clientX - r.left) / r.width) * 100), y: clamp(((e.clientY - r.top) / r.height) * 100) })
  }
  const keys = { ArrowLeft: [-2, 0], ArrowRight: [2, 0], ArrowUp: [0, -2], ArrowDown: [0, 2] }
  return (
    <div className="flex justify-center rounded-xl bg-surface-2">
      <div
        ref={box}
        role="slider"
        tabIndex={0}
        aria-label="Focal point"
        aria-valuenow={value.x}
        aria-valuetext={`${value.x}% across, ${value.y}% down`}
        onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); at(e) }}
        onPointerMove={(e) => e.currentTarget.hasPointerCapture(e.pointerId) && at(e)}
        onKeyDown={(e) => {
          const d = keys[e.key]
          if (!d) return
          e.preventDefault()
          const m = e.shiftKey ? 5 : 1
          onChange({ x: clamp(value.x + d[0] * m), y: clamp(value.y + d[1] * m) })
        }}
        className="group relative cursor-crosshair touch-none select-none overflow-hidden outline-none focus-visible:ring-2 focus-visible:ring-edge-0 focus-visible:ring-offset-2"
        style={{ aspectRatio: ratio, width: `min(100%, ${Math.round(220 * ratio)}px)` }}
      >
        <img src={photo.thumb ?? photo.src} alt="" draggable={false} className="pointer-events-none absolute inset-0 h-full w-full object-cover" />
        {/* Thirds, as a framing guide. */}
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,transparent_33.2%,var(--static-white-35)_33.3%,transparent_33.5%,transparent_66.5%,var(--static-white-35)_66.6%,transparent_66.8%),linear-gradient(to_bottom,transparent_33.2%,var(--static-white-35)_33.3%,transparent_33.5%,transparent_66.5%,var(--static-white-35)_66.6%,transparent_66.8%)] opacity-0 transition group-hover:opacity-100 group-active:opacity-100" />
        <span className="pointer-events-none absolute inset-y-0 w-px bg-static-white-60" style={{ left: `${value.x}%` }} />
        <span className="pointer-events-none absolute inset-x-0 h-px bg-static-white-60" style={{ top: `${value.y}%` }} />
        <span
          className="pointer-events-none absolute grid h-7 w-7 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 border-static-white bg-scrim-20 shadow-[0_1px_6px_rgba(0,0,0,.45)] backdrop-blur-[1px]"
          style={{ left: `${value.x}%`, top: `${value.y}%` }}
        >
          <span className="h-1.5 w-1.5 rounded-full bg-static-white" />
        </span>
      </div>
    </div>
  )
}

