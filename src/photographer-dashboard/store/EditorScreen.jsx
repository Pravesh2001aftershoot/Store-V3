import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowCounterClockwise, CaretLeft, SidebarSimple } from '@phosphor-icons/react'
import { Button, IconButton } from '../../components/ui'
import { cn } from '../../lib/utils'
import { ease } from '../components/ui'
import { Segmented } from '../../gallery/templates/cover/controls'
import PreviewFrame, { PreviewTools } from '../components/PreviewFrame'
import SaveBar from '../components/SaveBar'
import { useDocked, useMedia, usePhone, useTopOffset } from '../lib/hooks'

/**
 * What the screen around an editor provides: the way back to the catalog, the Save state and the
 * preview URLs. `ItemScreen` sets it; the product and package editors read it through `EditorScreen`
 * so they only describe their own title, tabs and fields.
 */
export const ScreenContext = createContext(null)

/** Which part of the store page each tab is about: the preview scrolls there. */
const TARGETS = { sizes: 'options', options: 'options', pricing: 'options', content: 'details' }

/**
 * A product or package editor as a live preview editor, one level inside a catalog. One header bar
 * in two columns: back, title and the preview's device switch / reload / Open / panel toggle over
 * the preview; Reset, Dismiss / Save over the settings panel,
 * then the store's real product or package page in a toolbar-less `PreviewFrame` (scaled to fit)
 * with the settings panel docked on its right: tabs on
 * top, the form scrolling under them. `preview` is the unsaved item; the frame posts it to the page on
 * every change, so the page follows each keystroke before anything is saved.
 *
 * Narrower than 960px: one column with an Edit / Preview switch in the header; in Preview the header
 * also carries reload / Open (and the device switch from 768px; neither on phones). Phones keep Save in
 * the bottom `SaveBar`; wider screens have it in the header. ⌘S / Ctrl+S saves. `target` (optional)
 * overrides the part of the page the preview shows, which otherwise follows the tab. `panelTitle`
 * (optional, e.g. "Customize Product") heads the settings panel, above the tabs. Tabs are uppercase and
 * share the panel's width equally; the active one is underlined.
 */
export default function EditorScreen({ title, panelTitle, tabs, tab, onTab, onReset, resetLabel = 'Reset', preview, target: show, children }) {
  const ctx = useContext(ScreenContext)
  const docked = useDocked()
  const phone = usePhone()
  const top = useTopOffset()
  const panelWidth = useMedia('(min-width: 1280px)') ? 440 : 400 // matches the settings panel
  const [panel, setPanel] = useState(true)
  const [mode, setMode] = useState('edit') // below 960px: 'edit' | 'preview'
  const [device, setDevice] = useState('desktop')
  const [reloadKey, setReloadKey] = useState(0)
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

  const titleBlock = (
    <>
      <IconButton variant="clear" size="sm" label={`Back to ${ctx.backLabel}`} onClick={ctx.onBack}>
        <CaretLeft size={16} />
      </IconButton>
      <h1 className="min-w-0 flex-1 truncate text-14-m text-type-0">{title || 'Untitled'}</h1>
    </>
  )

  // The preview's controls live in the header rather than in a second bar over the frame.
  const tools = (
    <div className="flex shrink-0 items-center gap-1">
      <PreviewTools
        device={device}
        onDevice={setDevice}
        onReload={() => setReloadKey((k) => k + 1)}
        href={ctx.previewHref ?? ctx.previewSrc}
        switchClassName={docked ? undefined : 'max-md:hidden'}
      />
      {docked && (
        <IconButton variant="clear" size="sm" label={panel ? 'Hide settings panel' : 'Show settings panel'} aria-pressed={panel} onClick={() => setPanel((v) => !v)}>
          <SidebarSimple size={16} weight={panel ? 'fill' : 'regular'} className="-scale-x-100" />
        </IconButton>
      )}
    </div>
  )

  const reset = onReset && (docked ? (
    <Button variant="ghost" size="md" onClick={onReset} icon={ArrowCounterClockwise}>
      {resetLabel}
    </Button>
  ) : (
    <IconButton variant="clear" size="sm" label={resetLabel} onClick={onReset}>
      <ArrowCounterClockwise size={16} />
    </IconButton>
  ))

  const save = !phone && (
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
            <span className={cn('flex items-center gap-2 px-1 text-12-m text-type-2', docked ? 'max-xl:hidden' : 'max-lg:hidden')}>
              <span className="h-1.5 w-1.5 rounded-full bg-type-3" /> Unsaved changes
            </span>
            <Button variant="ghost" size="md" onClick={ctx.onDismiss}>Dismiss</Button>
          </motion.div>
        )}
      </AnimatePresence>
      <Button size="md" onClick={ctx.onSave} disabled={!ctx.dirty}>Save</Button>
    </div>
  )

  // From 960px the header splits in two: back, title and the preview's controls over the preview;
  // Reset, Dismiss and Save over the settings panel (same width, and it shrinks with the panel).
  const header = docked ? (
    <header className="flex h-14 shrink-0 border-b border-border bg-surface-1">
      <div className="flex min-w-0 flex-1 items-center gap-2 px-3">
        {titleBlock}
        {tools}
      </div>
      <motion.div
        className={cn('flex shrink-0 items-center gap-2 overflow-hidden px-3', panel && 'border-l border-border')}
        initial={false}
        animate={{ width: panel ? panelWidth : 'auto' }}
        transition={{ duration: 0.3, ease }}
      >
        {reset}
        <span className="flex-1" />
        {save}
      </motion.div>
    </header>
  ) : (
    <header className="flex h-14 shrink-0 items-center gap-2 border-b border-border bg-surface-1 px-2 sm:px-3">
      {titleBlock}
      <div className="w-[148px] shrink-0">
        <Segmented options={[{ id: 'edit', label: 'Edit' }, { id: 'preview', label: 'Preview' }]} value={mode} onChange={setMode} />
      </div>
      {mode === 'preview' && !phone && (
        <>
          {tools}
          <span className="mx-1 h-5 w-px shrink-0 bg-border" aria-hidden />
        </>
      )}
      {reset}
      {save}
    </header>
  )

  const tabBar = tabs.length > 1 && (
    <div role="tablist" className={cn('no-scrollbar flex shrink-0 gap-2 overflow-x-auto', docked ? 'px-5' : 'mx-auto max-w-[680px] px-4 sm:px-6')}>
      {tabs.map((t) => (
        <button
          key={t.id}
          role="tab"
          aria-selected={tab === t.id}
          onClick={() => onTab(t.id)}
          className={cn('relative h-11 min-w-max flex-1 px-1 text-12-m uppercase text-type-2 transition hover:text-type-0', tab === t.id && 'text-type-0')}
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
    <PreviewFrame src={ctx.previewSrc} href={ctx.previewHref} data={data} target={target} label={ctx.previewLabel} toolbar={false} device={device} reloadKey={reloadKey} {...props} />
  )

  if (docked) {
    return (
      <div className="flex flex-col" style={{ height: `calc(100svh - ${top}px)` }}>
        {header}
        <div className="flex min-h-0 flex-1">
          {frame({ className: 'min-w-0 flex-1' })}
          <motion.div
            className="shrink-0 overflow-hidden"
            initial={false}
            animate={{ width: panel ? 'auto' : 0 }}
            transition={{ duration: 0.3, ease }}
            aria-hidden={!panel || undefined}
            inert={!panel || undefined}
          >
            <aside className="flex h-full w-[400px] flex-col border-l border-border bg-surface-1 xl:w-[440px]">
              {panelTitle && <h2 className="shrink-0 px-5 pt-5 pb-2 text-14-sb text-type-0">{panelTitle}</h2>}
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
          {panelTitle && <h2 className="mx-auto max-w-[680px] px-4 pt-4 text-14-sb text-type-0 sm:px-6">{panelTitle}</h2>}
          {tabBar && <div className="sticky top-0 z-20 border-b border-border bg-surface-0-90 backdrop-blur-md">{tabBar}</div>}
          <div className="mx-auto max-w-[680px] px-4 pb-56 sm:px-6 sm:pb-10">{form}</div>
        </div>
      )}
      {phone && <SaveBar show={ctx.dirty} onSave={ctx.onSave} onDismiss={ctx.onDismiss} />}
    </div>
  )
}
