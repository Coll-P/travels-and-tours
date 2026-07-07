import { getSupabaseAdmin } from '../lib/supabase.js'
import type {
  PaymentLedgerFilters,
  PaymentLedgerItem,
  PaymentSummary,
} from '../types/payment-admin.js'

const BOOKING_SELECT = `
  id,
  booking_number,
  booking_type,
  contact_name,
  contact_email,
  contact_phone,
  total_price,
  currency,
  status,
  payment_status,
  start_date,
  end_date
`

const PAYMENT_SELECT = `
  id,
  booking_id,
  amount,
  currency,
  method,
  status,
  transaction_id,
  provider_reference,
  azampay_transaction_id,
  provider_label,
  external_id,
  admin_notes,
  reconciled_at,
  refund_reason,
  refunded_at,
  paid_at,
  created_at,
  updated_at,
  provider_response,
  bookings (${BOOKING_SELECT})
`

function normalizeBooking(
  booking: PaymentLedgerItem['bookings'] | PaymentLedgerItem['bookings'][] | null,
): PaymentLedgerItem['bookings'] {
  if (!booking) return null
  if (Array.isArray(booking)) return booking[0] ?? null
  return booking
}

function mapPaymentRow(row: Record<string, unknown>): PaymentLedgerItem {
  const { bookings, ...rest } = row
  return {
    ...(rest as Omit<PaymentLedgerItem, 'bookings'>),
    bookings: normalizeBooking(bookings as PaymentLedgerItem['bookings']),
  }
}

function matchesSearch(item: PaymentLedgerItem, search: string): boolean {
  const needle = search.trim().toLowerCase()
  if (!needle) return true

  const haystack = [
    item.bookings?.booking_number,
    item.bookings?.contact_name,
    item.bookings?.contact_email,
    item.transaction_id,
    item.provider_reference,
    item.azampay_transaction_id,
    item.external_id,
    item.provider_label,
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase()

  return haystack.includes(needle)
}

export async function getPaymentSummary(): Promise<PaymentSummary> {
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from('payments')
    .select('status, amount, currency, reconciled_at')

  if (error) throw error

  const rows = data ?? []
  let paidVolumeUsd = 0

  for (const row of rows) {
    if (row.status === 'paid') {
      paidVolumeUsd += Number(row.amount)
    }
  }

  return {
    totalCount: rows.length,
    pendingCount: rows.filter((r) => r.status === 'pending').length,
    paidCount: rows.filter((r) => r.status === 'paid').length,
    failedCount: rows.filter((r) => r.status === 'failed').length,
    refundedCount: rows.filter((r) => r.status === 'refunded').length,
    unreconciledCount: rows.filter((r) => r.status === 'paid' && !r.reconciled_at).length,
    paidVolumeUsd,
  }
}

export async function listPayments(filters: PaymentLedgerFilters = {}): Promise<PaymentLedgerItem[]> {
  const supabase = getSupabaseAdmin()
  const limit = filters.limit ?? 200

  let query = supabase
    .from('payments')
    .select(PAYMENT_SELECT)
    .order('created_at', { ascending: false })
    .limit(limit)

  if (filters.status) query = query.eq('status', filters.status)
  if (filters.method) query = query.eq('method', filters.method)
  if (filters.from) query = query.gte('created_at', filters.from)
  if (filters.to) query = query.lte('created_at', filters.to)

  if (filters.tab === 'pending') query = query.eq('status', 'pending')
  if (filters.tab === 'paid') query = query.eq('status', 'paid')
  if (filters.tab === 'failed') query = query.eq('status', 'failed')
  if (filters.tab === 'refunded') query = query.eq('status', 'refunded')

  const { data, error } = await query
  if (error) throw error

  let items = (data ?? []).map((row) => mapPaymentRow(row as Record<string, unknown>))

  if (filters.tab === 'unreconciled') {
    items = items.filter((item) => item.status === 'paid' && !item.reconciled_at)
  }

  if (filters.search?.trim()) {
    items = items.filter((item) => matchesSearch(item, filters.search!))
  }

  return items
}

export async function getPaymentDetail(id: string): Promise<PaymentLedgerItem & { provider_response: Record<string, unknown> }> {
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from('payments')
    .select(PAYMENT_SELECT)
    .eq('id', id)
    .maybeSingle()

  if (error) throw error
  if (!data) throw new Error('Payment not found')

  const row = data as Record<string, unknown>
  return {
    ...mapPaymentRow(row),
    provider_response: (row.provider_response as Record<string, unknown>) ?? {},
  }
}

export async function reconcilePayment(id: string, adminId: string, adminNotes?: string) {
  const supabase = getSupabaseAdmin()
  const detail = await getPaymentDetail(id)

  if (detail.status !== 'paid') {
    throw new Error('Only paid transactions can be reconciled')
  }
  if (detail.reconciled_at) {
    throw new Error('This payment is already reconciled')
  }

  const now = new Date().toISOString()
  const { data, error } = await supabase
    .from('payments')
    .update({
      reconciled_at: now,
      reconciled_by: adminId,
      ...(adminNotes !== undefined ? { admin_notes: adminNotes } : {}),
    })
    .eq('id', id)
    .select(PAYMENT_SELECT)
    .single()

  if (error) throw error
  return mapPaymentRow(data as Record<string, unknown>)
}

export async function refundPayment(id: string, adminId: string, reason: string) {
  const supabase = getSupabaseAdmin()
  const detail = await getPaymentDetail(id)

  if (detail.status !== 'paid') {
    throw new Error('Only paid transactions can be refunded')
  }

  const now = new Date().toISOString()
  const { data, error } = await supabase
    .from('payments')
    .update({
      status: 'refunded',
      refunded_at: now,
      refunded_by: adminId,
      refund_reason: reason.trim(),
    })
    .eq('id', id)
    .select(PAYMENT_SELECT)
    .single()

  if (error) throw error

  await supabase
    .from('bookings')
    .update({ payment_status: 'refunded', status: 'refunded' })
    .eq('id', detail.booking_id)

  return mapPaymentRow(data as Record<string, unknown>)
}

export async function updatePaymentNotes(id: string, adminNotes: string) {
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from('payments')
    .update({ admin_notes: adminNotes.trim() || null })
    .eq('id', id)
    .select(PAYMENT_SELECT)
    .single()

  if (error) throw error
  return mapPaymentRow(data as Record<string, unknown>)
}

export function paymentsToCsv(items: PaymentLedgerItem[]): string {
  const headers = [
    'Date',
    'Booking',
    'Customer',
    'Amount',
    'Currency',
    'Method',
    'Status',
    'Provider',
    'Transaction ID',
    'AzamPay ID',
    'Reconciled',
    'Refund reason',
  ]

  const rows = items.map((item) => [
    item.created_at,
    item.bookings?.booking_number ?? '',
    item.bookings?.contact_name ?? item.bookings?.contact_email ?? '',
    String(item.amount),
    item.currency,
    item.method,
    item.status,
    item.provider_label ?? '',
    item.transaction_id ?? '',
    item.azampay_transaction_id ?? '',
    item.reconciled_at ?? '',
    item.refund_reason ?? '',
  ])

  const escape = (value: string) => `"${value.replace(/"/g, '""')}"`
  return [headers, ...rows].map((row) => row.map(escape).join(',')).join('\n')
}
