import { createContext, forwardRef, isValidElement, useContext, useEffect, useRef, useState } from 'react'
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

const Ctx = createContext({ variant: 'center', size: 'md', sheet: false, touch: false })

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

/*
 * A Dialog is three parts, top to bottom: `DialogHeader` (fixed), `DialogBody` (the slot: anything, and the only
 * part that scrolls) and `DialogFooter` (fixed). Put them inside `<Dialog>` yourself, or pass `title` / `footer`
 * to `Dialog` and it lays out the same three parts around `children`.
 */

/**
 * The header, fixed above the body. Left to right:
 * - `onBack`: a ← button (`backLabel`, "Back").
 * - `icon`: a Phosphor icon in a 40px `surface-2` circle (or any element: an Avatar, a thumbnail).
 * - `title`, and `description`: the sub-text under it.
 * - `actions`: a slot for more controls before ✕: `IconButton`s, text `Button`s, a `Menu`.
 * - ✕, unless `closable={false}`.
 * `children` sit under the row (Quick buy's step bars). Panels get a divider under it.
 */
export function DialogHeader({ title, description, icon: Icon, actions, onBack, backLabel = 'Back', closable = true, children, className }) {
  const { variant, size, sheet, touch } = useContext(Ctx)
  const panel = variant === 'panel'
  const big = !panel && !sheet && size !== 'sm'
  // ← and ✕: 36px, or 40px on phones when the Dialog is `touch`.
  const control = touch ? 'lg' : 'md'
  return (
    <div className={cn('shrink-0 px-5', panel ? 'border-b border-(--ui--border-dialog-header) pb-3 pt-4' : sheet ? 'pb-2 pt-1' : 'pb-2 pt-5', className)}>
      <div className={cn('flex gap-3', panel || Icon ? 'items-center' : 'items-start')}>
        {onBack && <IconButton variant="ghost" size={control} icon={ArrowLeft} label={backLabel} onClick={onBack} className="-ml-1.5 -mr-1 text-(--ui--text-dialog-title)" />}
        {Icon && (
          <span className="grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-full bg-(--ui--surface-dialog-icon) text-(--ui--text-dialog-icon)">
            {isValidElement(Icon) ? Icon : <Icon size={20} />}
          </span>
        )}
        <div className={cn('min-w-0 flex-1', !panel && !Icon && 'pt-1')}>
          <RD.Title className={cn('text-(--ui--text-dialog-title)', panel ? 'truncate text-16-sb' : big ? 'text-20-m' : 'text-16-sb')}>{title}</RD.Title>
          {description && <p className={cn('text-12-r text-(--ui--text-dialog-description)', panel && 'truncate')}>{description}</p>}
        </div>
        {(actions || closable) && (
          <div className={cn('flex shrink-0 items-center gap-1', !panel && '-mr-1')}>
            {actions}
            {closable && (
              <RD.Close asChild>
                <IconButton size={control} icon={X} label="Close" />
              </RD.Close>
            )}
          </div>
        )}
      </div>
      {children}
    </div>
  )
}

/**
 * The body: a slot for any content. It takes the height left between the header and footer and scrolls on its
 * own. `padded` (default) gives it the Dialog's 20px sides (12px top and bottom in a card, 16px in a panel, 20px
 * at the bottom when nothing follows it); `padded={false}` for content that runs edge to edge or pads itself.
 * Forwards its ref (to reset the scroll between steps).
 */
export const DialogBody = forwardRef(function DialogBody({ padded = true, className, children, ...props }, ref) {
  const { variant } = useContext(Ctx)
  return (
    <div ref={ref} className={cn('min-h-0 flex-1 overflow-y-auto', padded && cn('px-5', variant === 'panel' ? 'py-4' : 'py-3 last:pb-5'), className)} {...props}>
      {children}
    </div>
  )
})

/**
 * The footer, fixed under the body, with two slots: `start` (left) and `end` (right; `children` go here too).
 * Either takes anything: a `Checkbox`, `IconButton`s, text `Button`s, a note or a total.
 * - `stack` (default `true`): on phones, `start` sits on top and the `end` buttons stack full width, primary on
 *   top (write the secondary first). `stack={false}` keeps one row on phones (icon buttons, "Clear" + one action),
 *   and the `end` text buttons grow to fill the row beside `start` (full width when there's no `start`).
 * Panels get a divider above it and room for the phone's home bar.
 */
export function DialogFooter({ start, end, stack = true, className, children }) {
  const { variant } = useContext(Ctx)
  const right = end ?? children
  return (
    <div
      className={cn(
        'flex shrink-0 items-center gap-3 px-5',
        variant === 'panel' ? 'border-t border-(--ui--border-dialog-header) pb-[calc(12px+env(safe-area-inset-bottom))] pt-3' : 'pb-5 pt-3',
        stack && 'max-sm:flex-col max-sm:items-stretch',
        className
      )}
    >
      {/* `max-w-none` on the items: a Button is `max-w-full`, so one pulled to the edge with a negative margin
          (a ghost "Clear" at `-ml-2`) would be capped at its own margin box and truncate ("Cl…"). */}
      {start && <div className="flex min-w-0 items-center gap-2 *:max-w-none">{start}</div>}
      {right && (
        <div
          className={cn(
            'ml-auto flex shrink-0 items-center gap-2',
            // On phones: stacked, full width; or, in one row, text buttons fill what `start` leaves (icon buttons keep their size).
            stack ? cn('max-sm:ml-0', PHONE_STACK) : 'max-sm:flex-1 max-sm:[&>button:not([aria-label])]:flex-1'
          )}
        >
          {right}
        </div>
      )}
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
 * - Compose it: `<DialogHeader>`, `<DialogBody>` (any content; it scrolls) and `<DialogFooter>` as children.
 *   Pass `label` if there's no header at all.
 * - Or the shortcut: with a `title` it builds those three parts itself: the header (plus `description`, `onBack`,
 *   and `header` under the row), `children` in the body, `footer` in the footer's right slot and `footerStart`
 *   in its left slot (a `Checkbox`, `IconButton`s).
 * - `touch`: on phones (< 640) the header's ← and ✕ are 40px instead of 36px (the store's 40px tap areas).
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
  footerStart,
  label,
  initialFocus,
  touch = false,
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
                <Ctx.Provider value={{ variant, size, sheet, touch: touch && phone }}>
                  {sheet && (
                    <div onPointerDown={(e) => drag.start(e)} className="flex shrink-0 cursor-grab touch-none justify-center pb-2 pt-3 active:cursor-grabbing">
                      <span className="h-1 w-10 rounded-full bg-(--ui--surface-dialog-handle)" />
                    </div>
                  )}
                  {title == null && label && <RD.Title className="sr-only">{label}</RD.Title>}
                  {title != null ? (
                    <>
                      <DialogHeader title={title} description={description} onBack={onBack}>{header}</DialogHeader>
                      <DialogBody className={bodyClassName}>{children}</DialogBody>
                      {(footer || footerStart) && <DialogFooter start={footerStart}>{footer}</DialogFooter>}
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
