import { apiFetch, getApiBaseUrl } from '@/lib/api'
import type {
  PaymentDetail,
  PaymentLedgerFilters,
  PaymentLedgerItem,
  PaymentSummary,
} from '@/types/payment-admin'

const BASE = '/api/v1/admin/payments'

function buildQuery(filters: PaymentLedgerFilters = {}): string {
  const params = new URLSearchParams()
  if (filters.tab && filters.tab !== 'all') params.set('tab', filters.tab)
  if (filters.from) params.set('from', filters.from)
  if (filters.to) params.set('to', filters.to)
  if (filters.search?.trim()) params.set('search', filters.search.trim())
  if (filters.method) params.set('method', filters.method)
  const query = params.toString()
  return query ? `?${query}` : ''
}

export async function fetchPaymentSummary(accessToken: string) {
  return apiFetch<{ summary: PaymentSummary }>(`${BASE}/summary`, { accessToken })
}

export async function fetchPaymentLedger(accessToken: string, filters?: PaymentLedgerFilters) {
  return apiFetch<{ items: PaymentLedgerItem[] }>(`${BASE}/ledger${buildQuery(filters)}`, {
    accessToken,
  })
}

export async function fetchPaymentDetail(accessToken: string, id: string) {
  return apiFetch<{ item: PaymentDetail }>(`${BASE}/${id}`, { accessToken })
}

export async function reconcilePayment(accessToken: string, id: string, adminNotes?: string) {
  return apiFetch<{ item: PaymentLedgerItem }>(`${BASE}/${id}/reconcile`, {
    accessToken,
    method: 'POST',
    body: JSON.stringify({ admin_notes: adminNotes }),
  })
}

export async function refundPayment(accessToken: string, id: string, reason: string) {
  return apiFetch<{ item: PaymentLedgerItem }>(`${BASE}/${id}/refund`, {
    accessToken,
    method: 'POST',
    body: JSON.stringify({ reason }),
  })
}

export async function updatePaymentNotes(accessToken: string, id: string, adminNotes: string) {
  return apiFetch<{ item: PaymentLedgerItem }>(`${BASE}/${id}/notes`, {
    accessToken,
    method: 'PATCH',
    body: JSON.stringify({ admin_notes: adminNotes }),
  })
}

export async function exportPaymentsCsv(accessToken: string, filters?: PaymentLedgerFilters) {
  const response = await fetch(`${getApiBaseUrl()}${BASE}/export${buildQuery(filters)}`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  })

  if (!response.ok) {
    const payload = (await response.json().catch(() => ({}))) as { error?: string }
    throw new Error(payload.error ?? `Export failed (${response.status})`)
  }

  return response.text()
}
