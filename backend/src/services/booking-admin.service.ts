import { getSupabaseAdmin } from '../lib/supabase.js'
import type { BookingStatus } from '../types/database.js'
import { earnOnBookingComplete } from './cynocash.service.js'
import { sendEmail, sendWhatsApp } from './notification.service.js'
import type {
  BookingCommunicationInput,
  BookingLedgerFilters,
  BookingLedgerItem,
  BookingSummary,
  UpdateBookingStatusInput,
} from '../types/booking-admin.js'

const PROFILE_SELECT = 'id, email, full_name, phone'

const PAYMENT_SELECT = `
  id,
  amount,
  currency,
  method,
  status,
  transaction_id,
  provider_label,
  azampay_transaction_id,
  paid_at,
  created_at
`

const CANCELLATION_SELECT = `
  id,
  reason,
  status,
  admin_notes,
  created_at,
  resolved_at,
  user_id
`

const BOOKING_SELECT = `
  id,
  booking_number,
  user_id,
  booking_type,
  reference_id,
  start_date,
  end_date,
  guests,
  adults,
  children,
  subtotal,
  tax_amount,
  total_price,
  currency,
  status,
  payment_status,
  payment_channel,
  contact_name,
  contact_email,
  contact_phone,
  special_requests,
  metadata,
  admin_notes,
  cancelled_at,
  confirmed_at,
  created_at,
  updated_at,
  profiles (${PROFILE_SELECT}),
  payments (${PAYMENT_SELECT}),
  cancellation_requests (${CANCELLATION_SELECT})
`

const ALLOWED_TRANSITIONS: Record<BookingStatus, BookingStatus[]> = {
  draft: ['pending', 'confirmed', 'cancelled'],
  pending: ['confirmed', 'cancelled', 'completed'],
  confirmed: ['completed', 'cancelled', 'refunded'],
  cancelled: [],
  completed: ['refunded'],
  refunded: [],
}

function normalizeOne<T>(value: T | T[] | null): T | null {
  if (!value) return null
  if (Array.isArray(value)) return value[0] ?? null
  return value
}

function normalizeMany<T>(value: T | T[] | null | undefined): T[] {
  if (!value) return []
  return Array.isArray(value) ? value : [value]
}

function resourceName(metadata: unknown): string | null {
  if (!metadata || typeof metadata !== 'object') return null
  const name = (metadata as Record<string, unknown>).resource_name
  return typeof name === 'string' ? name : null
}

function mapBookingRow(row: Record<string, unknown>): BookingLedgerItem {
  const { profiles, payments, cancellation_requests, metadata, ...rest } = row
  const requests = normalizeMany(cancellation_requests as BookingLedgerItem['cancellation_requests'])

  return {
    ...(rest as Omit<
      BookingLedgerItem,
      'profiles' | 'payments' | 'cancellation_requests' | 'resource_name' | 'pending_cancellation' | 'metadata'
    >),
    metadata: (metadata as Record<string, unknown> | null) ?? null,
    resource_name: resourceName(metadata),
    profiles: normalizeOne(profiles as BookingLedgerItem['profiles']),
    payments: normalizeMany(payments as BookingLedgerItem['payments']).sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
    ),
    cancellation_requests: requests.sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
    ),
    pending_cancellation: requests.some((request) => request.status === 'pending'),
  }
}

function matchesSearch(item: BookingLedgerItem, search: string): boolean {
  const needle = search.trim().toLowerCase()
  if (!needle) return true

  const haystack = [
    item.booking_number,
    item.contact_name,
    item.contact_email,
    item.contact_phone,
    item.resource_name,
    item.profiles?.full_name,
    item.profiles?.email,
    item.booking_type,
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase()

  return haystack.includes(needle)
}

function isUpcoming(item: BookingLedgerItem): boolean {
  if (!['pending', 'confirmed'].includes(item.status)) return false
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const horizon = new Date(today)
  horizon.setDate(horizon.getDate() + 14)
  const start = new Date(item.start_date)
  return start >= today && start <= horizon
}

function applyTabFilter(items: BookingLedgerItem[], tab: BookingLedgerFilters['tab']): BookingLedgerItem[] {
  if (!tab || tab === 'all') return items
  if (tab === 'cancellations') return items.filter((item) => item.pending_cancellation)
  if (tab === 'upcoming') return items.filter(isUpcoming)
  return items.filter((item) => item.status === tab)
}

export async function getBookingSummary(): Promise<BookingSummary> {
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from('bookings')
    .select('status, payment_status, total_price, currency, start_date')

  if (error) throw error

  const rows = data ?? []
  const items = rows.map((row) => mapBookingRow(row as Record<string, unknown>))

  const { count: cancellationRequestsPending, error: cancelError } = await supabase
    .from('cancellation_requests')
    .select('id', { count: 'exact', head: true })
    .eq('status', 'pending')

  if (cancelError) throw cancelError

  let confirmedVolumeUsd = 0
  for (const row of rows) {
    if (row.status === 'confirmed' || row.status === 'completed') {
      confirmedVolumeUsd += Number(row.total_price)
    }
  }

  return {
    totalCount: rows.length,
    pendingCount: rows.filter((row) => row.status === 'pending').length,
    confirmedCount: rows.filter((row) => row.status === 'confirmed').length,
    cancelledCount: rows.filter((row) => row.status === 'cancelled').length,
    completedCount: rows.filter((row) => row.status === 'completed').length,
    paymentPendingCount: rows.filter((row) => row.payment_status === 'pending').length,
    cancellationRequestsPending: cancellationRequestsPending ?? 0,
    upcomingCount: items.filter(isUpcoming).length,
    confirmedVolumeUsd,
  }
}

export async function listBookings(filters: BookingLedgerFilters = {}): Promise<BookingLedgerItem[]> {
  const supabase = getSupabaseAdmin()
  const limit = filters.limit ?? 200

  let query = supabase
    .from('bookings')
    .select(BOOKING_SELECT)
    .order('created_at', { ascending: false })
    .limit(limit)

  if (filters.status) query = query.eq('status', filters.status)
  if (filters.payment_status) query = query.eq('payment_status', filters.payment_status)
  if (filters.booking_type) query = query.eq('booking_type', filters.booking_type)
  if (filters.from) query = query.gte('start_date', filters.from)
  if (filters.to) query = query.lte('start_date', filters.to)

  const { data, error } = await query
  if (error) throw error

  let items = (data ?? []).map((row) => mapBookingRow(row as Record<string, unknown>))
  items = applyTabFilter(items, filters.tab)

  if (filters.search?.trim()) {
    items = items.filter((item) => matchesSearch(item, filters.search!))
  }

  return items
}

export async function getBookingDetail(id: string): Promise<BookingLedgerItem> {
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from('bookings')
    .select(BOOKING_SELECT)
    .eq('id', id)
    .maybeSingle()

  if (error) throw error
  if (!data) throw new Error('Booking not found')

  return mapBookingRow(data as Record<string, unknown>)
}

export async function updateBookingStatus(
  id: string,
  input: UpdateBookingStatusInput,
  adminId: string,
): Promise<BookingLedgerItem> {
  const detail = await getBookingDetail(id)
  const nextStatus = input.status

  if (!ALLOWED_TRANSITIONS[detail.status].includes(nextStatus)) {
    throw new Error(`Cannot change status from ${detail.status} to ${nextStatus}`)
  }

  const now = new Date().toISOString()
  const patch: Record<string, unknown> = { status: nextStatus }

  if (nextStatus === 'confirmed') {
    patch.confirmed_at = detail.confirmed_at ?? now
  }
  if (nextStatus === 'cancelled' || nextStatus === 'refunded') {
    patch.cancelled_at = detail.cancelled_at ?? now
  }
  if (nextStatus === 'completed' && !detail.confirmed_at) {
    patch.confirmed_at = now
  }

  if (input.admin_note?.trim()) {
    const entry = `[${now}] Status → ${nextStatus} by admin ${adminId.slice(0, 8)}: ${input.admin_note.trim()}`
    patch.admin_notes = detail.admin_notes ? `${detail.admin_notes}\n\n${entry}` : entry
  }

  const supabase = getSupabaseAdmin()
  const { error } = await supabase.from('bookings').update(patch).eq('id', id)
  if (error) throw error

  if (nextStatus === 'completed') {
    await earnOnBookingComplete(id)
  }

  return getBookingDetail(id)
}

export async function updateBookingNotes(id: string, adminNotes: string): Promise<BookingLedgerItem> {
  const supabase = getSupabaseAdmin()
  const { error } = await supabase
    .from('bookings')
    .update({ admin_notes: adminNotes.trim() || null })
    .eq('id', id)

  if (error) throw error
  return getBookingDetail(id)
}

export async function logBookingCommunication(
  id: string,
  adminId: string,
  input: BookingCommunicationInput,
): Promise<BookingLedgerItem> {
  const detail = await getBookingDetail(id)
  const now = new Date().toISOString()
  const subject = input.subject?.trim()
  const message = input.message.trim()

  if (!message) throw new Error('Message is required')

  const entry = `[${now}] ${input.channel.toUpperCase()} logged by admin ${adminId.slice(0, 8)}${
    subject ? ` — ${subject}` : ''
  }: ${message}`

  const adminNotes = detail.admin_notes ? `${detail.admin_notes}\n\n${entry}` : entry

  if (input.channel === 'email' && detail.contact_email) {
    await sendEmail({
      to: detail.contact_email,
      subject: subject ?? `Message about booking ${detail.booking_number}`,
      html: `<p>${message}</p>`,
    })
  }

  if (input.channel === 'whatsapp' && detail.contact_phone) {
    await sendWhatsApp({ to: detail.contact_phone, body: message })
  }

  return updateBookingNotes(id, adminNotes)
}

export async function approveCancellationRequest(
  requestId: string,
  adminId: string,
  adminNotes?: string,
): Promise<BookingLedgerItem> {
  const supabase = getSupabaseAdmin()
  const { data: request, error } = await supabase
    .from('cancellation_requests')
    .select('id, booking_id, status')
    .eq('id', requestId)
    .maybeSingle()

  if (error) throw error
  if (!request) throw new Error('Cancellation request not found')
  if (request.status !== 'pending') throw new Error('Cancellation request is already resolved')

  const now = new Date().toISOString()
  const { error: requestError } = await supabase
    .from('cancellation_requests')
    .update({
      status: 'approved',
      admin_notes: adminNotes?.trim() || null,
      resolved_at: now,
    })
    .eq('id', requestId)

  if (requestError) throw requestError

  const detail = await getBookingDetail(request.booking_id as string)
  if (detail.status !== 'cancelled' && detail.status !== 'refunded') {
    await updateBookingStatus(
      request.booking_id as string,
      {
        status: 'cancelled',
        admin_note: adminNotes?.trim() || 'Cancellation request approved',
      },
      adminId,
    )
  }

  return getBookingDetail(request.booking_id as string)
}

export async function rejectCancellationRequest(
  requestId: string,
  adminNotes?: string,
): Promise<BookingLedgerItem> {
  const supabase = getSupabaseAdmin()
  const { data: request, error } = await supabase
    .from('cancellation_requests')
    .select('id, booking_id, status')
    .eq('id', requestId)
    .maybeSingle()

  if (error) throw error
  if (!request) throw new Error('Cancellation request not found')
  if (request.status !== 'pending') throw new Error('Cancellation request is already resolved')

  const { error: requestError } = await supabase
    .from('cancellation_requests')
    .update({
      status: 'rejected',
      admin_notes: adminNotes?.trim() || null,
      resolved_at: new Date().toISOString(),
    })
    .eq('id', requestId)

  if (requestError) throw requestError
  return getBookingDetail(request.booking_id as string)
}

export function bookingsToCsv(items: BookingLedgerItem[]): string {
  const headers = [
    'Created',
    'Booking',
    'Type',
    'Resource',
    'Customer',
    'Email',
    'Start',
    'End',
    'Guests',
    'Total',
    'Currency',
    'Status',
    'Payment status',
  ]

  const rows = items.map((item) => [
    item.created_at,
    item.booking_number,
    item.booking_type,
    item.resource_name ?? '',
    item.contact_name ?? item.profiles?.full_name ?? '',
    item.contact_email ?? item.profiles?.email ?? '',
    item.start_date,
    item.end_date ?? '',
    String(item.guests),
    String(item.total_price),
    item.currency,
    item.status,
    item.payment_status,
  ])

  const escape = (value: string) => `"${value.replace(/"/g, '""')}"`
  return [headers, ...rows].map((row) => row.map(escape).join(',')).join('\n')
}
