const gbp = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' })

export function formatGBP(value: number | null | undefined): string {
  return value == null ? '—' : gbp.format(value)
}

export function formatDate(iso: string | null | undefined): string {
  if (!iso) return '—'
  return new Date(`${iso}T00:00:00`).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

/** Whole days from today to an ISO date (negative = overdue). */
export function daysUntil(iso: string): number {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const target = new Date(`${iso}T00:00:00`)
  return Math.round((target.getTime() - today.getTime()) / 86_400_000)
}

export const DUE_KIND_LABELS: Record<string, string> = {
  policy_renewal: 'Insurance renewal',
  bill_contract_end: 'Contract ends',
  asset_warranty: 'Warranty ends',
  job_warranty: 'Work guarantee ends',
  supplier_credential: 'Registration expires',
  document_expiry: 'Document expires',
  quote_expiry: 'Quote expires',
  payment_due: 'Payment due',
  reminder: 'Reminder',
}

/** Today's date as YYYY-MM-DD in the browser's local time. */
export function todayISO(): string {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

/** Look-ahead for Home and asset pages: Finance-calendar reminders show 30 days ahead, everything else 90. */
export const DUE_DAYS = 90
export const CALENDAR_DUE_DAYS = 30

export function dueHorizonDate(item: { source: string | null }, today = new Date()): string {
  const d = new Date(today)
  d.setDate(d.getDate() + (item.source === 'finance_calendar' ? CALENDAR_DUE_DAYS : DUE_DAYS))
  return d.toISOString().slice(0, 10)
}

const PERIODS_PER_YEAR: Record<string, number> = {
  weekly: 52,
  monthly: 12,
  quarterly: 4,
  twice_yearly: 2,
  monthly_10: 10, // ten monthly payments a year (e.g. council tax)
  annual: 1,
}

/** Yearly cost of an amount paid at the given frequency (no frequency = treated as yearly). */
export function annualise(amount: number | null | undefined, frequency: string | null | undefined): number {
  if (amount == null) return 0
  return amount * (PERIODS_PER_YEAR[frequency ?? 'annual'] ?? 1)
}

/** Same date one year later, as YYYY-MM-DD (29 Feb moves to 28 Feb). */
export function addYearISO(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number)
  const next = new Date(y + 1, m - 1, d)
  if (next.getMonth() !== m - 1) next.setDate(0)
  return `${next.getFullYear()}-${String(next.getMonth() + 1).padStart(2, '0')}-${String(next.getDate()).padStart(2, '0')}`
}
