import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { supabase } from '../lib/supabase.ts'
import type { Database } from '../lib/database.types.ts'
import { formatDate, todayISO } from '../lib/format.ts'
import { cardCls, dangerBtn, dueInfo, inputCls, linkBtn, primaryBtn } from '../lib/ui.ts'
import AssetBanner from '../components/AssetBanner.tsx'
import { useAssetParam } from '../lib/useAssetParam.ts'
import { focusCls, useFocusId, useScrollToFocus } from '../lib/useFocus.ts'

type Tables = Database['public']['Tables']
type Reminder = Tables['reminders']['Row']
type Property = Tables['properties']['Row']

export default function Reminders() {
  const assetFilter = useAssetParam()
  const focus = useFocusId()
  const [allRows, setRows] = useState<Reminder[]>([])
  const [properties, setProperties] = useState<Property[]>([])
  const [showDone, setShowDone] = useState(focus != null) // a tapped search result may be a completed one
  const [adding, setAdding] = useState(false)
  const [title, setTitle] = useState('')
  const [dueOn, setDueOn] = useState('')
  const [notes, setNotes] = useState('')
  const [propertyId, setPropertyId] = useState(assetFilter ?? '')
  const [saving, setSaving] = useState(false)
  const [reloadKey, setReloadKey] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    async function load() {
      const [r, p] = await Promise.all([
        supabase.from('reminders').select('*').order('due_on'),
        supabase.from('properties').select('*').order('name'),
      ])
      if (cancelled) return
      const err = r.error ?? p.error
      if (err) setError(err.message)
      else {
        setRows(r.data ?? [])
        setProperties(p.data ?? [])
      }
      setLoading(false)
    }
    load()
    return () => {
      cancelled = true
    }
  }, [reloadKey])

  useScrollToFocus(!loading)
  const propertyName = useMemo(() => new Map(properties.map((p) => [p.id, p.name])), [properties])
  const rows = useMemo(
    () =>
      allRows.filter((r) => (!assetFilter || r.property_id === assetFilter) && (showDone || r.status === 'open')),
    [allRows, assetFilter, showDone],
  )
  const reload = () => setReloadKey((k) => k + 1)

  async function add(e: FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError(null)
    const { error: err } = await supabase.from('reminders').insert({
      title: title.trim(),
      due_on: dueOn,
      notes: notes.trim() || null,
      property_id: propertyId || null,
    })
    setSaving(false)
    if (err) setError(err.message)
    else {
      setAdding(false)
      setTitle('')
      setDueOn('')
      setNotes('')
      reload()
    }
  }

  async function setStatus(r: Reminder, status: 'open' | 'done') {
    const { error: err } = await supabase
      .from('reminders')
      .update({ status, done_on: status === 'done' ? todayISO() : null })
      .eq('id', r.id)
    if (err) setError(err.message)
    else reload()
  }

  async function remove(r: Reminder) {
    if (!window.confirm(`Delete "${r.title}"?`)) return
    const { error: err } = await supabase.from('reminders').delete().eq('id', r.id)
    if (err) setError(err.message)
    else reload()
  }

  if (loading) return <p className="text-slate-500">Loading…</p>

  return (
    <div className="space-y-4">
      <AssetBanner />
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Reminders and checks</h2>
        <button type="button" className={primaryBtn} onClick={() => setAdding((v) => !v)}>
          {adding ? 'Cancel' : 'Add reminder'}
        </button>
      </div>

      {error && <p className="text-red-600">{error}</p>}

      {adding && (
        <form onSubmit={add} className={`${cardCls} grid gap-2 p-3 sm:grid-cols-2`}>
          <input
            required
            placeholder="What? (e.g. MOT due)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className={`${inputCls} sm:col-span-2`}
          />
          <label className="text-sm text-slate-600">
            Due on
            <input required type="date" value={dueOn} onChange={(e) => setDueOn(e.target.value)} className={inputCls} />
          </label>
          <label className="text-sm text-slate-600">
            Asset
            <select value={propertyId} onChange={(e) => setPropertyId(e.target.value)} className={inputCls}>
              <option value="">None…</option>
              {properties.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </label>
          <input placeholder="Notes" value={notes} onChange={(e) => setNotes(e.target.value)} className={`${inputCls} sm:col-span-2`} />
          <button type="submit" disabled={saving} className={`${primaryBtn} sm:col-span-2`}>
            {saving ? 'Saving…' : 'Add reminder'}
          </button>
        </form>
      )}

      <label className="flex items-center gap-2 text-sm text-slate-600">
        <input type="checkbox" checked={showDone} onChange={(e) => setShowDone(e.target.checked)} />
        Show completed
      </label>

      {rows.length === 0 ? (
        <p className="text-slate-500">No reminders.</p>
      ) : (
        <ul className="space-y-2">
          {rows.map((r) => (
            <li key={r.id} id={`item-${r.id}`} className={`${cardCls} px-3 py-2 ${focusCls(r.id, focus)}`}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className={`font-medium ${r.status === 'done' ? 'text-slate-400 line-through' : ''}`}>{r.title}</p>
                  {!assetFilter && r.property_id && <p className="text-sm text-slate-500">{propertyName.get(r.property_id)}</p>}
                </div>
                <div className="text-right text-sm">
                  <p>{formatDate(r.due_on)}</p>
                  {r.status === 'open' ? (
                    <p className={dueInfo(r.due_on).cls}>{dueInfo(r.due_on).label}</p>
                  ) : (
                    <p className="text-slate-500">done {formatDate(r.done_on)}</p>
                  )}
                </div>
              </div>
              {r.notes && <p className="text-sm text-slate-500">{r.notes}</p>}
              <div className="mt-1 flex gap-4">
                {r.status === 'open' ? (
                  <button type="button" className={linkBtn} onClick={() => setStatus(r, 'done')}>
                    Done
                  </button>
                ) : (
                  <button type="button" className={linkBtn} onClick={() => setStatus(r, 'open')}>
                    Reopen
                  </button>
                )}
                <button type="button" className={dangerBtn} onClick={() => remove(r)}>
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
