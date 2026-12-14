import { createContext, useContext, useEffect, useRef, useState } from 'react'
import * as RD from '@radix-ui/react-dialog'
import { AnimatePresence, motion, useDragControls } from 'framer-motion'
import { ArrowLeft, X } from '@phosphor-icons/react'
import { cn } from '../../lib/utils'
import { IconButton } from './IconButton'

// Every modal surface on both sides: a centred dialog (a sheet on phones) or a panel from the side. Built on
// Radix Dialog (focus trap, Esc, aria-modal, scroll lock). Reads the L1 dialog tokens
// (--ui--{surface|text|border}-dialog-*, src/index.css). Spec: design-system/components/primitives/Dialog.md

const ease = [0.22, 1, 0.36, 1]
const PHONE = '(max-width: 639px)'
// Phones: footer actions full width and stacked, primary on top (write them secondary first).
const PHONE_STACK = 'max-sm:w-full max-sm:flex-col-reverse max-sm:items-stretch max-sm:[&>*]:h-12 max-sm:[&>*]:w-full'

/** Closes the Dialog it's in: wrap a button (`<DialogClose asChild><Button>Done</Button></DialogClose>`). */
export const DialogClose = RD.Close

export const DIALOG_VARIANTS = ['center', 'panel']
export const DIALOG_SIZES = ['sm', 'md', 'lg']
export const DIALOG_SIDES = ['right', 'left']

// Centred card widths, and panel widths (from 640px; a `md` / `lg` panel fills a phone, a `sm` one is a drawer).
const CENTER_W = { sm: 'w-[min(400px,calc(100vw-32px))]', md: 'w-[min(520px,calc(100vw-32px))]', lg: 'w-[min(880px,calc(100vw-32px))]' }
const PANEL_W = { sm: 'w-[min(300px,86vw)]', md: 'w-full sm:w-[440px]', lg: 'w-full sm:w-[460px]' }

const Ctx = createContext({ variant: 'center', size: 'md', sheet: false })

function usePhone() {
  const [phone, setPhone] = useState(() => typeof window !== 'undefined' && window.matchMedia(PHONE).matches)
  useEffect(() => {
    const mq = window.matchMedia(PHONE)
    const on = () => setPhone(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  return phone
}

/**
 * The header row: an optional ← back, the title (and a `description` line under it), and ✕. `children` sit
 * under the row (Quick buy's step bars). A Dialog with a `title` draws one itself; a flow whose title changes
 * with its step renders `<DialogHeader>` inside the Dialog instead. Panels get a divider under it.
 */
export function DialogHeader({ title, description, onBack, backLabel = 'Back', children, className }) {
  const { variant, size, sheet } = useContext(Ctx)
  const panel = variant === 'panel'
  return (
    <div className={cn('shrink-0 px-5', panel ? 'border-b border-(--ui--border-dialog-header) pb-3 pt-4' : sheet ? 'pb-2 pt-1' : 'pb-2 pt-5', className)}>
      <div className={cn('flex gap-2', panel ? 'items-center' : 'items-start')}>
        {onBack && <IconButton variant="ghost" icon={ArrowLeft} label={backLabel} onClick={onBack} className="-ml-1.5 text-(--ui--text-dialog-title)" />}
        <div className={cn('min-w-0 flex-1', !panel && 'pt-1')}>
          <RD.Title className={cn('text-(--ui--text-dialog-title)', panel ? 'truncate text-16-sb' : size === 'sm' || sheet ? 'text-16-sb' : 'text-20-m')}>{title}</RD.Title>
          {description && <p className={cn('text-12-r text-(--ui--text-dialog-description)', panel && 'truncate')}>{description}</p>}
        </div>
        <RD.Close asChild>
          <IconButton icon={X} label="Close" className={cn('shrink-0', !panel && '-mr-1')} />
        </RD.Close>
      </div>
      {children}
    </div>
  )
}

// On open: the first field (a centred form), else the surface itself, never ✕ (its ring and tooltip would
// show before anyone has done anything). `focus` false leaves focus on the surface.
const FIELDS = 'input:not([type="hidden"]):not([disabled]), textarea:not([disabled]), select:not([disabled])'
function openFocus(e, surface, focus) {
  e.preventDefault()
  const field = focus && surface?.querySelector(FIELDS)
  ;(field || surface)?.focus({ preventScroll: true })
}

/**
 * A modal surface. `open`, and `onClose` (or `onOpenChange`, called with `false`) when ✕, Esc, the backdrop or
 * a drag down asks to close.
 * - `variant="center"` (default): a card in the middle (`size` `sm` 400 · `md` 520 · `lg` 880px wide), over
 *   everything else (`z-70`). On phones it's a sheet from the bottom with a drag handle: drag it down to close.
 * - `variant="panel"`: full height from `side` (`right` default, `left`). `size` `md` 440 · `lg` 460px, inset
 *   8px with rounded corners from 640px and the whole screen below it; `sm` is a 300px drawer (the dashboard
 *   menu). `z-50`.
 * - With a `title` it draws the header (plus `description`, `onBack`, and `header` under the row), a scrolling
 *   body around `children` and a `footer` of actions (right-aligned; stacked full width on phones). Without one,
 *   `children` fill it as they are and render their own `DialogHeader`; pass `label` if there's no header at all.
 * - `initialFocus`: focus the first field on open (default for `center`, off for panels). Otherwise focus
 *   goes to the surface, so Tab starts at the top.
 */
export function Dialog({
  open,
  onClose,
  onOpenChange,
  variant = 'center',
  side = 'right',
  size = 'md',
  title,
  description,
  onBack,
  header,
  footer,
  label,
  initialFocus,
  className,
  bodyClassName,
  children,
}) {
  const phone = usePhone()
  const drag = useDragControls()
  const surfaceRef = useRef(null)
  const panel = variant === 'panel'
  const sheet = !panel && phone
  const close = () => (onClose ? onClose() : onOpenChange?.(false))
  const focus = initialFocus ?? !panel
  const z = panel ? 'z-50' : 'z-[70]'
  const left = side === 'left'

  const surface = 'flex flex-col bg-(--ui--surface-dialog) outline-none'
  const box = sheet
    ? {
        className: cn(surface, 'fixed inset-x-0 bottom-0 max-h-[92svh] rounded-t-3xl pb-[env(safe-area-inset-bottom)] shadow-[0_-20px_50px_-20px_rgba(0,0,0,.25)]'),
        initial: { y: '100%' },
        animate: { y: 0 },
        exit: { y: '100%' },
        transition: { duration: 0.4, ease },
        drag: 'y',
        dragListener: false,
        dragControls: drag,
        dragConstraints: { top: 0, bottom: 0 },
        dragElastic: { top: 0, bottom: 0.6 },
        onDragEnd: (_, info) => (info.offset.y > 80 || info.velocity.y > 500) && close(),
      }
    : panel
      ? {
          className: cn(
            surface,
            'fixed inset-y-0 shadow-2xl',
            left ? 'left-0' : 'right-0',
            PANEL_W[size] ?? PANEL_W.md,
            size !== 'sm' && (left ? 'sm:inset-y-2 sm:left-2 sm:rounded-2xl' : 'sm:inset-y-2 sm:right-2 sm:rounded-2xl')
          ),
          initial: { x: left ? '-100%' : '100%' },
          animate: { x: 0 },
          exit: { x: left ? '-100%' : '100%' },
          transition: { duration: 0.5, ease },
        }
      : {
          className: cn(surface, 'fixed inset-0 m-auto h-fit max-h-[86svh] rounded-2xl shadow-[0_30px_80px_-20px_rgba(0,0,0,.4)]', CENTER_W[size] ?? CENTER_W.md),
          initial: { opacity: 0, y: 10, scale: 0.97 },
          animate: { opacity: 1, y: 0, scale: 1 },
          exit: { opacity: 0, y: 6, scale: 0.98 },
          transition: { duration: 0.25, ease },
        }

  return (
    <RD.Root open={open} onOpenChange={(o) => !o && close()}>
      <AnimatePresence>
        {open && (
          <RD.Portal forceMount>
            <RD.Overlay asChild forceMount>
              <motion.div
                className={cn('fixed inset-0 bg-(--ui--surface-dialog-backdrop) backdrop-blur-[2px]', z)}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
              />
            </RD.Overlay>
            <RD.Content asChild forceMount aria-describedby={undefined} onOpenAutoFocus={(e) => openFocus(e, surfaceRef.current, focus)}>
              <motion.div ref={surfaceRef} {...box} className={cn(box.className, z, className)}>
                <Ctx.Provider value={{ variant, size, sheet }}>
                  {sheet && (
                    <div onPointerDown={(e) => drag.start(e)} className="flex shrink-0 cursor-grab touch-none justify-center pb-2 pt-3 active:cursor-grabbing">
                      <span className="h-1 w-10 rounded-full bg-(--ui--surface-dialog-handle)" />
                    </div>
                  )}
                  {title == null && label && <RD.Title className="sr-only">{label}</RD.Title>}
                  {title != null ? (
                    <>
                      <DialogHeader title={title} description={description} onBack={onBack}>{header}</DialogHeader>
                      <div className={cn('min-h-0 flex-1 overflow-y-auto px-5', panel ? 'py-4' : 'py-3', !footer && !panel && 'pb-5', bodyClassName)}>{children}</div>
                      {footer && <div className={cn('flex shrink-0 items-center justify-end gap-2 px-5 pb-5 pt-3', PHONE_STACK)}>{footer}</div>}
                    </>
                  ) : (
                    children
                  )}
                </Ctx.Provider>
              </motion.div>
            </RD.Content>
          </RD.Portal>
        )}
      </AnimatePresence>
    </RD.Root>
  )
}
