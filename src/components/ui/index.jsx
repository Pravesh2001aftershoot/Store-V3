import { useId, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { CaretDown, Plus, Minus } from '@phosphor-icons/react'
import { cn } from '../../lib/utils'
import { cornerClass } from './corners'

export { Button, buttonVariants, BUTTON_VARIANTS, BUTTON_SIZES, BUTTON_CORNERS, ICON_POSITIONS } from './Button'
export { IconButton, ICON_BUTTON_VARIANTS, ICON_BUTTON_SIZES, ICON_BUTTON_CORNERS } from './IconButton'
export { INTERACTIONS, INTERACTION_NAMES } from './interactions'
export { CORNERS, CORNER_NAMES, cornerClass } from './corners'

/** Small label over a photo or card ("Sold out", "New"). `corner`: `pill` (default), `rounded` (4px) or `sharp`. */
export function Badge({ className, tone = 'default', corner = 'pill', children }) {
  const tones = {
    default: 'bg-(--ui--surface-badge-default) text-(--ui--text-badge-default) border border-(color:--ui--border-badge-default) backdrop-blur',
    dark: 'bg-(--ui--surface-badge-dark) text-(--ui--text-badge-dark)',
    success: 'bg-(--ui--surface-badge-success) text-(--ui--text-badge-success)',
    muted: 'bg-(--ui--surface-badge-muted) text-(--ui--text-badge-muted)',
  }
  return (
    <span className={cn('inline-flex items-center gap-1 px-2.5 py-0.5 text-11-m', cornerClass(corner), tones[tone], className)}>
      {children}
    </span>
  )
}

export const Eyebrow = ({ children, className }) => (
  <p className={cn('flex items-center gap-2 text-12-sb uppercase text-(--ui--text-eyebrow)', className)}>
    {children}
  </p>
)

const ease = [0.22, 1, 0.36, 1]

export function Reveal({ children, delay = 0, y = 28, className, as = 'div', ...rest }) {
  const C = motion[as]
  return (
    <C
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -10% 0px' }}
      transition={{ duration: 0.9, ease, delay }}
      className={className}
      {...rest}
    >
      {children}
    </C>
  )
}

/** Word-by-word masked reveal used for large headings. */
export function SplitText({ text, className, delay = 0, as = 'h1' }) {
  const C = motion[as]
  const words = text.split(' ')
  // Once the words start rising in, words added later (the dashboard's live preview, as someone types)
  // show straight away instead of waiting for an entrance that already started.
  const [shown, setShown] = useState(false)
  return (
    <C className={className} initial="hidden" whileInView="show" viewport={{ once: true }} onViewportEnter={() => setShown(true)} transition={{ staggerChildren: 0.06, delayChildren: delay }}>
      {words.map((w, i) => (
        <span key={i} className="inline-block overflow-hidden pb-[0.08em] align-bottom">
          <motion.span
            className="inline-block"
            {...(shown ? { initial: false, animate: 'show' } : {})}
            variants={{ hidden: { y: '110%' }, show: { y: 0, transition: { duration: 0.9, ease } } }}
          >
            {w}
            {i < words.length - 1 ? ' ' : ''}
          </motion.span>
        </span>
      ))}
    </C>
  )
}

export function AnimatedNumber({ value, format = (n) => n }) {
  return (
    <span className="relative inline-flex overflow-hidden tabular-nums">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={value}
          initial={{ y: '100%', opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: '-100%', opacity: 0 }}
          transition={{ duration: 0.35, ease }}
          className="inline-block"
        >
          {format(value)}
        </motion.span>
      </AnimatePresence>
    </span>
  )
}

/** `expanded` opens every item (the dashboard preview uses it while you edit their text). */
export function Accordion({ items, className, defaultOpen = -1, expanded = false }) {
  const [state, setOpen] = useState(defaultOpen)
  const open = (i) => expanded || state === i
  return (
    <div className={cn('divide-y divide-(color:--ui--border-accordion) border-y border-(color:--ui--border-accordion)', className)}>
      {items.map((it, i) => (
        <div key={it.id ?? it.q}>
          <button
            onClick={() => setOpen(state === i ? -1 : i)}
            className="flex w-full items-center justify-between gap-4 py-5 text-left text-16-m text-(--ui--text-accordion-question)"
            aria-expanded={open(i)}
          >
            {it.q}
            <span className="relative grid h-7 w-7 shrink-0 place-items-center rounded-full bg-(--ui--surface-accordion-toggle)">
              <motion.span animate={{ rotate: open(i) ? 90 : 0, opacity: open(i) ? 0 : 1 }} className="absolute">
                <Plus size={16} weight="bold" />
              </motion.span>
              <Minus size={16} weight="bold" className={cn('transition-opacity', open(i) ? 'opacity-100' : 'opacity-0')} />
            </span>
          </button>
          <AnimatePresence initial={false}>
            {open(i) && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.4, ease }}
                className="overflow-hidden"
              >
                <div className="pb-5 pr-10 text-14-r-p text-(--ui--text-accordion-answer)">{it.a}</div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      ))}
    </div>
  )
}

/**
 * A bordered card whose header collapses it: the title (and an optional quiet `aside`) on the left, a
 * caret on the right that turns while open. The body and the `footer` (actions above a hairline)
 * open and close in height. Open on first render unless `defaultOpen={false}`. `flush` drops the border,
 * fill and side padding, for a collapsible section inside another card (the order confirmation's Price summary).
 */
export function CollapsibleCard({ title, aside, footer, defaultOpen = true, flush = false, className, children }) {
  const [open, setOpen] = useState(defaultOpen)
  const id = useId()
  const px = flush ? 'px-0' : 'px-5'
  return (
    <section className={cn(!flush && 'rounded-2xl border border-(color:--ui--border-card) bg-(--ui--surface-card)', className)}>
      <h2>
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls={id}
          className={cn('flex w-full items-center gap-3 rounded-2xl py-4 text-left outline-none focus-visible:ring-2 focus-visible:ring-(color:--ui--border-card-focus)', px)}
        >
          <span className="min-w-0 flex-1 truncate text-16-m text-(--ui--text-card-title)">{title}</span>
          {aside && <span className="shrink-0 text-12-r text-(--ui--text-card-aside)">{aside}</span>}
          <CaretDown size={16} className={cn('shrink-0 text-(--ui--text-card-caret) transition-transform duration-300', open && 'rotate-180')} />
        </button>
      </h2>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={id}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease }}
            className="overflow-hidden"
          >
            <div className={cn(px, 'pb-4')}>{children}</div>
            {footer && <div className={cn('border-t border-(color:--ui--border-card) py-4', px)}>{footer}</div>}
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}

/**
 * Labelled text input. `hint` is a quiet line under it (hidden while `error` shows); `disabled` greys the field for read-only values.
 * `suffix`: a unit inside the field on the right (`%`), in the placeholder colour.
 * `corner`: `rounded` (6px, default), `pill` or `sharp`.
 */
export function Field({ label, error, hint, suffix, corner = 'rounded', className, ...props }) {
  return (
    <label className={cn('block', className)}>
      <span className="mb-1.5 block text-13-m text-(--ui--text-field-label)">{label}</span>
      <span className="relative block">
        <input
          {...props}
          className={cn(
            'h-11 w-full border border-(color:--ui--border-field) bg-(--ui--surface-field) px-3.5 text-14-r text-(--ui--text-field) outline-none transition placeholder:text-(--ui--text-field-placeholder) focus:border-(color:--ui--border-field-focus) focus:ring-4 focus:ring-(color:--ui--ring-field-focus) disabled:cursor-not-allowed disabled:bg-(--ui--surface-field-disabled) disabled:text-(--ui--text-field-disabled)',
            cornerClass(corner, true),
            corner === 'pill' && 'px-4',
            suffix && (corner === 'pill' ? 'pr-10' : 'pr-9'),
            error && 'border-(color:--ui--border-field-error)'
          )}
        />
        {suffix && <span className={cn('pointer-events-none absolute top-1/2 -translate-y-1/2 text-14-r text-(--ui--text-field-placeholder)', corner === 'pill' ? 'right-4' : 'right-3.5')}>{suffix}</span>}
      </span>
      {error && <span className="mt-1 block text-12-r text-(--ui--text-field-error)">{error}</span>}
      {hint && !error && <span className="mt-1 block text-12-r text-(--ui--text-field-hint)">{hint}</span>}
    </label>
  )
}
export { Select, BottomSheet } from './Select'
export { Menu } from './Menu'
export { Tab, Tabs, Chip, Tag, CountBadge, Checkbox, Radio, Spinner } from './atoms'
