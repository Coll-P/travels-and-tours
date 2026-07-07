import { apiFetch, getApiBaseUrl } from '@/lib/api'
import type {
  BookingDetail,
  BookingLedgerFilters,
  BookingLedgerItem,
  BookingStatus,
  BookingSummary,
} from '@/types/booking-admin'

const BASE = '/api/v1/admin/bookings'

function buildQuery(filters: BookingLedgerFilters = {}): string {
  const params = new URLSearchParams()
  if (filters.tab && filters.tab !== 'all') params.set('tab', filters.tab)
  if (filters.status) params.set('status', filters.status)
  if (filters.payment_status) params.set('payment_status', filters.payment_status)
  if (filters.booking_type) params.set('booking_type', filters.booking_type)
  if (filters.from) params.set('from', filters.from)
  if (filters.to) params.set('to', filters.to)
  if (filters.search?.trim()) params.set('search', filters.search.trim())
  const query = params.toString()
  return query ? `?${query}` : ''
}

export async function fetchBookingSummary(accessToken: string) {
  return apiFetch<{ summary: BookingSummary }>(`${BASE}/summary`, { accessToken })
}

export async function fetchBookingQueue(accessToken: string, filters?: BookingLedgerFilters) {
  return apiFetch<{ items: BookingLedgerItem[] }>(`${BASE}/queue${buildQuery(filters)}`, {
    accessToken,
  })
}

export async function fetchBookingDetail(accessToken: string, id: string) {
  return apiFetch<{ item: BookingDetail }>(`${BASE}/${id}`, { accessToken })
}

export async function updateBookingStatus(
  accessToken: string,
  id: string,
  status: BookingStatus,
  adminNote?: string,
) {
  return apiFetch<{ item: BookingDetail }>(`${BASE}/${id}/status`, {
    accessToken,
    method: 'PATCH',
    body: JSON.stringify({ status, admin_note: adminNote }),
  })
}

export async function updateBookingNotes(accessToken: string, id: string, adminNotes: string) {
  return apiFetch<{ item: BookingDetail }>(`${BASE}/${id}/notes`, {
    accessToken,
    method: 'PATCH',
    body: JSON.stringify({ admin_notes: adminNotes }),
  })
}

export async function logBookingCommunication(
  accessToken: string,
  id: string,
  body: { channel: 'email' | 'whatsapp'; subject?: string; message: string },
) {
  return apiFetch<{ item: BookingDetail }>(`${BASE}/${id}/communicate`, {
    accessToken,
    method: 'POST',
    body: JSON.stringify(body),
  })
}

export async function approveCancellationRequest(
  accessToken: string,
  requestId: string,
  adminNotes?: string,
) {
  return apiFetch<{ item: BookingDetail }>(`${BASE}/cancellation-requests/${requestId}/approve`, {
    accessToken,
    method: 'POST',
    body: JSON.stringify({ admin_notes: adminNotes }),
  })
}

export async function rejectCancellationRequest(
  accessToken: string,
  requestId: string,
  adminNotes?: string,
) {
  return apiFetch<{ item: BookingDetail }>(`${BASE}/cancellation-requests/${requestId}/reject`, {
    accessToken,
    method: 'POST',
    body: JSON.stringify({ admin_notes: adminNotes }),
  })
}

export async function exportBookingsCsv(accessToken: string, filters?: BookingLedgerFilters) {
  const response = await fetch(`${getApiBaseUrl()}${BASE}/export${buildQuery(filters)}`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  })

  if (!response.ok) {
    const payload = (await response.json().catch(() => ({}))) as { error?: string }
    throw new Error(payload.error ?? `Export failed (${response.status})`)
  }

  return response.text()
}
