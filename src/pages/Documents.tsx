import { useEffect, useState, type FormEvent } from 'react'
import { useSearchParams } from 'react-router-dom'
import { supabase } from '../lib/supabase.ts'
import type { Database } from '../lib/database.types.ts'
import { formatDate } from '../lib/format.ts'
import { cardCls, dangerBtn, inputCls, linkBtn, primaryBtn } from '../lib/ui.ts'
import AssetBanner from '../components/AssetBanner.tsx'
import { useAssetParam } from '../lib/useAssetParam.ts'
import { focusCls, useFocusId, useScrollToFocus } from '../lib/useFocus.ts'

type Doc = Database['public']['Tables']['documents']['Row'] & { suppliers: { name: string } | null }

const KINDS = ['certificate', 'inspection', 'invoice', 'quote', 'receipt', 'warranty', 'policy', 'manual', 'other']

type Asset = Pick<Database['public']['Tables']['properties']['Row'], 'id' | 'name'>

export default function Documents() {
  const assetFilter = useAssetParam()
  const [params] = useSearchParams()
  const kindFilter = params.get('kind')
  const [rows, setRows] = useState<Doc[]>([])
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [reloadKey, setReloadKey] = useState(0)
  const [title, setTitle] = useState('')
  const [kind, setKind] = useState(kindFilter ?? 'other')
  const [expires, setExpires] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [saving, setSaving] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [assets, setAssets] = useState<Asset[]>([])
  // The asset a new upload is filed under; starts as the asset the page is filtered to.
  const [pickedAsset, setPickedAsset] = useState<string | null>(null)
  const uploadAsset = pickedAsset ?? assetFilter ?? ''

  useEffect(() => {
    let cancelled = false
    async function load() {
      let query = supabase.from('documents').select('*, suppliers(name)').order('created_at', { ascending: false })
      if (assetFilter) query = query.eq('property_id', assetFilter)
      if (kindFilter) query = query.eq('kind', kindFilter)
      const { data, error: err } = await query
      if (cancelled) return
      if (err) setError(err.message)
      else setRows((data ?? []) as Doc[])
      setLoading(false)
    }
    load()
    return () => {
      cancelled = true
    }
  }, [reloadKey, assetFilter, kindFilter])

  useEffect(() => {
    supabase
      .from('properties')
      .select('id, name')
      .order('name')
      .then(({ data }) => setAssets(data ?? []))
  }, [])

  const focus = useFocusId()
  useScrollToFocus(!loading)

  async function open(d: Doc) {
    if (!d.storage_path) return
    const { data, error: err } = await supabase.storage.from('household-docs').createSignedUrl(d.storage_path, 300)
    if (err || !data) setError(err?.message ?? 'Could not open file')
    else window.open(data.signedUrl, '_blank', 'noopener')
  }

  async function remove(d: Doc) {
    if (!confirm(`Delete "${d.title}"?`)) return
    if (d.storage_path) await supabase.storage.from('household-docs').remove([d.storage_path])
    const { error: err } = await supabase.from('documents').delete().eq('id', d.id)
    if (err) setError(err.message)
    else setReloadKey((k) => k + 1)
  }

  async function upload(e: FormEvent) {
    e.preventDefault()
    if (!file) return
    setSaving(true)
    setError(null)
    const { data: member, error: mErr } = await supabase.from('household_members').select('household_id').limit(1).single()
    if (mErr || !member) {
      setError(mErr?.message ?? 'No household found')
      setSaving(false)
      return
    }
    const safe = file.name.replace(/[^A-Za-z0-9._-]+/g, '_')
    const path = `${member.household_id}/${crypto.randomUUID()}-${safe}`
    const { error: upErr } = await supabase.storage.from('household-docs').upload(path, file, { contentType: file.type })
    if (upErr) {
      setError(upErr.message)
      setSaving(false)
      return
    }
    const { error: insErr } = await supabase.from('documents').insert({
      title: title.trim() || file.name,
      kind,
      storage_path: path,
      expires_on: expires || null,
      original_filename: file.name,
      mime_type: file.type || null,
      source: 'upload',
      ...(uploadAsset ? { property_id: uploadAsset } : {}),
    })
    if (insErr) {
      await supabase.storage.from('household-docs').remove([path])
      setError(insErr.message)
    } else {
      setTitle('')
      setExpires('')
      setFile(null)
      setShowForm(false)
      setPickedAsset(null)
      setReloadKey((k) => k + 1)
    }
    setSaving(false)
  }

  return (
    <div className="space-y-6">
      <AssetBanner />
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">{kindFilter === 'certificate' ? 'Compliance certificates' : 'Documents'}</h2>
        <button type="button" className={`${primaryBtn} shrink-0 whitespace-nowrap`} onClick={() => setShowForm((v) => !v)}>
          {showForm ? 'Cancel' : '+ Upload'}
        </button>
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}

      {showForm && (
      <form onSubmit={upload} className={`${cardCls} space-y-2 p-3`}>
        <input type="file" accept=".pdf,image/*" onChange={(e) => setFile(e.target.files?.[0] ?? null)} className={inputCls} required />
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Title (optional)" className={inputCls} />
        <div className="flex gap-2">
          <select value={kind} onChange={(e) => setKind(e.target.value)} className={inputCls}>
            {KINDS.map((k) => (
              <option key={k}>{k}</option>
            ))}
          </select>
          <input type="date" value={expires} onChange={(e) => setExpires(e.target.value)} className={inputCls} aria-label="Expires on" />
        </div>
        <select value={uploadAsset} onChange={(e) => setPickedAsset(e.target.value)} className={inputCls} aria-label="Asset">
          <option value="">Asset (optional)…</option>
          {assets.map((a) => (
            <option key={a.id} value={a.id}>
              {a.name}
            </option>
          ))}
        </select>
        <button disabled={saving || !file} className={primaryBtn}>
          {saving ? 'Uploading…' : 'Upload'}
        </button>
      </form>
      )}

      {loading ? (
        <p className="text-slate-500">Loading…</p>
      ) : rows.length === 0 ? (
        <p className="text-slate-500">No documents yet.</p>
      ) : (
        <ul className="space-y-2">
          {rows.map((d) => (
            <li key={d.id} id={`item-${d.id}`} className={`${cardCls} p-3 ${focusCls(d.id, focus)}`}>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-medium">{d.title}</p>
                  <p className="text-xs text-slate-500">
                    {[d.kind, d.suppliers?.name, d.issued_on && `issued ${formatDate(d.issued_on)}`, d.expires_on && `re-test/expiry ${formatDate(d.expires_on)}`]
                      .filter(Boolean)
                      .join(' · ')}
                  </p>
                  {d.notes && <p className="mt-1 text-sm text-slate-600">{d.notes}</p>}
                  {!d.storage_path && d.drive_file_id && <p className="mt-1 text-xs text-amber-700">Waiting to be filed from Drive (runs when the PC next starts)</p>}
                </div>
                <div className="flex shrink-0 gap-3">
                  {d.storage_path && (
                    <button type="button" onClick={() => open(d)} className={linkBtn}>
                      Open
                    </button>
                  )}
                  <button type="button" onClick={() => remove(d)} className={dangerBtn}>
                    Delete
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
