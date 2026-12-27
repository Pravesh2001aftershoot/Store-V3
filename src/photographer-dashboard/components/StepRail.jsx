import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { ArrowLeft } from '@phosphor-icons/react'
import { cn } from '../../lib/utils'
import { IconButton, Tooltip } from '../../components/ui'
import { useTopOffset } from '../lib/hooks'
import { ease } from './ui'

/**
 * The icon-only step rail docked on the left edge of a workspace (the gallery editor): a Back link, a divider, then the
 * steps as tabs, and `footer` pinned to the bottom (the gallery's Take the tour button). Each is a Foundations
 * `IconButton` (`clear`, `lg`: 40px round, 20px icon) rendered as a router `Link`; the current step sits on a `primary`
 * pill that slides between steps. Sticky under the phone top bar (`useTopOffset`) at full screen height; 64px wide,
 * 56px on phones. Tooltips open to the right.
 *
 * `steps`: `{ id, label, icon, hint? }`; each links to `${base}/${id}` and carries `data-tour="step-<id>"`. `step`: the
 * current id. `back`: `{ to, label, title, detail }` (leave out for no Back). `top` overrides the sticky offset.
 */
export default function StepRail({ steps, step, base, back, footer, label = 'Steps', layoutId = 'step-rail', top: topProp, className }) {
  const autoTop = useTopOffset()
  const top = topProp ?? autoTop
  return (
    <nav
      aria-label={label}
      className={cn('sticky z-30 flex w-14 shrink-0 flex-col self-start border-r-(length:--stroke) border-(color:--ui--border-dash-step-rail) bg-(--ui--surface-dash-step-rail) md:w-16', className)}
      style={{ top, height: `calc(100svh - ${top}px)` }}
    >
      {back && (
        <>
          <div className="flex justify-center pt-3">
            <IconButton as={Link} to={back.to} variant="clear" size="lg" label={back.label} tooltip={false} className="relative">
              <ArrowLeft size={20} />
              <Tooltip side="right" title={back.title ?? 'Back'} detail={back.detail} />
            </IconButton>
          </div>
          <span aria-hidden className="mx-auto my-2 block h-px w-8 bg-(--ui--border-dash-step-rail-divider)" />
        </>
      )}
      <ul className={cn('flex flex-col items-center gap-2 pb-3', !back && 'pt-3')}>
        {steps.map((s) => {
          const active = s.id === step
          const Icon = s.icon
          return (
            <li key={s.id}>
              <IconButton
                as={Link}
                to={`${base}/${s.id}`}
                variant="clear"
                size="lg"
                label={s.label}
                tooltip={false}
                data-tour={`step-${s.id}`}
                aria-current={active ? 'page' : undefined}
                className="relative"
              >
                {active && <motion.span layoutId={layoutId} className="absolute inset-0 rounded-full bg-(--ui--surface-dash-step-rail-pill)" transition={{ duration: 0.35, ease }} />}
                <Icon size={20} weight={active ? 'fill' : 'regular'} className={cn('relative', active && 'text-(--ui--text-dash-step-rail-pill)')} />
                <Tooltip side="right" title={s.label} detail={s.hint} />
              </IconButton>
            </li>
          )
        })}
      </ul>
      {footer && <div className="mt-auto flex justify-center pb-3">{footer}</div>}
    </nav>
  )
}
