import { isValidElement, useId, useState } from 'react'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import { CaretDown, Plus, Minus } from '@phosphor-icons/react'
import { cn } from '../../lib/utils'
import { cornerClass, useCorner } from './corners'

export { Button, buttonVariants, BUTTON_VARIANTS, BUTTON_SIZES, BUTTON_CORNERS, ICON_POSITIONS } from './Button'
export { IconButton, ICON_BUTTON_VARIANTS, ICON_BUTTON_SIZES, ICON_BUTTON_CORNERS } from './IconButton'
import { REVEALS } from './interactions'
export { INTERACTIONS, INTERACTION_NAMES, REVEALS, REVEAL_NAMES, RevealMedia, APP_EASE } from './interactions'
export { CORNERS, CORNER_NAMES, cornerClass, CornerProvider, useCorner } from './corners'

export const BADGE_ICON_POSITIONS = ['left', 'right']
export const BADGE_SIZES = ['xs', 'sm', 'md', 'lg']
export const BADGE_TONES = ['muted', 'neutral', 'dark', 'success', 'warn', 'danger', 'info', 'overlay']

// Each tone: fill, text, and the 0.5px stroke in its own fill (invisible) so `sm` and `lg` are the same height in
// every tone. `neutral` and `overlay` also draw an edge as a ring, which takes no layout space.
const BADGE_TONE_CLASSES = {
  // Quiet labels: "Hidden", "Draft", "Qty 2", "12 photos"
  muted: 'bg-(--ui--surface-badge-muted) text-(--ui--text-badge-muted) border-(color:--ui--surface-badge-muted)',
  // "Free", "Cancelled", the plan name
  neutral: 'bg-(--ui--surface-badge-neutral) text-(--ui--text-badge-neutral) border-(color:--ui--surface-badge-neutral) ring-(length:--stroke) ring-(color:--ui--border-badge-neutral)',
  // Prices and the one highlight: "$15", "Yours", "Most loved"
  dark: 'bg-(--ui--surface-badge-dark) text-(--ui--text-badge-dark) border-(color:--ui--surface-badge-dark)',
  // Good news: "Save 20%", "Confirmed", "Published"
  success: 'bg-(--ui--surface-badge-success) text-(--ui--text-badge-success) border-(color:--ui--surface-badge-success)',
  // Needs attention: "Pending", "Not set up"
  warn: 'bg-(--ui--surface-badge-warn) text-(--ui--text-badge-warn) border-(color:--ui--surface-badge-warn)',
  // Went wrong: "Failed"
  danger: 'bg-(--ui--surface-badge-danger) text-(--ui--text-badge-danger) border-(color:--ui--surface-badge-danger)',
  // On its way: "Shipped", "In transit"
  info: 'bg-(--ui--surface-badge-info) text-(--ui--text-badge-info) border-(color:--ui--surface-badge-info)',
  // Frosted white over a photo or mockup: "Bestseller", "× 2". White in any theme.
  overlay: 'bg-(--ui--surface-badge-overlay) text-(--ui--text-badge-overlay) border-(color:--ui--surface-badge-overlay) ring-(length:--stroke) ring-(color:--ui--border-badge-overlay) backdrop-blur',
}

const BADGE_SIZE_CLASSES = {
  // 16px: statuses and prices next to a title.
  xs: 'shrink-0 px-2 py-0.5 text-11-sb tabular-nums',
  // 18px: store labels (product, package and cart lines).
  sm: 'border-(length:--stroke) px-2.5 py-0.5 text-11-m',
  // 20px: dashboard list rows and tiles.
  md: 'h-5 shrink-0 px-2 text-11-sb tabular-nums',
  // 30px (13-M has a 20px line): store labels on phones, where `sm` is hard to read.
  lg: 'border-(length:--stroke) px-3 py-1 text-13-m',
}

/**
 * Short, non-interactive label: a status, price or fact next to a title, or a label over a photo.
 * `tone`: muted, neutral (default), dark, success, warn, danger, info, overlay (frosted white, on photos).
 * `size`: xs (16px), sm (18px, default), md (20px), lg (30px). `corner`: `pill` (default), `rounded` (4px) or `sharp`.
 * `icon` (a Phosphor component, 12px bold — 14px at `lg` — or an element) with `iconPosition` `left` (default) or `right`.
 */
export function Badge({ className, tone = 'neutral', corner: cornerProp, size = 'sm', icon: Icon, iconPosition = 'left', children }) {
  const corner = useCorner(cornerProp)
  const glyph = Icon && (isValidElement(Icon) ? Icon : <Icon size={size === 'lg' ? 14 : 12} weight="bold" className="shrink-0" />)
  const right = iconPosition === 'right'
  return (
    <span className={cn('inline-flex items-center gap-1', BADGE_SIZE_CLASSES[size] ?? BADGE_SIZE_CLASSES.sm, glyph && (right ? 'pr-2' : 'pl-2'), cornerClass(corner), BADGE_TONE_CLASSES[tone] ?? BADGE_TONE_CLASSES.neutral, className)}>
      {glyph && !right && glyph}
      {children}
      {glyph && right && glyph}
    </span>
  )
}

/** `as` sets the element (default `p`); pass `span` inside a button or a flex row. */
/** `tone`: `default` (`type-2`) or `subtle` (`type-3`, lighter: group headings in dense UI like the dashboard sidebar). */
export const Eyebrow = ({ as: Tag = 'p', tone = 'default', children, className }) => (
  <Tag className={cn('flex items-center gap-2 text-12-sb uppercase', tone === 'subtle' ? 'text-(--ui--text-eyebrow-subtle)' : 'text-(--ui--text-eyebrow)', className)}>
    {children}
  </Tag>
)

const ease = [0.22, 1, 0.36, 1]

/**
 * Plays an entrance from the interaction library's `REVEALS` once, the first time it scrolls into view.
 * `effect`: `fade` (default: fades in and rises `y` px), `blur`, `color`, `pop`, `align`, `zoom`, `parallax`,
 * `unveil` or `none`. Wrap a picture inside it in `RevealMedia` for the effects that move the picture
 * (`zoom`, `unveil`, `parallax`); the wrapper should clip (`overflow-hidden`). Off under reduced motion.
 */
export function Reveal({ children, effect = 'fade', delay = 0, y = 28, className, as = 'div', ...rest }) {
  const C = motion[as]
  const reduce = useReducedMotion()
  const fx = REVEALS[effect] ?? REVEALS.fade
  if (reduce || !fx.box) return <C className={className} {...rest}>{children}</C>
  const variants = effect === 'fade' ? { hidden: { ...fx.box.hidden, y }, show: fx.box.show } : fx.box
  return (
    <C
      initial="hidden"
      whileInView="show"
      variants={variants}
      viewport={{ once: true, margin: '0px 0px -10% 0px' }}
      transition={{ duration: fx.duration, ease, delay }}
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

/**
 * `expanded` opens every item (the dashboard preview uses it while you edit their text). `topRule={false}` drops the
 * hairline above the first item, for a list that opens straight under a pane's tabs (the dashboard's Gallery info).
 */
export function Accordion({ items, className, defaultOpen = -1, expanded = false, topRule = true }) {
  const [state, setOpen] = useState(defaultOpen)
  const open = (i) => expanded || state === i
  return (
    <div className={cn('divide-y-(length:--stroke) divide-(color:--ui--border-accordion) border-b-(length:--stroke) border-(color:--ui--border-accordion)', topRule && 'border-t-(length:--stroke)', className)}>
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
    <section className={cn(!flush && 'rounded-2xl border-(length:--stroke) border-(color:--ui--border-card) bg-(--ui--surface-card)', className)}>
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
            {footer && <div className={cn('border-t-(length:--stroke) border-(color:--ui--border-card) py-4', px)}>{footer}</div>}
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}

export { Field, FIELD_SIZE_NAMES, FIELD_VARIANT_NAMES } from './Field'
export { Select, BottomSheet } from './Select'
export { Menu } from './Menu'
export { Popover, useIsPhone } from './Popover'
export { BottomCTA, PHONE_STACK, BOTTOM_CTA_VAR } from './BottomCTA'
export { TemplateCard } from './TemplateCard'
export { PhotoTile } from './PhotoTile'
export { Slider, SLIDER_SIZES } from './Slider'
export { Progress, StepProgress, PROGRESS_SIZES } from './Progress'
export { Stepper, STEPPER_SIZES, STEPPER_CORNERS } from './Stepper'
export { Alert, ALERT_TONES, ALERT_SIZES } from './Alert'
export { ChangeTable } from './ChangeTable'
export { PromoBanner, PROMO_TYPES, PROMO_TONES } from './PromoBanner'
export { Toast, ToastStack } from './Toast'
export { Tooltip, TOOLTIP_SIDES } from './Tooltip'
export { Coachmark, COACHMARK_SIDES } from './Coachmark'
export { Carousel } from './Carousel'
export { Dialog, DialogHeader, DialogBody, DialogFooter, DialogClose, DIALOG_VARIANTS, DIALOG_SIZES, DIALOG_SIDES } from './Dialog'
export { Avatar, AvatarStack, AVATAR_SIZES, AVATAR_TONES, initialsOf } from './Avatar'
export { AccountButton } from './AccountButton'
export { Section, Label } from './Section'
export { Swatches, SWATCH_SIZES, SWATCH_SHAPES } from './Swatches'
export { ChoiceCard, ChoiceGroup, CHOICE_SIZES, CHOICE_TITLE_SIZES, CHOICE_TITLE_TONES, CHOICE_VARIANTS, CHOICE_LAYOUTS, CHOICE_CONTROLS, CHOICE_TRAILING } from './ChoiceCard'
export { Tab, Tabs, TAB_SIZE_NAMES, TAB_VARIANTS, Chip, CHIP_ICON_POSITIONS, CountBadge, COUNT_BADGE_TONES, Checkbox, Radio, Switch, Spinner } from './atoms'
