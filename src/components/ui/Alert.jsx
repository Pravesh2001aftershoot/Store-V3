import { CheckCircle, Info, Warning, WarningCircle } from '@phosphor-icons/react'
import { cn } from '../../lib/utils'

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

// Padding, radius, gap, type and icon size per size.
const SIZES = {
  sm: { box: 'gap-2 rounded-lg p-2.5 text-12-r', title: 'text-12-m', icon: 14, nudge: 'mt-px' },
  md: { box: 'gap-2.5 rounded-xl p-3 text-13-r', title: 'text-13-m', icon: 16, nudge: 'mt-0.5' },
}
export const ALERT_SIZES = Object.keys(SIZES)

/**
 * An inline banner: an icon, an optional bold `title`, the message (`children`) and an optional `action`
 * (a ghost `Button`, e.g. Reset) on the right. `tone`: neutral, info, success, warning or error; each has a
 * default icon (`icon` swaps it for another Phosphor component, `icon={false}` drops it). With a title the
 * message is a quieter second line. Errors and warnings announce themselves (`role="alert"`), the rest are `status`.
 */
export function Alert({ tone = 'neutral', size = 'md', title, icon, action, className, children }) {
  const t = TONES[tone] ?? TONES.neutral
  const s = SIZES[size] ?? SIZES.md
  const Icon = icon === false ? null : icon ?? t.icon
  return (
    <div role={tone === 'error' || tone === 'warning' ? 'alert' : 'status'} className={cn('flex items-start', s.box, t.box, className)}>
      {Icon && <Icon size={s.icon} className={cn('shrink-0', s.nudge)} />}
      <div className="min-w-0 flex-1">
        {title && <p className={s.title}>{title}</p>}
        {children != null && <div className={cn(title && 'opacity-80')}>{children}</div>}
      </div>
      {action && <div className="-my-1 -mr-1.5 shrink-0">{action}</div>}
    </div>
  )
}
