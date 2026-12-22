import { motion } from 'framer-motion'
import { cn } from '../../lib/utils'
import { Tooltip } from '../../components/ui'
import { ease } from './ui'

/**
 * The icon rail on the right edge of a docked editor (Website, Brand kit, Templates, Campaigns): one icon per part of what's being
 * edited, the open one on a `surface-2` pill that slides between them. `groups` is a list of lists of
 * `{ id, title, icon, detail?, dot?, muted? }`, a hairline between lists; `detail` is the tooltip's second line, `dot` a small
 * "on" marker on the icon, `muted` a part that's switched off (e.g. a hidden website section): its icon at 40% and a `warning` dot. 64px wide. `layoutId` names the sliding pill, so two rails never share one.
 */
export default function PartsRail({ label, groups, part, onPick, layoutId = 'parts-rail' }) {
  const link = (p) => {
    const on = p.id === part
    return (
      <li key={p.id}>
        <button
          onClick={() => onPick(p.id)}
          aria-label={p.title}
          aria-current={on ? 'true' : undefined}
          className={cn('group relative grid h-11 w-11 place-items-center rounded-xl transition-colors', on ? 'text-type-0' : 'text-type-2 hover:bg-surface-2 hover:text-type-0')}
        >
          {on && <motion.span layoutId={layoutId} className="absolute inset-0 rounded-xl bg-surface-2" transition={{ duration: 0.3, ease }} />}
          <p.icon size={20} weight={on ? 'fill' : 'regular'} className={cn('relative', p.muted && !on && 'opacity-40')} />
          {p.muted && <span aria-hidden className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-warning" />}
          {p.dot && <span aria-hidden className="absolute right-2 top-2 h-2 w-2 rounded-full bg-(--ui--surface-dash-preview-live) ring-2 ring-surface-1" />}
          <Tooltip side="left" title={p.title} detail={p.detail} />
        </button>
      </li>
    )
  }
  return (
    <nav aria-label={label} className="w-16 shrink-0 border-l border-border bg-surface-1">
      <ul className="flex flex-col items-center gap-2 py-3">
        {groups.map((g, i) => (
          <li key={i} className="contents">
            {i > 0 && <span aria-hidden className="block h-px w-8 bg-border" />}
            <ul className="contents">{g.map(link)}</ul>
          </li>
        ))}
      </ul>
    </nav>
  )
}
