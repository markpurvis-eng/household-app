import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase.ts'
import type { Database } from '../lib/database.types.ts'
import { DUE_KIND_LABELS, daysUntil, formatDate, formatGBP } from '../lib/format.ts'

type DueItem = Database['public']['Views']['due_soon']['Row']
type ProjectSpend = Database['public']['Views']['project_spend']['Row']

const HORIZON_DAYS = 90

export default function Home() {
  const [due, setDue] = useState<DueItem[]>([])
  const [spend, setSpend] = useState<ProjectSpend[]>([])
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    async function load() {
      const horizon = new Date()
      horizon.setDate(horizon.getDate() + HORIZON_DAYS)
      const [d, s] = await Promise.all([
        supabase
          .from('due_soon')
          .select('*')
          .lte('due_on', horizon.toISOString().slice(0, 10))
          .order('due_on'),
        supabase.from('project_spend').select('*').order('name'),
      ])
      if (cancelled) return
      const err = d.error ?? s.error
      if (err) setError(err.message)
      else {
        setDue(d.data ?? [])
        setSpend(s.data ?? [])
      }
      setLoading(false)
    }
    load()
    return () => {
      cancelled = true
    }
  }, [])

  if (loading) return <p className="text-slate-500">Loading…</p>
  if (error) return <p className="text-red-600">{error}</p>

  return (
    <div className="space-y-8">
      <section>
        <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-slate-500">
          Due in the next {HORIZON_DAYS} days
        </h2>
        {due.length === 0 ? (
          <p className="text-slate-500">Nothing due.</p>
        ) : (
          <ul className="divide-y divide-slate-200 rounded border border-slate-200 bg-white">
            {due.map((item) => {
              const days = item.due_on ? daysUntil(item.due_on) : 0
              const overdue = days < 0
              return (
                <li key={`${item.source_table}-${item.source_id}-${item.kind}`} className="flex items-center justify-between gap-3 px-3 py-2">
                  <div>
                    <p className="font-medium">{item.title}</p>
                    <p className="text-sm text-slate-500">
                      {DUE_KIND_LABELS[item.kind ?? ''] ?? item.kind}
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
        )}
      </section>

      <section>
        <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-slate-500">Project spend</h2>
        {spend.length === 0 ? (
          <p className="text-slate-500">No projects yet.</p>
        ) : (
          <ul className="space-y-2">
            {spend.map((p) => (
              <li key={p.project_id} className="rounded border border-slate-200 bg-white px-3 py-2">
                <p className="font-medium">{p.name}</p>
                <p className="text-sm text-slate-600">
                  Budget {formatGBP(p.budget)} · Committed {formatGBP(p.committed)} · Paid {formatGBP(p.paid)}
                </p>
                <p className="text-sm text-slate-500">Remaining {formatGBP(p.budget_remaining)}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
