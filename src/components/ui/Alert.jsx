import { CheckCircle, Info, Warning, WarningCircle, X } from '@phosphor-icons/react'
import { cn } from '../../lib/utils'
import { Button } from './Button'
import { IconButton } from './IconButton'

// Inline alert banner. Reads the L1 alert tokens (--ui--{surface|text}-alert-{tone}, src/index.css).
// Spec: design-system/components/primitives/Alert.md

// Fill, text and default icon per tone.
const TONES = {
  neutral: { box: 'bg-(--ui--surface-alert-neutral) text-(--ui--text-alert-neutral)', icon: Info },
  info: { box: 'bg-(--ui--surface-alert-info) text-(--ui--text-alert-info)', icon: Info },
  success: { box: 'bg-(--ui--surface-alert-success) text-(--ui--text-alert-success)', icon: CheckCircle },
  warning: { box: 'bg-(--ui--surface-alert-warning) text-(--ui--text-alert-warning)', icon: Warning },
  error: { box: 'bg-(--ui--surface-alert-error) text-(--ui--text-alert-error)', icon: WarningCircle },
}
export const ALERT_TONES = Object.keys(TONES)

// Padding, radius, gap, type, icon size and the actions' size per size. The icon sits in a box one line tall
// (`h-[1lh]`) in the first line's own type, so it's centred on that line with or without a title.
const SIZES = {
  sm: { box: 'gap-2 rounded-lg p-2.5 text-12-r', title: 'text-12-m', icon: 14, cta: 'sm', iconCta: 'sm', actions: '-my-2 -mr-1' },
  md: { box: 'gap-2.5 rounded-xl p-3 text-13-r', title: 'text-13-m', icon: 16, cta: 'md', iconCta: 'sm', actions: '-my-1.5 -mr-1.5' },
}
export const ALERT_SIZES = Object.keys(SIZES)

/**
 * An inline banner: an icon, an optional bold `title` (the header), the message (`children`) and optional actions
 * on the right. `tone`: neutral, info, success, warning or error; each has a default icon (`icon` swaps it for
 * another Phosphor component, `icon={false}` drops it). With a title the message is a quieter second line.
 * Actions, each off until given:
 * - `cta`: a ghost `Button` with this text (`onCta` runs on click). `action` takes any node instead (Reset with
 *   its icon in Quick buy).
 * - `iconCta`: an `IconButton` at the end, `true` for ✕ or a Phosphor component to swap it. `iconCtaLabel` names
 *   it ("Dismiss" by default; it's also its tooltip), `onIconCta` runs on click.
 * Errors and warnings announce themselves (`role="alert"`), the rest are `status`.
 */
export function Alert({ tone = 'neutral', size = 'md', title, icon, action, cta, onCta, iconCta, iconCtaLabel = 'Dismiss', onIconCta, className, children }) {
  const t = TONES[tone] ?? TONES.neutral
  const s = SIZES[size] ?? SIZES.md
  const Icon = icon === false ? null : icon ?? t.icon
  const CtaIcon = iconCta === true ? X : iconCta || null
  const hasTitle = title != null && title !== '' && title !== false
  const actions = action || cta || CtaIcon
  return (
    <div role={tone === 'error' || tone === 'warning' ? 'alert' : 'status'} className={cn('flex items-start', s.box, t.box, className)}>
      {Icon && (
        <span aria-hidden className={cn('flex h-[1lh] shrink-0 items-center', hasTitle && s.title)}>
          <Icon size={s.icon} />
        </span>
      )}
      <div className="min-w-0 flex-1">
        {hasTitle && <p className={s.title}>{title}</p>}
        {children != null && <div className={cn(hasTitle && 'opacity-80')}>{children}</div>}
      </div>
      {actions && (
        <div className={cn('flex shrink-0 items-center gap-1', s.actions)}>
          {action ?? (cta && <Button variant="ghost" size={s.cta} onClick={onCta}>{cta}</Button>)}
          {CtaIcon && <IconButton variant="ghost" size={s.iconCta} icon={CtaIcon} label={iconCtaLabel} onClick={onIconCta} />}
        </div>
      )}
    </div>
  )
}
