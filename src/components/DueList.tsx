import { Link } from 'react-router-dom'
import type { Database } from '../lib/database.types.ts'
import { DUE_KIND_LABELS, daysUntil, formatDate } from '../lib/format.ts'

export type DueItem = Database['public']['Views']['due_soon']['Row']

/** Items coming due, optionally tagged with the asset they belong to. */
export default function DueList({ items, assetNames }: { items: DueItem[]; assetNames?: Map<string, string> }) {
  if (items.length === 0) return <p className="text-slate-500">Nothing due.</p>
  return (
    <ul className="divide-y divide-slate-200 rounded border border-slate-200 bg-white">
      {items.map((item) => {
        const days = item.due_on ? daysUntil(item.due_on) : 0
        const overdue = days < 0
        const asset = item.property_id ? assetNames?.get(item.property_id) : null
        return (
          <li key={`${item.source_table}-${item.source_id}-${item.kind}`} className="flex items-center justify-between gap-3 px-3 py-2">
            <div>
              <p className="font-medium">{item.title}</p>
              <p className="text-sm text-slate-500">
                {DUE_KIND_LABELS[item.kind ?? ''] ?? item.kind}
                {asset && item.property_id ? (
                  <>
                    {' · '}
                    <Link to={`/asset/${item.property_id}`} className="rounded bg-slate-100 px-1.5 py-0.5 text-xs text-slate-600">
                      {asset}
                    </Link>
                  </>
                ) : null}
              </p>
            </div>
            <div className="text-right text-sm">
              <p>{formatDate(item.due_on)}</p>
              <p className={overdue ? 'font-semibold text-red-600' : 'text-slate-500'}>
                {overdue ? `${-days}d overdue` : days === 0 ? 'today' : `in ${days}d`}
              </p>
            </div>
          </li>
        )
      })}
    </ul>
  )
}
