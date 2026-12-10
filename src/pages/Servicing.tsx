import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase.ts'
import { formatDate, todayISO } from '../lib/format.ts'
import { cardCls, dueInfo, linkBtn, statusLabel } from '../lib/ui.ts'
import AssetBanner from '../components/AssetBanner.tsx'
import { useAssetParam } from '../lib/useAssetParam.ts'

interface Check {
  id: string
  title: string
  due_on: string
  notes: string | null
}
interface Service {
  id: string
  title: string
  status: string
  completed_on: string | null
  suppliers: { name: string } | null
}

/** Servicing and checks: dates coming up (reminders) above the services already done (jobs of type service). */
export default function Servicing() {
  const assetFilter = useAssetParam()
  const [checks, setChecks] = useState<Check[]>([])
  const [services, setServices] = useState<Service[]>([])
  const [reloadKey, setReloadKey] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    async function load() {
      let r = supabase.from('reminders').select('id, title, due_on, notes').eq('status', 'open').order('due_on')
      let j = supabase
        .from('jobs')
        .select('id, title, status, completed_on, suppliers(name)')
        .eq('kind', 'service')
        .order('completed_on', { ascending: false, nullsFirst: true })
      if (assetFilter) {
        r = r.eq('property_id', assetFilter)
        j = j.eq('property_id', assetFilter)
      }
      const [rr, jj] = await Promise.all([r, j])
      if (cancelled) return
      const err = rr.error ?? jj.error
      if (err) setError(err.message)
      else {
        setChecks(rr.data ?? [])
        setServices((jj.data ?? []) as unknown as Service[])
      }
      setLoading(false)
    }
    load()
    return () => {
      cancelled = true
    }
  }, [assetFilter, reloadKey])

  async function done(c: Check) {
    const { error: err } = await supabase.from('reminders').update({ status: 'done', done_on: todayISO() }).eq('id', c.id)
    if (err) setError(err.message)
    else setReloadKey((k) => k + 1)
  }

  const suffix = assetFilter ? `?asset=${assetFilter}` : ''

  if (loading) return <p className="text-slate-500">Loading…</p>

  return (
    <div className="space-y-4">
      <AssetBanner />
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Servicing and checks</h2>
        <div className="flex gap-4">
          <Link to={`/reminders${suffix}`} className={linkBtn}>
            Reminders
          </Link>
          <Link to={`/jobs${suffix}${suffix ? '&' : '?'}kind=service&status=all`} className={linkBtn}>
            Log a service
          </Link>
        </div>
      </div>

      {error && <p className="text-red-600">{error}</p>}

      <section>
        <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-slate-500">Coming up</h3>
        {checks.length === 0 ? (
          <p className="text-slate-500">Nothing coming up.</p>
        ) : (
          <ul className="space-y-2">
            {checks.map((c) => (
              <li key={c.id} className={`${cardCls} px-3 py-2`}>
                <div className="flex items-start justify-between gap-3">
                  <p className="font-medium">{c.title}</p>
                  <div className="text-right text-sm">
                    <p>{formatDate(c.due_on)}</p>
                    <p className={dueInfo(c.due_on).cls}>{dueInfo(c.due_on).label}</p>
                  </div>
                </div>
                {c.notes && <p className="text-sm text-slate-500">{c.notes}</p>}
                <button type="button" className={linkBtn} onClick={() => done(c)}>
                  Done
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-slate-500">Services and checks done</h3>
        {services.length === 0 ? (
          <p className="text-slate-500">None logged yet.</p>
        ) : (
          <ul className="space-y-2">
            {services.map((s) => (
              <li key={s.id}>
                <Link to={`/jobs/${s.id}`} className={`${cardCls} block px-3 py-2 hover:bg-slate-50`}>
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-medium">{s.title}</p>
                    <span className="rounded bg-slate-100 px-2 py-0.5 text-xs text-slate-600">{statusLabel(s.status)}</span>
                  </div>
                  <p className="text-sm text-slate-500">
                    {[s.suppliers?.name, s.completed_on ? formatDate(s.completed_on) : null].filter(Boolean).join(' · ')}
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
