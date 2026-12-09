import { useEffect, useState, type FormEvent } from 'react'
import { Link, useParams } from 'react-router-dom'
import { supabase } from '../lib/supabase.ts'
import { ASSET_KINDS } from '../lib/assetKinds.ts'
import { cardCls, inputCls, linkBtn, primaryBtn } from '../lib/ui.ts'

export default function AssetDetails() {
  const { id = '' } = useParams()
  const [name, setName] = useState('')
  const [kind, setKind] = useState('other')
  const [address, setAddress] = useState('')
  const [notes, setNotes] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    async function load() {
      const { data, error: err } = await supabase.from('properties').select('*').eq('id', id).maybeSingle()
      if (cancelled) return
      if (err) setError(err.message)
      else if (data) {
        setName(data.name)
        setKind(data.kind)
        setAddress(data.address ?? '')
        setNotes(data.notes ?? '')
      }
      setLoading(false)
    }
    load()
    return () => {
      cancelled = true
    }
  }, [id])

  async function save(e: FormEvent) {
    e.preventDefault()
    setSaving(true)
    setSaved(false)
    setError(null)
    const { error: err } = await supabase
      .from('properties')
      .update({ name: name.trim(), kind, address: address.trim() || null, notes: notes.trim() || null })
      .eq('id', id)
    setSaving(false)
    if (err) setError(err.message)
    else setSaved(true)
  }

  if (loading) return <p className="text-slate-500">Loading…</p>

  return (
    <div className="space-y-4">
      <Link to={`/asset/${id}`} className={`${linkBtn} inline-block`}>
        ← {name || 'Back'}
      </Link>
      <h2 className="text-lg font-semibold">Details</h2>
      <form onSubmit={save} className={`${cardCls} grid gap-2 p-3`}>
        <label className="text-sm text-slate-600">
          Name
          <input required value={name} onChange={(e) => setName(e.target.value)} className={inputCls} />
        </label>
        <label className="text-sm text-slate-600">
          Type
          <select value={kind} onChange={(e) => setKind(e.target.value)} className={inputCls}>
            {ASSET_KINDS.map((k) => (
              <option key={k.value} value={k.value}>
                {k.label}
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm text-slate-600">
          Address or location
          <input value={address} onChange={(e) => setAddress(e.target.value)} className={inputCls} />
        </label>
        <label className="text-sm text-slate-600">
          Notes (e.g. registration number for a car)
          <textarea rows={5} value={notes} onChange={(e) => setNotes(e.target.value)} className={inputCls} />
        </label>
        {error && <p className="text-sm text-red-600">{error}</p>}
        {saved && <p className="text-sm text-green-700">Saved.</p>}
        <button type="submit" disabled={saving} className={primaryBtn}>
          {saving ? 'Saving…' : 'Save details'}
        </button>
      </form>
    </div>
  )
}
