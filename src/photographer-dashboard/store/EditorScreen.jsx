import { createContext, useContext } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowCounterClockwise, ArrowSquareOut, CaretLeft } from '@phosphor-icons/react'
import { Button } from '../../components/ui'
import { cn } from '../../lib/utils'
import { ease } from '../components/ui'
import SaveBar from '../components/SaveBar'
import { usePhone, useTopOffset } from '../lib/hooks'

/**
 * What the screen around an editor provides: the way back to the catalog, the Save bar's state and
 * the store preview link. `ItemScreen` sets it; the product and package editors read it through
 * `EditorScreen` so they only describe their own title, tabs and fields.
 */
export const ScreenContext = createContext(null)

/**
 * A product or package editor as its own full-screen page, one level inside a catalog: a back link to
 * the catalog, the title and status, underlined tabs (sticky under the top bar), the form on the left
 * and a live preview on the right (1024px and up). Edits are a draft: the Save bar shows while there
 * are unsaved changes, with Dismiss and Save, like a gallery's Settings.
 */
export default function EditorScreen({ title, subtitle, tabs, tab, onTab, onReset, resetLabel = 'Reset', preview, children }) {
  const ctx = useContext(ScreenContext)
  const phone = usePhone()
  const top = useTopOffset()
  return (
    <div className="min-h-full pb-56 sm:pb-10">
      <div className="mx-auto max-w-[1200px] px-4 pt-6 md:px-8 md:pt-8">
        <button onClick={ctx.onBack} className="-ml-1 inline-flex max-w-full items-center gap-1 rounded-full px-1 text-13-m text-type-2 transition hover:text-type-0">
          <CaretLeft size={13} className="shrink-0" /> <span className="truncate">{ctx.backLabel}</span>
        </button>
        <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0">
            <p className="text-12-sb uppercase text-type-3">{ctx.eyebrow}</p>
            <h1 className="mt-1 truncate text-30-m text-type-0 max-sm:text-24-m">{title}</h1>
            {subtitle && <p className="mt-1 text-14-r text-type-2">{subtitle}</p>}
          </div>
          {/* Utility actions: compact, in the header row on every width. */}
          <div className="flex shrink-0 items-center gap-2">
            {onReset && (
              <Button variant="ghost" size="sm" onClick={onReset}>
                <ArrowCounterClockwise size={14} /> {resetLabel}
              </Button>
            )}
            <Button as="a" href={ctx.previewHref} target="_blank" rel="noreferrer" variant="outline" size="sm">
              Preview store <ArrowSquareOut size={14} />
            </Button>
          </div>
        </div>
      </div>

      {tabs.length > 1 && (
        <div className="sticky z-20 mt-4 border-b border-border bg-surface-0/90 backdrop-blur-md" style={{ top }}>
          <div role="tablist" className="no-scrollbar mx-auto flex max-w-[1200px] gap-6 overflow-x-auto px-4 md:px-8">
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
        </div>
      )}

      <div className={cn('mx-auto grid max-w-[1200px] gap-10 px-4 md:px-8', preview && 'lg:grid-cols-[minmax(0,1fr)_340px]')}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={tab}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease }}
            className="min-w-0 max-w-[680px] pt-4"
          >
            {children}
          </motion.div>
        </AnimatePresence>
        {preview && !phone && (
          <aside className="hidden pt-8 lg:block">
            <div className="sticky" style={{ top: top + 76 }}>{preview}</div>
          </aside>
        )}
      </div>

      <div className="mx-auto max-w-[1200px] px-4 md:px-8">
        <SaveBar show={ctx.dirty} onSave={ctx.onSave} onDismiss={ctx.onDismiss} />
      </div>
    </div>
  )
}
