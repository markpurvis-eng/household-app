import { useEffect, useState, type FormEvent } from 'react'
import { supabase } from '../lib/supabase.ts'
import RelatedDocs from '../components/RelatedDocs.tsx'
import { focusCls, useFocusId, useScrollToFocus } from '../lib/useFocus.ts'
import type { Database } from '../lib/database.types.ts'

type Supplier = Database['public']['Tables']['suppliers']['Row']

export default function Suppliers() {
  const [rows, setRows] = useState<Supplier[]>([])
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [name, setName] = useState('')
  const [trade, setTrade] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [saving, setSaving] = useState(false)

  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let cancelled = false
    async function load() {
      const { data, error: err } = await supabase.from('suppliers').select('*').order('name')
      if (cancelled) return
      if (err) setError(err.message)
      else setRows(data ?? [])
      setLoading(false)
    }
    load()
    return () => {
      cancelled = true
    }
  }, [reloadKey])

  const focus = useFocusId()
  useScrollToFocus(!loading)

  async function add(e: FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError(null)
    const { error: err } = await supabase.from('suppliers').insert({
      name: name.trim(),
      trade: trade.trim() || null,
      phone: phone.trim() || null,
      email: email.trim() || null,
    })
    if (err) setError(err.message)
    else {
      setName('')
      setTrade('')
      setPhone('')
      setEmail('')
      setReloadKey((k) => k + 1)
    }
    setSaving(false)
  }

  const field = 'w-full rounded border border-slate-300 bg-white px-3 py-2'

  return (
    <div className="space-y-6">
      <h2 className="text-lg font-semibold">Suppliers and tradesmen</h2>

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

      {error && <p className="text-red-600">{error}</p>}
      {loading ? (
        <p className="text-slate-500">Loading…</p>
      ) : rows.length === 0 ? (
        <p className="text-slate-500">No suppliers yet.</p>
      ) : (
        <ul className="divide-y divide-slate-200 rounded border border-slate-200 bg-white">
          {rows.map((s) => (
            <li key={s.id} id={`item-${s.id}`} className={`px-3 py-2 ${focusCls(s.id, focus)}`}>
              <p className="font-medium">
                {s.name}
                {s.trade ? <span className="font-normal text-slate-500"> · {s.trade}</span> : null}
              </p>
              <p className="text-sm text-slate-500">
                {[s.phone, s.email].filter(Boolean).join(' · ') || 'No contact details'}
              </p>
              <RelatedDocs column="supplier_id" id={s.id} collapsible />
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
