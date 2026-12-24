import { cn } from '../../lib/utils'

// A Setting · Before · After table for "review your changes" dialogs. Reads the change-table tokens
// (--ui--{surface|text|border}-change-table-*, src/index.css).
// Spec: design-system/components/primitives/ChangeTable.md

/**
 * Rows of what changes, each with its value before and after. The header row is a pill and stays put
 * while the body scrolls (`maxHeight`, px). A row's `sub` sits under its label in small grey text (the
 * role a row belongs to). Long values (links) wrap anywhere.
 * - `columns`: the three header labels, `['Setting', 'Before', 'After']` by default.
 * - `rows`: `[{ key, label, sub?, before, after }]`; `before` / `after` are nodes ('—' when empty).
 */
export function ChangeTable({ columns = ['Setting', 'Before', 'After'], rows, maxHeight = 320, caption, className }) {
  return (
    <div className={cn('overflow-y-auto overscroll-contain', className)} style={{ maxHeight }}>
      <table className="w-full table-fixed border-separate border-spacing-0 text-left">
        {caption && <caption className="sr-only">{caption}</caption>}
        <thead>
          <tr>
            {columns.map((c, i) => (
              <th
                key={c}
                scope="col"
                className={cn(
                  'sticky top-0 z-[1] bg-(--ui--surface-change-table-head) px-3 py-2 text-12-m text-(--ui--text-change-table-head)',
                  i === 0 && 'w-[36%] rounded-l-full pl-4',
                  i === columns.length - 1 && 'rounded-r-full pr-4',
                )}
              >
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.key ?? r.label} className="align-top [&:not(:last-child)>*]:border-b [&>*]:border-(--ui--border-change-table-row)">
              <th scope="row" className="py-3 pl-4 pr-3 font-normal">
                <span className="block text-13-m text-(--ui--text-change-table-label)">{r.label}</span>
                {r.sub && <span className="mt-0.5 block text-12-r text-(--ui--text-change-table-sub)">{r.sub}</span>}
              </th>
              <td className="px-3 py-3 text-13-r text-(--ui--text-change-table-before) [overflow-wrap:anywhere]">{r.before ?? '—'}</td>
              <td className="py-3 pl-3 pr-4 text-13-m text-(--ui--text-change-table-after) [overflow-wrap:anywhere]">{r.after ?? '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
