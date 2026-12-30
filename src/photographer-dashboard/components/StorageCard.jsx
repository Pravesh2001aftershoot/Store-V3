import { Link } from 'react-router-dom'
import { Database } from '@phosphor-icons/react'
import { Button, Badge, Tooltip } from '../../components/ui'
import { cn } from '../../lib/utils'

/** "38.4" for 38.4, "100" for 100: storage figures keep one decimal only when they need it. */
const gb = (n) => `${Math.round(n * 10) / 10}`

/** The ring round the icon: 44px box, 3px stroke. */
const RING = 44
const STROKE = 3
const R = (RING - STROKE) / 2
const C = 2 * Math.PI * R

/**
 * The plan's storage, at the foot of the dashboard sidebar.
 *
 * Full (`compact` false): a card with a 44px database disc whose border is the meter (a 3px ring
 * that fills clockwise from 12 o'clock), beside it "38.4 / 100 GB used" over the plan name in a
 * neutral `Badge` (`xs`), then a full-width "Manage storage" button linking to `to`.
 * Compact (the icon rail): the database icon over "38% used", the whole thing a link to `to`;
 * hovering or focusing it shows a `Tip` to the right with the plan and the full figures.
 */
export default function StorageCard({ plan, used, total, to, compact = false, className }) {
  const pct = total > 0 ? Math.min(100, Math.max(0, (used / total) * 100)) : 0
  const summary = `${gb(used)} / ${gb(total)} GB used`

  if (compact) {
    return (
      <Link
        to={to}
        aria-label={`Storage: ${summary}, ${plan} plan`}
        className={cn('group relative flex flex-col items-center gap-1 rounded-lg py-2 text-(--ui--text-dash-storage-link) transition hover:bg-(--ui--surface-dash-storage-link-hover) hover:text-(--ui--text-dash-storage-link-hover)', className)}
      >
        <Database size={20} />
        <span className="text-11-m tabular-nums">{Math.round(pct)}% used</span>
        <Tooltip side="right" title={`${plan} plan`} detail={summary} />
      </Link>
    )
  }

  return (
    <div className={cn('rounded-xl border-(length:--stroke) border-(color:--ui--border-dash-storage-card) bg-(--ui--surface-dash-storage-card) px-2.5 py-3', className)}>
      <div className="flex items-center gap-3">
        <span
          role="meter"
          aria-label="Storage used"
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={used}
          aria-valuetext={summary}
          className="relative grid h-11 w-11 shrink-0 place-items-center"
        >
          <svg viewBox={`0 0 ${RING} ${RING}`} className="absolute inset-0 -rotate-90" aria-hidden>
            <circle cx={RING / 2} cy={RING / 2} r={R} fill="none" strokeWidth={STROKE} className="stroke-(color:--ui--border-dash-storage-ring-track)" />
            <circle
              cx={RING / 2}
              cy={RING / 2}
              r={R}
              fill="none"
              strokeWidth={STROKE}
              strokeLinecap="round"
              strokeDasharray={C}
              strokeDashoffset={C * (1 - pct / 100)}
              className="stroke-(color:--ui--border-dash-storage-ring) transition-[stroke-dashoffset] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
            />
          </svg>
          <span className="grid h-8 w-8 place-items-center rounded-full bg-(--ui--surface-dash-storage-icon) text-(--ui--text-dash-storage-icon)">
            <Database size={16} />
          </span>
        </span>
        <div className="flex min-w-0 flex-1 flex-col items-start gap-1">
          <p className="max-w-full truncate text-13-m tabular-nums text-(--ui--text-dash-storage-summary)">{summary}</p>
          <Badge size="xs" className="uppercase">{plan}</Badge>
        </div>
      </div>
      <Button as={Link} to={to} variant="secondary" size="md" className="mt-3 w-full">Manage storage</Button>
    </div>
  )
}
