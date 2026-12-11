import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase.ts'
import type { Database } from '../lib/database.types.ts'
import { DUE_DAYS, dueHorizonDate, formatGBP } from '../lib/format.ts'
import { ASSET_KINDS, kindLabel } from '../lib/assetKinds.ts'
import { cardCls, inputCls, linkBtn, primaryBtn } from '../lib/ui.ts'
import DueList, { type DueItem } from '../components/DueList.tsx'

type ProjectSpend = Database['public']['Views']['project_spend']['Row']
type Asset = Database['public']['Tables']['properties']['Row']

const SHOWN_DUE = 4

export default function Home() {
  const [due, setDue] = useState<DueItem[]>([])
  const [spend, setSpend] = useState<ProjectSpend[]>([])
  const [assets, setAssets] = useState<Asset[]>([])
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [reloadKey, setReloadKey] = useState(0)
  const [showAllDue, setShowAllDue] = useState(false)

  const [adding, setAdding] = useState(false)
  const [name, setName] = useState('')
  const [kind, setKind] = useState<string>('other')
  const [address, setAddress] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    let cancelled = false
    async function load() {
      const today = new Date()
      const horizon = new Date(today)
      horizon.setDate(horizon.getDate() + DUE_DAYS)
      // Reminders copied from the Finance calendar are removed once their date has passed.
      await supabase.from('reminders').delete().eq('source', 'finance_calendar').lt('due_on', today.toISOString().slice(0, 10))
      const [d, s, a] = await Promise.all([
        supabase
          .from('due_soon')
          .select('*')
          .lte('due_on', horizon.toISOString().slice(0, 10))
          .order('due_on'),
        supabase.from('project_spend').select('*').order('name'),
        supabase.from('properties').select('*').order('created_at'),
      ])
      if (cancelled) return
      const err = d.error ?? s.error ?? a.error
      if (err) setError(err.message)
      else {
        const now = new Date()
        setDue((d.data ?? []).filter((i) => !i.due_on || i.due_on <= dueHorizonDate(i, now)))
        setSpend(s.data ?? [])
        setAssets(a.data ?? [])
      }
      setLoading(false)
    }
    load()
    return () => {
      cancelled = true
    }
  }, [reloadKey])

  const assetNames = useMemo(() => new Map(assets.map((a) => [a.id, a.name])), [assets])
  const dueByAsset = useMemo(() => {
    const counts = new Map<string, number>()
    for (const item of due) if (item.property_id) counts.set(item.property_id, (counts.get(item.property_id) ?? 0) + 1)
    return counts
  }, [due])

  async function addAsset(e: FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError(null)
    const { error: err } = await supabase
      .from('properties')
      .insert({ name: name.trim(), kind, address: address.trim() || null })
    setSaving(false)
    if (err) setError(err.message)
    else {
      setAdding(false)
      setName('')
      setAddress('')
      setKind('other')
      setReloadKey((k) => k + 1)
    }
  }

  if (loading) return <p className="text-slate-500">Loading…</p>

  return (
    <div className="space-y-8">
      {error && <p className="text-red-600">{error}</p>}

      <section>
        <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-slate-500">
          Due in the next {DUE_DAYS} days
        </h2>
        <DueList items={showAllDue ? due : due.slice(0, SHOWN_DUE)} assetNames={assetNames} />
        {due.length > SHOWN_DUE && (
          <button type="button" onClick={() => setShowAllDue((v) => !v)} className={`${linkBtn} mt-2`}>
            {showAllDue ? '← Show fewer' : `More (${due.length - SHOWN_DUE}) →`}
          </button>
        )}
      </section>

      <section>
        <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-slate-500">Assets</h2>
        <ul className="grid grid-cols-2 gap-2">
          {assets.map((a) => {
            const n = dueByAsset.get(a.id) ?? 0
            return (
              <li key={a.id}>
                <Link to={`/asset/${a.id}`} className={`${cardCls} block px-3 py-4 hover:bg-slate-50`}>
                  <p className="font-medium">{a.name}</p>
                  <p className="text-sm text-slate-500">{kindLabel(a.kind)}</p>
                  <p className={`mt-1 text-xs ${n > 0 ? 'font-semibold text-amber-600' : 'text-slate-400'}`}>
                    {n > 0 ? `${n} due soon` : 'Nothing due'}
                  </p>
                </Link>
              </li>
            )
          })}
          <li>
            <button
              type="button"
              onClick={() => setAdding((v) => !v)}
              className="flex h-full min-h-24 w-full items-center justify-center rounded border border-dashed border-slate-300 text-sm text-slate-500 hover:bg-slate-50"
            >
              {adding ? 'Cancel' : '+ Add asset'}
            </button>
          </li>
        </ul>

        {adding && (
          <form onSubmit={addAsset} className={`${cardCls} mt-2 grid gap-2 p-3 sm:grid-cols-2`}>
            <input required placeholder="Name (e.g. Caravan)" value={name} onChange={(e) => setName(e.target.value)} className={inputCls} />
            <select value={kind} onChange={(e) => setKind(e.target.value)} className={inputCls}>
              {ASSET_KINDS.map((k) => (
                <option key={k.value} value={k.value}>
                  {k.label}
                </option>
              ))}
            </select>
            <input
              placeholder="Address or location (optional)"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className={`${inputCls} sm:col-span-2`}
            />
            <button type="submit" disabled={saving} className={`${primaryBtn} sm:col-span-2`}>
              {saving ? 'Saving…' : 'Add asset'}
            </button>
          </form>
        )}
      </section>

      <section>
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">Project spend</h2>
          <Link to="/projects" className={linkBtn}>
            All projects
          </Link>
        </div>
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
