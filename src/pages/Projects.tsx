import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase.ts'
import { formatDate, formatGBP } from '../lib/format.ts'
import { linkBtn } from '../lib/ui.ts'
import AssetBanner from '../components/AssetBanner.tsx'
import { useAssetParam } from '../lib/useAssetParam.ts'
import { focusCls, useFocusId, useScrollToFocus } from '../lib/useFocus.ts'

interface ProjectRow {
  id: string
  name: string
  status: string
  budget: number | null
  start_date: string | null
  end_date: string | null
  properties: { name: string } | null
}

export default function Projects() {
  const assetFilter = useAssetParam()
  const [rows, setRows] = useState<ProjectRow[]>([])
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    async function load() {
      let query = supabase
        .from('projects')
        .select('id, name, status, budget, start_date, end_date, properties(name)')
        .order('created_at', { ascending: false })
      if (assetFilter) query = query.eq('property_id', assetFilter)
      const { data, error: err } = await query
      if (cancelled) return
      if (err) setError(err.message)
      else setRows(data as unknown as ProjectRow[])
      setLoading(false)
    }
    load()
    return () => {
      cancelled = true
    }
  }, [assetFilter])

  const focus = useFocusId()
  useScrollToFocus(!loading)

  if (loading) return <p className="text-slate-500">Loading…</p>
  if (error) return <p className="text-red-600">{error}</p>

  return (
    <div className="space-y-3">
      <AssetBanner />
      <h2 className="text-lg font-semibold">Projects</h2>
      {rows.length === 0 ? (
        <p className="text-slate-500">No projects yet.</p>
      ) : (
        <ul className="space-y-2">
          {rows.map((p) => (
            <li key={p.id} id={`item-${p.id}`} className={`rounded border border-slate-200 bg-white px-3 py-2 ${focusCls(p.id, focus)}`}>
              <div className="flex items-center justify-between gap-3">
                <p className="font-medium">{p.name}</p>
                <span className="rounded bg-slate-100 px-2 py-0.5 text-xs text-slate-600">
                  {p.status.replace('_', ' ')}
                </span>
              </div>
              <p className="text-sm text-slate-500">
                {p.properties?.name ?? 'No property'} · Budget {formatGBP(p.budget)}
                {p.start_date ? ` · ${formatDate(p.start_date)}` : ''}
                {p.end_date ? ` to ${formatDate(p.end_date)}` : ''}
              </p>
              <Link to={`/jobs?project=${p.id}&status=all`} className={linkBtn}>
                View jobs
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
