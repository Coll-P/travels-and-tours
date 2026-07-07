import type { BookingStatus, BookingType, PaymentStatus } from './database.js'

export type BookingTab =
  | 'all'
  | 'pending'
  | 'confirmed'
  | 'cancelled'
  | 'completed'
  | 'cancellations'
  | 'upcoming'

export interface BookingTravellerSummary {
  id: string
  email: string
  full_name: string | null
  phone: string | null
}

export interface BookingPaymentSummary {
  id: string
  amount: number
  currency: string
  method: string
  status: PaymentStatus
  transaction_id: string | null
  provider_label: string | null
  azampay_transaction_id: string | null
  paid_at: string | null
  created_at: string
}

export interface CancellationRequestSummary {
  id: string
  reason: string | null
  status: 'pending' | 'approved' | 'rejected'
  admin_notes: string | null
  created_at: string
  resolved_at: string | null
  user_id: string
}

export interface BookingLedgerItem {
  id: string
  booking_number: string
  user_id: string
  booking_type: BookingType
  reference_id: string
  resource_name: string | null
  start_date: string
  end_date: string | null
  guests: number
  adults: number
  children: number
  subtotal: number | null
  tax_amount: number | null
  total_price: number
  currency: string
  status: BookingStatus
  payment_status: PaymentStatus
  payment_channel: string | null
  contact_name: string | null
  contact_email: string | null
  contact_phone: string | null
  special_requests: string | null
  admin_notes: string | null
  metadata: Record<string, unknown> | null
  cancelled_at: string | null
  confirmed_at: string | null
  created_at: string
  updated_at: string | null
  profiles: BookingTravellerSummary | null
  payments: BookingPaymentSummary[]
  cancellation_requests: CancellationRequestSummary[]
  pending_cancellation: boolean
}

export interface BookingSummary {
  totalCount: number
  pendingCount: number
  confirmedCount: number
  cancelledCount: number
  completedCount: number
  paymentPendingCount: number
  cancellationRequestsPending: number
  upcomingCount: number
  confirmedVolumeUsd: number
}

export interface BookingLedgerFilters {
  tab?: BookingTab
  status?: BookingStatus
  payment_status?: PaymentStatus
  booking_type?: BookingType
  from?: string
  to?: string
  search?: string
  limit?: number
}

export interface UpdateBookingStatusInput {
  status: BookingStatus
  admin_note?: string
}

export interface BookingCommunicationInput {
  channel: 'email' | 'whatsapp'
  subject?: string
  message: string
}

export interface ResolveCancellationInput {
  admin_notes?: string
}
