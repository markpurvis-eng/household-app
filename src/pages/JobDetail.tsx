import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import RelatedDocs from '../components/RelatedDocs.tsx'
import { supabase } from '../lib/supabase.ts'
import type { Database } from '../lib/database.types.ts'
import { daysUntil, formatDate, formatGBP, todayISO } from '../lib/format.ts'
import {
  JOB_STATUSES,
  PAYMENT_METHODS,
  cardCls,
  dangerBtn,
  inputCls,
  linkBtn,
  primaryBtn,
  statusLabel,
} from '../lib/ui.ts'

type Tables = Database['public']['Tables']
type Quote = Tables['quotes']['Row']
type Variation = Tables['variations']['Row']
type ScheduleLine = Tables['payment_schedule']['Row']
type Payment = Tables['payments']['Row']
type Finance = Database['public']['Views']['job_finance']['Row']
type Job = Tables['jobs']['Row'] & {
  properties: { name: string; kind: string } | null
  projects: { name: string } | null
  rooms: { name: string } | null
  suppliers: { name: string; phone: string | null; email: string | null } | null
}

interface Result {
  error: { message: string } | null
}

function Section({
  title,
  addLabel,
  form,
  children,
}: {
  title: string
  addLabel: string
  form: (close: () => void) => ReactNode
  children: ReactNode
}) {
  const [open, setOpen] = useState(false)
  return (
    <section className="space-y-2">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-500">{title}</h3>
        <button type="button" className={linkBtn} onClick={() => setOpen((o) => !o)}>
          {open ? 'Cancel' : addLabel}
        </button>
      </div>
      {open && form(() => setOpen(false))}
      {children}
    </section>
  )
}

function QuoteForm({
  jobId,
  supplierId,
  onSaved,
}: {
  jobId: string
  supplierId: string | null
  onSaved: () => void
}) {
  const [reference, setReference] = useState('')
  const [exVat, setExVat] = useState('')
  const [vat, setVat] = useState('')
  const [received, setReceived] = useState(todayISO())
  const [validUntil, setValidUntil] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  async function submit(e: FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError(null)
    const { error: err } = await supabase.from('quotes').insert({
      job_id: jobId,
      supplier_id: supplierId,
      reference: reference.trim() || null,
      amount_ex_vat: Number(exVat),
      vat_amount: Number(vat || 0),
      received_on: received || null,
      valid_until: validUntil || null,
    })
    setSaving(false)
    if (err) setError(err.message)
    else onSaved()
  }

  return (
    <form onSubmit={submit} className={`${cardCls} grid gap-2 p-3 sm:grid-cols-2`}>
      <input placeholder="Reference (optional)" value={reference} onChange={(e) => setReference(e.target.value)} className={inputCls} />
      <input type="number" step="0.01" required placeholder="Amount excluding VAT" value={exVat} onChange={(e) => setExVat(e.target.value)} className={inputCls} />
      <div className="flex gap-2">
        <input type="number" step="0.01" placeholder="VAT (0 if none)" value={vat} onChange={(e) => setVat(e.target.value)} className={inputCls} />
        <button
          type="button"
          className={linkBtn}
          onClick={() => setVat((Number(exVat) * 0.2).toFixed(2))}
        >
          +20%
        </button>
      </div>
      <label className="text-sm text-slate-600">
        Received
        <input type="date" value={received} onChange={(e) => setReceived(e.target.value)} className={inputCls} />
      </label>
      <label className="text-sm text-slate-600 sm:col-span-2">
        Valid until
        <input type="date" value={validUntil} onChange={(e) => setValidUntil(e.target.value)} className={inputCls} />
      </label>
      {error && <p className="text-sm text-red-600 sm:col-span-2">{error}</p>}
      <button type="submit" disabled={saving} className={`${primaryBtn} sm:col-span-2`}>
        {saving ? 'Saving…' : 'Add quote'}
      </button>
    </form>
  )
}

function ScheduleForm({
  jobId,
  quoteId,
  onSaved,
}: {
  jobId: string
  quoteId: string | null
  onSaved: () => void
}) {
  const [label, setLabel] = useState('')
  const [amount, setAmount] = useState('')
  const [dueDate, setDueDate] = useState('')
  const [trigger, setTrigger] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  async function submit(e: FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError(null)
    const { error: err } = await supabase.from('payment_schedule').insert({
      job_id: jobId,
      quote_id: quoteId,
      label: label.trim(),
      amount_due: Number(amount),
      due_date: dueDate || null,
      trigger_note: trigger.trim() || null,
    })
    setSaving(false)
    if (err) setError(err.message)
    else onSaved()
  }

  return (
    <form onSubmit={submit} className={`${cardCls} grid gap-2 p-3 sm:grid-cols-2`}>
      <input required placeholder="Label (e.g. Deposit, Stage 1, Final)" value={label} onChange={(e) => setLabel(e.target.value)} className={inputCls} />
      <input type="number" step="0.01" required placeholder="Amount due" value={amount} onChange={(e) => setAmount(e.target.value)} className={inputCls} />
      <label className="text-sm text-slate-600">
        Due date (optional)
        <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className={inputCls} />
      </label>
      <label className="text-sm text-slate-600">
        Trigger (optional)
        <input placeholder="e.g. on completion" value={trigger} onChange={(e) => setTrigger(e.target.value)} className={inputCls} />
      </label>
      {error && <p className="text-sm text-red-600 sm:col-span-2">{error}</p>}
      <button type="submit" disabled={saving} className={`${primaryBtn} sm:col-span-2`}>
        {saving ? 'Saving…' : 'Add payment line'}
      </button>
    </form>
  )
}

function PaymentForm({
  jobId,
  schedule,
  paidByLine,
  onSaved,
}: {
  jobId: string
  schedule: ScheduleLine[]
  paidByLine: Map<string, number>
  onSaved: () => void
}) {
  const [amount, setAmount] = useState('')
  const [paidOn, setPaidOn] = useState(todayISO())
  const [method, setMethod] = useState<string>(PAYMENT_METHODS[0])
  const [reference, setReference] = useState('')
  const [scheduleId, setScheduleId] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const openLines = schedule.filter((l) => (paidByLine.get(l.id) ?? 0) < l.amount_due)

  function pickLine(id: string) {
    setScheduleId(id)
    const line = schedule.find((l) => l.id === id)
    if (line) setAmount((line.amount_due - (paidByLine.get(id) ?? 0)).toFixed(2))
  }

  async function submit(e: FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError(null)
    const { error: err } = await supabase.from('payments').insert({
      job_id: jobId,
      schedule_id: scheduleId || null,
      amount: Number(amount),
      paid_on: paidOn,
      method,
      reference: reference.trim() || null,
    })
    setSaving(false)
    if (err) setError(err.message)
    else onSaved()
  }

  return (
    <form onSubmit={submit} className={`${cardCls} grid gap-2 p-3 sm:grid-cols-2`}>
      <select value={scheduleId} onChange={(e) => pickLine(e.target.value)} className={`${inputCls} sm:col-span-2`}>
        <option value="">Not against a payment line</option>
        {openLines.map((l) => (
          <option key={l.id} value={l.id}>
            {l.label} ({formatGBP(l.amount_due - (paidByLine.get(l.id) ?? 0))} left)
          </option>
        ))}
      </select>
      <input type="number" step="0.01" required placeholder="Amount paid" value={amount} onChange={(e) => setAmount(e.target.value)} className={inputCls} />
      <input type="date" required value={paidOn} onChange={(e) => setPaidOn(e.target.value)} className={inputCls} />
      <select value={method} onChange={(e) => setMethod(e.target.value)} className={inputCls}>
        {PAYMENT_METHODS.map((m) => (
          <option key={m}>{m}</option>
        ))}
      </select>
      <input placeholder="Reference (optional)" value={reference} onChange={(e) => setReference(e.target.value)} className={inputCls} />
      {error && <p className="text-sm text-red-600 sm:col-span-2">{error}</p>}
      <button type="submit" disabled={saving} className={`${primaryBtn} sm:col-span-2`}>
        {saving ? 'Saving…' : 'Record payment'}
      </button>
    </form>
  )
}

function VariationForm({ jobId, onSaved }: { jobId: string; onSaved: () => void }) {
  const [description, setDescription] = useState('')
  const [amount, setAmount] = useState('')
  const [agreed, setAgreed] = useState(todayISO())
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  async function submit(e: FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError(null)
    const { error: err } = await supabase.from('variations').insert({
      job_id: jobId,
      description: description.trim(),
      amount: Number(amount),
      agreed_on: agreed || null,
    })
    setSaving(false)
    if (err) setError(err.message)
    else onSaved()
  }

  return (
    <form onSubmit={submit} className={`${cardCls} grid gap-2 p-3 sm:grid-cols-2`}>
      <input required placeholder="What changed? (e.g. Also re-skim hallway)" value={description} onChange={(e) => setDescription(e.target.value)} className={`${inputCls} sm:col-span-2`} />
      <input type="number" step="0.01" required placeholder="Amount (negative if it saves money)" value={amount} onChange={(e) => setAmount(e.target.value)} className={inputCls} />
      <input type="date" value={agreed} onChange={(e) => setAgreed(e.target.value)} className={inputCls} />
      {error && <p className="text-sm text-red-600 sm:col-span-2">{error}</p>}
      <button type="submit" disabled={saving} className={`${primaryBtn} sm:col-span-2`}>
        {saving ? 'Saving…' : 'Add variation'}
      </button>
    </form>
  )
}

export default function JobDetail() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const [reloadKey, setReloadKey] = useState(0)
  const [job, setJob] = useState<Job | null>(null)
  const [finance, setFinance] = useState<Finance | null>(null)
  const [quotes, setQuotes] = useState<Quote[]>([])
  const [variations, setVariations] = useState<Variation[]>([])
  const [schedule, setSchedule] = useState<ScheduleLine[]>([])
  const [payments, setPayments] = useState<Payment[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const reload = () => setReloadKey((k) => k + 1)

  useEffect(() => {
    let cancelled = false
    async function load() {
      const [j, f, q, v, s, p] = await Promise.all([
        supabase
          .from('jobs')
          .select('*, properties(name, kind), projects(name), rooms(name), suppliers(name, phone, email)')
          .eq('id', id)
          .maybeSingle(),
        supabase.from('job_finance').select('*').eq('job_id', id).maybeSingle(),
        supabase.from('quotes').select('*').eq('job_id', id).order('created_at', { ascending: false }),
        supabase.from('variations').select('*').eq('job_id', id).order('created_at'),
        supabase.from('payment_schedule').select('*').eq('job_id', id).order('due_date', { nullsFirst: false }),
        supabase.from('payments').select('*').eq('job_id', id).order('paid_on', { ascending: false }),
      ])
      if (cancelled) return
      const err = j.error ?? f.error ?? q.error ?? v.error ?? s.error ?? p.error
      if (err) setError(err.message)
      else {
        setJob((j.data ?? null) as unknown as Job | null)
        setFinance(f.data ?? null)
        setQuotes(q.data ?? [])
        setVariations(v.data ?? [])
        setSchedule(s.data ?? [])
        setPayments(p.data ?? [])
      }
      setLoading(false)
    }
    load()
    return () => {
      cancelled = true
    }
  }, [id, reloadKey])

  const paidByLine = useMemo(() => {
    const m = new Map<string, number>()
    for (const p of payments) if (p.schedule_id) m.set(p.schedule_id, (m.get(p.schedule_id) ?? 0) + p.amount)
    return m
  }, [payments])

  const acceptedQuote = quotes.find((q) => q.status === 'accepted') ?? null

  async function run(promise: PromiseLike<Result>) {
    setError(null)
    const { error: err } = await promise
    if (err) setError(err.message)
    else reload()
  }

  async function changeStatus(status: string) {
    if (!job) return
    const patch: Tables['jobs']['Update'] = { status }
    if (status === 'complete' && !job.completed_on) patch.completed_on = todayISO()
    await run(supabase.from('jobs').update(patch).eq('id', id))
  }

  async function setQuoteStatus(q: Quote, status: string) {
    setError(null)
    if (status === 'accepted') {
      const others = quotes.filter((x) => x.status === 'accepted' && x.id !== q.id).map((x) => x.id)
      if (others.length > 0) {
        const r = await supabase.from('quotes').update({ status: 'received' }).in('id', others)
        if (r.error) {
          setError(r.error.message)
          return
        }
      }
      if (job && (job.status === 'enquiry' || job.status === 'quoted')) {
        await supabase.from('jobs').update({ status: 'booked' }).eq('id', id)
      }
    }
    await run(supabase.from('quotes').update({ status }).eq('id', q.id))
  }

  async function remove(table: 'quotes' | 'variations' | 'payment_schedule' | 'payments', rowId: string, what: string) {
    if (!window.confirm(`Delete this ${what}?`)) return
    await run(supabase.from(table).delete().eq('id', rowId))
  }

  async function deleteJob() {
    if (!window.confirm('Delete this job and all its quotes, payment lines, payments and variations? This cannot be undone.')) return
    const { error: err } = await supabase.from('jobs').delete().eq('id', id)
    if (err) setError(err.message)
    else navigate('/jobs')
  }

  if (loading) return <p className="text-slate-500">Loading…</p>
  if (!job) return <p className="text-slate-500">{error ?? 'Job not found.'}</p>

  const today = todayISO()

  return (
    <div className="space-y-6">
      <Link to="/jobs" className={linkBtn}>
        ← Jobs
      </Link>

      <header className="space-y-2">
        <h2 className="text-lg font-semibold">{job.title}</h2>
        <p className="text-sm text-slate-500">
          {[job.properties?.name, job.projects?.name, job.rooms?.name].filter(Boolean).join(' · ')}
          {job.rental_expense ? ' · rental expense' : ''}
        </p>
        {job.suppliers && (
          <p className="text-sm text-slate-600">
            {job.suppliers.name}
            {job.suppliers.phone ? ` · ${job.suppliers.phone}` : ''}
            {job.suppliers.email ? ` · ${job.suppliers.email}` : ''}
          </p>
        )}
        <div className="grid gap-2 sm:grid-cols-3">
          <select value={job.status} onChange={(e) => changeStatus(e.target.value)} className={inputCls}>
            {JOB_STATUSES.map((s) => (
              <option key={s} value={s}>
                {statusLabel(s)}
              </option>
            ))}
          </select>
          <select
            value={job.kind}
            onChange={(e) => run(supabase.from('jobs').update({ kind: e.target.value }).eq('id', id))}
            className={inputCls}
            aria-label="Job type"
          >
            <option value="work">Type: work</option>
            <option value="service">Type: service or check</option>
          </select>
          <label className="text-sm text-slate-600">
            Guarantee ends
            <input
              type="date"
              value={job.warranty_expires_on ?? ''}
              onChange={(e) => run(supabase.from('jobs').update({ warranty_expires_on: e.target.value || null }).eq('id', id))}
              className={inputCls}
            />
          </label>
          <label className="flex items-center gap-2 pt-5 text-sm">
            <input
              type="checkbox"
              checked={job.signed_off}
              onChange={(e) => run(supabase.from('jobs').update({ signed_off: e.target.checked }).eq('id', id))}
            />
            Signed off
          </label>
        </div>
      </header>

      {error && <p className="text-red-600">{error}</p>}

      <div className={`${cardCls} grid grid-cols-2 gap-2 p-3 text-sm sm:grid-cols-5`}>
        <div>
          <p className="text-slate-500">Quoted</p>
          <p className="font-medium">{formatGBP(finance?.quoted_total)}</p>
        </div>
        <div>
          <p className="text-slate-500">Variations</p>
          <p className="font-medium">{formatGBP(finance?.variations_total)}</p>
        </div>
        <div>
          <p className="text-slate-500">Contract</p>
          <p className="font-medium">{formatGBP(finance?.contract_value)}</p>
        </div>
        <div>
          <p className="text-slate-500">Paid</p>
          <p className="font-medium">{formatGBP(finance?.paid)}</p>
        </div>
        <div>
          <p className="text-slate-500">Outstanding</p>
          <p className="font-semibold">{formatGBP(finance?.outstanding)}</p>
        </div>
      </div>

      <Section
        title="Quotes"
        addLabel="Add quote"
        form={(close) => (
          <QuoteForm
            jobId={id}
            supplierId={job.supplier_id}
            onSaved={() => {
              close()
              reload()
            }}
          />
        )}
      >
        {quotes.length === 0 ? (
          <p className="text-sm text-slate-500">No quotes yet.</p>
        ) : (
          <ul className="space-y-2">
            {quotes.map((q) => (
              <li key={q.id} className={`${cardCls} px-3 py-2`}>
                <div className="flex items-center justify-between gap-3">
                  <p className="font-medium">
                    {formatGBP(q.total)}
                    {q.reference ? <span className="font-normal text-slate-500"> · {q.reference}</span> : null}
                  </p>
                  <span className={`rounded px-2 py-0.5 text-xs ${q.status === 'accepted' ? 'bg-green-100 text-green-800' : 'bg-slate-100 text-slate-600'}`}>
                    {q.status}
                  </span>
                </div>
                <p className="text-sm text-slate-500">
                  Ex VAT {formatGBP(q.amount_ex_vat)} · VAT {formatGBP(q.vat_amount)} · Received {formatDate(q.received_on)}
                  {q.valid_until ? ` · Valid until ${formatDate(q.valid_until)}` : ''}
                </p>
                <div className="mt-1 flex gap-4">
                  {q.status !== 'accepted' && (
                    <button type="button" className={linkBtn} onClick={() => setQuoteStatus(q, 'accepted')}>
                      Accept
                    </button>
                  )}
                  {q.status === 'received' && (
                    <button type="button" className={linkBtn} onClick={() => setQuoteStatus(q, 'rejected')}>
                      Reject
                    </button>
                  )}
                  <button type="button" className={dangerBtn} onClick={() => remove('quotes', q.id, 'quote')}>
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Section>

      <Section
        title="Variations"
        addLabel="Add variation"
        form={(close) => (
          <VariationForm
            jobId={id}
            onSaved={() => {
              close()
              reload()
            }}
          />
        )}
      >
        {variations.length === 0 ? (
          <p className="text-sm text-slate-500">None.</p>
        ) : (
          <ul className="divide-y divide-slate-200 rounded border border-slate-200 bg-white">
            {variations.map((v) => (
              <li key={v.id} className="flex items-center justify-between gap-3 px-3 py-2 text-sm">
                <div>
                  <p>{v.description}</p>
                  <p className="text-slate-500">{formatDate(v.agreed_on)}</p>
                </div>
                <div className="text-right">
                  <p className="font-medium">{formatGBP(v.amount)}</p>
                  <button type="button" className={dangerBtn} onClick={() => remove('variations', v.id, 'variation')}>
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Section>

      <Section
        title="Payment schedule"
        addLabel="Add line"
        form={(close) => (
          <ScheduleForm
            jobId={id}
            quoteId={acceptedQuote?.id ?? null}
            onSaved={() => {
              close()
              reload()
            }}
          />
        )}
      >
        {schedule.length === 0 ? (
          <p className="text-sm text-slate-500">No payment lines yet (deposit, stage payments, final payment).</p>
        ) : (
          <ul className="divide-y divide-slate-200 rounded border border-slate-200 bg-white">
            {schedule.map((l) => {
              const paid = paidByLine.get(l.id) ?? 0
              const settled = paid >= l.amount_due
              const overdue = !settled && l.due_date != null && l.due_date < today
              return (
                <li key={l.id} className="flex items-center justify-between gap-3 px-3 py-2 text-sm">
                  <div>
                    <p className="font-medium">{l.label}</p>
                    <p className="text-slate-500">
                      {l.due_date ? `Due ${formatDate(l.due_date)}` : 'No date'}
                      {l.trigger_note ? ` · ${l.trigger_note}` : ''}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">{formatGBP(l.amount_due)}</p>
                    <p className={settled ? 'text-green-700' : overdue ? 'font-semibold text-red-600' : 'text-slate-500'}>
                      {settled
                        ? 'Paid'
                        : overdue && l.due_date
                          ? `${-daysUntil(l.due_date)}d overdue`
                          : paid > 0
                            ? `${formatGBP(paid)} paid`
                            : 'To pay'}
                    </p>
                    <button type="button" className={dangerBtn} onClick={() => remove('payment_schedule', l.id, 'payment line')}>
                      Delete
                    </button>
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </Section>

      <Section
        title="Payments made"
        addLabel="Record payment"
        form={(close) => (
          <PaymentForm
            jobId={id}
            schedule={schedule}
            paidByLine={paidByLine}
            onSaved={() => {
              close()
              reload()
            }}
          />
        )}
      >
        {payments.length === 0 ? (
          <p className="text-sm text-slate-500">No payments yet.</p>
        ) : (
          <ul className="divide-y divide-slate-200 rounded border border-slate-200 bg-white">
            {payments.map((p) => {
              const line = schedule.find((l) => l.id === p.schedule_id)
              return (
                <li key={p.id} className="flex items-center justify-between gap-3 px-3 py-2 text-sm">
                  <div>
                    <p className="font-medium">{formatDate(p.paid_on)}</p>
                    <p className="text-slate-500">
                      {[line?.label, p.method, p.reference].filter(Boolean).join(' · ') || 'Payment'}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">{formatGBP(p.amount)}</p>
                    <button type="button" className={dangerBtn} onClick={() => remove('payments', p.id, 'payment')}>
                      Delete
                    </button>
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </Section>

      <section className="space-y-1">
        <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-500">Documents</h3>
        <RelatedDocs column="job_id" id={job.id} />
      </section>

      <div className="border-t border-slate-200 pt-4">
        <button type="button" className={dangerBtn} onClick={deleteJob}>
          Delete job
        </button>
      </div>
    </div>
  )
}
