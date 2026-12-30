import { Link } from 'react-router-dom'
import { Clock, DotsThree } from '@phosphor-icons/react'
import { IconButton, Menu, Badge } from '../../components/ui'
import { EmailThumb } from './EmailPreview'
import { purposeLabel } from './templates'
import { cn } from '../../lib/utils'

/**
 * One email in the library, in the Albums card's shape: a live thumbnail on a `surface-2` panel, then the name,
 * a line under it and (when it has one) when it sends. `to` is where it opens. `best` adds a "Best match" tag
 * over the thumbnail; `menu` (a `Menu` `items` array) adds a ⋯ beside the name. `doc` is the email to draw.
 */
export default function EmailCard({ doc, brand, to, title, detail, trigger, best = false, menu, menuLabel, className }) {
  return (
    <div className={cn('group relative', className)}>
      <Link to={to} className="block overflow-hidden rounded-2xl bg-surface-2 p-4">
        <div className="overflow-hidden rounded-lg bg-surface-1 shadow-[0_10px_30px_-12px_rgba(0,0,0,.35)] transition duration-500 group-hover:scale-[1.02]">
          <EmailThumb doc={doc} brand={brand} />
        </div>
        {best && <div className="absolute left-3 top-3"><Badge size="md" tone="success">Best match</Badge></div>}
      </Link>
      <div className="mt-3 flex items-start gap-2">
        <Link to={to} className="min-w-0 flex-1">
          <p className="truncate text-14-m text-type-0">{title}</p>
          <p className="mt-0.5 truncate text-12-r text-type-2">{detail ?? purposeLabel(doc.purpose)}</p>
          {trigger && (
            <p className="mt-1 flex items-center gap-1 truncate text-12-r text-type-3"><Clock size={12} className="shrink-0" />{trigger}</p>
          )}
        </Link>
        {menu && (
          <Menu
            align="end"
            title={menuLabel}
            trigger={({ toggle, open }) => <IconButton variant="ghost" size="sm" icon={DotsThree} label={menuLabel} aria-expanded={open} onClick={toggle} className="-mr-1 shrink-0" />}
            items={menu}
          />
        )}
      </div>
    </div>
  )
}
