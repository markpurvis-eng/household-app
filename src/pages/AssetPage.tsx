import { DUE_DAYS, dueHorizonDate } from '../lib/format.ts'
import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { supabase } from '../lib/supabase.ts'
import type { Database } from '../lib/database.types.ts'
import { categoriesFor, categoryPath, kindLabel, type CategoryKey } from '../lib/assetKinds.ts'
import { cardCls, linkBtn } from '../lib/ui.ts'
import DueList, { type DueItem } from '../components/DueList.tsx'

type Asset = Database['public']['Tables']['properties']['Row']


export default function AssetPage() {
  const { id = '' } = useParams()
  const [asset, setAsset] = useState<Asset | null>(null)
  const [counts, setCounts] = useState<Partial<Record<CategoryKey, number>>>({})
  const [due, setDue] = useState<DueItem[]>([])
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    async function load() {
      setLoading(true)
      const horizon = new Date()
      horizon.setDate(horizon.getDate() + DUE_DAYS)
      const head = { count: 'exact', head: true } as const
      // jw and js count work and service jobs separately (the Barbrook categories split them).
      const [a, pol, bil, job, itm, rem, doc, cert, d, jw, js, sup] = await Promise.all([
        supabase.from('properties').select('*').eq('id', id).maybeSingle(),
        supabase.from('policies').select('id', head).eq('property_id', id),
        supabase.from('bills').select('id', head).eq('property_id', id),
        supabase.from('jobs').select('id', head).eq('property_id', id),
        supabase.from('assets').select('id', head).eq('property_id', id),
        supabase.from('reminders').select('id', head).eq('property_id', id).eq('status', 'open'),
        supabase.from('documents').select('id', head).eq('property_id', id),
        supabase.from('documents').select('id', head).eq('property_id', id).eq('kind', 'certificate'),
        supabase
          .from('due_soon')
          .select('*')
          .eq('property_id', id)
          .lte('due_on', horizon.toISOString().slice(0, 10))
          .order('due_on'),
        supabase.from('jobs').select('id', head).eq('property_id', id).eq('kind', 'work'),
        supabase.from('jobs').select('id', head).eq('property_id', id).eq('kind', 'service'),
        supabase.from('supplier_properties').select('supplier_id', head).eq('property_id', id),
      ])
      if (cancelled) return
      const err = a.error ?? pol.error ?? bil.error ?? job.error ?? itm.error ?? rem.error ?? doc.error ?? cert.error ?? d.error ?? jw.error ?? js.error ?? sup.error
      if (err) setError(err.message)
      else {
        setAsset(a.data)
        setCounts({
          insurance: pol.count ?? 0,
          bills: bil.count ?? 0,
          jobs: job.count ?? 0,
          work: jw.count ?? 0,
          suppliers: sup.count ?? 0,
          services: (js.count ?? 0) + (rem.count ?? 0),
          items: itm.count ?? 0,
          reminders: rem.count ?? 0,
          compliance: cert.count ?? 0,
          documents: doc.count ?? 0,
        })
        const now = new Date()
        setDue((d.data ?? []).filter((i) => !i.due_on || i.due_on <= dueHorizonDate(i, now)))
      }
      setLoading(false)
    }
    load()
    return () => {
      cancelled = true
    }
  }, [id])

  const categories = useMemo(() => (asset ? categoriesFor(asset.kind) : []), [asset])

  if (loading) return <p className="text-slate-500">Loading…</p>
  if (error) return <p className="text-red-600">{error}</p>
  if (!asset) return <p className="text-slate-500">That asset was not found.</p>

  return (
    <div className="space-y-6">
      <div>
        <Link to="/" className={`${linkBtn} inline-block`}>
          ← Home
        </Link>
        <h2 className="text-lg font-semibold">{asset.name}</h2>
        <p className="text-sm text-slate-500">{[kindLabel(asset.kind), asset.address].filter(Boolean).join(' · ')}</p>
      </div>

      <ul className="grid grid-cols-2 gap-2">
        {categories.map((c) => {
          const n = counts[c.key]
          return (
            <li key={c.key}>
              <Link to={categoryPath(c.key, asset.id)} className={`${cardCls} block h-full px-3 py-3 hover:bg-slate-50`}>
                <div className="flex items-start justify-between gap-2">
                  <p className="font-medium">{c.label}</p>
                  {n != null && <span className="rounded bg-slate-100 px-2 py-0.5 text-xs text-slate-600">{n}</span>}
                </div>
                <p className="text-xs text-slate-500">{c.hint}</p>
              </Link>
            </li>
          )
        })}
      </ul>

      <section>
        <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-slate-500">
          Due in the next {DUE_DAYS} days
        </h3>
        <DueList items={due} />
      </section>
    </div>
  )
}
