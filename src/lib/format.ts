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
