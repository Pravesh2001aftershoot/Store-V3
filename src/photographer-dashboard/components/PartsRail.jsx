import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { cn } from '../../lib/utils'
import { IconButton, Tooltip } from '../../components/ui'
import { ease } from './ui'

/**
 * The icon rail on the right edge of a docked editor (gallery Design, Website, Brand kit, Templates, Campaigns): one icon per
 * part of what's being edited, each a Foundations `IconButton` (`clear`, `lg`: 40px round, 20px icon); the open one sits on a
 * `surface-2` pill that slides between them. `groups` is a list of lists of `{ id, title, icon, detail?, dot?, muted? }`, a
 * hairline between lists; `detail` is the tooltip's second line, `dot` a small "on" marker on the icon, `muted` a part that's
 * switched off (e.g. a hidden website section): its icon at 40% and a `warning` dot. 64px wide. `layoutId` names the sliding
 * pill, so two rails never share one.
 *
 * `linkTo(part)` makes each part a router link (replacing the history entry) instead of calling `onPick`. `tours` puts a
 * `data-tour` name on a group, by index (`[null, 'design-looks']`), so a guided tour can point at it. `className`: layout only.
 */
export default function PartsRail({ label, groups, part, onPick, linkTo, tours, layoutId = 'parts-rail', className }) {
  const item = (p) => {
    const on = p.id === part
    const nav = linkTo ? { as: Link, to: linkTo(p), replace: true } : { onClick: () => onPick(p.id) }
    return (
      <li key={p.id}>
        <IconButton variant="clear" size="lg" label={p.title} tooltip={false} aria-current={on ? 'true' : undefined} className="relative" {...nav}>
          {on && <motion.span layoutId={layoutId} className="absolute inset-0 rounded-full bg-(--ui--surface-dash-parts-rail-pill)" transition={{ duration: 0.3, ease }} />}
          <p.icon size={20} weight={on ? 'fill' : 'regular'} className={cn('relative', on && 'text-(--ui--text-icon-clear-active)', p.muted && !on && 'opacity-40')} />
          {p.muted && <span aria-hidden className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-(--ui--surface-dash-parts-rail-muted-dot)" />}
          {p.dot && <span aria-hidden className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-(--ui--surface-dash-parts-rail-dot) ring-2 ring-(--ui--ring-dash-parts-rail-dot)" />}
          <Tooltip side="left" title={p.title} detail={p.detail} />
        </IconButton>
      </li>
    )
  }
  return (
    <nav aria-label={label} className={cn('w-16 shrink-0 border-l-(length:--stroke) border-(color:--ui--border-dash-parts-rail) bg-(--ui--surface-dash-parts-rail)', className)}>
      <ul className="flex flex-col items-center gap-2 py-3">
        {groups.map((g, i) => (
          <li key={i} className="flex flex-col items-center gap-2">
            {i > 0 && <span aria-hidden className="block h-px w-8 bg-(--ui--border-dash-parts-rail-divider)" />}
            <ul data-tour={tours?.[i] ?? undefined} className="flex flex-col items-center gap-2">{g.map(item)}</ul>
          </li>
        ))}
      </ul>
    </nav>
  )
}
