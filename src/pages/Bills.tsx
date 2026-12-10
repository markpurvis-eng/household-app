import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { supabase } from '../lib/supabase.ts'
import type { Database } from '../lib/database.types.ts'
import { annualise, formatDate, formatGBP } from '../lib/format.ts'
import RelatedDocs from '../components/RelatedDocs.tsx'
import { cardCls, dangerBtn, dueInfo, inputCls, linkBtn, primaryBtn } from '../lib/ui.ts'
import AssetBanner from '../components/AssetBanner.tsx'
import { useAssetParam } from '../lib/useAssetParam.ts'
import { focusCls, useFocusId, useScrollToFocus } from '../lib/useFocus.ts'

type Tables = Database['public']['Tables']
type Bill = Tables['bills']['Row']
type Property = Tables['properties']['Row']
type Supplier = Tables['suppliers']['Row']
type Asset = Tables['assets']['Row']

const CATEGORIES = [
  'Energy',
  'Water',
  'Council tax',
  'Broadband',
  'Mobile',
  'TV licence',
  'Subscription',
  'Mortgage or rent',
  'Service plan',
  'Home maintenance',
  'Car maintenance',
  'Other',
]

const FREQ_LABEL: Record<string, string> = {
  weekly: 'week',
  monthly: 'month',
  quarterly: 'quarter',
  twice_yearly: 'half year',
  monthly_10: 'month (10 a year)',
  annual: 'year',
}

interface FormState {
  name: string
  category: string
  amount: string
  frequency: string
  payment_day: string
  contract_end_date: string
  supplier_id: string
  property_id: string
  asset_id: string
  notes: string
}

function toForm(b?: Bill, defaultProperty = ''): FormState {
  return {
    name: b?.name ?? '',
    category: b?.category ?? '',
    amount: b?.amount != null ? String(b.amount) : '',
    // New bills default to monthly; an existing one-off bill keeps its blank frequency.
    frequency: b ? (b.frequency ?? '') : 'monthly',
    payment_day: b?.payment_day != null ? String(b.payment_day) : '',
    contract_end_date: b?.contract_end_date ?? '',
    supplier_id: b?.supplier_id ?? '',
    property_id: b?.property_id ?? defaultProperty,
    asset_id: b?.asset_id ?? '',
    notes: b?.notes ?? '',
  }
}

function toPayload(f: FormState): Tables['bills']['Insert'] {
  return {
    name: f.name.trim(),
    category: f.category.trim() || null,
    amount: f.amount === '' ? null : Number(f.amount),
    frequency: f.frequency || null,
    payment_day: f.payment_day === '' ? null : Number(f.payment_day),
    contract_end_date: f.contract_end_date || null,
    supplier_id: f.supplier_id || null,
    property_id: f.property_id || null,
    asset_id: f.asset_id || null,
    notes: f.notes.trim() || null,
  }
}

function BillForm({
  initial,
  properties,
  suppliers,
  assets,
  defaultProperty,
  onDone,
  onCancel,
}: {
  initial?: Bill
  properties: Property[]
  suppliers: Supplier[]
  assets: Asset[]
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
      ? await supabase.from('bills').update(payload).eq('id', initial.id)
      : await supabase.from('bills').insert(payload)
    setSaving(false)
    if (err) setError(err.message)
    else onDone()
  }

  return (
    <form onSubmit={submit} className={`${cardCls} grid gap-2 p-3 sm:grid-cols-2`}>
      <input required placeholder="Name (e.g. Octopus electricity)" value={f.name} onChange={set('name')} className={inputCls} />
      <input list="bill-categories" placeholder="Category" value={f.category} onChange={set('category')} className={inputCls} />
      <datalist id="bill-categories">
        {CATEGORIES.map((c) => (
          <option key={c} value={c} />
        ))}
      </datalist>
      <input type="number" step="0.01" placeholder="Amount" value={f.amount} onChange={set('amount')} className={inputCls} />
      <select value={f.frequency} onChange={set('frequency')} className={inputCls}>
        <option value="weekly">Weekly</option>
        <option value="monthly">Monthly</option>
        <option value="quarterly">Quarterly</option>
        <option value="twice_yearly">Twice yearly</option>
        <option value="monthly_10">Monthly, 10 payments a year</option>
        <option value="annual">Annually</option>
        <option value="">One-off (not in yearly total)</option>
      </select>
      <input type="number" min="1" max="31" placeholder="Day of month paid (optional)" value={f.payment_day} onChange={set('payment_day')} className={inputCls} />
      <label className="text-sm text-slate-600">
        Contract ends (optional)
        <input type="date" value={f.contract_end_date} onChange={set('contract_end_date')} className={inputCls} />
      </label>
      <select value={f.supplier_id} onChange={set('supplier_id')} className={inputCls}>
        <option value="">Supplier (optional)…</option>
        {suppliers.map((s) => (
          <option key={s.id} value={s.id}>
            {s.name}
          </option>
        ))}
      </select>
      <select value={f.property_id} onChange={set('property_id')} className={inputCls}>
        <option value="">Property (optional)…</option>
        {properties.map((p) => (
          <option key={p.id} value={p.id}>
            {p.name}
          </option>
        ))}
      </select>
      <select value={f.asset_id} onChange={set('asset_id')} className={inputCls}>
        <option value="">Linked item, e.g. boiler (optional)…</option>
        {assets.map((a) => (
          <option key={a.id} value={a.id}>
            {a.name}
          </option>
        ))}
      </select>
      <input placeholder="Notes" value={f.notes} onChange={set('notes')} className={`${inputCls} sm:col-span-2`} />
      {error && <p className="text-sm text-red-600 sm:col-span-2">{error}</p>}
      <div className="flex gap-2 sm:col-span-2">
        <button type="submit" disabled={saving} className={`${primaryBtn} flex-1`}>
          {saving ? 'Saving…' : initial ? 'Save changes' : 'Add bill'}
        </button>
        <button type="button" onClick={onCancel} className={linkBtn}>
          Cancel
        </button>
      </div>
    </form>
  )
}

export default function Bills() {
  const [allRows, setRows] = useState<Bill[]>([])
  const [properties, setProperties] = useState<Property[]>([])
  const [suppliers, setSuppliers] = useState<Supplier[]>([])
  const [assets, setAssets] = useState<Asset[]>([])
  const [editing, setEditing] = useState<string | null>(null) // bill id, 'new' or null
  const [reloadKey, setReloadKey] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    async function load() {
      const [b, p, s, a] = await Promise.all([
        supabase.from('bills').select('*').order('category', { nullsFirst: false }).order('name'),
        supabase.from('properties').select('*').order('name'),
        supabase.from('suppliers').select('*').order('name'),
        supabase.from('assets').select('*').order('name'),
      ])
      if (cancelled) return
      const err = b.error ?? p.error ?? s.error ?? a.error
      if (err) setError(err.message)
      else {
        setRows(b.data ?? [])
        setProperties(p.data ?? [])
        setSuppliers(s.data ?? [])
        setAssets(a.data ?? [])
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
  const [showRegular, setShowRegular] = useState(true)
  const [showOneOff, setShowOneOff] = useState(true)
  const rows = useMemo(() => (assetFilter ? allRows.filter((b) => b.property_id === assetFilter) : allRows), [allRows, assetFilter])
  const propertyName = useMemo(() => new Map(properties.map((p) => [p.id, p.name])), [properties])
  const assetName = useMemo(() => new Map(assets.map((a) => [a.id, a.name])), [assets])
  const supplierName = useMemo(() => new Map(suppliers.map((s) => [s.id, s.name])), [suppliers])
  // Regular bills have a frequency, one-off bills do not. The totals below always use every regular bill.
  const visible = useMemo(() => rows.filter((b) => (b.frequency ? showRegular : showOneOff)), [rows, showRegular, showOneOff])
  const yearly = useMemo(() => rows.reduce((sum, b) => (b.frequency ? sum + annualise(b.amount, b.frequency) : sum), 0), [rows])

  const reload = () => setReloadKey((k) => k + 1)

  async function remove(b: Bill) {
    if (!window.confirm(`Delete ${b.name}?`)) return
    const { error: err } = await supabase.from('bills').delete().eq('id', b.id)
    if (err) setError(err.message)
    else reload()
  }

  if (loading) return <p className="text-slate-500">Loading…</p>

  return (
    <div className="space-y-4">
      <AssetBanner />
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Bills and subscriptions</h2>
        <button type="button" className={primaryBtn} onClick={() => setEditing(editing === 'new' ? null : 'new')}>
          {editing === 'new' ? 'Cancel' : 'Add bill'}
        </button>
      </div>

      {error && <p className="text-red-600">{error}</p>}

      {editing === 'new' && (
        <BillForm
          properties={properties}
          suppliers={suppliers}
          assets={assets}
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
          {visible.length === rows.length ? rows.length : `${visible.length} of ${rows.length}`} {rows.length === 1 ? 'bill' : 'bills'} · about {formatGBP(yearly / 12)} a month · {formatGBP(yearly)} a year
        </p>
      )}

      {rows.length > 0 && (
        <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-slate-600">
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={showRegular} onChange={(e) => setShowRegular(e.target.checked)} />
            Regular bills
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={showOneOff} onChange={(e) => setShowOneOff(e.target.checked)} />
            One-off bills
          </label>
        </div>
      )}

      {rows.length === 0 && editing !== 'new' ? (
        <p className="text-slate-500">No bills yet.</p>
      ) : visible.length === 0 && editing !== 'new' ? (
        <p className="text-slate-500">Nothing selected: tick Regular bills or One-off bills.</p>
      ) : (
        <ul className="space-y-2">
          {visible.map((b) =>
            editing === b.id ? (
              <li key={b.id}>
                <BillForm
                  initial={b}
                  properties={properties}
                  suppliers={suppliers}
                  assets={assets}
                  defaultProperty=""
                  onCancel={() => setEditing(null)}
                  onDone={() => {
                    setEditing(null)
                    reload()
                  }}
                />
              </li>
            ) : (
              <li key={b.id} id={`item-${b.id}`} className={`${cardCls} px-3 py-2 ${focusCls(b.id, focus)}`}>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-medium">{b.name}</p>
                    <p className="text-sm text-slate-500">
                      {[
                        b.category,
                        b.supplier_id ? supplierName.get(b.supplier_id) : null,
                        b.property_id ? propertyName.get(b.property_id) : null,
                        b.asset_id ? `for ${assetName.get(b.asset_id) ?? 'asset'}` : null,
                        b.payment_day ? `paid on the ${b.payment_day}${ordinal(b.payment_day)}` : null,
                      ]
                        .filter(Boolean)
                        .join(' · ') || 'No details'}
                    </p>
                  </div>
                  <p className="text-right text-sm font-medium">
                    {formatGBP(b.amount)}
                    <span className="font-normal text-slate-500">{b.frequency ? ` /${FREQ_LABEL[b.frequency] ?? 'year'}` : ' one-off'}</span>
                  </p>
                </div>
                {b.contract_end_date && (
                  <p className="mt-1 text-sm">
                    Contract ends {formatDate(b.contract_end_date)}{' '}
                    <span className={dueInfo(b.contract_end_date).cls}>({dueInfo(b.contract_end_date).label})</span>
                  </p>
                )}
                {b.notes && <p className="text-sm text-slate-500">{b.notes}</p>}
                <RelatedDocs column="bill_id" id={b.id} />
                <div className="mt-1 flex gap-4">
                  <button type="button" className={linkBtn} onClick={() => setEditing(b.id)}>
                    Edit
                  </button>
                  <button type="button" className={dangerBtn} onClick={() => remove(b)}>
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

function ordinal(n: number): string {
  const v = n % 100
  if (v >= 11 && v <= 13) return 'th'
  switch (n % 10) {
    case 1:
      return 'st'
    case 2:
      return 'nd'
    case 3:
      return 'rd'
    default:
      return 'th'
  }
}
