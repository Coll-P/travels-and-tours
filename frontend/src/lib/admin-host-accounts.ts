import { apiFetch } from '@/lib/api'
import type { HostAccountAlerts, HostAccountSummary, HostSubscriptionTier } from '@/types/host-account'

const BASE = '/api/v1/admin/host-accounts'

export async function fetchPendingHostAccounts(accessToken: string) {
  return apiFetch<{ items: HostAccountSummary[] }>(`${BASE}/pending`, { accessToken })
}

export async function fetchActiveHostAccounts(accessToken: string, search?: string) {
  const query = search?.trim() ? `?search=${encodeURIComponent(search.trim())}` : ''
  return apiFetch<{ items: HostAccountSummary[] }>(`${BASE}/active${query}`, { accessToken })
}

export async function fetchRestrictedHostAccounts(accessToken: string) {
  return apiFetch<{ items: HostAccountSummary[] }>(`${BASE}/restricted`, { accessToken })
}

export async function fetchHostAccountAlerts(accessToken: string) {
  return apiFetch<HostAccountAlerts>(`${BASE}/alerts`, { accessToken })
}

export async function fetchHostAccountDetail(accessToken: string, id: string) {
  return apiFetch<{ item: HostAccountSummary }>(`${BASE}/${id}`, { accessToken })
}

export async function verifyHostIdentity(accessToken: string, id: string) {
  return apiFetch<{ item: HostAccountSummary }>(`${BASE}/${id}/identity/verify`, {
    accessToken,
    method: 'POST',
  })
}

export async function rejectHostIdentity(accessToken: string, id: string, note?: string) {
  return apiFetch<{ item: HostAccountSummary }>(`${BASE}/${id}/identity/reject`, {
    accessToken,
    method: 'POST',
    body: JSON.stringify({ note }),
  })
}

export async function verifyHostBusiness(accessToken: string, id: string) {
  return apiFetch<{ item: HostAccountSummary }>(`${BASE}/${id}/business/verify`, {
    accessToken,
    method: 'POST',
  })
}

export async function rejectHostBusiness(accessToken: string, id: string, note?: string) {
  return apiFetch<{ item: HostAccountSummary }>(`${BASE}/${id}/business/reject`, {
    accessToken,
    method: 'POST',
    body: JSON.stringify({ note }),
  })
}

export async function verifyHostLicence(
  accessToken: string,
  id: string,
  body: { tourism_licence_number?: string; tourism_licence_expiry?: string },
) {
  return apiFetch<{ item: HostAccountSummary }>(`${BASE}/${id}/licence/verify`, {
    accessToken,
    method: 'POST',
    body: JSON.stringify(body),
  })
}

export async function rejectHostLicence(accessToken: string, id: string, note?: string) {
  return apiFetch<{ item: HostAccountSummary }>(`${BASE}/${id}/licence/reject`, {
    accessToken,
    method: 'POST',
    body: JSON.stringify({ note }),
  })
}

export async function verifyHostSubscription(
  accessToken: string,
  id: string,
  body: {
    subscription_tier?: HostSubscriptionTier
    subscription_amount?: number
    subscription_renews_at?: string
    subscription_payment_method?: string
  },
) {
  return apiFetch<{ item: HostAccountSummary }>(`${BASE}/${id}/subscription/verify`, {
    accessToken,
    method: 'POST',
    body: JSON.stringify(body),
  })
}

export async function markHostSubscriptionUnpaid(accessToken: string, id: string) {
  return apiFetch<{ item: HostAccountSummary }>(`${BASE}/${id}/subscription/unpaid`, {
    accessToken,
    method: 'POST',
  })
}

export async function approveHostAccount(accessToken: string, id: string, admin_notes?: string) {
  return apiFetch<{ item: HostAccountSummary }>(`${BASE}/${id}/approve`, {
    accessToken,
    method: 'POST',
    body: JSON.stringify({ admin_notes }),
  })
}

export async function suspendHostAccount(accessToken: string, id: string, reason: string) {
  return apiFetch<{ item: HostAccountSummary }>(`${BASE}/${id}/suspend`, {
    accessToken,
    method: 'POST',
    body: JSON.stringify({ reason }),
  })
}

export async function banHostAccount(accessToken: string, id: string, reason: string) {
  return apiFetch<{ item: HostAccountSummary }>(`${BASE}/${id}/ban`, {
    accessToken,
    method: 'POST',
    body: JSON.stringify({ reason }),
  })
}

export async function sendLicenceReminder(accessToken: string, id: string) {
  return apiFetch<{ item: HostAccountSummary }>(`${BASE}/${id}/licence-reminder`, {
    accessToken,
    method: 'POST',
  })
}

export function exportHostAccountsCsv(items: HostAccountSummary[]): void {
  const headers = ['Host', 'Email', 'Status', 'Tier', 'Licence', 'Licence expiry', 'Listings']
  const rows = items.map((item) => [
    item.full_name ?? '',
    item.email,
    item.account_status,
    item.subscription_tier,
    item.tourism_licence_number ?? '',
    item.tourism_licence_expiry ?? '',
    String(item.listing_count),
  ])
  const csv = [headers, ...rows]
    .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
    .join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `cynophel-host-accounts-${new Date().toISOString().slice(0, 10)}.csv`
  link.click()
  URL.revokeObjectURL(url)
}
