import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { supabase } from '../lib/supabase.ts'
import type { Database } from '../lib/database.types.ts'
import { addYearISO, annualise, formatDate, formatGBP } from '../lib/format.ts'
import RelatedDocs from '../components/RelatedDocs.tsx'
import { cardCls, dangerBtn, dueInfo, inputCls, linkBtn, primaryBtn } from '../lib/ui.ts'
import AssetBanner from '../components/AssetBanner.tsx'
import { useAssetParam } from '../lib/useAssetParam.ts'
import { focusCls, useFocusId, useScrollToFocus } from '../lib/useFocus.ts'

type Tables = Database['public']['Tables']
type Policy = Tables['policies']['Row']
type Property = Tables['properties']['Row']

const KINDS = [
  'Buildings',
  'Contents',
  'Buildings and contents',
  'Landlord',
  'Car',
  'Life',
  'Travel',
  'Pet',
  'Gadget',
  'Health',
  'Other',
]

interface FormState {
  kind: string
  insurer: string
  policy_number: string
  premium: string
  premium_frequency: string
  start_date: string
  renewal_date: string
  excess: string
  property_id: string
  notes: string
}

function toForm(p?: Policy, defaultProperty = ''): FormState {
  return {
    kind: p?.kind ?? '',
    insurer: p?.insurer ?? '',
    policy_number: p?.policy_number ?? '',
    premium: p?.premium != null ? String(p.premium) : '',
    premium_frequency: p?.premium_frequency ?? 'annual',
    start_date: p?.start_date ?? '',
    renewal_date: p?.renewal_date ?? '',
    excess: p?.excess != null ? String(p.excess) : '',
    property_id: p?.property_id ?? defaultProperty,
    notes: p?.notes ?? '',
  }
}

function toPayload(f: FormState): Tables['policies']['Insert'] {
  return {
    kind: f.kind.trim(),
    insurer: f.insurer.trim() || null,
    policy_number: f.policy_number.trim() || null,
    premium: f.premium === '' ? null : Number(f.premium),
    premium_frequency: f.premium_frequency || null,
    start_date: f.start_date || null,
    renewal_date: f.renewal_date || null,
    excess: f.excess === '' ? null : Number(f.excess),
    property_id: f.property_id || null,
    notes: f.notes.trim() || null,
  }
}

function PolicyForm({
  initial,
  properties,
  defaultProperty,
  onDone,
  onCancel,
}: {
  initial?: Policy
  properties: Property[]
  defaultProperty: string
  onDone: () => void
  onCancel: () => void
}) {
  const [f, setF] = useState<FormState>(toForm(initial, defaultProperty))
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const set = (key: keyof FormState) => (e: { target: { value: string } }) =>
    setF((prev) => ({ ...prev, [key]: e.target.value }))

  async function submit(e: FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError(null)
    const payload = toPayload(f)
    const { error: err } = initial
      ? await supabase.from('policies').update(payload).eq('id', initial.id)
      : await supabase.from('policies').insert(payload)
    setSaving(false)
    if (err) setError(err.message)
    else onDone()
  }

  return (
    <form onSubmit={submit} className={`${cardCls} grid gap-2 p-3 sm:grid-cols-2`}>
      <input required list="policy-kinds" placeholder="Type (e.g. Buildings, Car)" value={f.kind} onChange={set('kind')} className={inputCls} />
      <datalist id="policy-kinds">
        {KINDS.map((k) => (
          <option key={k} value={k} />
        ))}
      </datalist>
      <input placeholder="Insurer" value={f.insurer} onChange={set('insurer')} className={inputCls} />
      <input placeholder="Policy number" value={f.policy_number} onChange={set('policy_number')} className={inputCls} />
      <select value={f.property_id} onChange={set('property_id')} className={inputCls}>
        <option value="">Property (optional)…</option>
        {properties.map((p) => (
          <option key={p.id} value={p.id}>
            {p.name}
          </option>
        ))}
      </select>
      <input type="number" step="0.01" placeholder="Premium" value={f.premium} onChange={set('premium')} className={inputCls} />
      <select value={f.premium_frequency} onChange={set('premium_frequency')} className={inputCls}>
        <option value="annual">Paid annually</option>
        <option value="monthly">Paid monthly</option>
      </select>
      <label className="text-sm text-slate-600">
        Started
        <input type="date" value={f.start_date} onChange={set('start_date')} className={inputCls} />
      </label>
      <label className="text-sm text-slate-600">
        Renewal date
        <input type="date" value={f.renewal_date} onChange={set('renewal_date')} className={inputCls} />
      </label>
      <input type="number" step="0.01" placeholder="Excess" value={f.excess} onChange={set('excess')} className={inputCls} />
      <input placeholder="Notes" value={f.notes} onChange={set('notes')} className={inputCls} />
      {error && <p className="text-sm text-red-600 sm:col-span-2">{error}</p>}
      <div className="flex gap-2 sm:col-span-2">
        <button type="submit" disabled={saving} className={`${primaryBtn} flex-1`}>
          {saving ? 'Saving…' : initial ? 'Save changes' : 'Add policy'}
        </button>
        <button type="button" onClick={onCancel} className={linkBtn}>
          Cancel
        </button>
      </div>
    </form>
  )
}

export default function Policies() {
  const [allRows, setRows] = useState<Policy[]>([])
  const [properties, setProperties] = useState<Property[]>([])
  const [editing, setEditing] = useState<string | null>(null) // policy id, 'new' or null
  const [reloadKey, setReloadKey] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    async function load() {
      const [p, pr] = await Promise.all([
        supabase.from('policies').select('*').order('renewal_date', { nullsFirst: false }),
        supabase.from('properties').select('*').order('name'),
      ])
      if (cancelled) return
      const err = p.error ?? pr.error
      if (err) setError(err.message)
      else {
        setRows(p.data ?? [])
        setProperties(pr.data ?? [])
      }
      setLoading(false)
    }
    load()
    return () => {
      cancelled = true
    }
  }, [reloadKey])

  const assetFilter = useAssetParam()
  const focus = useFocusId()
  useScrollToFocus(!loading)
  const rows = useMemo(() => (assetFilter ? allRows.filter((p) => p.property_id === assetFilter) : allRows), [allRows, assetFilter])
  const propertyName = useMemo(() => new Map(properties.map((p) => [p.id, p.name])), [properties])
  const yearly = useMemo(() => rows.reduce((sum, p) => sum + annualise(p.premium, p.premium_frequency), 0), [rows])

  const reload = () => setReloadKey((k) => k + 1)

  async function renewed(p: Policy) {
    if (!p.renewal_date) return
    const answer = window.prompt(
      `New premium for ${p.kind}? Leave blank to keep ${formatGBP(p.premium)}. Renewal moves on a year to ${formatDate(addYearISO(p.renewal_date))}.`,
      '',
    )
    if (answer === null) return
    const patch: Tables['policies']['Update'] = {
      start_date: p.renewal_date,
      renewal_date: addYearISO(p.renewal_date),
    }
    if (answer.trim() !== '') {
      const n = Number(answer)
      if (Number.isNaN(n)) {
        setError('That premium is not a number.')
        return
      }
      patch.premium = n
    }
    setError(null)
    const { error: err } = await supabase.from('policies').update(patch).eq('id', p.id)
    if (err) setError(err.message)
    else reload()
  }

  async function remove(p: Policy) {
    if (!window.confirm(`Delete the ${p.kind} policy${p.insurer ? ` with ${p.insurer}` : ''}?`)) return
    const { error: err } = await supabase.from('policies').delete().eq('id', p.id)
    if (err) setError(err.message)
    else reload()
  }

  if (loading) return <p className="text-slate-500">Loading…</p>

  return (
    <div className="space-y-4">
      <AssetBanner />
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Insurance policies</h2>
        <button type="button" className={primaryBtn} onClick={() => setEditing(editing === 'new' ? null : 'new')}>
          {editing === 'new' ? 'Cancel' : 'Add policy'}
        </button>
      </div>

      {error && <p className="text-red-600">{error}</p>}

      {editing === 'new' && (
        <PolicyForm
          properties={properties}
          defaultProperty={assetFilter ?? ''}
          onCancel={() => setEditing(null)}
          onDone={() => {
            setEditing(null)
            reload()
          }}
        />
      )}

      {rows.length > 0 && (
        <p className="text-sm text-slate-600">
          {rows.length} {rows.length === 1 ? 'policy' : 'policies'} · about {formatGBP(yearly)} a year
        </p>
      )}

      {rows.length === 0 && editing !== 'new' ? (
        <p className="text-slate-500">No policies yet.</p>
      ) : (
        <ul className="space-y-2">
          {rows.map((p) =>
            editing === p.id ? (
              <li key={p.id}>
                <PolicyForm
                  initial={p}
                  properties={properties}
                  defaultProperty=""
                  onCancel={() => setEditing(null)}
                  onDone={() => {
                    setEditing(null)
                    reload()
                  }}
                />
              </li>
            ) : (
              <li key={p.id} id={`item-${p.id}`} className={`${cardCls} px-3 py-2 ${focusCls(p.id, focus)}`}>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-medium">
                      {p.kind}
                      {p.insurer ? <span className="font-normal text-slate-500"> · {p.insurer}</span> : null}
                    </p>
                    <p className="text-sm text-slate-500">
                      {[p.policy_number, p.property_id ? propertyName.get(p.property_id) : null].filter(Boolean).join(' · ') ||
                        'No policy number'}
                    </p>
                  </div>
                  <div className="text-right text-sm">
                    <p className="font-medium">
                      {formatGBP(p.premium)}
                      <span className="font-normal text-slate-500"> {p.premium_frequency === 'monthly' ? '/month' : '/year'}</span>
                    </p>
                    {p.excess != null && <p className="text-slate-500">Excess {formatGBP(p.excess)}</p>}
                  </div>
                </div>
                <p className="mt-1 text-sm">
                  Renews {formatDate(p.renewal_date)}{' '}
                  <span className={dueInfo(p.renewal_date).cls}>({dueInfo(p.renewal_date).label})</span>
                </p>
                {p.notes && <p className="text-sm text-slate-500">{p.notes}</p>}
                <RelatedDocs column="policy_id" id={p.id} />
                <div className="mt-1 flex gap-4">
                  <button type="button" className={linkBtn} onClick={() => setEditing(p.id)}>
                    Edit
                  </button>
                  {p.renewal_date && (
                    <button type="button" className={linkBtn} onClick={() => renewed(p)}>
                      Renewed
                    </button>
                  )}
                  <button type="button" className={dangerBtn} onClick={() => remove(p)}>
                    Delete
                  </button>
                </div>
              </li>
            ),
          )}
        </ul>
      )}
    </div>
  )
}
