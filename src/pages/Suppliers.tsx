import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { useSearchParams } from 'react-router-dom'
import { supabase } from '../lib/supabase.ts'
import RelatedDocs from '../components/RelatedDocs.tsx'
import AssetBanner from '../components/AssetBanner.tsx'
import { useAssetParam } from '../lib/useAssetParam.ts'
import { inputCls, linkBtn, primaryBtn } from '../lib/ui.ts'
import { focusCls, useFocusId, useScrollToFocus } from '../lib/useFocus.ts'
import type { Database } from '../lib/database.types.ts'

type Supplier = Database['public']['Tables']['suppliers']['Row']
type Asset = Pick<Database['public']['Tables']['properties']['Row'], 'id' | 'name'>
type Link = { supplier_id: string; property_id: string }

export default function Suppliers() {
  const [rows, setRows] = useState<Supplier[]>([])
  const [assets, setAssets] = useState<Asset[]>([])
  const [links, setLinks] = useState<Link[]>([])
  const [editingAssets, setEditingAssets] = useState<string | null>(null)
  const assetFilter = useAssetParam()
  const [, setParams] = useSearchParams()
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [name, setName] = useState('')
  const [trade, setTrade] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [saving, setSaving] = useState(false)
  const [showForm, setShowForm] = useState(false)

  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let cancelled = false
    async function load() {
      const [sup, ast, lnk] = await Promise.all([
        supabase.from('suppliers').select('*').order('name'),
        supabase.from('properties').select('id, name').order('name'),
        supabase.from('supplier_properties').select('supplier_id, property_id'),
      ])
      if (cancelled) return
      const err = sup.error ?? ast.error ?? lnk.error
      if (err) setError(err.message)
      else {
        setRows(sup.data ?? [])
        setAssets(ast.data ?? [])
        setLinks(lnk.data ?? [])
      }
      setLoading(false)
    }
    load()
    return () => {
      cancelled = true
    }
  }, [reloadKey])

  const focus = useFocusId()
  useScrollToFocus(!loading)

  const assetName = (id: string) => assets.find((a) => a.id === id)?.name ?? '?'

  const shown = useMemo(() => {
    if (!assetFilter) return rows
    const ids = new Set(links.filter((l) => l.property_id === assetFilter).map((l) => l.supplier_id))
    return rows.filter((s) => ids.has(s.id))
  }, [rows, links, assetFilter])

  function chooseAsset(id: string) {
    setParams(id ? { asset: id } : {}, { replace: true })
  }

  async function toggleLink(supplierId: string, propertyId: string, on: boolean) {
    setError(null)
    const { error: err } = on
      ? await supabase.from('supplier_properties').insert({ supplier_id: supplierId, property_id: propertyId })
      : await supabase.from('supplier_properties').delete().eq('supplier_id', supplierId).eq('property_id', propertyId)
    if (err) setError(err.message)
    else setReloadKey((k) => k + 1)
  }

  async function add(e: FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError(null)
    const { data: created, error: err } = await supabase
      .from('suppliers')
      .insert({
        name: name.trim(),
        trade: trade.trim() || null,
        phone: phone.trim() || null,
        email: email.trim() || null,
      })
      .select('id')
      .single()
    // A supplier added while an asset is chosen is linked to that asset.
    const linkErr =
      !err && created && assetFilter
        ? (await supabase.from('supplier_properties').insert({ supplier_id: created.id, property_id: assetFilter })).error
        : null
    if (err || linkErr) setError((err ?? linkErr)!.message)
    else {
      setName('')
      setTrade('')
      setPhone('')
      setEmail('')
      setShowForm(false)
      setReloadKey((k) => k + 1)
    }
    setSaving(false)
  }

  const field = 'w-full rounded border border-slate-300 bg-white px-3 py-2'

  return (
    <div className="space-y-6">
      <AssetBanner />
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">Suppliers and tradesmen</h2>
        <button type="button" className={`${primaryBtn} shrink-0 whitespace-nowrap`} onClick={() => setShowForm((v) => !v)}>
          {showForm ? 'Cancel' : '+ Add'}
        </button>
        <select
          value={assetFilter ?? ''}
          onChange={(e) => chooseAsset(e.target.value)}
          className={`${inputCls} w-auto`}
          aria-label="Filter by asset"
        >
          <option value="">All assets</option>
          {assets.map((a) => (
            <option key={a.id} value={a.id}>
              {a.name}
            </option>
          ))}
        </select>
      </div>

      {showForm && (
      <form onSubmit={add} className="grid gap-2 rounded border border-slate-200 bg-white p-3 sm:grid-cols-2">
        <input required placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} className={field} />
        <input placeholder="Trade (e.g. electrician)" value={trade} onChange={(e) => setTrade(e.target.value)} className={field} />
        <input placeholder="Phone" value={phone} onChange={(e) => setPhone(e.target.value)} className={field} />
        <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} className={field} />
        <button
          type="submit"
          disabled={saving}
          className="rounded bg-blue-700 py-2 font-medium text-white disabled:opacity-60 sm:col-span-2"
        >
          {saving ? 'Saving…' : 'Add supplier'}
        </button>
      </form>
      )}

      {error && <p className="text-red-600">{error}</p>}
      {loading ? (
        <p className="text-slate-500">Loading…</p>
      ) : shown.length === 0 ? (
        <p className="text-slate-500">{assetFilter ? 'No suppliers linked to this asset yet.' : 'No suppliers yet.'}</p>
      ) : (
        <ul className="divide-y divide-slate-200 rounded border border-slate-200 bg-white">
          {shown.map((s) => (
            <li key={s.id} id={`item-${s.id}`} className={`px-3 py-2 ${focusCls(s.id, focus)}`}>
              <p className="font-medium">
                {s.name}
                {s.trade ? <span className="font-normal text-slate-500"> · {s.trade}</span> : null}
              </p>
              <p className="text-sm text-slate-500">
                {[s.phone, s.email].filter(Boolean).join(' · ') || 'No contact details'}
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Assets:{' '}
                {links.filter((l) => l.supplier_id === s.id).map((l) => assetName(l.property_id)).join(', ') || 'none'}{' '}
                <button type="button" className={linkBtn} onClick={() => setEditingAssets(editingAssets === s.id ? null : s.id)}>
                  {editingAssets === s.id ? 'Done' : 'Change'}
                </button>
              </p>
              {editingAssets === s.id && (
                <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm">
                  {assets.map((a) => (
                    <label key={a.id} className="flex items-center gap-1.5">
                      <input
                        type="checkbox"
                        checked={links.some((l) => l.supplier_id === s.id && l.property_id === a.id)}
                        onChange={(e) => toggleLink(s.id, a.id, e.target.checked)}
                      />
                      {a.name}
                    </label>
                  ))}
                </div>
              )}
              <RelatedDocs column="supplier_id" id={s.id} collapsible />
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
