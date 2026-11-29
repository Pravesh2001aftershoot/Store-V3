import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowCounterClockwise, CaretLeft, SidebarSimple } from '@phosphor-icons/react'
import { Button } from '../../components/ui'
import { cn } from '../../lib/utils'
import { IconButton, ease } from '../components/ui'
import { Segmented } from '../../gallery/templates/cover/controls'
import PreviewFrame from '../components/PreviewFrame'
import SaveBar from '../components/SaveBar'
import { useDocked, usePhone, useTopOffset } from '../lib/hooks'

/**
 * What the screen around an editor provides: the way back to the catalog, the Save state and the
 * preview URLs. `ItemScreen` sets it; the product and package editors read it through `EditorScreen`
 * so they only describe their own title, tabs and fields.
 */
export const ScreenContext = createContext(null)

/** Which part of the store page each tab is about: the preview scrolls there. */
const TARGETS = { sizes: 'options', options: 'options' }

/**
 * A product or package editor as a live preview editor, one level inside a catalog. A header bar
 * (back, title, Reset, Dismiss / Save), then the store's real product or package page in a
 * `PreviewFrame` (device switch, scaled to fit) with the settings panel docked on its right: tabs on
 * top, the form scrolling under them. `preview` is the unsaved item; the frame posts it to the page on
 * every change, so the page follows each keystroke before anything is saved.
 *
 * Narrower than 960px: one column with an Edit / Preview switch in the header. Phones keep Save in
 * the bottom `SaveBar`; wider screens have it in the header. ⌘S / Ctrl+S saves. `target` (optional)
 * overrides the part of the page the preview shows, which otherwise follows the tab.
 */
export default function EditorScreen({ title, subtitle, tabs, tab, onTab, onReset, resetLabel = 'Reset', preview, target: show, children }) {
  const ctx = useContext(ScreenContext)
  const docked = useDocked()
  const phone = usePhone()
  const top = useTopOffset()
  const [panel, setPanel] = useState(true)
  const [mode, setMode] = useState('edit') // below 960px: 'edit' | 'preview'
  const data = useMemo(() => (preview ? { item: preview } : undefined), [preview])
  const target = show ?? TARGETS[tab] ?? 'top'

  // ⌘S / Ctrl+S saves the draft.
  const { dirty, onSave } = ctx
  useEffect(() => {
    const on = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
        e.preventDefault()
        if (dirty) onSave()
      }
    }
    window.addEventListener('keydown', on)
    return () => window.removeEventListener('keydown', on)
  }, [dirty, onSave])

  const header = (
    <header className="flex h-14 shrink-0 items-center gap-2 border-b border-border bg-surface-1 px-2 sm:px-3">
      <IconButton small label={`Back to ${ctx.backLabel}`} onClick={ctx.onBack}>
        <CaretLeft size={16} />
      </IconButton>
      <div className="min-w-0 flex-1">
        <p className="truncate text-11-sb uppercase text-type-3">{ctx.eyebrow}</p>
        <p className="truncate text-14-m text-type-0">
          {title || 'Untitled'}
          {subtitle && <span className="text-type-3 max-md:hidden"> · {subtitle}</span>}
        </p>
      </div>
      {!docked && (
        <div className="w-[148px] shrink-0">
          <Segmented options={[{ id: 'edit', label: 'Edit' }, { id: 'preview', label: 'Preview' }]} value={mode} onChange={setMode} />
        </div>
      )}
      {onReset && (docked ? (
        <Button variant="ghost" size="sm" onClick={onReset}>
          <ArrowCounterClockwise size={14} /> {resetLabel}
        </Button>
      ) : (
        <IconButton small label={resetLabel} onClick={onReset}>
          <ArrowCounterClockwise size={16} />
        </IconButton>
      ))}
      {!phone && (
        <div className="flex shrink-0 items-center gap-1.5">
          <AnimatePresence initial={false}>
            {ctx.dirty && (
              <motion.div
                key="dirty"
                initial={{ opacity: 0, x: 8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 8 }}
                transition={{ duration: 0.25, ease }}
                className="flex items-center gap-1.5"
                role="status"
              >
                <span className="flex items-center gap-2 px-1 text-12-m text-type-2 max-lg:hidden">
                  <span className="h-1.5 w-1.5 rounded-full bg-type-3" /> Unsaved changes
                </span>
                <Button variant="ghost" size="sm" onClick={ctx.onDismiss}>Dismiss</Button>
              </motion.div>
            )}
          </AnimatePresence>
          <Button size="sm" onClick={ctx.onSave} disabled={!ctx.dirty}>Save</Button>
        </div>
      )}
    </header>
  )

  const tabBar = tabs.length > 1 && (
    <div role="tablist" className={cn('no-scrollbar flex shrink-0 gap-5 overflow-x-auto', docked ? 'border-b border-border px-5' : 'mx-auto max-w-[680px] px-4 sm:px-6')}>
      {tabs.map((t) => (
        <button
          key={t.id}
          role="tab"
          aria-selected={tab === t.id}
          onClick={() => onTab(t.id)}
          className={cn('relative h-11 shrink-0 text-14-m text-type-2 transition hover:text-type-0', tab === t.id && 'text-type-0')}
        >
          {tab === t.id && <motion.span layoutId="store-screen-tab" className="absolute inset-x-0 bottom-0 h-0.5 bg-type-0" transition={{ duration: 0.4, ease }} />}
          <span className="relative">{t.label}</span>
        </button>
      ))}
    </div>
  )

  const form = (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={tab}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -8 }}
        transition={{ duration: 0.2, ease }}
        className="min-w-0 pt-3"
      >
        {children}
      </motion.div>
    </AnimatePresence>
  )

  const frame = (props) => (
    <PreviewFrame src={ctx.previewSrc} href={ctx.previewHref} data={data} target={target} label={ctx.previewLabel} {...props} />
  )

  if (docked) {
    return (
      <div className="flex flex-col" style={{ height: `calc(100svh - ${top}px)` }}>
        {header}
        <div className="flex min-h-0 flex-1">
          {frame({
            className: 'min-w-0 flex-1',
            actions: (
              <IconButton small label={panel ? 'Hide settings panel' : 'Show settings panel'} aria-pressed={panel} onClick={() => setPanel((v) => !v)}>
                <SidebarSimple size={16} weight={panel ? 'fill' : 'regular'} className="-scale-x-100" />
              </IconButton>
            ),
          })}
          <motion.div
            className="shrink-0 overflow-hidden"
            initial={false}
            animate={{ width: panel ? 'auto' : 0 }}
            transition={{ duration: 0.3, ease }}
            aria-hidden={!panel || undefined}
            inert={!panel || undefined}
          >
            <aside className="flex h-full w-[400px] flex-col border-l border-border bg-surface-1 xl:w-[440px]">
              {tabBar}
              <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-10">{form}</div>
            </aside>
          </motion.div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col" style={{ height: `calc(100svh - ${top}px)` }}>
      {header}
      {mode === 'preview' ? (
        <>
          {frame({ fit: phone, className: 'min-h-0 flex-1' })}
          {/* Keeps the bottom of the page clear of the phone Save bar. */}
          {phone && ctx.dirty && <div className="h-[172px] shrink-0" />}
        </>
      ) : (
        <div className="min-h-0 flex-1 overflow-y-auto">
          {tabBar && <div className="sticky top-0 z-20 border-b border-border bg-surface-0/90 backdrop-blur-md">{tabBar}</div>}
          <div className="mx-auto max-w-[680px] px-4 pb-56 sm:px-6 sm:pb-10">{form}</div>
        </div>
      )}
      {phone && <SaveBar show={ctx.dirty} onSave={ctx.onSave} onDismiss={ctx.onDismiss} />}
    </div>
  )
}
