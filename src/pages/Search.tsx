import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { supabase } from '../lib/supabase.ts'
import { openDocument } from '../lib/docs.ts'
import { formatDate } from '../lib/format.ts'
import { cardCls, statusLabel } from '../lib/ui.ts'

interface Hit {
  key: string
  type: string
  title: string
  sub?: string
  propertyId?: string | null
  to?: string
  storagePath?: string | null
}

const LIMIT = 20

/** Matches across every list in the app; the search box lives in the page header. */
export default function Search() {
  const [params] = useSearchParams()
  const q = (params.get('q') ?? '').trim()
  const [hits, setHits] = useState<Hit[]>([])
  const [assetNames, setAssetNames] = useState<Map<string, string>>(new Map())
  const [searching, setSearching] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    supabase
      .from('properties')
      .select('id, name')
      .then(({ data }) => {
        if (!cancelled) setAssetNames(new Map((data ?? []).map((p) => [p.id, p.name])))
      })
    return () => {
      cancelled = true
    }
  }, [])

  // Characters that would break the filter syntax are treated as spaces.
  const clean = q.replace(/[%_,()*\\"]/g, ' ').replace(/\s+/g, ' ').trim()
  const tooShort = clean.length < 2

  useEffect(() => {
    if (tooShort) return
    let cancelled = false
    const timer = setTimeout(async () => {
      setSearching(true)
      const like = `%${clean}%`
      const or = (cols: string[]) => cols.map((c) => `${c}.ilike.${like}`).join(',')
      // Open the right list for the item's asset, with the item itself scrolled to the top (?focus=).
      const assetTo = (path: string, propertyId: string | null, id: string) =>
        `${path}?${propertyId ? `asset=${propertyId}&` : ''}focus=${id}`
      const [pol, bil, job, prj, sup, itm, doc, rem, ast] = await Promise.all([
        supabase.from('policies').select('id, kind, insurer, policy_number, property_id').or(or(['kind', 'insurer', 'policy_number', 'notes'])).limit(LIMIT),
        supabase.from('bills').select('id, name, category, property_id').or(or(['name', 'category', 'notes'])).limit(LIMIT),
        supabase.from('jobs').select('id, title, status, property_id').or(or(['title', 'description', 'notes'])).limit(LIMIT),
        supabase.from('projects').select('id, name, status, property_id').or(or(['name', 'notes'])).limit(LIMIT),
        supabase.from('suppliers').select('id, name, trade, supplier_properties(properties(name))').or(or(['name', 'trade', 'contact_name', 'notes'])).limit(LIMIT),
        supabase.from('assets').select('id, name, make, model, property_id').or(or(['name', 'make', 'model', 'serial_number', 'notes'])).limit(LIMIT),
        supabase
          .from('documents')
          .select('id, title, kind, storage_path, property_id')
          .or(or(['title', 'original_filename', 'kind', 'reference_number', 'notes']))
          .limit(LIMIT),
        supabase.from('reminders').select('id, title, due_on, status, property_id').or(or(['title', 'notes'])).limit(LIMIT),
        supabase.from('properties').select('id, name, kind').or(or(['name', 'address', 'notes'])).limit(LIMIT),
      ])
      if (cancelled) return
      const err = [pol, bil, job, prj, sup, itm, doc, rem, ast].find((r) => r.error)?.error
      if (err) {
        setError(err.message)
        setHits([])
      } else {
        setError(null)
        const out: Hit[] = []
        for (const x of ast.data ?? []) out.push({ key: `a${x.id}`, type: 'Asset', title: x.name, to: `/asset/${x.id}` })
        for (const x of pol.data ?? [])
          out.push({
            key: `p${x.id}`,
            type: 'Insurance',
            title: [x.kind, x.insurer].filter(Boolean).join(' · '),
            sub: x.policy_number ?? undefined,
            propertyId: x.property_id,
            to: assetTo('/policies', x.property_id, x.id),
          })
        for (const x of bil.data ?? [])
          out.push({ key: `b${x.id}`, type: 'Bill', title: x.name, sub: x.category ?? undefined, propertyId: x.property_id, to: assetTo('/bills', x.property_id, x.id) })
        for (const x of job.data ?? [])
          out.push({ key: `j${x.id}`, type: 'Job', title: x.title, sub: statusLabel(x.status), propertyId: x.property_id, to: `/jobs/${x.id}` })
        for (const x of prj.data ?? [])
          out.push({ key: `r${x.id}`, type: 'Project', title: x.name, sub: statusLabel(x.status), propertyId: x.property_id, to: assetTo('/projects', x.property_id, x.id) })
        for (const x of itm.data ?? [])
          out.push({
            key: `i${x.id}`,
            type: 'Item',
            title: x.name,
            sub: [x.make, x.model].filter(Boolean).join(' ') || undefined,
            propertyId: x.property_id,
            to: assetTo('/items', x.property_id, x.id),
          })
        for (const x of rem.data ?? [])
          out.push({
            key: `m${x.id}`,
            type: 'Reminder',
            title: x.title,
            sub: `${x.status === 'done' ? 'done' : 'due'} ${formatDate(x.due_on)}`,
            propertyId: x.property_id,
            to: assetTo('/reminders', x.property_id, x.id),
          })
        for (const x of doc.data ?? [])
          out.push({ key: `d${x.id}`, type: 'Document', title: x.title, sub: x.kind ?? undefined, propertyId: x.property_id, storagePath: x.storage_path, to: assetTo('/documents', x.property_id, x.id) })
        for (const x of sup.data ?? []) out.push({ key: `s${x.id}`, type: 'Supplier', title: x.name, sub: [x.trade, ...x.supplier_properties.map((l) => l.properties?.name)].filter(Boolean).join(' · ') || undefined, to: `/suppliers?focus=${x.id}` })
        setHits(out)
      }
      setSearching(false)
    }, 250)
    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [clean, tooShort])

  const shown = tooShort ? [] : hits

  const heading = useMemo(() => {
    if (tooShort) return 'Type at least two letters in the search box.'
    if (searching) return 'Searching…'
    return `${hits.length} ${hits.length === 1 ? 'match' : 'matches'} for “${q}”`
  }, [q, tooShort, searching, hits.length])

  async function open(path: string) {
    const msg = await openDocument(path)
    if (msg) setError(msg)
  }

  return (
    <div className="space-y-3">
      <p className="text-sm text-slate-600">{heading}</p>
      {error && !tooShort && <p className="text-red-600">{error}</p>}
      <ul className="space-y-2">
        {shown.map((h) => {
          const asset = h.propertyId ? assetNames.get(h.propertyId) : null
          const body = (
            <>
              <div className="flex items-center justify-between gap-3">
                <p className="font-medium">{h.title}</p>
                <span className="shrink-0 rounded bg-slate-100 px-2 py-0.5 text-xs text-slate-600">{h.type}</span>
              </div>
              {(h.sub || asset) && <p className="text-sm text-slate-500">{[h.sub, asset].filter(Boolean).join(' · ')}</p>}
            </>
          )
          return (
            <li key={h.key} className={`${cardCls} px-3 py-2`}>
              {h.storagePath ? (
                <button type="button" onClick={() => open(h.storagePath as string)} className="block w-full text-left">
                  {body}
                  <span className="text-sm text-blue-700">Open document</span>
                </button>
              ) : h.to ? (
                <Link to={h.to} className="block">
                  {body}
                </Link>
              ) : (
                body
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}
