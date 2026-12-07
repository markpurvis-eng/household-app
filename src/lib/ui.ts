export const inputCls = 'w-full rounded border border-slate-300 bg-white px-3 py-2 text-sm'
export const primaryBtn = 'rounded bg-blue-700 px-3 py-2 text-sm font-medium text-white disabled:opacity-60'
export const linkBtn = 'text-sm text-blue-700 hover:underline'
export const dangerBtn = 'text-sm text-red-600 hover:underline'
export const cardCls = 'rounded border border-slate-200 bg-white'

export const JOB_STATUSES = [
  'enquiry',
  'quoted',
  'booked',
  'in_progress',
  'snagging',
  'complete',
  'cancelled',
] as const

export const PAYMENT_METHODS = ['Bank transfer', 'Card', 'Cash', 'Cheque', 'Direct debit'] as const

export function statusLabel(s: string): string {
  return s.replace('_', ' ')
}
