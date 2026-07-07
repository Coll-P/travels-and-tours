export type PaymentLedgerStatus = 'pending' | 'paid' | 'failed' | 'refunded' | 'partial'

export type PaymentTab = 'all' | 'pending' | 'paid' | 'unreconciled' | 'failed' | 'refunded'

export interface PaymentBookingSummary {
  id: string
  booking_number: string
  booking_type: string
  contact_name: string | null
  contact_email: string | null
  contact_phone: string | null
  total_price: number
  currency: string
  status: string
  payment_status: string
  start_date: string
  end_date: string | null
}

export interface PaymentLedgerItem {
  id: string
  booking_id: string
  amount: number
  currency: string
  method: string
  status: PaymentLedgerStatus
  transaction_id: string | null
  provider_reference: string | null
  azampay_transaction_id: string | null
  provider_label: string | null
  external_id: string | null
  admin_notes: string | null
  reconciled_at: string | null
  refund_reason: string | null
  refunded_at: string | null
  paid_at: string | null
  created_at: string
  updated_at: string
  bookings: PaymentBookingSummary | null
}

export interface PaymentDetail extends PaymentLedgerItem {
  provider_response: Record<string, unknown>
}

export interface PaymentSummary {
  totalCount: number
  pendingCount: number
  paidCount: number
  failedCount: number
  refundedCount: number
  unreconciledCount: number
  paidVolumeUsd: number
}

export interface PaymentLedgerFilters {
  tab?: PaymentTab
  from?: string
  to?: string
  search?: string
  method?: string
}
