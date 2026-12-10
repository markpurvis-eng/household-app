import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase.ts'
import RelatedDocs from '../components/RelatedDocs.tsx'
import type { Database } from '../lib/database.types.ts'
import { formatDate } from '../lib/format.ts'
import { cardCls, linkBtn } from '../lib/ui.ts'
import AssetBanner from '../components/AssetBanner.tsx'
import { useAssetParam } from '../lib/useAssetParam.ts'
import { focusCls, useFocusId, useScrollToFocus } from '../lib/useFocus.ts'

type Asset = Database['public']['Tables']['assets']['Row']
type Work = { id: string; title: string; completed_on: string | null }

/** Appliances, equipment and the car itself: rows of the `assets` table. */
export default function Assets() {
  const assetFilter = useAssetParam()
  const [rows, setRows] = useState<Asset[]>([])
  const [properties, setProperties] = useState<Record<string, string>>({})
  const [work, setWork] = useState<Record<string, Work[]>>({})
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    async function load() {
      // Work history comes from documents that are linked to both an asset and a job.
      const [a, p, d, j] = await Promise.all([
        supabase.from('assets').select('*').order('name'),
        supabase.from('properties').select('id, name'),
        supabase.from('documents').select('asset_id, job_id').not('asset_id', 'is', null).not('job_id', 'is', null),
        supabase.from('jobs').select('id, title, completed_on').order('completed_on', { ascending: false }),
      ])
      if (cancelled) return
      const items = (a.data ?? []).filter((x) => !assetFilter || x.property_id === assetFilter)
      const err = a.error ?? p.error ?? d.error ?? j.error
      if (err) setError(err.message)
      else {
        setRows(items)
        setProperties(Object.fromEntries((p.data ?? []).map((x) => [x.id, x.name])))
        const byAsset: Record<string, Work[]> = {}
        for (const asset of items) {
          const jobIds = new Set((d.data ?? []).filter((x) => x.asset_id === asset.id).map((x) => x.job_id))
          byAsset[asset.id] = (j.data ?? []).filter((x) => jobIds.has(x.id))
        }
        setWork(byAsset)
      }
      setLoading(false)
    }
    load()
    return () => {
      cancelled = true
    }
  }, [assetFilter])

  const focus = useFocusId()
  useScrollToFocus(!loading)

  return (
    <div className="space-y-4">
      <AssetBanner />
      <h2 className="text-lg font-semibold">Appliances, equipment and warranties</h2>

      {error && <p className="text-red-600">{error}</p>}
      {loading ? (
        <p className="text-slate-500">Loading…</p>
      ) : rows.length === 0 ? (
        !error && <p className="text-slate-500">Nothing here yet.</p>
      ) : (
        <ul className="space-y-2">
          {rows.map((a) => (
            <li key={a.id} id={`item-${a.id}`} className={`${cardCls} px-3 py-2 ${focusCls(a.id, focus)}`}>
              <p className="font-medium">{a.name}</p>
              <p className="text-sm text-slate-600">
                {[[a.make, a.model].filter(Boolean).join(' '), properties[a.property_id]].filter(Boolean).join(' · ')}
              </p>
              {a.serial_number && <p className="break-all text-sm text-slate-500">Serial: {a.serial_number}</p>}
              {a.purchased_on && <p className="text-sm text-slate-500">Bought {formatDate(a.purchased_on)}</p>}
              {a.warranty_expires_on && (
                <p className="text-sm text-slate-500">Warranty ends {formatDate(a.warranty_expires_on)}</p>
              )}
              {a.notes && <p className="mt-1 whitespace-pre-line text-sm text-slate-500">{a.notes}</p>}
              {(work[a.id]?.length ?? 0) > 0 && (
                <ul className="mt-1 space-y-0.5">
                  {work[a.id].map((w) => (
                    <li key={w.id}>
                      <Link to={`/jobs/${w.id}`} className={linkBtn}>
                        🔧 {w.title}
                        {w.completed_on ? ` (${formatDate(w.completed_on)})` : ''}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
              <RelatedDocs column="asset_id" id={a.id} />
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
