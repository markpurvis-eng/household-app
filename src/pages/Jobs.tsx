import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { supabase } from '../lib/supabase.ts'
import type { Database } from '../lib/database.types.ts'
import { formatGBP } from '../lib/format.ts'
import { JOB_STATUSES, cardCls, inputCls, linkBtn, primaryBtn, statusLabel } from '../lib/ui.ts'
import AssetBanner from '../components/AssetBanner.tsx'
import { useAssetParam } from '../lib/useAssetParam.ts'

type Property = Database['public']['Tables']['properties']['Row']
type Project = Database['public']['Tables']['projects']['Row']
type Room = Database['public']['Tables']['rooms']['Row']
type Supplier = Database['public']['Tables']['suppliers']['Row']
type Finance = Database['public']['Views']['job_finance']['Row']

interface JobRow {
  id: string
  title: string
  status: string
  rental_expense: boolean
  kind: string
  property_id: string
  project_id: string | null
  properties: { name: string } | null
  projects: { name: string } | null
  suppliers: { name: string } | null
}

export default function Jobs() {
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const statusFilter = params.get('status') ?? 'all'
  const projectFilter = params.get('project') ?? ''
  const assetFilter = useAssetParam()
  const kindFilter = params.get('kind')

  const [jobs, setJobs] = useState<JobRow[]>([])
  const [finance, setFinance] = useState<Map<string, Finance>>(new Map())
  const [properties, setProperties] = useState<Property[]>([])
  const [projects, setProjects] = useState<Project[]>([])
  const [rooms, setRooms] = useState<Room[]>([])
  const [suppliers, setSuppliers] = useState<Supplier[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [showForm, setShowForm] = useState(false)
  const [title, setTitle] = useState('')
  const [propertyId, setPropertyId] = useState(assetFilter ?? '')
  const [projectId, setProjectId] = useState('')
  const [roomId, setRoomId] = useState('')
  const [supplierId, setSupplierId] = useState('')
  const [rentalOverride, setRentalOverride] = useState<boolean | null>(null)
  const [jobKind, setJobKind] = useState(kindFilter ?? 'work')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    let cancelled = false
    async function load() {
      const [j, f, p, pr, r, s] = await Promise.all([
        supabase
          .from('jobs')
          .select('id, title, status, rental_expense, kind, property_id, project_id, properties(name), projects(name), suppliers(name)')
          .order('created_at', { ascending: false }),
        supabase.from('job_finance').select('*'),
        supabase.from('properties').select('*').order('name'),
        supabase.from('projects').select('*').order('name'),
        supabase.from('rooms').select('*').order('name'),
        supabase.from('suppliers').select('*').eq('active', true).order('name'),
      ])
      if (cancelled) return
      const err = j.error ?? f.error ?? p.error ?? pr.error ?? r.error ?? s.error
      if (err) setError(err.message)
      else {
        setJobs((j.data ?? []) as unknown as JobRow[])
        setFinance(new Map((f.data ?? []).map((x) => [x.job_id ?? '', x])))
        setProperties(p.data ?? [])
        setProjects(pr.data ?? [])
        setRooms(r.data ?? [])
        setSuppliers(s.data ?? [])
      }
      setLoading(false)
    }
    load()
    return () => {
      cancelled = true
    }
  }, [])

  const visible = useMemo(
    () =>
      jobs.filter((j) => {
        if (assetFilter && j.property_id !== assetFilter) return false
        if (kindFilter && j.kind !== kindFilter) return false
        if (projectFilter && j.project_id !== projectFilter) return false
        if (statusFilter === 'open') return j.status !== 'complete' && j.status !== 'cancelled'
        if (statusFilter === 'all') return true
        return j.status === statusFilter
      }),
    [jobs, statusFilter, projectFilter, assetFilter, kindFilter],
  )

  const selectedProperty = properties.find((p) => p.id === propertyId)
  const rental = rentalOverride ?? selectedProperty?.kind === 'rental'
  const projectOptions = projects.filter((p) => p.property_id === propertyId)
  const roomOptions = rooms.filter((r) => r.property_id === propertyId)

  function setFilter(key: string, value: string) {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
  }

  async function add(e: FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError(null)
    const { data, error: err } = await supabase
      .from('jobs')
      .insert({
        title: title.trim(),
        property_id: propertyId,
        project_id: projectId || null,
        room_id: roomId || null,
        supplier_id: supplierId || null,
        rental_expense: rental,
        kind: jobKind,
      })
      .select('id')
      .single()
    setSaving(false)
    if (err) setError(err.message)
    else navigate(`/jobs/${data.id}`)
  }

  if (loading) return <p className="text-slate-500">Loading…</p>

  return (
    <div className="space-y-4">
      <AssetBanner />
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">{kindFilter === 'service' ? 'Servicing and checks: jobs' : 'Jobs'}</h2>
        <div className="flex items-center gap-4">
          <Link to={assetFilter ? `/projects?asset=${assetFilter}` : '/projects'} className={linkBtn}>
            Projects
          </Link>
          <button type="button" className={primaryBtn} onClick={() => setShowForm((v) => !v)}>
            {showForm ? 'Cancel' : 'New job'}
          </button>
        </div>
      </div>

      {error && <p className="text-red-600">{error}</p>}

      {showForm && (
        <form onSubmit={add} className={`${cardCls} grid gap-2 p-3 sm:grid-cols-2`}>
          <input
            required
            placeholder="What is the work? (e.g. Re-skim living room walls)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className={`${inputCls} sm:col-span-2`}
          />
          <select
            required
            value={propertyId}
            onChange={(e) => {
              setPropertyId(e.target.value)
              setProjectId('')
              setRoomId('')
              setRentalOverride(null)
            }}
            className={inputCls}
          >
            <option value="">Property…</option>
            {properties.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
          <select value={supplierId} onChange={(e) => setSupplierId(e.target.value)} className={inputCls}>
            <option value="">Supplier (optional)…</option>
            {suppliers.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
                {s.trade ? ` (${s.trade})` : ''}
              </option>
            ))}
          </select>
          <select value={projectId} onChange={(e) => setProjectId(e.target.value)} className={inputCls} disabled={!propertyId}>
            <option value="">Project (optional)…</option>
            {projectOptions.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
          <select value={roomId} onChange={(e) => setRoomId(e.target.value)} className={inputCls} disabled={!propertyId}>
            <option value="">Room (optional)…</option>
            {roomOptions.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </select>
          <select value={jobKind} onChange={(e) => setJobKind(e.target.value)} className={`${inputCls} sm:col-span-2`}>
            <option value="work">Type: work (repair, improvement, project)</option>
            <option value="service">Type: service or check (boiler service, MOT, safety check)</option>
          </select>
          <label className="flex items-center gap-2 text-sm sm:col-span-2">
            <input type="checkbox" checked={rental} onChange={(e) => setRentalOverride(e.target.checked)} />
            Rental expense (for tax records)
          </label>
          <button type="submit" disabled={saving || !propertyId} className={`${primaryBtn} sm:col-span-2`}>
            {saving ? 'Saving…' : 'Create job'}
          </button>
        </form>
      )}

      <div className="flex gap-2">
        <select value={statusFilter} onChange={(e) => setFilter('status', e.target.value)} className={inputCls}>
          <option value="open">Open jobs</option>
          <option value="all">All jobs</option>
          {JOB_STATUSES.map((s) => (
            <option key={s} value={s}>
              {statusLabel(s)}
            </option>
          ))}
        </select>
        <select value={projectFilter} onChange={(e) => setFilter('project', e.target.value)} className={inputCls}>
          <option value="">All projects</option>
          {projects.filter((p) => !assetFilter || p.property_id === assetFilter).map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      </div>

      {visible.length === 0 ? (
        <p className="text-slate-500">No jobs match.</p>
      ) : (
        <ul className="space-y-2">
          {visible.map((j) => {
            const f = finance.get(j.id)
            return (
              <li key={j.id}>
                <Link to={`/jobs/${j.id}`} className={`${cardCls} block px-3 py-2 hover:bg-slate-50`}>
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-medium">{j.title}</p>
                    <span className="rounded bg-slate-100 px-2 py-0.5 text-xs text-slate-600">{statusLabel(j.status)}</span>
                  </div>
                  <p className="text-sm text-slate-500">
                    {[j.suppliers?.name, j.projects?.name, j.properties?.name].filter(Boolean).join(' · ')}
                    {j.rental_expense ? ' · rental' : ''}
                    {j.kind === 'service' ? ' · service' : ''}
                  </p>
                  <p className="text-sm text-slate-600">
                    Contract {formatGBP(f?.contract_value)} · Paid {formatGBP(f?.paid)} · Outstanding {formatGBP(f?.outstanding)}
                  </p>
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
